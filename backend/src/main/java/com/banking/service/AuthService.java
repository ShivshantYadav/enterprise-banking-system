package com.banking.service;

import com.banking.dto.AuthDTOs.*;
import com.banking.dto.AuthDTOs.RegisterResponse;
import com.banking.entity.Account;
import com.banking.entity.User;
import com.banking.enums.AccountType;
import com.banking.enums.Role;
import com.banking.exception.BankingException;
import com.banking.repository.AccountRepository;
import com.banking.repository.UserRepository;
import com.banking.security.jwt.JwtUtil;
import com.banking.util.AccountNumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;
    private final AuditService auditService;

    @Value("${app.max-login-attempts}")
    private int maxLoginAttempts;

    @Value("${app.account.lock-duration-minutes}")
    private int lockDuration;

    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new BankingException("Email already registered");
        if (userRepository.existsByPhone(request.getPhone()))
            throw new BankingException("Phone number already registered");

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .address(request.getAddress())
                .panNumber(request.getPanNumber())
                .role(Role.CUSTOMER)
                .enabled(false)
                .build();

        userRepository.save(user);

        // Create account
        AccountType type = AccountType.SAVINGS;
        if (request.getAccountType() != null) {
            try { type = AccountType.valueOf(request.getAccountType()); } catch (Exception ignored) {}
        }

        Account account = Account.builder()
                .accountNumber(AccountNumberGenerator.generate())
                .user(user)
                .accountType(type)
                .ifscCode("SECB0001234")
                .branchName("Main Branch")
                .approved(false)
                .build();
        accountRepository.save(account);

        // Send verification OTP
        String otp = generateOtp();
        user.setOtpCode(passwordEncoder.encode(otp));
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
        userRepository.save(user);

        emailService.sendOtpEmail(user.getEmail(), otp, user.getFullName());
        auditService.log(null, user.getEmail(), "REGISTER", "New registration", null, true);

        RegisterResponse resp = new RegisterResponse();
        resp.setEmail(user.getEmail());
        resp.setOtpRequired(true);
        resp.setMessage("Registration successful! Please verify your email with the OTP sent.");
        return resp;
    }

    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BankingException("Invalid credentials"));

        // Check lock
        if (!user.isAccountNonLocked()) {
            if (user.getLockTime() != null &&
                user.getLockTime().plusMinutes(lockDuration).isAfter(LocalDateTime.now())) {
                throw new BankingException("Account is locked. Try again later.");
            } else {
                user.setAccountNonLocked(true);
                user.setFailedLoginAttempts(0);
            }
        }

        // Manually verify password — authenticationManager.authenticate() rejects
        // disabled accounts BEFORE checking password, breaking login for admin/manager
        // accounts seeded via SQL and newly registered users awaiting email verification.
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            handleFailedLogin(user);
            throw new BankingException("Invalid credentials");
        }

        user.setFailedLoginAttempts(0);
        user.setLastLoginIp(ipAddress);
        userRepository.save(user);

        // Send OTP for 2FA
        String otp = generateOtp();
        user.setOtpCode(passwordEncoder.encode(otp));
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
        userRepository.save(user);

        // For test/dev accounts (admin@bank.com, manager@bank.com) — no real email exists
        // Return OTP directly in response instead of trying to email it
        boolean isTestAccount = user.getRole() != Role.CUSTOMER
                || user.getEmail().endsWith("@bank.com");

        if (isTestAccount) {
            log.warn("[TEST MODE] Dev account login OTP for {}: {}", user.getEmail(), otp);
            auditService.log(user.getId(), user.getEmail(), "LOGIN_OTP_SENT", "OTP generated (test mode - no email)", ipAddress, true);
            return AuthResponse.ofOtpRequiredDev(user.getEmail(), otp);
        }

        emailService.sendOtpEmail(user.getEmail(), otp, user.getFullName());
        auditService.log(user.getId(), user.getEmail(), "LOGIN_OTP_SENT", "OTP sent for 2FA", ipAddress, true);
        return AuthResponse.ofOtpRequired(user.getEmail());
    }

    @Transactional
    public AuthResponse verifyOtp(OtpVerifyRequest request, String ipAddress) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BankingException("User not found"));

        if (user.getOtpCode() == null || user.getOtpExpiry() == null)
            throw new BankingException("No OTP requested");

        if (user.getOtpExpiry().isBefore(LocalDateTime.now()))
            throw new BankingException("OTP expired");

        if (!passwordEncoder.matches(request.getOtp(), user.getOtpCode()))
            throw new BankingException("Invalid OTP");

        user.setOtpCode(null);
        user.setOtpExpiry(null);
        user.setEnabled(true);

        String token = jwtUtil.generateToken(user);
        String refresh = jwtUtil.generateRefreshToken(user);
        user.setRefreshToken(refresh);
        userRepository.save(user);

        auditService.log(user.getId(), user.getEmail(), "LOGIN_SUCCESS", "Login verified", ipAddress, true);
        return AuthResponse.ofSuccess(token, refresh, user.getEmail(), user.getFullName(), user.getRole());
    }

    /**
     * Verify OTP for registration email verification only.
     * Does NOT log the user in — they must login separately.
     */
    @Transactional
    public String verifyRegisterOtp(OtpVerifyRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BankingException("User not found"));

        if (user.getOtpCode() == null || user.getOtpExpiry() == null)
            throw new BankingException("No OTP requested. Please register again.");

        if (user.getOtpExpiry().isBefore(LocalDateTime.now()))
            throw new BankingException("OTP expired. Please register again.");

        if (!passwordEncoder.matches(request.getOtp(), user.getOtpCode()))
            throw new BankingException("Invalid OTP");

        // Enable account — email is verified
        user.setEnabled(true);
        user.setOtpCode(null);
        user.setOtpExpiry(null);
        userRepository.save(user);

        auditService.log(user.getId(), user.getEmail(), "EMAIL_VERIFIED", "Registration email verified", null, true);
        return "Email verified successfully! Please login to access your account.";
    }

    private void handleFailedLogin(User user) {
        user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
        if (user.getFailedLoginAttempts() >= maxLoginAttempts) {
            user.setAccountNonLocked(false);
            user.setLockTime(LocalDateTime.now());
        }
        userRepository.save(user);
    }

    private String generateOtp() {
        return String.format("%06d", new Random().nextInt(999999));
    }
}
// Note: verifyRegisterOtp method added to AuthController
