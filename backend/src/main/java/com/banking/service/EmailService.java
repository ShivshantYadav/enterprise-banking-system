package com.banking.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Async
    public void sendOtpEmail(String to, String otp, String name) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setTo(to);
            helper.setSubject("SecureBank - OTP Verification");
            helper.setText(buildOtpEmail(name, otp), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            log.error("Failed to send OTP email to {}: {}", to, e.getMessage());
        }
    }

    @Async
    public void sendTransactionAlert(String to, String name, String txnId, String amount, String type) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setTo(to);
            helper.setSubject("SecureBank - Transaction Alert");
            helper.setText(buildTransactionEmail(name, txnId, amount, type), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            log.error("Failed to send transaction email: {}", e.getMessage());
        }
    }

    private String buildOtpEmail(String name, String otp) {
        return """
            <html><body style="font-family:Arial,sans-serif;background:#f5f5f5;padding:20px">
            <div style="max-width:600px;margin:auto;background:white;border-radius:10px;padding:30px">
            <h2 style="color:#1a237e">SecureBank - OTP Verification</h2>
            <p>Dear %s,</p>
            <p>Your One-Time Password (OTP) for login verification is:</p>
            <div style="background:#e8eaf6;padding:20px;text-align:center;border-radius:8px;margin:20px 0">
            <h1 style="color:#1a237e;font-size:36px;letter-spacing:8px;margin:0">%s</h1>
            </div>
            <p>This OTP is valid for <strong>5 minutes</strong>. Do not share it with anyone.</p>
            <p style="color:#666;font-size:12px">If you did not request this OTP, please contact us immediately.</p>
            <hr><p style="color:#999;font-size:11px">SecureBank - Your Trusted Banking Partner</p>
            </div></body></html>
            """.formatted(name, otp);
    }

    private String buildTransactionEmail(String name, String txnId, String amount, String type) {
        return """
            <html><body style="font-family:Arial,sans-serif;background:#f5f5f5;padding:20px">
            <div style="max-width:600px;margin:auto;background:white;border-radius:10px;padding:30px">
            <h2 style="color:#1a237e">Transaction Alert</h2>
            <p>Dear %s,</p>
            <p>A <strong>%s</strong> transaction of <strong>₹%s</strong> has been processed on your account.</p>
            <p>Transaction ID: <strong>%s</strong></p>
            <p>If you did not authorize this transaction, please contact us immediately.</p>
            <hr><p style="color:#999;font-size:11px">SecureBank - Your Trusted Banking Partner</p>
            </div></body></html>
            """.formatted(name, type, amount, txnId);
    }
}
