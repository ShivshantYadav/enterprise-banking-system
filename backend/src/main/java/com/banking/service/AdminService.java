package com.banking.service;

import com.banking.entity.Account;
import com.banking.entity.Transaction;
import com.banking.entity.User;
import com.banking.repository.AccountRepository;
import com.banking.repository.LoanRepository;
import com.banking.repository.TransactionRepository;
import com.banking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final LoanRepository loanRepository;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("activeUsers", userRepository.countByEnabledTrue());
        stats.put("totalAccounts", accountRepository.count());
        stats.put("pendingApprovals", accountRepository.findByApprovedFalse().size());
        stats.put("totalTransactions", transactionRepository.count());
        stats.put("flaggedTransactions", transactionRepository.findByFlaggedTrue().size());
        stats.put("pendingLoans", loanRepository.countByStatus("PENDING"));
        stats.put("pendingKyc", userRepository.countByKycVerifiedFalseAndEnabledTrue());
        return stats;
    }

    @Transactional(readOnly = true)
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public String approveAccount(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        account.setApproved(true);
        accountRepository.save(account);
        notificationService.createNotification(account.getUser(),
                "Account Approved", "Your account has been approved!", "SYSTEM");
        return "Account approved successfully";
    }

    @Transactional
    public String toggleUserBlock(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setAccountNonLocked(!user.isAccountNonLocked());
        userRepository.save(user);
        String status = user.isAccountNonLocked() ? "unblocked" : "blocked";
        notificationService.createNotification(user, "Account Status Changed",
                "Your account has been " + status, "SECURITY");
        return "User " + status + " successfully";
    }

    @Transactional
    public String verifyKyc(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setKycVerified(true);
        userRepository.save(user);
        notificationService.createNotification(user, "KYC Verified",
                "Your KYC has been verified successfully!", "SYSTEM");
        return "KYC verified";
    }

    @Transactional(readOnly = true)
    public List<Account> getPendingAccounts() {
        return accountRepository.findByApprovedFalse();
    }

    @Transactional(readOnly = true)
    public List<Transaction> getFlaggedTransactions() {
        return transactionRepository.findByFlaggedTrue();
    }

    @Transactional(readOnly = true)
    public List<Transaction> getRecentTransactions() {
        return transactionRepository.findRecentTransactions(PageRequest.of(0, 20));
    }
}
