package com.banking.controller;

import com.banking.dto.ApiResponse;
import com.banking.entity.User;
import com.banking.service.LoanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/manager")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
public class ManagerController {

    private final LoanService loanService;

    @GetMapping("/pending-loans")
    public ResponseEntity<ApiResponse<?>> pendingLoans() {
        return ResponseEntity.ok(ApiResponse.success(loanService.getPendingLoans()));
    }

    @PostMapping("/approve-loan/{loanId}")
    public ResponseEntity<ApiResponse<?>> approveLoan(
            @PathVariable Long loanId,
            @AuthenticationPrincipal User manager) {
        return ResponseEntity.ok(ApiResponse.success(loanService.approveLoan(loanId, manager.getId())));
    }

    @PostMapping("/reject-loan/{loanId}")
    public ResponseEntity<ApiResponse<?>> rejectLoan(@PathVariable Long loanId) {
        return ResponseEntity.ok(ApiResponse.success(loanService.rejectLoan(loanId)));
    }
}
