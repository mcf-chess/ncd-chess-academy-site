CREATE DATABASE IF NOT EXISTS ncd_chess CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ncd_chess;

CREATE TABLE IF NOT EXISTS registrations (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  child_name  VARCHAR(100) NOT NULL,
  age         TINYINT UNSIGNED NOT NULL,
  parent_name VARCHAR(100),
  phone       CHAR(8) NOT NULL,
  email       VARCHAR(150),
  level       ENUM('beginner', 'intermediate', 'advanced') NOT NULL,
  schedule    ENUM('weekday-morning', 'weekday-evening', 'weekend') NOT NULL,
  note        TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
