SET @notifications_table_exists = (
    SELECT COUNT(*)
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name = 'notifications'
);

SET @notification_type_migration = IF(
    @notifications_table_exists > 0,
    'ALTER TABLE `notifications` MODIFY COLUMN `type` VARCHAR(50) NOT NULL',
    'SELECT 1'
);

PREPARE notification_type_statement FROM @notification_type_migration;
EXECUTE notification_type_statement;
DEALLOCATE PREPARE notification_type_statement;
