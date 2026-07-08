package com.example.medisync.patient.service;

import com.example.medisync.enums.BloodGroup;
import com.example.medisync.enums.Genotype;
import com.example.medisync.patient.dto.PatientDTO;
import com.example.medisync.res.Response;

import java.util.List;

public interface PatientService {


    Response<PatientDTO> getPatientProfile();

    Response<?> updatePatientProfile(PatientDTO patientDTO);

    Response<PatientDTO> getPatientById(Long patientId);

    Response<List<BloodGroup>> getAllBloodGroupEnums();
    Response<List<Genotype>>getAllGenotypeEnums();

}
