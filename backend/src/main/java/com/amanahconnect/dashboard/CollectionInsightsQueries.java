package com.amanahconnect.dashboard;

import com.amanahconnect.common.error.ApiException;
import com.amanahconnect.common.error.ErrorCode;
import com.amanahconnect.common.money.Money;
import com.amanahconnect.dashboard.CollectionInsightsDtos.AgeBucket;
import com.amanahconnect.dashboard.CollectionInsightsDtos.ByCharge;
import com.amanahconnect.dashboard.CollectionInsightsDtos.ByGroup;
import com.amanahconnect.dashboard.CollectionInsightsDtos.CollectionInsights;
import com.amanahconnect.dashboard.CollectionInsightsDtos.StatusCounts;
import com.amanahconnect.dashboard.CollectionInsightsDtos.Totals;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * How a month's collection is going, in five queries scoped by community id: the month and the one before it, paid / partly paid / unpaid,
 * each monthly charge, each member group, and how late the unpaid bills are. A month means invoices issued in it, not cancelled or draft,
 * exactly as the dashboard counts it. The community id always comes from the caller's principal.
 */
@Component
public class CollectionInsightsQueries {

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");
    private static final String LIVE = " i.status NOT IN ('DRAFT', 'CANCELLED') ";

    private final NamedParameterJdbcTemplate jdbc;
    private final Clock clock;

