package com.banking.dto;

import com.banking.enums.AccountType;
import com.banking.enums.TransactionStatus;
import com.banking.enums.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TransactionDTOs {

    @Data
    public static class TransferRequest {
        @NotBlank private String toAccountNumber;
        @NotNull @DecimalMin("1.0") private BigDecimal amount;
        private String description;
        private String otp;
    }

    @Data
    public static class DepositRequest {
        @NotNull @DecimalMin("1.0") private BigDecimal amount;
        private String description;
    }

    @Data
    public static class WithdrawRequest {
        @NotNull @DecimalMin("1.0") private BigDecimal amount;
        private String description;
    }

    @Data
    public static class TransactionResponse {
        private Long id;
        private String transactionId;
        private String fromAccount;
        private String toAccount;
        private BigDecimal amount;
        private TransactionType type;
        private TransactionStatus status;
        private String description;
        private BigDecimal balanceAfter;
        private boolean flagged;
        private LocalDateTime transactionDate;
    }

    @Data
    public static class AccountResponse {
        private Long id;
        private String accountNumber;
        private AccountType accountType;
        private BigDecimal balance;
        private BigDecimal dailyTransferLimit;
        private boolean active;
        private boolean approved;
        private String ifscCode;
        private String branchName;
        private LocalDateTime createdAt;
    }
}
