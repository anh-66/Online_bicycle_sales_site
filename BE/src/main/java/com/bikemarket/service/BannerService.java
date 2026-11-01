package com.bikemarket.service;

import com.bikemarket.dto.BannerRequest;
import com.bikemarket.entity.Banner;
import com.bikemarket.exception.ResourceNotFoundException;
import com.bikemarket.repository.BannerRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.util.List;

@Service
@Transactional
public class BannerService {
    private final BannerRepository bannerRepository;

    public BannerService(BannerRepository bannerRepository) {
        this.bannerRepository = bannerRepository;
    }

    public List<Banner> getActiveBanners() {
        return bannerRepository.findAllByActiveTrueOrderBySortOrderAscIdAsc();
    }

    public List<Banner> getAllBanners() {
        return bannerRepository.findAllByOrderBySortOrderAscIdAsc();
    }

    public Banner createBanner(BannerRequest request) {
        return bannerRepository.save(applyRequest(new Banner(), request));
    }

    public Banner updateBanner(Long id, BannerRequest request) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy banner #" + id));
        return bannerRepository.save(applyRequest(banner, request));
    }

    public void deleteBanner(Long id) {
        if (!bannerRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy banner #" + id);
        }
        bannerRepository.deleteById(id);
    }

    private Banner applyRequest(Banner banner, BannerRequest request) {
        if (request == null || request.getTitle() == null || request.getTitle().isBlank()) {
            throw new IllegalArgumentException("Tiêu đề banner không được để trống");
        }
        banner.setTitle(trim(request.getTitle()));
        banner.setSubtitle(trim(request.getSubtitle()));
        banner.setBadge(trim(request.getBadge()));
        banner.setImageUrl(trim(request.getImageUrl()));
        banner.setButtonText(trim(request.getButtonText()));
        banner.setTargetUrl(trim(request.getTargetUrl()));
        banner.setActive(request.getActive() == null || request.getActive());
        banner.setSortOrder(request.getSortOrder() == null ? 0 : request.getSortOrder());
        if (banner.getSortOrder() < 0) {
            throw new IllegalArgumentException("Thứ tự hiển thị phải từ 0 trở lên");
        }
        validateLength("Tiêu đề", banner.getTitle(), 150);
        validateLength("Mô tả", banner.getSubtitle(), 1000);
        validateLength("Nhãn", banner.getBadge(), 80);
        validateLength("URL hình ảnh", banner.getImageUrl(), 1000);
        validateLength("Nội dung nút", banner.getButtonText(), 60);
        validateLength("Đường dẫn", banner.getTargetUrl(), 500);
        validateTargetUrl(banner.getTargetUrl());
        return banner;
    }

    private static String trim(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static void validateLength(String label, String value, int maxLength) {
        if (value != null && value.length() > maxLength) {
            throw new IllegalArgumentException(label + " không được vượt quá " + maxLength + " ký tự");
        }
    }

    private static void validateTargetUrl(String targetUrl) {
        if (targetUrl == null) return;
        if (targetUrl.startsWith("/") && !targetUrl.startsWith("//")) return;
        try {
            URI uri = URI.create(targetUrl);
            String scheme = uri.getScheme();
            if (uri.getHost() != null && ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme))) return;
        } catch (IllegalArgumentException ignored) {
            // Fall through to the validation message.
        }
        throw new IllegalArgumentException("Đường dẫn phải bắt đầu bằng / hoặc là URL http/https hợp lệ");
    }
}
