package com.example.medisync.patient.repo;

import com.example.medisync.patient.entity.Patient;
import com.example.medisync.users.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PatientRepo extends JpaRepository<Patient, Long> {

    Optional<Patient> findByUser(User user);
}
