package com.banking.service;

import com.banking.dto.TransactionDTOs.*;
import com.banking.entity.Account;
import com.banking.entity.Transaction;
import com.banking.entity.User;
import com.banking.enums.TransactionStatus;
import com.banking.enums.TransactionType;
import com.banking.exception.BankingException;
import com.banking.repository.AccountRepository;
import com.banking.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final EmailService emailService;
    private final NotificationService notificationService;
    private final AuditService auditService;

    @Transactional
    public TransactionResponse deposit(User user, DepositRequest request) {
        Account account = accountRepository.findByUser(user).stream()
                .filter(a -> a.isActive() && a.isApproved())
                .findFirst()
                .orElseThrow(() -> new BankingException("No active account found"));

        account.setBalance(account.getBalance().add(request.getAmount()));
        account.setLastTransactionDate(LocalDateTime.now());
        accountRepository.save(account);

        Transaction txn = Transaction.builder()
                .transactionId(generateTxnId())
                .toAccount(account)
                .amount(request.getAmount())
                .type(TransactionType.DEPOSIT)
                .status(TransactionStatus.COMPLETED)
                .description(request.getDescription() != null ? request.getDescription() : "Deposit")
                .balanceAfter(account.getBalance())
                .build();
        transactionRepository.save(txn);

        emailService.sendTransactionAlert(user.getEmail(), user.getFullName(),
                txn.getTransactionId(), request.getAmount().toString(), "CREDIT");
        notificationService.createNotification(user, "Deposit Successful",
                "₹" + request.getAmount() + " deposited to your account.", "TRANSACTION");

        return mapToResponse(txn);
    }

    @Transactional
    public TransactionResponse withdraw(User user, WithdrawRequest request) {
        Account account = accountRepository.findByUser(user).stream()
                .filter(a -> a.isActive() && a.isApproved())
                .findFirst()
                .orElseThrow(() -> new BankingException("No active account found"));

        if (account.getBalance().compareTo(request.getAmount()) < 0)
            throw new BankingException("Insufficient balance");

        account.setBalance(account.getBalance().subtract(request.getAmount()));
        account.setLastTransactionDate(LocalDateTime.now());
        accountRepository.save(account);

        Transaction txn = Transaction.builder()
                .transactionId(generateTxnId())
                .fromAccount(account)
                .amount(request.getAmount())
                .type(TransactionType.WITHDRAWAL)
                .status(TransactionStatus.COMPLETED)
                .description(request.getDescription() != null ? request.getDescription() : "Withdrawal")
                .balanceAfter(account.getBalance())
                .build();
        transactionRepository.save(txn);

        emailService.sendTransactionAlert(user.getEmail(), user.getFullName(),
                txn.getTransactionId(), request.getAmount().toString(), "DEBIT");
        notificationService.createNotification(user, "Withdrawal Successful",
                "₹" + request.getAmount() + " withdrawn from your account.", "TRANSACTION");

        return mapToResponse(txn);
    }

    @Transactional
    public TransactionResponse transfer(User user, TransferRequest request) {
        Account fromAccount = accountRepository.findByUser(user).stream()
                .filter(a -> a.isActive() && a.isApproved())
                .findFirst()
                .orElseThrow(() -> new BankingException("No active account found"));

        Account toAccount = accountRepository.findByAccountNumber(request.getToAccountNumber())
                .orElseThrow(() -> new BankingException("Destination account not found"));

        if (!toAccount.isActive() || !toAccount.isApproved())
            throw new BankingException("Destination account is not active");

        if (fromAccount.getAccountNumber().equals(toAccount.getAccountNumber()))
            throw new BankingException("Cannot transfer to same account");

        if (fromAccount.getBalance().compareTo(request.getAmount()) < 0)
            throw new BankingException("Insufficient balance");

        // Check daily limit
        BigDecimal todayTotal = fromAccount.getTodayTransferred().add(request.getAmount());
        if (todayTotal.compareTo(fromAccount.getDailyTransferLimit()) > 0)
            throw new BankingException("Daily transfer limit exceeded");

        // Fraud detection
        boolean flagged = detectFraud(request.getAmount(), fromAccount);

        fromAccount.setBalance(fromAccount.getBalance().subtract(request.getAmount()));
        fromAccount.setTodayTransferred(todayTotal);
        fromAccount.setLastTransactionDate(LocalDateTime.now());

        toAccount.setBalance(toAccount.getBalance().add(request.getAmount()));
        toAccount.setLastTransactionDate(LocalDateTime.now());

        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        Transaction txn = Transaction.builder()
                .transactionId(generateTxnId())
                .fromAccount(fromAccount)
                .toAccount(toAccount)
                .amount(request.getAmount())
                .type(TransactionType.TRANSFER)
                .status(flagged ? TransactionStatus.FLAGGED : TransactionStatus.COMPLETED)
                .description(request.getDescription() != null ? request.getDescription() : "Fund Transfer")
                .balanceAfter(fromAccount.getBalance())
                .flagged(flagged)
                .flagReason(flagged ? "High-value transaction flagged for review" : null)
                .build();
        transactionRepository.save(txn);

        notificationService.createNotification(user, "Transfer Successful",
                "₹" + request.getAmount() + " transferred to " + toAccount.getAccountNumber(), "TRANSACTION");

        return mapToResponse(txn);
    }

    public List<TransactionResponse> getTransactionHistory(User user) {
        Account account = accountRepository.findByUser(user).stream().findFirst()
                .orElseThrow(() -> new BankingException("No account found"));
        return transactionRepository.findByAccountList(account)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private boolean detectFraud(BigDecimal amount, Account account) {
        // Flag if amount > 1 lakh
        return amount.compareTo(new BigDecimal("100000")) > 0;
    }

    private String generateTxnId() {
        return "TXN" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    public TransactionResponse mapToResponse(Transaction t) {
        TransactionResponse r = new TransactionResponse();
        r.setId(t.getId());
        r.setTransactionId(t.getTransactionId());
        r.setFromAccount(t.getFromAccount() != null ? t.getFromAccount().getAccountNumber() : null);
        r.setToAccount(t.getToAccount() != null ? t.getToAccount().getAccountNumber() : null);
        r.setAmount(t.getAmount());
        r.setType(t.getType());
        r.setStatus(t.getStatus());
        r.setDescription(t.getDescription());
        r.setBalanceAfter(t.getBalanceAfter());
        r.setFlagged(t.isFlagged());
        r.setTransactionDate(t.getTransactionDate());
        return r;
    }
}
