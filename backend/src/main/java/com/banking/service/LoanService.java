package com.banking.service;

import com.banking.entity.Loan;
import com.banking.entity.User;
import com.banking.exception.BankingException;
import com.banking.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class LoanService {

    private final LoanRepository loanRepository;
    private final NotificationService notificationService;

    @Transactional
    public Loan applyLoan(User user, String loanType, BigDecimal amount, int tenureMonths,
                          double interestRate, String purpose) {
        BigDecimal emi = calculateEmi(amount, interestRate, tenureMonths);

        Loan loan = Loan.builder()
                .user(user)
                .loanType(loanType)
                .amount(amount)
                .outstandingAmount(amount)
                .tenureMonths(tenureMonths)
                .interestRate(interestRate)
                .emiAmount(emi)
                .purpose(purpose)
                .status("PENDING")
                .build();
        loanRepository.save(loan);

        notificationService.createNotification(user, "Loan Application Submitted",
                "Your " + loanType + " loan application is under review.", "LOAN");
        return loan;
    }

    @Transactional
    public Loan approveLoan(Long loanId, Long managerId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new BankingException("Loan not found"));
        loan.setStatus("APPROVED");
        loan.setApprovedBy(managerId);
        loan.setApprovedAt(java.time.LocalDateTime.now());
        loan.setStartDate(LocalDate.now());
        loan.setEndDate(LocalDate.now().plusMonths(loan.getTenureMonths()));
        loanRepository.save(loan);

        notificationService.createNotification(loan.getUser(), "Loan Approved",
                "Your loan of ₹" + loan.getAmount() + " has been approved!", "LOAN");
        return loan;
    }

    @Transactional
    public Loan rejectLoan(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new BankingException("Loan not found"));
        loan.setStatus("REJECTED");
        loanRepository.save(loan);
        notificationService.createNotification(loan.getUser(), "Loan Rejected",
                "Your loan application has been rejected.", "LOAN");
        return loan;
    }

    @Transactional(readOnly = true)
    public List<Loan> getUserLoans(User user) {
        return loanRepository.findByUser(user);
    }

    @Transactional(readOnly = true)
    public List<Loan> getPendingLoans() {
        return loanRepository.findByStatus("PENDING");
    }

    public BigDecimal calculateEmi(BigDecimal principal, double annualRate, int tenureMonths) {
        if (annualRate == 0) return principal.divide(BigDecimal.valueOf(tenureMonths), 2, RoundingMode.HALF_UP);
        double r = annualRate / (12 * 100);
        double emi = principal.doubleValue() * r * Math.pow(1 + r, tenureMonths)
                / (Math.pow(1 + r, tenureMonths) - 1);
        return BigDecimal.valueOf(emi).setScale(2, RoundingMode.HALF_UP);
    }

    public Map<String, Object> calculateEmiPreview(BigDecimal principal, double rate, int months) {
        BigDecimal emi = calculateEmi(principal, rate, months);
        BigDecimal totalPayable = emi.multiply(BigDecimal.valueOf(months));
        BigDecimal totalInterest = totalPayable.subtract(principal);
        return Map.of("emi", emi, "totalPayable", totalPayable, "totalInterest", totalInterest);
    }
}
