package com.amanahconnect.dashboard;

import com.amanahconnect.common.money.Money;
import java.util.List;
import java.util.UUID;

public final class CollectionInsightsDtos {

    private CollectionInsightsDtos() {}

    /**
     * {@code rate} is collected / billed as a percentage with one decimal ("87.5"), or null when nothing was billed.
     * A month's figures cover invoices issued in that month (the same rule as the dashboard).
     */
    public record Totals(Money billed, Money collected, Money outstanding, String rate, long invoices) {}

    /** Disjoint: every invoice is in exactly one of paid, partly paid or unpaid. {@code overdue} is how many of the unpaid and partly paid are past due. */
    public record StatusCounts(long paid, long partlyPaid, long unpaid, long overdue) {}

    /** One monthly charge. {@code feePlanId} is null for bills that were not made from a charge. */
    public record ByCharge(UUID feePlanId, String name, long invoices, Money billed, Money collected, Money outstanding, String rate) {}

    /** One member group. {@code group} is null for members without a group. */
    public record ByGroup(String group, long invoices, Money billed, Money collected, Money outstanding, String rate) {}

    /** Money still owed on bills already past their due date, by how late they are (all months, as of today). */
    public record AgeBucket(String label, int fromDays, Integer toDays, long invoices, Money amount) {}

    public record CollectionInsights(
            String currency,
            String month,
            /** Null for all time, which has nothing before it to compare with. */
            String previousMonth,
            Totals totals,
            Totals previous,
            StatusCounts status,
            List<ByCharge> byCharge,
            List<ByGroup> byGroup,
            List<AgeBucket> ageing) {}
}
