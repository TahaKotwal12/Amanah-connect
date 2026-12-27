package com.amanahconnect.billing;

import com.amanahconnect.audit.AuditHandledBy;
import com.amanahconnect.tenant.CurrentCommunity;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/community/members/{id}/dues-statement")
@Tag(name = "Community · Billing", description = "Invoices, payments and receipts (COMMUNITY_ADMIN).")
public class MemberDuesStatementController {

    private final MemberDuesStatementService statements;

    public MemberDuesStatementController(MemberDuesStatementService statements) {
        this.statements = statements;
    }

    @PostMapping("/email")
    @AuditHandledBy("MemberDuesStatementService records MEMBER_DUES_STATEMENT_EMAILED")
    @Operation(summary = "Email the member their dues statement",
            description = "How many bills are paid, part paid and unpaid, the total billed, paid and outstanding, and the bills still to pay. Needs the member's email address and email quota, not their consent.")
    public ResponseEntity<Void> email(@CurrentCommunity UUID communityId, @PathVariable UUID id) {
        statements.email(communityId, id);
        return ResponseEntity.accepted().build();
    }
}
