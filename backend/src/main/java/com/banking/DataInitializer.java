package com.banking;

import com.banking.entity.User;
import com.banking.enums.Role;
import com.banking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds the database with default admin, manager, and customer accounts on startup.
 * Uses Spring's PasswordEncoder so hashes are always correct — no hardcoded BCrypt strings.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        createUserIfNotExists(
                "System Admin",
                "admin@bank.com",
                "9000000001",
                "Admin@123",
                Role.ADMIN
        );

        createUserIfNotExists(
                "Branch Manager",
                "manager@bank.com",
                "9000000002",
                "Manager@123",
                Role.MANAGER
        );

        createUserIfNotExists(
                "Rahul Sharma",
                "customer@bank.com",
                "9000000003",
                "Customer@123",
                Role.CUSTOMER
        );
    }

    private void createUserIfNotExists(String fullName, String email,
                                        String phone, String rawPassword, Role role) {
        if (userRepository.existsByEmail(email)) {
            // User already exists — update the password to ensure it is correct
            userRepository.findByEmail(email).ifPresent(user -> {
                if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
                    user.setPassword(passwordEncoder.encode(rawPassword));
                    user.setEnabled(true);
                    user.setAccountNonLocked(true);
                    user.setKycVerified(true);
                    userRepository.save(user);
                    log.info("[DataInitializer] Fixed password hash for: {}", email);
                }
            });
            return;
        }

        User user = User.builder()
                .fullName(fullName)
                .email(email)
                .phone(phone)
                .password(passwordEncoder.encode(rawPassword))
                .role(role)
                .enabled(true)          // pre-enabled — no email OTP needed for seed accounts
                .accountNonLocked(true)
                .kycVerified(true)
                .failedLoginAttempts(0)
                .build();

        userRepository.save(user);
        log.info("[DataInitializer] Created {} account: {}", role, email);
    }
}
