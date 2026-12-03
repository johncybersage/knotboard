// src/main/java/com/example/demo/service/AuthService.java
package com.example.demo.service;

import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.dto.RegisterRequestDto;
import com.example.demo.entity.AppUser;
import com.example.demo.entity.DomainRole;
import com.example.demo.repository.AppUserRepository;
import com.example.demo.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public AuthResponseDto register(RegisterRequestDto request) {
        AppUser user = AppUser.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .domainRole(DomainRole.valueOf(request.getRole()))
                .build();
        
        userRepository.save(user);
        String jwtToken = jwtUtil.generateToken(user);
        
        return AuthResponseDto.builder()
                .token(jwtToken)
                .username(user.getUsername())
                .role(user.getDomainRole().name())
                .build();
    }

    public AuthResponseDto login(AuthRequestDto request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );
        
        AppUser user = userRepository.findByUsername(request.getUsername())
                .orElseThrow();
                
        String jwtToken = jwtUtil.generateToken(user);
        
        return AuthResponseDto.builder()
                .token(jwtToken)
                .username(user.getUsername())
                .role(user.getDomainRole().name())
                .build();
    }
}