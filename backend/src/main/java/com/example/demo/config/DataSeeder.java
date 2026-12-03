// src/main/java/com/example/demo/config/DataSeeder.java
package com.example.demo.config;

import com.example.demo.entity.AppUser;
import com.example.demo.entity.DomainRole;
import com.example.demo.repository.AppUserRepository;
import com.example.demo.repository.BoardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final AppUserRepository userRepository;
    private final BoardRepository boardRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${knotboard.seed.password:}")
    private String seedPassword;

    @Override
    public void run(String... args) throws Exception {
        if (seedPassword == null || seedPassword.isBlank()) {
            return;
        }

        if (userRepository.count() == 0 && boardRepository.count() == 0) {
            
            AppUser facilitator = AppUser.builder()
                    .username("facilitator")
                    .email("facilitator@knotboard.com")
                    .password(passwordEncoder.encode(seedPassword))
                    .domainRole(DomainRole.FACILITATOR)
                    .build();
            userRepository.save(facilitator);

            AppUser contributor = AppUser.builder()
                    .username("contributor")
                    .email("contributor@knotboard.com")
                    .password(passwordEncoder.encode(seedPassword))
                    .domainRole(DomainRole.CONTRIBUTOR)
                    .build();
            userRepository.save(contributor);

            AppUser stakeholder = AppUser.builder()
                    .username("stakeholder")
                    .email("stakeholder@knotboard.com")
                    .password(passwordEncoder.encode(seedPassword))
                    .domainRole(DomainRole.STAKEHOLDER)
                    .build();
            userRepository.save(stakeholder);

            System.out.println("Data Seeding Complete: Default users created.");
        }
    }
}