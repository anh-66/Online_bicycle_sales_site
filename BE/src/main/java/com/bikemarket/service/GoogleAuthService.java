package com.bikemarket.service;

import com.bikemarket.dto.UserDTO;
import com.bikemarket.entity.User;
import com.bikemarket.enums.Role;
import com.bikemarket.repository.UserRepository;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class GoogleAuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    private GoogleIdTokenVerifier tokenVerifier;

    public GoogleAuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostConstruct
    void initializeVerifier() {
        if (googleClientId != null && !googleClientId.isBlank()) {
            tokenVerifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                    .setAudience(List.of(googleClientId))
                    .build();
        }
    }

    @Transactional
    public UserDTO authenticate(String credential) {
        if (googleClientId == null || googleClientId.isBlank()) {
            throw new IllegalStateException("Google sign-in chưa được cấu hình trên máy chủ");
        }

        GoogleIdToken idToken;
        try {
            idToken = tokenVerifier.verify(credential);
        } catch (GeneralSecurityException | IOException ex) {
            throw new IllegalArgumentException("Google token không hợp lệ hoặc đã hết hạn");
        }

        if (idToken == null) {
            throw new IllegalArgumentException("Google token không hợp lệ hoặc đã hết hạn");
        }
        GoogleIdToken.Payload claims = idToken.getPayload();
        if (!isEmailVerified(claims.get("email_verified")) || isBlank(claims.getSubject())) {
            throw new IllegalArgumentException("Tài khoản Google chưa xác minh email");
        }

        String email = claims.getEmail() == null ? "" : claims.getEmail().trim().toLowerCase(Locale.ROOT);
        if (email.isBlank() || email.length() > 100) {
            throw new IllegalArgumentException("Email Google không hợp lệ");
        }

        String googleSub = claims.getSubject();
        User user = userRepository.findByGoogleSub(googleSub);
        if (user == null) {
            user = userRepository.findByEmail(email);
            if (user != null && !isGoogleAuthoritativeEmail(claims, email)) {
                throw new IllegalArgumentException(
                        "Email này đã có tài khoản. Vui lòng đăng nhập bằng email và mật khẩu.");
            }
            if (user != null && user.getGoogleSub() != null && !user.getGoogleSub().equals(googleSub)) {
                throw new IllegalArgumentException("Email này đã được liên kết với một tài khoản Google khác");
            }
        }

        if (user == null) {
            Object nameClaim = claims.get("name");
            String name = nameClaim == null ? "" : String.valueOf(nameClaim).trim();
            if (name.isBlank()) {
                name = email.substring(0, email.indexOf('@'));
            }
            if (name.length() > 100) name = name.substring(0, 100);

            user = new User(name, email, "", passwordEncoder.encode(UUID.randomUUID().toString()), Role.BUYER);
            user.setGoogleSub(googleSub);
            user = userRepository.save(user);
        } else if (user.getGoogleSub() == null) {
            user.setGoogleSub(googleSub);
            user = userRepository.save(user);
        }

        return UserDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .createdAt(user.getCreated_at())
                .build();
    }

    private boolean isEmailVerified(Object value) {
        return Boolean.TRUE.equals(value) || "true".equalsIgnoreCase(String.valueOf(value));
    }

    private boolean isGoogleAuthoritativeEmail(GoogleIdToken.Payload claims, String email) {
        return email.endsWith("@gmail.com") || !isBlank(claims.get("hd"));
    }

    private boolean isBlank(Object value) {
        return value == null || String.valueOf(value).isBlank();
    }
}
