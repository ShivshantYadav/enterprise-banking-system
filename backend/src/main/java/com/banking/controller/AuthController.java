package com.banking.controller;

import com.banking.dto.ApiResponse;
import com.banking.dto.AuthDTOs.*;
import com.banking.dto.AuthDTOs.RegisterResponse;
import com.banking.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<RegisterResponse>> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(ApiResponse.success(authService.register(request)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {
        String ip = httpRequest.getRemoteAddr();
        return ResponseEntity.ok(ApiResponse.success(authService.login(request, ip)));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<AuthResponse>> verifyOtp(
            @Valid @RequestBody OtpVerifyRequest request,
            HttpServletRequest httpRequest) {
        return ResponseEntity.ok(ApiResponse.success(authService.verifyOtp(request, httpRequest.getRemoteAddr())));
    }

    /**
     * Verify OTP after registration (email verification only, does NOT log in)
     */
    @PostMapping("/verify-register-otp")
    public ResponseEntity<ApiResponse<String>> verifyRegisterOtp(
            @Valid @RequestBody OtpVerifyRequest request) {
        return ResponseEntity.ok(ApiResponse.success(authService.verifyRegisterOtp(request)));
    }
}
