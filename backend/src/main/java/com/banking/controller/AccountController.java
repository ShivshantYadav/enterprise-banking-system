package com.banking.controller;

import com.banking.dto.ApiResponse;
import com.banking.dto.TransactionDTOs.*;
import com.banking.entity.Account;
import com.banking.entity.User;
import com.banking.repository.AccountRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/account")
@RequiredArgsConstructor
public class AccountController {

    private final AccountRepository accountRepository;

    @GetMapping("/my-accounts")
    public ResponseEntity<ApiResponse<List<AccountResponse>>> getAccounts(@AuthenticationPrincipal User user) {
        List<AccountResponse> accounts = accountRepository.findByUser(user)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(accounts));
    }

    @GetMapping("/balance")
    public ResponseEntity<ApiResponse<AccountResponse>> getBalance(@AuthenticationPrincipal User user) {
        Account account = accountRepository.findByUser(user).stream()
                .findFirst().orElseThrow(() -> new RuntimeException("No account found"));
        return ResponseEntity.ok(ApiResponse.success(mapToResponse(account)));
    }

    private AccountResponse mapToResponse(Account a) {
        AccountResponse r = new AccountResponse();
        r.setId(a.getId());
        r.setAccountNumber(a.getAccountNumber());
        r.setAccountType(a.getAccountType());
        r.setBalance(a.getBalance());
        r.setDailyTransferLimit(a.getDailyTransferLimit());
        r.setActive(a.isActive());
        r.setApproved(a.isApproved());
        r.setIfscCode(a.getIfscCode());
        r.setBranchName(a.getBranchName());
        r.setCreatedAt(a.getCreatedAt());
        return r;
    }
}
