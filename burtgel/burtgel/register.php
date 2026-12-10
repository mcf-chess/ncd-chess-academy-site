<?php
header("Content-Type: application/json");

function hariu($success, $message = "", $code = 200) {
  http_response_code($code);
  echo json_encode(["success" => $success, "message" => $message]);
  exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
  hariu(false, "Зөвхөн POST хүсэлт хүлээн авна", 405);
}

$child    = trim($_POST["child_name"] ?? "");
$age      = (int) ($_POST["age"] ?? 0);
$parent   = trim($_POST["parent_name"] ?? "");
$phone    = trim($_POST["phone"] ?? "");
$email    = trim($_POST["email"] ?? "");
$level    = $_POST["level"] ?? "";
$schedule = $_POST["schedule"] ?? "";
$note     = trim($_POST["note"] ?? "");

// Серверийн шалгалт
if ($child === "")                                      hariu(false, "Сурагчийн нэрээ оруулна уу", 400);
if ($age < 4 || $age > 99)                              hariu(false, "Нас 4-99 хооронд байна", 400);
if (!preg_match("/^[0-9]{8}$/", $phone))                hariu(false, "Утасны дугаар 8 оронтой байна", 400);
if ($email !== "" && !filter_var($email, FILTER_VALIDATE_EMAIL)) hariu(false, "Имэйл буруу байна", 400);
if (!in_array($level, ["beginner", "intermediate", "advanced"]))           hariu(false, "Түвшнээ сонгоно уу", 400);
if (!in_array($schedule, ["weekday-morning", "weekday-evening", "weekend"])) hariu(false, "Хичээлийн цагаа сонгоно уу", 400);
if (empty($_POST["agree"]))                             hariu(false, "Мэдээллээ баталгаажуулна уу", 400);

try {
  require "db.php";
  $stmt = $conn->prepare(
    "INSERT INTO registrations (child_name, age, parent_name, phone, email, level, schedule, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  $stmt->bind_param("sissssss", $child, $age, $parent, $phone, $email, $level, $schedule, $note);
  $stmt->execute();
  hariu(true, "Амжилттай бүртгэгдлээ");
} catch (mysqli_sql_exception $e) {
  hariu(false, "Серверийн алдаа гарлаа", 500);
}
