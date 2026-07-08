package com.example.medisync.doctor.service;

import com.example.medisync.doctor.dto.DoctorDTO;
import com.example.medisync.enums.Specialization;
import com.example.medisync.res.Response;

import java.util.List;

public interface DoctorService {


    Response<DoctorDTO> getDoctorProfile();
    Response<?>updateDoctorProfile(DoctorDTO doctorDTO);
    Response<List<DoctorDTO>> getAllDoctors();
    Response<DoctorDTO> getDoctorById(Long doctorId);

    Response<List<DoctorDTO>> searchDoctorsBySpecialization(Specialization specialization);
    Response<List<Specialization>> getAllSpecializationEnums();

}
