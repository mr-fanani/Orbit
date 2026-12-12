-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(30) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `is_demo` BOOLEAN NOT NULL DEFAULT false,
    `demo_expires_at` DATETIME(3) NULL,
    `token_version` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `users_email_key`(`email`),
    INDEX `users_is_demo_demo_expires_at_idx`(`is_demo`, `demo_expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `categories` (
    `id` VARCHAR(30) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `user_id` VARCHAR(30) NOT NULL,
    `name` VARCHAR(40) NOT NULL,
    `color` CHAR(7) NOT NULL,
    `icon` VARCHAR(40) NOT NULL,

    UNIQUE INDEX `categories_user_id_name_key`(`user_id`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tasks` (
    `id` VARCHAR(30) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `user_id` VARCHAR(30) NOT NULL,
    `category_id` VARCHAR(30) NULL,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `status` ENUM('TODO', 'IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'TODO',
    `priority` ENUM('HIGH', 'MEDIUM', 'LOW', 'NONE') NOT NULL DEFAULT 'NONE',
    `due_date` DATE NULL,
    `due_time` TIME(0) NULL,
    `is_pinned` BOOLEAN NOT NULL DEFAULT false,
    `completed_at` DATETIME(3) NULL,
    `deleted_at` DATETIME(3) NULL,

    INDEX `tasks_user_id_deleted_at_status_idx`(`user_id`, `deleted_at`, `status`),
    INDEX `tasks_user_id_deleted_at_due_date_idx`(`user_id`, `deleted_at`, `due_date`),
    INDEX `tasks_user_id_category_id_idx`(`user_id`, `category_id`),
    INDEX `tasks_user_id_priority_idx`(`user_id`, `priority`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `subtasks` (
    `id` VARCHAR(30) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `task_id` VARCHAR(30) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `is_completed` BOOLEAN NOT NULL DEFAULT false,
    `position` INTEGER NOT NULL,

    INDEX `subtasks_task_id_position_idx`(`task_id`, `position`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `creation_keys` (
    `id` VARCHAR(30) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `user_id` VARCHAR(30) NOT NULL,
    `request_key` CHAR(36) NOT NULL,
    `operation` VARCHAR(80) NOT NULL,
    `payload_hash` CHAR(64) NOT NULL,
    `resource_id` VARCHAR(30) NOT NULL,

    UNIQUE INDEX `creation_keys_user_id_request_key_key`(`user_id`, `request_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `categories` ADD CONSTRAINT `categories_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `subtasks` ADD CONSTRAINT `subtasks_task_id_fkey` FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `creation_keys` ADD CONSTRAINT `creation_keys_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE users ADD CONSTRAINT demo_expiry CHECK (NOT is_demo OR demo_expires_at IS NOT NULL);
ALTER TABLE tasks ADD CONSTRAINT deadline CHECK (due_time IS NULL OR due_date IS NOT NULL),
 ADD CONSTRAINT completion CHECK ((status = 'COMPLETED') = (completed_at IS NOT NULL));
