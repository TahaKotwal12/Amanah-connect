package com.amanahconnect.dashboard;

import static org.assertj.core.api.Assertions.assertThat;

import com.amanahconnect.support.AbstractDeskIT;
import com.amanahconnect.support.ApiClient;
import java.time.YearMonth;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class CollectionInsightsIT extends AbstractDeskIT {

    private static final String C = "/api/v1/community/dashboard/collection";

    private JsonNode insights(Session s, String query) {
        ApiClient.Response r = call(s, "GET", C + query, null);
        assertThat(r.status()).as(r.body()).isEqualTo(200);
        return r.json();
    }

    private UUID planInvoice(UUID planId, UUID memberId) {
        return jdbc.queryForObject("select id from invoices where fee_plan_id = ? and member_id = ?", UUID.class, planId, memberId);
    }

    /** Four members billed 1000 each by one charge, plus one 200 bill with no charge, plus a 500 bill from last month. */
    private void seed() {
        UUID m1 = memberA("Asha");
        UUID m2 = memberA("Bina");
        UUID m3 = memberA("Chitra");
        UUID m4 = memberA("Dev");
        jdbc.update("update members set group_label = 'Block A' where id in (?, ?)", m1, m2);
        jdbc.update("update members set group_label = 'Block B' where id = ?", m3);

        UUID plan = id(feePlan(sessionA, "Monthly contribution", "1000.00", "MONTHLY", Map.of("dueDay", 10)));
        generate(sessionA, plan, YearMonth.from(TODAY).toString());
        jdbc.update("update invoices set due_date = ? where fee_plan_id = ?", TODAY.plusDays(20), plan);

        payOk(sessionA, planInvoice(plan, m1), "1000.00");
        payOk(sessionA, planInvoice(plan, m2), "400.00");
        jdbc.update("update invoices set due_date = ?, status = 'OVERDUE' where id = ?", TODAY.minusDays(10), planInvoice(plan, m3));

        invoiceA(m1, "200.00", TODAY.plusDays(5));

        UUID old = id(invoiceA(m1, "500.00", TODAY.plusDays(5)));
        payOk(sessionA, old, "500.00");
        jdbc.update("update invoices set issued_on = ? where id = ?", YearMonth.from(TODAY).minusMonths(1).atDay(1), old);
    }

    @Test
    void theMonthAddsUpAndIsComparedWithTheMonthBefore() {
        seed();
        JsonNode r = insights(sessionA, "");

        assertThat(r.get("month").asString()).isEqualTo(YearMonth.from(TODAY).toString());
        assertThat(r.get("previousMonth").asString()).isEqualTo(YearMonth.from(TODAY).minusMonths(1).toString());
        JsonNode t = r.get("totals");
        assertThat(t.get("billed").asString()).isEqualTo("4200.00");
        assertThat(t.get("collected").asString()).isEqualTo("1400.00");
        assertThat(t.get("outstanding").asString()).isEqualTo("2800.00");
        assertThat(t.get("rate").asString()).isEqualTo("33.3");
        assertThat(t.get("invoices").asLong()).isEqualTo(5);

        JsonNode p = r.get("previous");
        assertThat(p.get("billed").asString()).isEqualTo("500.00");
        assertThat(p.get("collected").asString()).isEqualTo("500.00");
        assertThat(p.get("rate").asString()).isEqualTo("100.0");
    }

    @Test
    void everyBillIsPaidPartlyPaidOrUnpaidAndOverdueIsCountedSeparately() {
        seed();
        JsonNode s = insights(sessionA, "").get("status");
        assertThat(s.get("paid").asLong()).isEqualTo(1);
        assertThat(s.get("partlyPaid").asLong()).isEqualTo(1);
        assertThat(s.get("unpaid").asLong()).isEqualTo(3);
        assertThat(s.get("overdue").asLong()).isEqualTo(1);
        assertThat(s.get("paid").asLong() + s.get("partlyPaid").asLong() + s.get("unpaid").asLong()).isEqualTo(5);
    }

    @Test
    void eachMonthlyChargeAndTheBillsWithoutOneAreListedBiggestFirst() {
        seed();
        JsonNode list = insights(sessionA, "").get("byCharge");
        assertThat(list.size()).isEqualTo(2);
        assertThat(list.get(0).get("name").asString()).isEqualTo("Monthly contribution");
        assertThat(list.get(0).get("invoices").asLong()).isEqualTo(4);
        assertThat(list.get(0).get("billed").asString()).isEqualTo("4000.00");
        assertThat(list.get(0).get("collected").asString()).isEqualTo("1400.00");
        assertThat(list.get(0).get("outstanding").asString()).isEqualTo("2600.00");
        assertThat(list.get(0).get("rate").asString()).isEqualTo("35.0");
        assertThat(list.get(1).get("name").asString()).isEqualTo("Other bills");
        assertThat(list.get(1).get("feePlanId").isNull()).isTrue();
        assertThat(list.get(1).get("billed").asString()).isEqualTo("200.00");
        assertThat(list.get(1).get("rate").asString()).isEqualTo("0.0");
    }

    @Test
    void eachGroupIsListedAndMembersWithoutOneAreTogether() {
        seed();
        JsonNode list = insights(sessionA, "").get("byGroup");
        assertThat(list.size()).isEqualTo(3);
        assertThat(list.get(0).get("group").asString()).isEqualTo("Block A");
        assertThat(list.get(0).get("billed").asString()).isEqualTo("2200.00");
        assertThat(list.get(0).get("collected").asString()).isEqualTo("1400.00");
        assertThat(list.get(0).get("rate").asString()).isEqualTo("63.6");
        assertThat(list.get(1).get("group").asString()).isEqualTo("Block B");
        assertThat(list.get(1).get("rate").asString()).isEqualTo("0.0");
        assertThat(list.get(2).get("group").isNull()).as("members without a group").isTrue();
        assertThat(list.get(2).get("billed").asString()).isEqualTo("1000.00");
    }

    @Test
    void lateMoneyIsSplitByHowLateWithAllBucketsAlwaysPresent() {
        seed();
        JsonNode a = insights(sessionA, "").get("ageing");
        assertThat(a.size()).isEqualTo(3);
        assertThat(a.get(0).get("invoices").asLong()).isZero();
        assertThat(a.get(0).get("amount").asString()).isEqualTo("0.00");
        assertThat(a.get(1).get("invoices").asLong()).isEqualTo(1);
        assertThat(a.get(1).get("amount").asString()).isEqualTo("1000.00");
        assertThat(a.get(2).get("invoices").asLong()).isZero();
        assertThat(a.get(2).get("toDays").isNull()).isTrue();
    }

    @Test
    void aMonthWithNothingBilledShowsZerosAndNoRate() {
        JsonNode r = insights(sessionB, "");
        assertThat(r.get("totals").get("billed").asString()).isEqualTo("0.00");
        assertThat(r.get("totals").get("rate").isNull()).isTrue();
        assertThat(r.get("byCharge").size()).isZero();
        assertThat(r.get("byGroup").size()).isZero();
        assertThat(r.get("status").get("paid").asLong()).isZero();
        assertThat(r.get("ageing").size()).isEqualTo(3);
    }

    @Test
    void anotherMonthCanBeAskedFor() {
        seed();
        String last = YearMonth.from(TODAY).minusMonths(1).toString();
        JsonNode r = insights(sessionA, "?month=" + last);
        assertThat(r.get("month").asString()).isEqualTo(last);
        assertThat(r.get("totals").get("billed").asString()).isEqualTo("500.00");
        assertThat(r.get("totals").get("rate").asString()).isEqualTo("100.0");
    }

    @Test
    void allTimeAddsUpEveryMonthAndHasNothingToCompareWith() {
        seed();
        JsonNode r = insights(sessionA, "?month=all");
        assertThat(r.get("month").asString()).isEqualTo("all");
        assertThat(r.get("previousMonth").isNull()).isTrue();
        JsonNode t = r.get("totals");
        assertThat(t.get("billed").asString()).isEqualTo("4700.00");
        assertThat(t.get("collected").asString()).isEqualTo("1900.00");
        assertThat(t.get("invoices").asLong()).isEqualTo(6);
        assertThat(r.get("previous").get("invoices").asLong()).isZero();
        assertThat(r.get("previous").get("rate").isNull()).isTrue();
    }

    @Test
    void aBadMonthIsRefused() {
        assertThat(call(sessionA, "GET", C + "?month=December", null).status()).isEqualTo(400);
        assertThat(call(sessionA, "GET", C + "?month=2026-13", null).status()).isEqualTo(400);
    }

    @Test
    void eachCommunitySeesOnlyItsOwnFiguresAndOnlyAdminsMayLook() {
        seed();
        UUID b = member(sessionB, "Only B", email(), true);
        invoice(sessionB, b, "77.00", TODAY.plusDays(2));

        JsonNode other = insights(sessionB, "");
        assertThat(other.get("totals").get("billed").asString()).isEqualTo("77.00");
        assertThat(other.toString()).doesNotContain("Monthly contribution", "Block A", "1000.00");
        assertThat(insights(sessionA, "").get("totals").get("billed").asString()).isEqualTo("4200.00");

        assertThat(asSuper("GET", C, null).status()).isIn(401, 403);
        assertThat(api.get(C).status()).isEqualTo(401);
        ApiClient.Response forged = call(sessionA, "GET", C + "?communityId=" + communityB.getId(), null, "X-Community-Id", communityB.getId().toString());
        assertThat(forged.json().get("totals").get("billed").asString()).as("the community in the request is ignored").isEqualTo("4200.00");
    }
}
