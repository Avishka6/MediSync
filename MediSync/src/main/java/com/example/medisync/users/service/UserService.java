package com.example.medisync.users.service;

import com.example.medisync.res.Response;
import com.example.medisync.users.dto.UpdatePasswordRequest;
import com.example.medisync.users.dto.UserDTO;
import com.example.medisync.users.entity.User;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface UserService {


    User getCurrentUser();

    Response<UserDTO> getMyUserDetails();

    Response<UserDTO> getUserById(Long userId);

    Response<List<UserDTO>> getAllUsers();

    Response<?> updatePassword(UpdatePasswordRequest updatePasswordRequest);

    Response<?> uploadProfilePicture(MultipartFile file);

}
