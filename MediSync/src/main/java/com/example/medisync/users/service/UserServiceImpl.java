package com.example.medisync.users.service;

import com.example.medisync.exceptions.BadRequestException;
import com.example.medisync.exceptions.NotFoundException;
import com.example.medisync.notification.dto.NotificationDTO;
import com.example.medisync.notification.service.NotificationService;
import com.example.medisync.res.Response;
import com.example.medisync.users.dto.UpdatePasswordRequest;
import com.example.medisync.users.dto.UserDTO;
import com.example.medisync.users.entity.User;
import com.example.medisync.users.repo.UserRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserRepo userRepo;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;

//    private final String uploadDir = "uploads/profile-pictures/"; //backend location for saving images

    private final String uploadDir = "../MediSync-react/public/profile-picture/"; //frontend location for saving images


    @Override
    public User getCurrentUser() {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null) {
            throw new NotFoundException("User is not authenticated");
        }
        String email = authentication.getName();

        return userRepo.findByEmail(email).orElseThrow(() -> new NotFoundException("User Not Found"));

    }

    @Override
    public Response<UserDTO> getMyUserDetails() {

        User user = getCurrentUser();

        UserDTO userDTO = modelMapper.map(user, UserDTO.class);

        return Response.<UserDTO>builder()
                .statusCode(200)
                .message("User details retrieved successfully.")
                .data(userDTO)
                .build();

    }

    @Override
    public Response<UserDTO> getUserById(Long userId) {

        User user = userRepo.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found with ID: " + userId));

        UserDTO userDTO = modelMapper.map(user, UserDTO.class);

        return Response.<UserDTO>builder()
                .statusCode(200)
                .message("User details retrieved successfully.")
                .data(userDTO)
                .build();
    }

    @Override
    public Response<List<UserDTO>> getAllUsers() {

        List<UserDTO> userDTOS = userRepo.findAll().stream()
                .map(user -> modelMapper.map(user, UserDTO.class))
                .toList();


        return Response.<List<UserDTO>>builder()
                .statusCode(200)
                .message("All users retrieved successfully.")
                .data(userDTOS)
                .build();
    }

    @Override
    public Response<?> updatePassword(UpdatePasswordRequest updatePasswordRequest) {

        User user = getCurrentUser();

        String newPassword = updatePasswordRequest.getNewPassword();
        String oldPassword = updatePasswordRequest.getOldPassword();


        if (oldPassword == null || newPassword == null) {
            throw new BadRequestException("Old and New Password Required");
        }
        // Validate the old password.
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BadRequestException("Old Password not Correct");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepo.save(user);

        // Send password change confirmation email.
        String passwordChangeHtml = buildPasswordChangeEmail(user.getName());
        NotificationDTO notificationDTO = NotificationDTO.builder()
                .recipient(user.getEmail())
                .subject("Your Password Was Successfully Changed")
                .message(passwordChangeHtml)
                .build();
        notificationService.sendEmail(notificationDTO, user);

        return Response.builder()
                .statusCode(200)
                .message("Password Changed Successfully")
                .build();

    }

    @Override
    public Response<?> uploadProfilePicture(MultipartFile file) {
        User user = getCurrentUser();

        try {
            Path uploadPath = Paths.get(uploadDir);

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            if (user.getProfilePictureUrl() != null && !user.getProfilePictureUrl().isEmpty()) {
                Path oldFile = Paths.get(user.getProfilePictureUrl());
                if (Files.exists(oldFile)) {
                    Files.delete(oldFile);
                }
            }

            // Generate a unique file name to avoid conflicts
            String originalFileName = file.getOriginalFilename();
            String fileExtension = "";
            if (originalFileName != null && originalFileName.contains(".")) {
                fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            }

            String newFileName = UUID.randomUUID() + fileExtension;
            Path filePath = uploadPath.resolve(newFileName);

            Files.copy(file.getInputStream(), filePath);

//            String fileUrl = uploadDir + newFileName;
            String fileUrl = "/profile-picture/" + newFileName;


            user.setProfilePictureUrl(fileUrl);
            userRepo.save(user);

            return Response.builder()
                    .statusCode(HttpStatus.OK.value())
                    .message("Profile picture uploaded successfully.")
                    .data(fileUrl)
                    .build();

        } catch (IOException e) {
            throw new RuntimeException(e.getMessage());
        }
    }

    private String buildPasswordChangeEmail(String name) {
        return "<html><body style='font-family:Inter,Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;'>" +
               "<div style='max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.05);'>" +
               "<div style='background:#ef4444;color:#fff;padding:20px;text-align:center;'><h2>Security Alert</h2></div>" +
               "<div style='padding:30px;line-height:1.6;color:#333;'>" +
               "<p>Dear <strong>" + name + "</strong>,</p>" +
               "<p>This is a security notification to inform you that your password for your MediSync Health account was recently changed.</p>" +
               "<p>If you performed this action, you can disregard this message.</p>" +
               "<p><strong>If you did NOT authorize this change, please contact our security team immediately</strong> to secure your account.</p>" +
               "<p>Thank you for helping us keep your account safe.</p>" +
               "<p>The MediSync Health Security Team</p></div>" +
               "<div style='background:#eee;color:#666;padding:20px;text-align:center;font-size:0.9em;border-top:1px solid #ddd;'>&copy; 2026 MediSync Health. All rights reserved.</div>" +
               "</div></body></html>";
    }
}
