package com.example.medisync.appointment.service;


import com.example.medisync.appointment.dto.AppointmentDTO;
import com.example.medisync.appointment.entity.Appointment;
import com.example.medisync.appointment.repo.AppointmentRepo;
import com.example.medisync.doctor.entity.Doctor;
import com.example.medisync.doctor.repo.DoctorRepo;
import com.example.medisync.enums.AppointmentStatus;
import com.example.medisync.exceptions.BadRequestException;
import com.example.medisync.exceptions.NotFoundException;
import com.example.medisync.notification.dto.NotificationDTO;
import com.example.medisync.notification.service.NotificationService;
import com.example.medisync.patient.entity.Patient;
import com.example.medisync.patient.repo.PatientRepo;
import com.example.medisync.res.Response;
import com.example.medisync.users.entity.User;
import com.example.medisync.users.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentServiceImpl implements AppointmentService {

    private final AppointmentRepo appointmentRepo;
    private final PatientRepo patientRepo;
    private final DoctorRepo doctorRepo;
    private final UserService userService;
    private final ModelMapper modelMapper;
    private final NotificationService notificationService;


    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("EEEE, MMM dd, yyyy 'at' hh:mm a");


    @Override
    public Response<AppointmentDTO> bookAppointment(AppointmentDTO appointmentDTO) {

        User currentUser = userService.getCurrentUser();

        // 1. Get the patient initiating the booking
        Patient patient = patientRepo.findByUser(currentUser)
                .orElseThrow(() -> new NotFoundException("Patient profile required for booking."));

        // 2. Get the target doctor
        Doctor doctor = doctorRepo.findById(appointmentDTO.getDoctorId())
                .orElseThrow(() -> new NotFoundException("Doctor not found."));


        // --- START: VALIDATION LOGIC ---
        // Define the proposed time slot and the end time
        LocalDateTime startTime = appointmentDTO.getStartTime();
        LocalDateTime endTime = startTime.plusMinutes(60); // Assuming 60-min slot

        // 3. Basic validation: booking must be at least 1 hour in advance
        if (startTime.isBefore(LocalDateTime.now().plusHours(1))) {
            throw new BadRequestException("Appointments must be booked at least 1 hour in advance.");
        }

        //This code snippet logic used to enforce a mandatory one-hour break (or buffer) for the doctor before a new appointment.
        LocalDateTime checkStart = startTime.minusMinutes(60);


        // We only need to check for existing appointments whose END TIME overlaps with
        // the proposed start time, OR whose START TIME overlaps with the proposed end time.

        List<Appointment> conflicts = appointmentRepo.findConflictingAppointments(
                doctor.getId(),
                checkStart, // Check for conflicts from 1 hour before the proposed start
                endTime
        );

        if (!conflicts.isEmpty()) {
            throw new BadRequestException("Doctor is not available at the requested time. Please check their schedule.");
        }


        // 4a. Generate a unique, random string for the room name.
        //    (Your existing code is good for this)
        String uuid = UUID.randomUUID().toString().replace("-", "");
        String uniqueRoomName = "room-" + uuid.substring(0, 10);


        // 4b. Use the public Jitsi Meet domain with your unique room name
        String meetingLink = "https://meet.jit.si/" + uniqueRoomName;

        log.info("Generated Jitsi meeting link: {}", meetingLink);


        // 5. Build and Save Appointment
        Appointment appointment = Appointment.builder()
                .startTime(appointmentDTO.getStartTime())
                .endTime(appointmentDTO.getStartTime().plusMinutes(60)) // Assuming 60-min slot
                .meetingLink(meetingLink)
                .initialSymptoms(appointmentDTO.getInitialSymptoms())
                .purposeOfConsultation(appointmentDTO.getPurposeOfConsultation())
                .status(AppointmentStatus.SCHEDULED)
                .doctor(doctor)
                .patient(patient)
                .build();

        Appointment savedAppointment = appointmentRepo.save(appointment);

        sendAppointmentConfirmation(savedAppointment);

        return Response.<AppointmentDTO>builder()
                .statusCode(200)
                .message("Appointment booked successfully.")
                .build();


    }


    @Override
    public Response<List<AppointmentDTO>> getMyAppointments() {

        User user = userService.getCurrentUser();

        Long userId = user.getId();

        List<Appointment> appointments;

        // Check for "DOCTOR" role
        boolean isDoctor = user.getRoles().stream()
                .anyMatch(r -> r.getName().equals("DOCTOR"));

        if (isDoctor) {
            // 1. Check for Doctor profile existence (required to throw the correct exception)
            doctorRepo.findByUser(user)
                    .orElseThrow(() -> new NotFoundException("Doctor profile not found."));

            // 2. Efficiently fetch appointments of the Doctor
            appointments = appointmentRepo.findByDoctor_User_IdOrderByIdDesc(userId);

        } else {

            // 1. Check for Patient profile existence
            patientRepo.findByUser(user)
                    .orElseThrow(() -> new NotFoundException("Patient profile not found."));

            // 2. Efficiently fetch appointments using the User ID to navigate Patient relationship
            appointments = appointmentRepo.findByPatient_User_IdOrderByIdDesc(userId);
        }
        // Convert the list of entities to DTOs in a single step
        List<AppointmentDTO> appointmentDTOList = appointments.stream()
                .map(appointment -> modelMapper.map(appointment, AppointmentDTO.class))
                .toList();

        return Response.<List<AppointmentDTO>>builder()
                .statusCode(200)
                .message("Appointments retrieved successfully.")
                .data(appointmentDTOList)
                .build();

    }

    @Override
    public Response<AppointmentDTO> cancelAppointment(Long appointmentId) {

        User user = userService.getCurrentUser();

        Appointment appointment = appointmentRepo.findById(appointmentId)
                .orElseThrow(() -> new NotFoundException("Appointment not found."));


        // Add security check: only the patient or doctor involved can cancel
        boolean isOwner = appointment.getPatient().getUser().getId().equals(user.getId()) ||
                appointment.getDoctor().getUser().getId().equals(user.getId());

        if (!isOwner) {
            throw new BadRequestException("You do not have permission to cancel this appointment.");
        }

        // Update status
        appointment.setStatus(AppointmentStatus.CANCELLED);
        Appointment savedAppointment = appointmentRepo.save(appointment);

        // NOTE: Notification should be sent to the other party (patient/doctor)
        sendAppointmentCancellation(savedAppointment, user);

        return Response.<AppointmentDTO>builder()
                .statusCode(200)
                .message("Appointment cancelled successfully.")
                .build();

    }

    @Override
    public Response<?> completeAppointment(Long appointmentId) {

        // Get the current user (must be the Doctor)
        User currentUser = userService.getCurrentUser();

        // 1. Fetch the appointment
        Appointment appointment = appointmentRepo.findById(appointmentId)
                .orElseThrow(() -> new NotFoundException("Appointment not found with ID: " + appointmentId));

        // Security Check 1: Ensure the current user is the Doctor assigned to this appointment
        if (!appointment.getDoctor().getUser().getId().equals(currentUser.getId())) {
            throw new BadRequestException("Only the assigned doctor can mark this appointment as complete.");
        }

        // 2. Update status and end time
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment.setEndTime(LocalDateTime.now());

        Appointment updatedAppointment = appointmentRepo.save(appointment);

        modelMapper.map(updatedAppointment, AppointmentDTO.class);

        return Response.builder()
                .statusCode(200)
                .message("Appointment successfully marked as completed. You may now proceed to create the consultation notes.")
                .build();

    }

    private void sendAppointmentCancellation(Appointment appointment, User cancelingUser){

        User patientUser = appointment.getPatient().getUser();
        User doctorUser = appointment.getDoctor().getUser();

        // Safety check to ensure the cancellingUser is involved
        boolean isOwner = patientUser.getId().equals(cancelingUser.getId()) || doctorUser.getId().equals(cancelingUser.getId());
        if (!isOwner) {
            log.error("Cancellation initiated by user not associated with appointment. User ID: {}", cancelingUser.getId());
            return;
        }

        String formattedTime = appointment.getStartTime().format(FORMATTER);
        String cancellingPartyName = cancelingUser.getName();
        String doctorName = appointment.getDoctor().getLastName();
        String patientFullName = patientUser.getName();

        // --- 1. Dispatch Email to Doctor ---
        String doctorCancellationHtml = buildAppointmentCancellationEmail(
                doctorUser.getName(), cancellingPartyName, patientFullName, doctorName, formattedTime);

        NotificationDTO doctorNotification = NotificationDTO.builder()
                .recipient(doctorUser.getEmail())
                .subject("MediSync Health: Appointment Cancellation")
                .message(doctorCancellationHtml)
                .build();

        notificationService.sendEmail(doctorNotification, doctorUser);
        log.info("Dispatched cancellation email to Doctor: {}", doctorUser.getEmail());


        // --- 2. Dispatch Email to Patient ---
        String patientCancellationHtml = buildAppointmentCancellationEmail(
                patientUser.getName(), cancellingPartyName, patientFullName, doctorName, formattedTime);

        NotificationDTO patientNotification = NotificationDTO.builder()
                .recipient(patientUser.getEmail())
                .subject("MediSync Health: Appointment CANCELED (ID: " + appointment.getId() + ")")
                .message(patientCancellationHtml)
                .build();

        notificationService.sendEmail(patientNotification, patientUser);
        log.info("Dispatched cancellation email to Patient: {}", patientUser.getEmail());

    }


    private void sendAppointmentConfirmation(Appointment appointment) {

        // --- 1. Prepare Patient Notification ---
        User patientUser = appointment.getPatient().getUser();
        String formattedTime = appointment.getStartTime().format(FORMATTER);
        boolean isVirtual = appointment.getMeetingLink() != null && !appointment.getMeetingLink().isBlank();
        String meetingLink = appointment.getMeetingLink();
        String purposeOfConsultation = appointment.getPurposeOfConsultation();
        String initialSymptoms = appointment.getInitialSymptoms();
        String patientName = patientUser.getName();
        String doctorName = appointment.getDoctor().getUser().getName();

        String patientHtml = buildPatientAppointmentEmail(
                patientName, doctorName, formattedTime, purposeOfConsultation, isVirtual, meetingLink);

        NotificationDTO patientNotification = NotificationDTO.builder()
                .recipient(patientUser.getEmail())
                .subject("MediSync Health: Your Appointment is Confirmed")
                .message(patientHtml)
                .build();

        notificationService.sendEmail(patientNotification, patientUser);
        log.info("Dispatched confirmation email for patient: {}", patientUser.getEmail());


        // --- 2. Prepare Doctor Notification ---
        User doctorUser = appointment.getDoctor().getUser();

        String doctorHtml = buildDoctorAppointmentEmail(
                doctorName, patientName, formattedTime, initialSymptoms, purposeOfConsultation, isVirtual, meetingLink);

        NotificationDTO doctorNotification = NotificationDTO.builder()
                .recipient(doctorUser.getEmail())
                .subject("MediSync Health: New Appointment Booked")
                .message(doctorHtml)
                .build();

        notificationService.sendEmail(doctorNotification, doctorUser);
        log.info("Dispatched new appointment email for doctor: {}", doctorUser.getEmail());
    }

    private String buildAppointmentCancellationEmail(String recipientName, String cancellingPartyName,
                                                     String patientFullName, String doctorName, String appointmentTime) {
        return "<html><body style='font-family:Inter,Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;'>" +
               "<div style='max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.05);'>" +
               "<div style='background:#f97316;color:#fff;padding:20px;text-align:center;'><h2>Appointment Canceled</h2></div>" +
               "<div style='padding:30px;line-height:1.6;color:#333;'>" +
               "<p>Dear <strong>" + recipientName + "</strong>,</p>" +
               "<p>Please note that the following appointment has been canceled by <strong>" + cancellingPartyName + "</strong>.</p>" +
               "<div style='background:#fff7ed;padding:15px;border-radius:4px;margin-bottom:20px;border-left:4px solid #f97316;'>" +
               "<p><strong>Patient:</strong> " + patientFullName + "</p>" +
               "<p><strong>Doctor:</strong> Dr. " + doctorName + "</p>" +
               "<p><strong>Initial Appointment Time:</strong> " + appointmentTime + "</p>" +
               "<p><strong>Canceled by:</strong> " + cancellingPartyName + "</p></div>" +
               "<p>We apologize for any inconvenience. Please reschedule or contact the other party if necessary.</p>" +
               "<p>The MediSync Health Team</p></div>" +
               "<div style='background:#eee;color:#666;padding:20px;text-align:center;font-size:0.9em;border-top:1px solid #ddd;'>&copy; 2026 MediSync Health. All rights reserved.</div>" +
               "</div></body></html>";
    }

    private String buildPatientAppointmentEmail(String patientName, String doctorName, String appointmentTime,
                                                String purposeOfConsultation, boolean isVirtual, String meetingLink) {
        String meetingSection = isVirtual && meetingLink != null
                ? "<p><strong>Meeting Link: " + meetingLink + "</strong></p>" +
                  "<div style='text-align:center;margin:25px 0;'><a href='" + meetingLink + "' style='display:inline-block;padding:12px 25px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;'>Join Consultation</a></div>"
                : "";
        return "<html><body style='font-family:Inter,Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;'>" +
               "<div style='max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.05);'>" +
               "<div style='background:#22c55e;color:#fff;padding:20px;text-align:center;'><h2>Appointment Confirmed!</h2></div>" +
               "<div style='padding:30px;line-height:1.6;color:#333;'>" +
               "<p>Dear <strong>" + patientName + "</strong>,</p>" +
               "<p>Your appointment with " + doctorName + " has been successfully scheduled.</p>" +
               "<div style='background:#f7f7f7;padding:15px;border-radius:4px;margin-bottom:20px;border-left:4px solid #22c55e;'>" +
               "<p><strong>Doctor: Dr.</strong> " + doctorName + "</p>" +
               "<p><strong>Date &amp; Time:</strong> " + appointmentTime + "</p>" +
               "<p><strong>Purpose Of Consultation:</strong> " + purposeOfConsultation + "</p>" +
               "<p><strong>Type:</strong> " + (isVirtual ? "Virtual Consultation" : "In-Person Appointment") + "</p></div>" +
               meetingSection +
               "<p>If you have any questions, please visit your account dashboard.</p>" +
               "<p>Thank you,<br>The MediSync Health Team</p></div>" +
               "<div style='background:#eee;color:#666;padding:20px;text-align:center;font-size:0.9em;border-top:1px solid #ddd;'>&copy; 2026 MediSync Health. All rights reserved.</div>" +
               "</div></body></html>";
    }

    private String buildDoctorAppointmentEmail(String doctorName, String patientFullName, String appointmentTime,
                                               String initialSymptoms, String purposeOfConsultation,
                                               boolean isVirtual, String meetingLink) {
        String meetingSection = isVirtual && meetingLink != null
                ? "<p><strong>Meeting Link: " + meetingLink + "</strong></p>" +
                  "<div style='text-align:center;margin:25px 0;'><a href='" + meetingLink + "' style='display:inline-block;padding:12px 25px;background:#3b82f6;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;'>Join Consultation</a></div>"
                : "";
        return "<html><body style='font-family:Inter,Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;'>" +
               "<div style='max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.05);'>" +
               "<div style='background:#3b82f6;color:#fff;padding:20px;text-align:center;'><h2>New Appointment Scheduled</h2></div>" +
               "<div style='padding:30px;line-height:1.6;color:#333;'>" +
               "<p>Dear Dr <strong>" + doctorName + "</strong>,</p>" +
               "<p>A new appointment has been successfully booked for you.</p>" +
               "<div style='background:#f7f7f7;padding:15px;border-radius:4px;margin-bottom:20px;border-left:4px solid #3b82f6;'>" +
               "<p><strong>Patient:</strong> " + patientFullName + "</p>" +
               "<p><strong>Date &amp; Time:</strong> " + appointmentTime + "</p>" +
               "<p><strong>Type:</strong> " + (isVirtual ? "Virtual Consultation" : "In-Person Appointment") + "</p>" +
               "<p><strong>Initial Symptoms:</strong> " + initialSymptoms + "</p>" +
               "<p><strong>Purpose Of Consultation:</strong> " + purposeOfConsultation + "</p></div>" +
               meetingSection +
               "<p>Please review the patient's file before the consultation.</p>" +
               "<p>Thank you,<br>The MediSync Health Team</p></div>" +
               "<div style='background:#eee;color:#666;padding:20px;text-align:center;font-size:0.9em;border-top:1px solid #ddd;'>&copy; 2026 MediSync Health. All rights reserved.</div>" +
               "</div></body></html>";
    }
}


















