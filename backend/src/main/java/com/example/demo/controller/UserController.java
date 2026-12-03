package com.example.demo.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.example.demo.entity.AppUser;
import com.example.demo.service.RegisterRequestDTO;
import com.example.demo.service.UserService;

public class UserController {
    public final UserService service;

    public UserController(UserService service){
        this.service=service;
    }
    @PostMapping
    public AppUser creteUser(@RequestBody RegisterRequestDTO dto){
        return service.createUser(dto);
    }
}
