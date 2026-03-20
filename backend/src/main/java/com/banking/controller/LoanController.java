package com.banking.controller;

import com.banking.dto.ApiResponse;
import com.banking.entity.User;
import com.banking.service.LoanService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/loan")
@RequiredArgsConstructor
public class LoanController {

    private final LoanService loanService;

    @PostMapping("/apply")
    public ResponseEntity<ApiResponse<?>> apply(
            @AuthenticationPrincipal User user,
            @RequestBody LoanRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                loanService.applyLoan(user, request.getLoanType(), request.getAmount(),
                        request.getTenureMonths(), request.getInterestRate(), request.getPurpose())));
    }

    @GetMapping("/my-loans")
    public ResponseEntity<ApiResponse<?>> myLoans(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(loanService.getUserLoans(user)));
    }

    @GetMapping("/calculate-emi")
    public ResponseEntity<ApiResponse<Map<String, Object>>> calculateEmi(
            @RequestParam BigDecimal amount,
            @RequestParam double rate,
            @RequestParam int months) {
        return ResponseEntity.ok(ApiResponse.success(loanService.calculateEmiPreview(amount, rate, months)));
    }

    @Data
    static class LoanRequest {
        private String loanType;
        private BigDecimal amount;
        private int tenureMonths;
        private double interestRate;
        private String purpose;
    }
}
