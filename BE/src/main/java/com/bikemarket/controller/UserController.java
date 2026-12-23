package com.bikemarket.controller;

import com.bikemarket.dto.ApiResponse;
import com.bikemarket.dto.BuyerRegisterRequest;
import com.bikemarket.dto.EmailRequest;
import com.bikemarket.dto.PasswordResetOtpRequest;
import com.bikemarket.dto.RegistrationOtpRequest;
import com.bikemarket.dto.UserDTO;
import com.bikemarket.entity.User;
import com.bikemarket.enums.Role;
import com.bikemarket.exception.ResourceNotFoundException;
import com.bikemarket.service.EmailOtpService;
import com.bikemarket.service.UserService;
import com.bikemarket.service.GoogleAuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private GoogleAuthService googleAuthService;

    @Autowired
    private EmailOtpService emailOtpService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/register/send-otp")
    public ResponseEntity<ApiResponse<Void>> sendRegistrationOtp(@RequestBody BuyerRegisterRequest request) {
        try {
            emailOtpService.sendRegistrationOtp(request);
            return ResponseEntity.ok(ApiResponse.<Void>ok(null, "Mã OTP đã được gửi đến email của bạn"));
        } catch (EmailOtpService.OtpRateLimitException ex) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(ApiResponse.error("Too Many Requests", ex.getMessage()));
        } catch (MailException ex) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.error("Email Unavailable", "Không gửi được email OTP. Vui lòng thử lại sau."));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<UserDTO>> registerBuyer(@RequestBody RegistrationOtpRequest request) {
        if (request == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Bad Request", "Thiếu thông tin đăng ký"));
        }

        return emailOtpService.registerBuyer(request.toBuyerRegisterRequest(), request.code())
                .map(user -> ResponseEntity.status(HttpStatus.CREATED)
                        .body(ApiResponse.ok(user, "Đăng ký tài khoản buyer thành công")))
                .orElseGet(() -> ResponseEntity.badRequest()
                        .body(ApiResponse.error("Invalid OTP", "Mã OTP không hợp lệ, đã hết hạn hoặc vượt số lần thử")));
    }

    @PostMapping("/forgot-password/send-otp")
    public ResponseEntity<ApiResponse<Void>> sendPasswordResetOtp(@RequestBody EmailRequest request) {
        try {
            emailOtpService.sendPasswordResetOtp(request == null ? null : request.email());
            return ResponseEntity.ok(ApiResponse.<Void>ok(null,
                    "Nếu email có tài khoản, mã OTP sẽ được gửi đến hộp thư của bạn"));
        } catch (EmailOtpService.OtpRateLimitException ex) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(ApiResponse.error("Too Many Requests", ex.getMessage()));
        } catch (MailException ex) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.error("Email Unavailable", "Không gửi được email OTP. Vui lòng thử lại sau."));
        }
    }

    @PostMapping("/forgot-password/reset")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@RequestBody PasswordResetOtpRequest request) {
        if (request == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Bad Request", "Thiếu thông tin đặt lại mật khẩu"));
        }
        boolean reset = emailOtpService.resetPassword(request.email(), request.code(), request.newPassword());
        if (!reset) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Invalid OTP", "Email hoặc mã OTP không hợp lệ, đã hết hạn hoặc vượt số lần thử"));
        }
        return ResponseEntity.ok(ApiResponse.<Void>ok(null, "Đặt lại mật khẩu thành công"));
    }

    // ======= Login =======
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(@RequestBody Map<String, String> credentials) {
        try {
            String email = credentials.get("email");
            String password = credentials.get("password");

            if (email == null || password == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Bad Request", "Email và mật khẩu không được để trống"));
            }

            User user = userService.findUserByEmail(email);
            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Unauthorized", "Email không tồn tại"));
            }

            String storedPassword = user.getPassword();
            boolean argon2Hash = storedPassword.startsWith("$argon2");
            boolean passwordMatches = argon2Hash
                    ? passwordEncoder.matches(password, storedPassword)
                    : storedPassword.equals(password);

            if (!passwordMatches) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Unauthorized", "Mật khẩu không chính xác"));
            }

            if (!argon2Hash) {
                user.setPassword(passwordEncoder.encode(password));
                userService.updateUser(user);
            }

            Map<String, Object> userData = new HashMap<>();
            userData.put("id", user.getId());
            userData.put("name", user.getName());
            userData.put("email", user.getEmail());
            userData.put("phone", user.getPhone());
            userData.put("role", user.getRole().name());

            return ResponseEntity.ok(ApiResponse.ok(userData, "Đăng nhập thành công"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Internal Server Error", e.getMessage()));
        }
    }

    @PostMapping("/google")
    public ResponseEntity<ApiResponse<UserDTO>> loginWithGoogle(@RequestBody Map<String, String> payload) {
        String credential = payload == null ? null : payload.get("credential");
        if (credential == null || credential.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Bad Request", "Thiếu thông tin xác thực Google"));
        }

        try {
            UserDTO user = googleAuthService.authenticate(credential);
            return ResponseEntity.ok(ApiResponse.ok(user, "Đăng nhập Google thành công"));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized", ex.getMessage()));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.error("Service Unavailable", ex.getMessage()));
        }
    }

    // Get all users
    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    // Get user by ID
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        User user = userService.findUserById(id);
        if (user == null) {
            throw new ResourceNotFoundException("User not found with ID: " + id);
        }
        return ResponseEntity.ok(user);
    }

    // Get user by email
    @GetMapping("/email/{email}")
    public ResponseEntity<User> getUserByEmail(@PathVariable String email) {
        User user = userService.findUserByEmail(email);
        if (user == null) {
            throw new ResourceNotFoundException("User not found with email: " + email);
        }
        return ResponseEntity.ok(user);
    }

    // Create new user
    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody User user) {
        if (user.getRole() == Role.BUYER) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
        userService.saveUser(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(user);
    }

    // Update user
    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody User user) {
        User existingUser = userService.findUserById(id);
        if (existingUser == null) {
            throw new ResourceNotFoundException("User not found with ID: " + id);
        }
        user.setId(id);
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            user.setPassword(existingUser.getPassword());
        }
        userService.updateUser(user);
        return ResponseEntity.ok(user);
    }

    // Delete user
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        User user = userService.findUserById(id);
        if (user == null) {
            throw new ResourceNotFoundException("User not found with ID: " + id);
        }
        userService.deleteUser(user);
        return ResponseEntity.noContent().build();
    }
}
