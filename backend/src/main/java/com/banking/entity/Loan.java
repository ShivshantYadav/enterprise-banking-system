package com.banking.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "loans")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Loan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String loanType;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(precision = 15, scale = 2)
    private BigDecimal outstandingAmount;

    @Column(nullable = false)
    private int tenureMonths;

    @Column(nullable = false)
    private double interestRate;

    @Column(precision = 10, scale = 2)
    private BigDecimal emiAmount;

    @Column(nullable = false)
    @Builder.Default
    private String status = "PENDING"; // PENDING, APPROVED, REJECTED, ACTIVE, CLOSED

    private String purpose;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDateTime appliedAt;
    private LocalDateTime approvedAt;
    private Long approvedBy;

    @PrePersist
    protected void onCreate() { appliedAt = LocalDateTime.now(); }
}
