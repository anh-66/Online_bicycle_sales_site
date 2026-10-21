package com.bikemarket.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "platform_settings")
public class PlatformFeeSetting {
    @Id
    private Long id = 1L;

    @Column(name = "commission_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal commissionRate;

    protected PlatformFeeSetting() {
    }

    public PlatformFeeSetting(BigDecimal commissionRate) {
        this.commissionRate = commissionRate;
    }

    public Long getId() {
        return id;
    }

    public BigDecimal getCommissionRate() {
        return commissionRate;
    }

    public void setCommissionRate(BigDecimal commissionRate) {
        this.commissionRate = commissionRate;
    }
}
