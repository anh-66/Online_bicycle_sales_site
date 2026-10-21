package com.bikemarket.service;

import com.bikemarket.entity.PlatformFeeSetting;
import com.bikemarket.repository.PlatformFeeSettingRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PlatformFeeServiceTest {
    @Mock
    private PlatformFeeSettingRepository settingRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private PlatformFeeService platformFeeService;

    @Test
    void initializesDefaultRateAtThreePercent() {
        when(settingRepository.findById(1L)).thenReturn(Optional.empty());
        when(settingRepository.save(any(PlatformFeeSetting.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        assertEquals(new BigDecimal("3.00"), platformFeeService.getCurrentRate());
    }

    @Test
    void changingRateSendsSellerNotificationWithOldAndNewRates() {
        PlatformFeeSetting setting = new PlatformFeeSetting(new BigDecimal("3.00"));
        when(settingRepository.findById(1L)).thenReturn(Optional.of(setting));
        when(settingRepository.save(setting)).thenReturn(setting);

        platformFeeService.updateRate(new BigDecimal("4.5"));

        assertEquals(new BigDecimal("4.50"), setting.getCommissionRate());
        verify(notificationService).notifySellersOfPlatformFeeChange(
                new BigDecimal("3.00"),
                new BigDecimal("4.50")
        );
    }

    @Test
    void unchangedRateDoesNotSendNotification() {
        when(settingRepository.findById(1L))
                .thenReturn(Optional.of(new PlatformFeeSetting(new BigDecimal("3.00"))));

        platformFeeService.updateRate(new BigDecimal("3"));

        verify(notificationService, never()).notifySellersOfPlatformFeeChange(any(), any());
    }

    @Test
    void rejectsRatesOutsideRangeOrWithMoreThanTwoDecimalPlaces() {
        assertThrows(IllegalArgumentException.class, () -> platformFeeService.updateRate(new BigDecimal("-0.01")));
        assertThrows(IllegalArgumentException.class, () -> platformFeeService.updateRate(new BigDecimal("100.01")));
        assertThrows(IllegalArgumentException.class, () -> platformFeeService.updateRate(new BigDecimal("2.345")));
    }

    @Test
    void calculatesCommissionOnProductTotalAndRoundsToWholeDong() {
        assertEquals(new BigDecimal("30000"), PlatformFeeService.calculateCommissionAmount(
                new BigDecimal("1000000"),
                new BigDecimal("3.00")
        ));
        assertEquals(new BigDecimal("2"), PlatformFeeService.calculateCommissionAmount(
                new BigDecimal("50.50"),
                new BigDecimal("3.00")
        ));
    }
}
