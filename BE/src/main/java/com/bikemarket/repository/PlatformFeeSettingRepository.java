package com.bikemarket.repository;

import com.bikemarket.entity.PlatformFeeSetting;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlatformFeeSettingRepository extends JpaRepository<PlatformFeeSetting, Long> {
}
