package com.bikemarket.dto;

import java.math.BigDecimal;

public class PlatformFeeResponse {
    private BigDecimal commissionRate;

    public PlatformFeeResponse(BigDecimal commissionRate) {
        this.commissionRate = commissionRate;
    }

    public BigDecimal getCommissionRate() {
        return commissionRate;
    }
}
