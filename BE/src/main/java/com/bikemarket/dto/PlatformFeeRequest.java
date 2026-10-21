package com.bikemarket.dto;

import java.math.BigDecimal;

public class PlatformFeeRequest {
    private BigDecimal commissionRate;

    public BigDecimal getCommissionRate() {
        return commissionRate;
    }

    public void setCommissionRate(BigDecimal commissionRate) {
        this.commissionRate = commissionRate;
    }
}
