package com.amanahconnect.billing;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class MemberDuesStatementIT extends AbstractFinanceIT {

    private static String path(UUID member) {
        return "/api/v1/community/members/" + member + "/dues-statement/email";
    }

    private UUID bill(UUID member, String amount) {
        return id(invoiceA(member, amount, TODAY.plusDays(10)));
    }

    @Test
    void emailsTheMemberHowManyBillsArePaidAndDueAndTheTotals() {
        String address = email();
        UUID member = member(sessionA, "Statement Member", address, true);
        payOk(sessionA, bill(member, "100.00"), "100.00"); // paid in full
        payOk(sessionA, bill(member, "200.00"), "50.00"); // part paid
        bill(member, "300.00"); // not paid
        UUID late = bill(member, "400.00");
        jdbc.update("update invoices set due_date = ?, status = 'OVERDUE' where id = ?", TODAY.minusDays(5), late);
        long before = outbox(address, "member-dues-statement").size();

        assertThat(asA("POST", path(member), null).status()).isEqualTo(202);

        var mails = outbox(address, "member-dues-statement");
        assertThat(mails).hasSize((int) before + 1);
        String payload = String.valueOf(mails.get(mails.size() - 1).get("payload"));
        assertThat(payload).contains("\"billsTotal\": 4").contains("\"billsPaid\": 1").contains("\"billsPartlyPaid\": 1").contains("\"billsUnpaid\": 2").contains("\"billsOverdue\": 1");
        assertThat(payload).contains("\"totalBilled\": \"1000.00\"").contains("\"totalPaid\": \"150.00\"").contains("\"totalOutstanding\": \"850.00\"");
        assertThat(count("select count(*) from audit_logs where action = 'MEMBER_DUES_STATEMENT_EMAILED' and entity_id = ?", member)).isOne();
    }

    @Test
    void aMemberWhoHasNotAgreedToAutomaticEmailsStillGetsTheStatementTheAdminAsksFor() {
        String address = email();
        UUID member = member(sessionA, "No Consent", address, false);
        bill(member, "100.00");
        assertThat(asA("POST", path(member), null).status()).isEqualTo(202);
        assertThat(outbox(address, "member-dues-statement")).hasSize(1);
    }

    @Test
    void aMemberWithNoEmailAddressCannotBeSentOne() {
        UUID member = member(sessionA, "No Mail", null, true);
        bill(member, "100.00");
        assertThat(asA("POST", path(member), null).code()).isEqualTo("MEMBER_NOT_EMAILABLE");
    }

    @Test
    void cancelledBillsAreLeftOutAndAnUnknownMemberIsNotFound() {
        String address = email();
        UUID member = member(sessionA, "Cancelled Bills", address, true);
        UUID gone = bill(member, "900.00");
        asA("POST", "/api/v1/community/invoices/" + gone + "/cancel", Map.of("reason", "entered twice"));
        bill(member, "100.00");
        assertThat(asA("POST", path(member), null).status()).isEqualTo(202);
        String payload = String.valueOf(outbox(address, "member-dues-statement").get(0).get("payload"));
        assertThat(payload).contains("\"billsTotal\": 1").contains("\"totalBilled\": \"100.00\"");

        assertThat(asA("POST", path(UUID.randomUUID()), null).status()).isEqualTo(404);
    }
}
