package com.banking.dto;

import com.banking.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

// ========== AUTH DTOs ==========

public class AuthDTOs {

    @Data
    public static class RegisterRequest {
        @NotBlank private String fullName;
        @Email @NotBlank private String email;
        @Pattern(regexp = "^[6-9]\\d{9}$") private String phone;
        @Size(min = 8) @NotBlank private String password;
        private String address;
        private String panNumber;
        private String accountType;
    }

    @Data
    public static class LoginRequest {
        @NotBlank private String email;
        @NotBlank private String password;
    }

    @Data
    public static class OtpVerifyRequest {
        @NotBlank private String email;
        @NotBlank private String otp;
    }

    @Data
    public static class AuthResponse {
        private String token;
        private String refreshToken;
        private String email;
        private String fullName;
        private Role role;
        private boolean otpRequired;
        private String message;
        // For test/dev accounts that have no real email — OTP is returned in response
        private String devOtp;
        private boolean devMode;

        public static AuthResponse ofOtpRequired(String email) {
            AuthResponse r = new AuthResponse();
            r.email = email;
            r.otpRequired = true;
            r.message = "OTP sent to your email";
            return r;
        }

        public static AuthResponse ofOtpRequiredDev(String email, String otp) {
            AuthResponse r = new AuthResponse();
            r.email = email;
            r.otpRequired = true;
            r.devOtp = otp;
            r.devMode = true;
            r.message = "[TEST MODE] No real email — OTP shown below";
            return r;
        }

        public static AuthResponse ofSuccess(String token, String refresh, String email, String name, Role role) {
            AuthResponse r = new AuthResponse();
            r.token = token;
            r.refreshToken = refresh;
            r.email = email;
            r.fullName = name;
            r.role = role;
            r.otpRequired = false;
            r.message = "Login successful";
            return r;
        }
    }

    @Data
    public static class RegisterResponse {
        private String email;
        private boolean otpRequired;
        private String message;
    }

    @Data
    public static class ChangePasswordRequest {
        @NotBlank private String oldPassword;
        @Size(min = 8) @NotBlank private String newPassword;
    }
}
