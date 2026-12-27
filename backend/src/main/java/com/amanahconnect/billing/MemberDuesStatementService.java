package com.amanahconnect.billing;

import com.amanahconnect.audit.AuditService;
import com.amanahconnect.common.error.ApiException;
import com.amanahconnect.common.error.ErrorCode;
import com.amanahconnect.common.error.NotFoundException;
import com.amanahconnect.community.Community;
import com.amanahconnect.community.CommunityRepository;
import com.amanahconnect.member.Member;
import com.amanahconnect.member.MemberRepository;
import com.amanahconnect.plan.PlanLimitService;
import com.amanahconnect.tenant.TenantGuard;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Emails a member their dues statement: how many bills are paid, part paid and unpaid, the totals billed, paid and outstanding, and
 * the bills still to pay. The admin asks for it, so it needs an email address but not the member's consent to automatic emails.
 * Every figure is read for this community and this member only, and the send is audited.
 */
@Service
public class MemberDuesStatementService {

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");
    /** How many open bills the email lists; the rest are counted. */
    static final int LISTED = 25;

    private final MemberRepository members;
    private final CommunityRepository communities;
    private final BillingEmails emails;
    private final PlanLimitService planLimits;
    private final NamedParameterJdbcTemplate jdbc;
    private final AuditService audit;
    private final TenantGuard tenantGuard;
    private final Clock clock;

    public MemberDuesStatementService(
            MemberRepository members,
            CommunityRepository communities,
            BillingEmails emails,
            PlanLimitService planLimits,
            NamedParameterJdbcTemplate jdbc,
            AuditService audit,
            TenantGuard tenantGuard,
            Clock clock) {
        this.members = members;
        this.communities = communities;
        this.emails = emails;
        this.planLimits = planLimits;
        this.jdbc = jdbc;
        this.audit = audit;
        this.tenantGuard = tenantGuard;
        this.clock = clock;
    }

    @Transactional
    public void email(UUID communityId, UUID memberId) {
        Member member = tenantGuard.found(members.findByIdAndCommunityIdAndDeletedAtIsNull(memberId, communityId));
        if (member.getEmail() == null || member.getEmail().isBlank()) {
            throw new ApiException(ErrorCode.MEMBER_NOT_EMAILABLE, "This member has no email address.");
        }
        planLimits.checkEmailQuota(communityId);
        Community community = communities.findById(communityId).orElseThrow(NotFoundException::new);
        LocalDate today = LocalDate.now(clock.withZone(IST));
        Map<String, Object> figures = figures(communityId, memberId, today);

        BillingEmails.Outcome outcome = emails.session(community).duesStatement(member, figures);
        if (outcome != BillingEmails.Outcome.QUEUED) {
            throw new ApiException(ErrorCode.MEMBER_NOT_EMAILABLE, "The statement could not be queued (" + outcome + ").");
        }
        audit.record("MEMBER_DUES_STATEMENT_EMAILED", "Member", memberId, null, Map.of(
                "bills", figures.get("billsTotal"), "totalOutstanding", figures.get("totalOutstanding")));
    }

    /** The statement's numbers: drafts and cancelled bills are not part of what a member owes. */
    Map<String, Object> figures(UUID communityId, UUID memberId, LocalDate today) {
        MapSqlParameterSource p = new MapSqlParameterSource("c", communityId).addValue("m", memberId).addValue("today", today);
        Map<String, Object> out = new LinkedHashMap<>();
        jdbc.query(
                "SELECT count(*) AS n,"
                        + " count(*) FILTER (WHERE i.status = 'PAID') AS paid,"
                        + " count(*) FILTER (WHERE i.status <> 'PAID' AND i.amount_paid > 0) AS partly,"
                        + " count(*) FILTER (WHERE i.status <> 'PAID' AND i.amount_paid = 0) AS unpaid,"
                        + " count(*) FILTER (WHERE i.status <> 'PAID' AND i.due_date < :today) AS overdue,"
                        + " coalesce(sum(i.amount), 0) AS billed, coalesce(sum(i.amount_paid), 0) AS paid_amount"
                        + " FROM invoices i WHERE i.community_id = :c AND i.member_id = :m AND i.status NOT IN ('DRAFT', 'CANCELLED')",
                p, rs -> {
                    BigDecimal billed = rs.getBigDecimal("billed");
                    BigDecimal paidAmount = rs.getBigDecimal("paid_amount");
                    out.put("billsTotal", rs.getLong("n"));
                    out.put("billsPaid", rs.getLong("paid"));
                    out.put("billsPartlyPaid", rs.getLong("partly"));
                    out.put("billsUnpaid", rs.getLong("unpaid"));
                    out.put("billsOverdue", rs.getLong("overdue"));
                    out.put("totalBilled", billed.toPlainString());
                    out.put("totalPaid", paidAmount.toPlainString());
                    out.put("totalOutstanding", billed.subtract(paidAmount).toPlainString());
                });
        List<Map<String, Object>> open = new ArrayList<>();
        jdbc.query(
                "SELECT i.invoice_no, i.due_date, i.amount - i.amount_paid AS balance FROM invoices i"
                        + " WHERE i.community_id = :c AND i.member_id = :m AND i.status NOT IN ('DRAFT', 'CANCELLED', 'PAID') AND i.amount > i.amount_paid"
                        + " ORDER BY i.due_date, i.invoice_no LIMIT " + (LISTED + 1),
                p, rs -> {
                    Map<String, Object> bill = new LinkedHashMap<>();
                    bill.put("invoiceNo", rs.getString("invoice_no"));
                    bill.put("dueDate", rs.getObject("due_date", LocalDate.class).toString());
                    bill.put("balance", rs.getBigDecimal("balance").toPlainString());
                    open.add(bill);
                });
        long unpaidTotal = (Long) out.get("billsPartlyPaid") + (Long) out.get("billsUnpaid");
        out.put("invoices", open.size() > LISTED ? open.subList(0, LISTED) : open);
        out.put("moreBills", Math.max(0, unpaidTotal - LISTED));
        out.put("asOf", today.toString());
        return out;
    }
}
