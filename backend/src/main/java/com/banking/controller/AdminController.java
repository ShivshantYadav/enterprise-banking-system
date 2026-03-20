package com.banking.controller;

import com.banking.dto.ApiResponse;
import com.banking.service.AdminService;
import com.banking.service.LoanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final LoanService loanService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getDashboardStats()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<?>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllUsers()));
    }

    @PostMapping("/approve-account/{id}")
    public ResponseEntity<ApiResponse<String>> approveAccount(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(adminService.approveAccount(id)));
    }

    @PostMapping("/toggle-block/{userId}")
    public ResponseEntity<ApiResponse<String>> toggleBlock(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(adminService.toggleUserBlock(userId)));
    }

    @PostMapping("/verify-kyc/{userId}")
    public ResponseEntity<ApiResponse<String>> verifyKyc(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(adminService.verifyKyc(userId)));
    }

    @GetMapping("/pending-accounts")
    public ResponseEntity<ApiResponse<?>> pendingAccounts() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getPendingAccounts()));
    }

    @GetMapping("/flagged-transactions")
    public ResponseEntity<ApiResponse<?>> flaggedTransactions() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getFlaggedTransactions()));
    }

    @GetMapping("/recent-transactions")
    public ResponseEntity<ApiResponse<?>> recentTransactions() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getRecentTransactions()));
    }
}
