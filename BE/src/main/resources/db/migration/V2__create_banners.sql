CREATE TABLE IF NOT EXISTS banners (
    id BIGINT NOT NULL AUTO_INCREMENT,
    title VARCHAR(150) NOT NULL,
    subtitle VARCHAR(1000) NULL,
    badge VARCHAR(80) NULL,
    image_url VARCHAR(1000) NULL,
    button_text VARCHAR(60) NULL,
    target_url VARCHAR(500) NULL,
    active BIT(1) NOT NULL DEFAULT b'1',
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
);

INSERT INTO banners (title, subtitle, badge, button_text, target_url, active, sort_order)
VALUES ('Tìm chiếc xe đạp hoàn hảo cho bạn',
        'Nền tảng mua bán xe đạp thể thao cũ uy tín. Đã kiểm định, bảo hành, giao hàng toàn quốc.',
        'Mới cập nhật 2026', 'Khám phá ngay', '/products', b'1', 0);
