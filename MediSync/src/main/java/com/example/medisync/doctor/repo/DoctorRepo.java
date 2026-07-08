package com.example.medisync.doctor.repo;

import com.example.medisync.doctor.entity.Doctor;
import com.example.medisync.enums.Specialization;
import com.example.medisync.users.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DoctorRepo extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByUser(User user);

    List<Doctor> findBySpecialization(Specialization specialization);

}
