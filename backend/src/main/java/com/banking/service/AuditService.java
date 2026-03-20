package com.banking.service;

import com.banking.entity.AuditLog;
import com.banking.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {
    private final AuditLogRepository auditLogRepository;

    @Async
    public void log(Long userId, String email, String action, String details, String ip, boolean success) {
        AuditLog log = AuditLog.builder()
                .userId(userId)
                .userEmail(email)
                .action(action)
                .details(details)
                .ipAddress(ip)
                .success(success)
                .build();
        auditLogRepository.save(log);
    }
}
