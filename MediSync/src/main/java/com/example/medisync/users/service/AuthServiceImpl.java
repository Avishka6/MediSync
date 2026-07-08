package com.example.medisync.users.service;


import com.example.medisync.doctor.entity.Doctor;
import com.example.medisync.doctor.repo.DoctorRepo;
import com.example.medisync.exceptions.BadRequestException;
import com.example.medisync.exceptions.NotFoundException;
import com.example.medisync.notification.dto.NotificationDTO;
import com.example.medisync.notification.service.NotificationService;
import com.example.medisync.patient.entity.Patient;
import com.example.medisync.patient.repo.PatientRepo;
import com.example.medisync.res.Response;
import com.example.medisync.role.entity.Role;
import com.example.medisync.role.repo.RoleRepo;
import com.example.medisync.security.JwtService;
import com.example.medisync.users.dto.LoginRequest;
import com.example.medisync.users.dto.LoginResponse;
import com.example.medisync.users.dto.RegistrationRequest;
import com.example.medisync.users.dto.ResetPasswordRequest;
import com.example.medisync.users.entity.PasswordResetCode;
import com.example.medisync.users.entity.User;
import com.example.medisync.users.repo.PasswordResetRepo;
import com.example.medisync.users.repo.UserRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;


@Service
@Slf4j
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService{

    private final UserRepo userRepo;
    private final RoleRepo roleRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;

    private final PatientRepo patientRepo;
    private final DoctorRepo doctorRepo;

    private final PasswordResetRepo passwordResetRepo;
    private final CodeGenerator codeGenerator;



    @Value("${password.reset.link}")
    private String resetLink;

    @Value("${login.link}")
    private String loginLink;



    @Override
    public Response<String> register(RegistrationRequest request) {
        /// 1. Check if user already exists
        if (userRepo.findByEmail(request.getEmail()).isPresent()) {
            throw new BadRequestException("User with email already exists");
        }

        // Determine the roles to assign. Default to PATIENT if none are provided.
        List<String> requestedRoleNames = (request.getRoles() != null && !request.getRoles().isEmpty())
                ? request.getRoles().stream().map(String::toUpperCase).toList()
                : List.of("PATIENT");


        boolean isDoctor = requestedRoleNames.contains("DOCTOR");

        if (isDoctor && (request.getLicenseNumber() == null || request.getLicenseNumber().isBlank())) {
            throw new BadRequestException("License number required to register a doctor.");
        }

        /// 2. Load and validate roles from the database
        List<Role> roles = requestedRoleNames.stream()
                .map(roleRepo::findByName)
                .flatMap(Optional::stream)
                .toList();


        if (roles.isEmpty()) {
            throw new NotFoundException("Registration failed: Requested roles were not found in the database.");
        }
        /// 3. Create and save new user entity
        User newUser = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .name(request.getName())
                .roles(roles)
                .build();

        User savedUser = userRepo.save(newUser);

        log.info("New user registered: {} with {} roles.", savedUser.getEmail(), roles.size());


        /// 4. Process Profile Creation


        for (Role role : roles) {
            String roleName = role.getName();

            switch (roleName) {
                case "PATIENT":
                    createPatientProfile(savedUser);
                    log.info("Patient profile created: {}", savedUser.getEmail());
                    break;

                case "DOCTOR":
                    createDoctorProfile(request, savedUser);
                    log.info("Doctor profile created: {}", savedUser.getEmail());
                    break;

                case "ADMIN":
                    log.info("Admin role assigned to user: {}", savedUser.getEmail());
                    break;

                default:
                    log.warn("Assigned role '{}' has no corresponding profile creation logic.", roleName);
                    break;
            }
        }

        /// 5. Send welcome email out
        sendRegistrationEmail(request, savedUser);

        // 6. Return success response
        return Response.<String>builder()
                .statusCode(200)
                .message("Registration successful. A welcome email has been sent to you.")
                .data(savedUser.getEmail())
                .build();


    }

    @Override
    public Response<LoginResponse> login(LoginRequest loginRequest) {

        String email = loginRequest.getEmail();
        String password = loginRequest.getPassword();


        User user = userRepo.findByEmail(email).orElseThrow(() -> new NotFoundException("Email Not Found"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new BadRequestException("Password doesn't match");
        }

        String token = jwtService.generateToken(user.getEmail());

        LoginResponse loginResponse = LoginResponse.builder()
                .roles(user.getRoles().stream().map(Role::getName).toList())
                .token(token)
                .build();

        return Response.<LoginResponse>builder()
                .statusCode(200)
                .message("Login Successful")
                .data(loginResponse)
                .build();

    }

    @Override
    public Response<?> forgetPassword(String email) {

        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User Not Found"));

        passwordResetRepo.deleteByUserId(user.getId());

        String code = codeGenerator.generateUniqueCode();

        PasswordResetCode resetCode = PasswordResetCode.builder()
                .user(user)
                .code(code)
                .expiryDate(calculateExpiryDate())
                .used(false)
                .build();

        passwordResetRepo.save(resetCode);

        //send email reset link out
        String passwordResetHtml = buildPasswordResetEmail(user.getName(), resetLink + code);
        NotificationDTO passwordResetEmail = NotificationDTO.builder()
                .recipient(user.getEmail())
                .subject("Password Reset Code")
                .message(passwordResetHtml)
                .build();

        notificationService.sendEmail(passwordResetEmail, user);

        return Response.builder()
                .statusCode(200)
                .message("Password reset code sent to your email")
                .build();
    }

    @Override
    public Response<?> updatePasswordViaResetCode(ResetPasswordRequest resetPasswordRequest) {

        String code = resetPasswordRequest.getCode();
        String newPassword = resetPasswordRequest.getNewPassword();

        log.info("CODE IS: " + code);
        log.info("NEW PASSWORD IS: " + newPassword);


        // Find and validate code
        PasswordResetCode resetCode = passwordResetRepo.findByCode(code)
                .orElseThrow(() -> new BadRequestException("Invalid reset code"));

        // Check expiration first
        if (resetCode.getExpiryDate().isBefore(LocalDateTime.now())) {
            passwordResetRepo.delete(resetCode); // Clean up expired code
            throw new BadRequestException("Reset code has expired");
        }

        //update the password
        User user = resetCode.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepo.save(user);

        // Delete the code immediately after successful use
        passwordResetRepo.delete(resetCode);


        // Send password confirmation email
        String passwordUpdateHtml = buildPasswordUpdateConfirmationEmail(user.getName());
        NotificationDTO passwordResetEmail = NotificationDTO.builder()
                .recipient(user.getEmail())
                .subject("Password Updated Successfully")
                .message(passwordUpdateHtml)
                .build();

        notificationService.sendEmail(passwordResetEmail, user);

        return Response.builder()
                .statusCode(HttpStatus.OK.value())
                .message("Password updated successfully")
                .build();

    }



    private void createPatientProfile( User user){

        Patient patient = Patient.builder()
                .user(user)
                .build();
        patientRepo.save(patient);
        log.info("Patient profile created");

    }

    private void createDoctorProfile(RegistrationRequest request, User user){

        Doctor doctor = Doctor.builder()
                .specialization(request.getSpecialization())
                .licenseNumber(request.getLicenseNumber())
                .user(user)
                .build();

        doctorRepo.save(doctor);

        log.info("Doctor profile created");
    }

    private void sendRegistrationEmail(RegistrationRequest request, User user){
        String welcomeHtml = buildWelcomeEmail(request.getName(), loginLink);
        NotificationDTO welcomeEmail = NotificationDTO.builder()
                .recipient(user.getEmail())
                .subject("Welcome to MediSync Health!")
                .message(welcomeHtml)
                .build();

        notificationService.sendEmail(welcomeEmail, user);
    }

    private String buildWelcomeEmail(String name, String loginLink) {
        return "<html><body style='font-family:Inter,Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;'>" +
               "<div style='max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.05);'>" +
               "<div style='background:#0d9488;color:#fff;padding:20px;text-align:center;'><h1>Welcome to MediSync Health!</h1></div>" +
               "<div style='padding:30px;line-height:1.6;color:#333;'>" +
               "<p>Hello <strong>" + name + "</strong>,</p>" +
               "<p>Thank you for registering! You are now part of our trusted telemedicine platform, connecting you with specialist doctors for convenient online consultations.</p>" +
               "<p>You can log in now to complete your profile and book your first appointment.</p>" +
               "<div style='text-align:center;margin:25px 0;'><a href='" + loginLink + "' style='display:inline-block;padding:12px 25px;background:#0d9488;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;'>Go to Login</a></div>" +
               "<p>We are here to help you manage your health with ease.</p>" +
               "<p>The MediSync Health Team</p></div>" +
               "<div style='background:#eee;color:#666;padding:20px;text-align:center;font-size:0.9em;border-top:1px solid #ddd;'>&copy; 2026 MediSync Health. All rights reserved.</div>" +
               "</div></body></html>";
    }

    private String buildPasswordResetEmail(String name, String resetLink) {
        return "<html><body style='font-family:Inter,Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;'>" +
               "<div style='max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.05);'>" +
               "<div style='background:#2563eb;color:#fff;padding:20px;text-align:center;'><h2>MediSync Health</h2></div>" +
               "<div style='padding:30px;line-height:1.6;color:#333;'>" +
               "<p>Hello <strong>" + name + "</strong>,</p>" +
               "<p>We received a request to reset the password for your MediSync Health account. If you initiated this request, please click the button below to proceed.</p>" +
               "<div style='text-align:center;margin:25px 0;'><a href='" + resetLink + "' style='display:inline-block;padding:12px 25px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;'>Reset Your Password</a></div>" +
               "<p>If you didn't request a password reset, you can safely ignore this email.</p>" +
               "<p>This link will expire in 5 hours.</p>" +
               "<p>Best regards,<br>The MediSync Health Team</p></div>" +
               "<div style='background:#eee;color:#666;padding:20px;text-align:center;font-size:0.9em;border-top:1px solid #ddd;'>&copy; 2026 MediSync Health. All rights reserved.</div>" +
               "</div></body></html>";
    }

    private String buildPasswordUpdateConfirmationEmail(String name) {
        return "<html><body style='font-family:Inter,Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;'>" +
               "<div style='max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.05);'>" +
               "<div style='background:#10b981;color:#fff;padding:20px;text-align:center;'><h2>Password Successfully Updated</h2></div>" +
               "<div style='padding:30px;line-height:1.6;color:#333;'>" +
               "<p>Hello <strong>" + name + "</strong>,</p>" +
               "<p>This email confirms that the password for your MediSync Health account has been successfully updated.</p>" +
               "<p>If you performed this action, you can safely ignore this email.</p>" +
               "<p>If you did not make this change, please contact our support team immediately.</p>" +
               "<p>Thank you for using MediSync Health.</p>" +
               "<p>Best regards,<br>The MediSync Health Team</p></div>" +
               "<div style='background:#eee;color:#666;padding:20px;text-align:center;font-size:0.9em;border-top:1px solid #ddd;'>&copy; 2026 MediSync Health. All rights reserved.</div>" +
               "</div></body></html>";
    }


    private LocalDateTime calculateExpiryDate() {
        return LocalDateTime.now().plusHours(5);
    }

}
