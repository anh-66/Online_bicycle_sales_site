package com.bikemarket.service;

import com.bikemarket.dto.BuyerRegisterRequest;
import com.bikemarket.dto.UserDTO;
import com.bikemarket.entity.EmailOtp;
import com.bikemarket.entity.User;
import com.bikemarket.repository.EmailOtpRepository;
import com.bikemarket.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Optional;

@Service
public class EmailOtpService {
    private static final String REGISTER_PURPOSE = "REGISTER";
    private static final String RESET_PASSWORD_PURPOSE = "RESET_PASSWORD";
    private static final int OTP_ATTEMPT_LIMIT = 5;
    private static final int OTP_LIFETIME_MINUTES = 5;
    private static final int OTP_RESEND_WAIT_SECONDS = 60;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final EmailOtpRepository emailOtpRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    @Value("${app.mail.from:no-reply@rebike.local}")
    private String mailFrom;

    public EmailOtpService(
            EmailOtpRepository emailOtpRepository,
            UserRepository userRepository,
            UserService userService,
            PasswordEncoder passwordEncoder,
            JavaMailSender mailSender) {
        this.emailOtpRepository = emailOtpRepository;
        this.userRepository = userRepository;
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
    }

    @Transactional
    public void sendRegistrationOtp(BuyerRegisterRequest request) {
        userService.validateBuyerRegistration(request);
        String email = normalizeEmail(request.getEmail());
        request.setEmail(email);
        String code = issueOtp(email, REGISTER_PURPOSE);
        sendOtp(email, code, "Xác thực đăng ký REBIKE");
    }

    @Transactional
    public Optional<UserDTO> registerBuyer(BuyerRegisterRequest request, String code) {
        userService.validateBuyerRegistration(request);
        String email = normalizeEmail(request.getEmail());
        if (!verifyOtp(email, REGISTER_PURPOSE, code)) {
            return Optional.empty();
        }

        request.setEmail(email);
        UserDTO user = userService.registerBuyer(request);
        emailOtpRepository.findByEmailAndPurpose(email, REGISTER_PURPOSE).ifPresent(emailOtpRepository::delete);
        return Optional.of(user);
    }

    @Transactional
    public void sendPasswordResetOtp(String rawEmail) {
        String email = validateEmail(rawEmail);
        String code = issueOtp(email, RESET_PASSWORD_PURPOSE);
        if (userRepository.findByEmail(email) != null) {
            sendOtp(email, code, "Mã OTP đặt lại mật khẩu REBIKE");
        }
    }

    @Transactional
    public boolean resetPassword(String rawEmail, String code, String newPassword) {
        String email = validateEmail(rawEmail);
        if (newPassword == null || newPassword.length() < 6) {
            throw new IllegalArgumentException("Mật khẩu phải có ít nhất 6 ký tự");
        }
        if (!verifyOtp(email, RESET_PASSWORD_PURPOSE, code)) {
            return false;
        }

        User user = userRepository.findByEmail(email);
        if (user == null) {
            emailOtpRepository.findByEmailAndPurpose(email, RESET_PASSWORD_PURPOSE).ifPresent(emailOtpRepository::delete);
            return false;
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        emailOtpRepository.findByEmailAndPurpose(email, RESET_PASSWORD_PURPOSE).ifPresent(emailOtpRepository::delete);
        return true;
    }

    private String issueOtp(String email, String purpose) {
        LocalDateTime now = LocalDateTime.now();
        EmailOtp record = emailOtpRepository.findByEmailAndPurpose(email, purpose).orElse(null);
        if (record != null && record.getSentAt().isAfter(now.minusSeconds(OTP_RESEND_WAIT_SECONDS))) {
            throw new OtpRateLimitException("Vui lòng đợi 60 giây trước khi yêu cầu mã OTP mới");
        }

        String code = String.format(Locale.ROOT, "%06d", SECURE_RANDOM.nextInt(1_000_000));
        if (record == null) {
            record = new EmailOtp();
            record.setEmail(email);
            record.setPurpose(purpose);
        }
        record.setCodeHash(passwordEncoder.encode(code));
        record.setSentAt(now);
        record.setExpiresAt(now.plusMinutes(OTP_LIFETIME_MINUTES));
        record.setAttempts(0);
        emailOtpRepository.save(record);
        return code;
    }

    private boolean verifyOtp(String email, String purpose, String code) {
        EmailOtp record = emailOtpRepository.findByEmailAndPurpose(email, purpose).orElse(null);
        if (record == null) return false;

        LocalDateTime now = LocalDateTime.now();
        if (!record.getExpiresAt().isAfter(now)) {
            emailOtpRepository.delete(record);
            return false;
        }
        if (record.getAttempts() >= OTP_ATTEMPT_LIMIT) return false;

        boolean matches = code != null && code.matches("\\d{6}") && passwordEncoder.matches(code, record.getCodeHash());
        if (!matches) {
            record.setAttempts(record.getAttempts() + 1);
            emailOtpRepository.save(record);
            return false;
        }
        return true;
    }

    private void sendOtp(String email, String code, String subject) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailFrom);
        message.setTo(email);
        message.setSubject(subject);
        message.setText("Mã OTP của bạn là: " + code + "\n\n"
                + "Mã có hiệu lực trong " + OTP_LIFETIME_MINUTES + " phút và chỉ được dùng một lần.\n"
                + "Nếu bạn không yêu cầu thao tác này, hãy bỏ qua email.");
        mailSender.send(message);
    }

    private String validateEmail(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank()) {
            throw new IllegalArgumentException("Email không được để trống");
        }
        String email = normalizeEmail(rawEmail);
        if (email.length() > 100 || !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new IllegalArgumentException("Email không hợp lệ");
        }
        return email;
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public static class OtpRateLimitException extends RuntimeException {
        public OtpRateLimitException(String message) {
            super(message);
        }
    }
}
