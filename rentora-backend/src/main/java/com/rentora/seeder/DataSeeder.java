package com.rentora.seeder;

import com.rentora.domain.User;
import com.rentora.domain.UserAddress;
import com.rentora.repository.UserAddressRepository;
import com.rentora.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.UUID;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, UserAddressRepository addressRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUserIfNotExists(
                "renter@rentora.local",
                "Rahul Sharma (Demo Renter)",
                "RentoraPass123!",
                "+91 98765 43210",
                "ROLE_RENTER",
                "Indiranagar, 100ft Road",
                "Bengaluru",
                "Karnataka",
                "560038",
                new BigDecimal("12.9784"),
                new BigDecimal("77.6408")
        );

        seedUserIfNotExists(
                "owner@rentora.local",
                "Priya Patel (Demo Owner)",
                "RentoraPass123!",
                "+91 98765 43211",
                "ROLE_RENTER,ROLE_OWNER",
                "Koramangala 4th Block",
                "Bengaluru",
                "Karnataka",
                "560034",
                new BigDecimal("12.9345"),
                new BigDecimal("77.6265")
        );

        seedUserIfNotExists(
                "admin@rentora.local",
                "Vikram Singh (Demo Admin)",
                "RentoraAdmin123!",
                "+91 98765 43212",
                "ROLE_ADMIN,ROLE_RENTER,ROLE_OWNER",
                "MG Road, Central",
                "Bengaluru",
                "Karnataka",
                "560001",
                new BigDecimal("12.9716"),
                new BigDecimal("77.5946")
        );

        log.info("Demo users and addresses seeded successfully.");
    }

    private void seedUserIfNotExists(
            String email,
            String name,
            String rawPassword,
            String phone,
            String roles,
            String addressLine,
            String city,
            String state,
            String postalCode,
            BigDecimal lat,
            BigDecimal lng) {

        if (userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }

        User user = new User(
                UUID.randomUUID(),
                name,
                email,
                passwordEncoder.encode(rawPassword),
                phone,
                roles,
                "ACTIVE"
        );
        User savedUser = userRepository.save(user);

        UserAddress address = new UserAddress(
                UUID.randomUUID(),
                savedUser,
                "Primary",
                addressLine,
                city,
                state,
                postalCode,
                lat,
                lng,
                true
        );
        addressRepository.save(address);

        log.info("Seeded user: {} with roles: {}", email, roles);
    }
}
