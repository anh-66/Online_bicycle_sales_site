package com.bikemarket.config;

import com.bikemarket.entity.User;
import com.bikemarket.enums.Role;
import com.bikemarket.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
@ConditionalOnProperty(prefix = "app.demo-accounts", name = "enabled", havingValue = "true")
public class DemoAccountSeeder {

    private static final List<DemoAccount> DEMO_ACCOUNTS = List.of(
            new DemoAccount("Nguyễn Minh An", "buyer.demo@rebike.test", "0900000001", Role.BUYER),
            new DemoAccount("Cửa hàng Demo Rebike", "seller.demo@rebike.test", "0900000002", Role.SELLER),
            new DemoAccount("Kiểm định Demo", "inspector.demo@rebike.test", "0900000003", Role.INSPECTOR),
            new DemoAccount("Giao hàng Demo", "shipper.demo@rebike.test", "0900000004", Role.SHIPPER),
            new DemoAccount("Quản trị Demo", "admin.demo@rebike.test", "0900000005", Role.ADMIN)
    );

    @Bean
    CommandLineRunner seedDemoAccounts(UserRepository userRepository,
                                       PasswordEncoder passwordEncoder,
                                       DemoAccountProperties properties) {
        return args -> {
            List<User> missingAccounts = DEMO_ACCOUNTS.stream()
                    .filter(account -> userRepository.findByEmail(account.email()) == null)
                    .map(account -> new User(
                            account.name(),
                            account.email(),
                            account.phone(),
                            passwordEncoder.encode(properties.password()),
                            account.role()))
                    .toList();

            if (!missingAccounts.isEmpty()) {
                userRepository.saveAll(missingAccounts);
            }
        };
    }

    private record DemoAccount(String name, String email, String phone, Role role) {
    }
}
