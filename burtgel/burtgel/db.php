<?php
// Тохиргоог docker-compose.yml-ийн environment-ээс уншина
$conn = new mysqli(
  getenv("DB_HOST") ?: "127.0.0.1",
  getenv("DB_USER") ?: "ncd",
  getenv("DB_PASS") ?: "ncd123",
  getenv("DB_NAME") ?: "ncd_chess",
  (int) (getenv("DB_PORT") ?: 3307)
);
$conn->set_charset("utf8mb4");
