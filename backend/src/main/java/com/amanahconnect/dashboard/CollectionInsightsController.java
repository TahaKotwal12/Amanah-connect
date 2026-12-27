package com.amanahconnect.dashboard;

import com.amanahconnect.dashboard.CollectionInsightsDtos.CollectionInsights;
import com.amanahconnect.tenant.CurrentCommunity;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/community/dashboard/collection")
@Tag(name = "Community · Dashboard", description = "Everything an admin needs on one screen (COMMUNITY_ADMIN).")
public class CollectionInsightsController {

    private final CollectionInsightsQueries queries;

    public CollectionInsightsController(CollectionInsightsQueries queries) {
        this.queries = queries;
    }

    @GetMapping
    @Transactional(readOnly = true)
    @Operation(summary = "Monthly collection insights",
            description = "How a month's collection is going (month=YYYY-MM, or all for every bill ever issued; default the current India month): billed, collected, outstanding and the collection rate against the month before; "
                    + "how many bills are paid, partly paid and unpaid (and how many of those are overdue); billed and collected for each monthly charge and for each member group; "
                    + "and the unpaid money on bills past their due date by how late they are (as of today, all months). A month means bills issued in it. Read only.")
    public ResponseEntity<CollectionInsights> collection(@CurrentCommunity UUID communityId, @RequestParam(required = false) String month) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(queries.build(communityId, month));
    }
}
