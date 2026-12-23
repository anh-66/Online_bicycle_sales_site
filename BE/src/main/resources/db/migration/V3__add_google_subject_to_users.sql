ALTER TABLE users
    ADD COLUMN google_sub VARCHAR(255) NULL,
    ADD UNIQUE INDEX uk_users_google_sub (google_sub);
