package com.bikemarket.dto;

import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.List;

public class OrderResponse {
    private Long id;
    private Long buyerId;
    private String buyerName;
    private Long sellerId;
    private String sellerName;
    private double totalPrice;
    private BigDecimal commissionRate;
    private BigDecimal commissionAmount;
    private String orderStatus;
    private String billStatus;
    private String paymentMethod;
    private double productTotal;
    private double shippingFee;
    private ShipmentResponse shipment;
    private LocalDateTime createdAt;
    private LocalDateTime paymentConfirmedAt;
    private String paymentConfirmedBy;
    private List<OrderDetailResponse> items;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getBuyerId() { return buyerId; }
    public void setBuyerId(Long buyerId) { this.buyerId = buyerId; }

    public String getBuyerName() { return buyerName; }
    public void setBuyerName(String buyerName) { this.buyerName = buyerName; }

    public Long getSellerId() { return sellerId; }
    public void setSellerId(Long sellerId) { this.sellerId = sellerId; }

    public String getSellerName() { return sellerName; }
    public void setSellerName(String sellerName) { this.sellerName = sellerName; }

    public double getTotalPrice() { return totalPrice; }
    public void setTotalPrice(double totalPrice) { this.totalPrice = totalPrice; }

    public BigDecimal getCommissionRate() { return commissionRate; }
    public void setCommissionRate(BigDecimal commissionRate) { this.commissionRate = commissionRate; }

    public BigDecimal getCommissionAmount() { return commissionAmount; }
    public void setCommissionAmount(BigDecimal commissionAmount) { this.commissionAmount = commissionAmount; }

    public String getOrderStatus() { return orderStatus; }
    public void setOrderStatus(String orderStatus) { this.orderStatus = orderStatus; }

    public String getBillStatus() { return billStatus; }
    public void setBillStatus(String billStatus) { this.billStatus = billStatus; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public double getProductTotal() { return productTotal; }
    public void setProductTotal(double productTotal) { this.productTotal = productTotal; }

    public double getShippingFee() { return shippingFee; }
    public void setShippingFee(double shippingFee) { this.shippingFee = shippingFee; }

    public ShipmentResponse getShipment() { return shipment; }
    public void setShipment(ShipmentResponse shipment) { this.shipment = shipment; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getPaymentConfirmedAt() { return paymentConfirmedAt; }
    public void setPaymentConfirmedAt(LocalDateTime paymentConfirmedAt) { this.paymentConfirmedAt = paymentConfirmedAt; }

    public String getPaymentConfirmedBy() { return paymentConfirmedBy; }
    public void setPaymentConfirmedBy(String paymentConfirmedBy) { this.paymentConfirmedBy = paymentConfirmedBy; }

    public List<OrderDetailResponse> getItems() { return items; }
    public void setItems(List<OrderDetailResponse> items) { this.items = items; }
}
