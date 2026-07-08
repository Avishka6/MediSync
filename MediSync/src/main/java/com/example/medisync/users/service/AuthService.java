package com.example.medisync.users.service;

import com.example.medisync.res.Response;
import com.example.medisync.users.dto.LoginRequest;
import com.example.medisync.users.dto.LoginResponse;
import com.example.medisync.users.dto.RegistrationRequest;
import com.example.medisync.users.dto.ResetPasswordRequest;

public interface AuthService {

    Response<String> register(RegistrationRequest request);

    Response<LoginResponse> login(LoginRequest loginRequest);

    Response<?> forgetPassword(String email);

    Response<?> updatePasswordViaResetCode(ResetPasswordRequest resetPasswordRequest);
}
