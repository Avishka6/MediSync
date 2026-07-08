package com.example.medisync.notification.service;

import com.example.medisync.notification.dto.NotificationDTO;
import com.example.medisync.users.entity.User;

public interface NotificationService {
    void sendEmail(NotificationDTO notificationDTO, User user);
}
