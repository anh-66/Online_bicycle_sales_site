package com.bikemarket.config;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

class PasswordConfigTest {

  @Test
  void encodesAndVerifiesPasswordWithArgon2() {
    PasswordEncoder passwordEncoder = new PasswordConfig().passwordEncoder();
    String password = "test-password";
    String hash = passwordEncoder.encode(password);

    assertNotEquals(password, hash);
    assertTrue(hash.startsWith("$argon2"));
    assertTrue(passwordEncoder.matches(password, hash));
    assertFalse(passwordEncoder.matches("wrong-password", hash));
  }
}