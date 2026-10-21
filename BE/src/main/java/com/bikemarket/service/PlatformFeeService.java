package com.bikemarket.service;

import com.bikemarket.dto.PlatformFeeResponse;
import com.bikemarket.entity.PlatformFeeSetting;
import com.bikemarket.repository.PlatformFeeSettingRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@Transactional
public class PlatformFeeService {
    private static final long SETTINGS_ID = 1L;
    private static final BigDecimal DEFAULT_RATE = new BigDecimal("3.00");

    private final PlatformFeeSettingRepository settingRepository;
    private final NotificationService notificationService;

    public PlatformFeeService(
            PlatformFeeSettingRepository settingRepository,
            NotificationService notificationService) {
        this.settingRepository = settingRepository;
        this.notificationService = notificationService;
    }

    public PlatformFeeResponse getCurrentSetting() {
        return new PlatformFeeResponse(getCurrentRate());
    }

    public BigDecimal getCurrentRate() {
        return getOrCreateSetting().getCommissionRate();
    }

    public static BigDecimal calculateCommissionAmount(BigDecimal productTotal, BigDecimal commissionRate) {
        return productTotal.multiply(commissionRate)
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
    }

    public PlatformFeeResponse updateRate(BigDecimal requestedRate) {
        if (requestedRate == null) {
            throw new IllegalArgumentException("Phí sàn không được để trống");
        }
        if (requestedRate.compareTo(BigDecimal.ZERO) < 0
                || requestedRate.compareTo(new BigDecimal("100")) > 0) {
            throw new IllegalArgumentException("Phí sàn phải nằm trong khoảng từ 0% đến 100%");
        }

        BigDecimal newRate;
        try {
            newRate = requestedRate.setScale(2, RoundingMode.UNNECESSARY);
        } catch (ArithmeticException exception) {
            throw new IllegalArgumentException("Phí sàn chỉ được có tối đa 2 chữ số thập phân");
        }

        PlatformFeeSetting setting = getOrCreateSetting();
        BigDecimal previousRate = setting.getCommissionRate();
        if (previousRate.compareTo(newRate) != 0) {
            setting.setCommissionRate(newRate);
            settingRepository.save(setting);
            notificationService.notifySellersOfPlatformFeeChange(previousRate, newRate);
        }

        return new PlatformFeeResponse(newRate);
    }

    private PlatformFeeSetting getOrCreateSetting() {
        return settingRepository.findById(SETTINGS_ID)
                .orElseGet(() -> settingRepository.save(new PlatformFeeSetting(DEFAULT_RATE)));
    }
}
