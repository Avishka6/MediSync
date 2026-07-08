package com.example.medisync.config;

import com.example.medisync.role.entity.Role;
import com.example.medisync.role.repo.RoleRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class RoleSeeder implements CommandLineRunner {

    private final RoleRepo roleRepo;

    @Override
    public void run(String... args) throws Exception {
        List<String> defaultRoles = List.of("PATIENT", "DOCTOR", "ADMIN");

        for (String roleName : defaultRoles) {
            if (roleRepo.findByName(roleName).isEmpty()) {
                roleRepo.save(Role.builder().name(roleName).build());
            }
        }
    }
}
