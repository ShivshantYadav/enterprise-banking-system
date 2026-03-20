package com.banking.controller;

import com.banking.dto.ApiResponse;
import com.banking.entity.Beneficiary;
import com.banking.entity.User;
import com.banking.repository.BeneficiaryRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/beneficiary")
@RequiredArgsConstructor
public class BeneficiaryController {

    private final BeneficiaryRepository beneficiaryRepository;

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<Beneficiary>> add(
            @AuthenticationPrincipal User user,
            @RequestBody BeneficiaryRequest request) {
        Beneficiary b = Beneficiary.builder()
                .user(user)
                .name(request.getName())
                .accountNumber(request.getAccountNumber())
                .ifscCode(request.getIfscCode())
                .bankName(request.getBankName())
                .nickname(request.getNickname())
                .build();
        beneficiaryRepository.save(b);
        return ResponseEntity.ok(ApiResponse.success("Beneficiary added", b));
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<Beneficiary>>> list(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(beneficiaryRepository.findByUserAndActiveTrue(user)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(
            @AuthenticationPrincipal User user, @PathVariable Long id) {
        Beneficiary b = beneficiaryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Beneficiary not found"));
        b.setActive(false);
        beneficiaryRepository.save(b);
        return ResponseEntity.ok(ApiResponse.success("Beneficiary removed"));
    }

    @Data
    static class BeneficiaryRequest {
        private String name, accountNumber, ifscCode, bankName, nickname;
    }
}