    public CollectionInsightsQueries(NamedParameterJdbcTemplate jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    /** The month text that means every bill ever issued. */
    public static final String ALL_TIME = "all";
    private static final LocalDate FOREVER_START = LocalDate.of(1900, 1, 1);
    private static final LocalDate FOREVER_END = LocalDate.of(9999, 1, 1);

    /** @param monthText "YYYY-MM", "all" for all time, or null for the current India month */
    public CollectionInsights build(UUID communityId, String monthText) {
        LocalDate today = LocalDate.now(clock.withZone(IST));
        boolean allTime = monthText != null && ALL_TIME.equalsIgnoreCase(monthText.trim());
        YearMonth month = allTime ? null : parse(monthText, today);
        YearMonth before = allTime ? null : month.minusMonths(1);
        // All time has nothing before it: the comparison range is empty.
        MapSqlParameterSource p = new MapSqlParameterSource("c", communityId).addValue("today", today)
                .addValue("from", allTime ? FOREVER_START : month.atDay(1)).addValue("to", allTime ? FOREVER_END : month.plusMonths(1).atDay(1))
                .addValue("pFrom", allTime ? FOREVER_START : before.atDay(1)).addValue("pTo", allTime ? FOREVER_START : month.atDay(1));

        String currency = jdbc.queryForObject("SELECT currency FROM communities WHERE id = :c", p, String.class);
        Totals totals = totals(p, "from", "to");
        Totals previous = totals(p, "pFrom", "pTo");

        StatusCounts status = jdbc.queryForObject(
                "SELECT count(*) FILTER (WHERE i.status = 'PAID') AS paid,"
                        + " count(*) FILTER (WHERE i.status <> 'PAID' AND i.amount_paid > 0) AS partly,"
                        + " count(*) FILTER (WHERE i.status <> 'PAID' AND i.amount_paid = 0) AS unpaid,"
                        + " count(*) FILTER (WHERE i.status <> 'PAID' AND i.due_date < :today) AS overdue"
                        + " FROM invoices i WHERE i.community_id = :c AND" + LIVE + "AND i.issued_on >= :from AND i.issued_on < :to",
                p, (rs, n) -> new StatusCounts(rs.getLong("paid"), rs.getLong("partly"), rs.getLong("unpaid"), rs.getLong("overdue")));

        List<ByCharge> byCharge = jdbc.query(
                "SELECT i.fee_plan_id, coalesce(f.name, 'Other bills') AS name, count(*) AS n, sum(i.amount) AS billed, sum(i.amount_paid) AS collected"
                        + " FROM invoices i LEFT JOIN fee_plans f ON f.id = i.fee_plan_id AND f.community_id = i.community_id"
                        + " WHERE i.community_id = :c AND" + LIVE + "AND i.issued_on >= :from AND i.issued_on < :to"
                        + " GROUP BY i.fee_plan_id, f.name ORDER BY sum(i.amount) DESC, 2",
                p, (rs, n) -> {
                    BigDecimal billed = rs.getBigDecimal("billed");
                    BigDecimal collected = rs.getBigDecimal("collected");
                    return new ByCharge(rs.getObject("fee_plan_id", UUID.class), rs.getString("name"), rs.getLong("n"), Money.of(billed), Money.of(collected),
                            Money.of(billed.subtract(collected)), rate(collected, billed));
                });

        List<ByGroup> byGroup = jdbc.query(
                "SELECT nullif(btrim(m.group_label), '') AS grp, count(*) AS n, sum(i.amount) AS billed, sum(i.amount_paid) AS collected"
                        + " FROM invoices i JOIN members m ON m.id = i.member_id AND m.community_id = i.community_id"
                        + " WHERE i.community_id = :c AND" + LIVE + "AND i.issued_on >= :from AND i.issued_on < :to"
                        + " GROUP BY 1 ORDER BY sum(i.amount) DESC, 1 NULLS LAST",
                p, (rs, n) -> {
                    BigDecimal billed = rs.getBigDecimal("billed");
                    BigDecimal collected = rs.getBigDecimal("collected");
                    return new ByGroup(rs.getString("grp"), rs.getLong("n"), Money.of(billed), Money.of(collected), Money.of(billed.subtract(collected)), rate(collected, billed));
                });

        return new CollectionInsights(currency, allTime ? ALL_TIME : month.toString(), allTime ? null : before.toString(), totals, previous, status, byCharge, byGroup, ageing(p));
    }

    private Totals totals(MapSqlParameterSource p, String from, String to) {
        return jdbc.queryForObject(
                "SELECT count(*) AS n, coalesce(sum(i.amount), 0) AS billed, coalesce(sum(i.amount_paid), 0) AS collected"
                        + " FROM invoices i WHERE i.community_id = :c AND" + LIVE + "AND i.issued_on >= :" + from + " AND i.issued_on < :" + to,
                p, (rs, n) -> {
                    BigDecimal billed = rs.getBigDecimal("billed");
                    BigDecimal collected = rs.getBigDecimal("collected");
                    return new Totals(Money.of(billed), Money.of(collected), Money.of(billed.subtract(collected)), rate(collected, billed), rs.getLong("n"));
                });
    }

    /** Unpaid money on bills past their due date, in fixed buckets; the buckets are always all present, with zeros. */
    private List<AgeBucket> ageing(MapSqlParameterSource p) {
        int[][] edges = {{1, 7}, {8, 30}, {31, -1}};
        String[] labels = {"1 to 7 days late", "8 to 30 days late", "More than 30 days late"};
        List<AgeBucket> out = new ArrayList<>();
        for (int k = 0; k < edges.length; k++) {
            int low = edges[k][0];
            int high = edges[k][1];
            String upper = high < 0 ? "" : " AND (:today - i.due_date) <= " + high;
            long[] count = new long[1];
            BigDecimal[] amount = {BigDecimal.ZERO};
            jdbc.query(
                    "SELECT count(*) AS n, coalesce(sum(i.amount - i.amount_paid), 0) AS owed FROM invoices i"
                            + " WHERE i.community_id = :c AND i.status IN ('ISSUED', 'PARTIAL', 'OVERDUE') AND i.amount > i.amount_paid"
                            + " AND (:today - i.due_date) >= " + low + upper,
                    p, rs -> {
                        count[0] = rs.getLong("n");
                        amount[0] = rs.getBigDecimal("owed");
                    });
            out.add(new AgeBucket(labels[k], low, high < 0 ? null : high, count[0], Money.of(amount[0])));
        }
        return out;
    }

    static String rate(BigDecimal collected, BigDecimal billed) {
        if (billed == null || billed.signum() <= 0) {
            return null;
        }
        return collected.multiply(BigDecimal.valueOf(100)).divide(billed, 1, RoundingMode.HALF_UP).toPlainString();
    }

    private static YearMonth parse(String text, LocalDate today) {
        if (text == null || text.isBlank()) {
            return YearMonth.from(today);
        }
        try {
            return YearMonth.parse(text.trim());
        } catch (DateTimeParseException e) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "One or more fields are invalid.", List.of("month: use the form YYYY-MM, for example 2026-12"));
        }
    }
}
