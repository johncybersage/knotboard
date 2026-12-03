package com.example.demo.service;

import com.example.demo.entity.AppUser;
import com.example.demo.repository.AppUserRepository;

public class UserService {
    public final AppUserRepository repo;
    
    public UserService(AppUserRepository repo){
        this.repo=repo;
    }

    public AppUser createUser(RegisterRequestDTO dto) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'createUser'");
    }
    
    
}
