package com.bikemarket.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.demo-accounts")
public record DemoAccountProperties(boolean enabled, String password) {
}
