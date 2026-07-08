package com.example.medisync.consultation.service;

import com.example.medisync.consultation.dto.ConsultationDTO;
import com.example.medisync.res.Response;

import java.util.List;

public interface ConsultationService {

    Response<ConsultationDTO> createConsultation(ConsultationDTO consultationDTO);

    Response<ConsultationDTO> getConsultationByAppointmentId(Long appointmentId);

    Response<List<ConsultationDTO>> getConsultationHistoryForPatient(Long patientId);

}
