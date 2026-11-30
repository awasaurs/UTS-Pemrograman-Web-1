<?php
header("Content-Type: application/json; charset=utf-8");
require_once "koneksi.php";

$nama = "%" . trim($_GET["nama"] ?? "") . "%";

$stmt = $conn->prepare(
    "SELECT id, id_petani, nama_petani, alamat, luas_lahan, created_at
     FROM petani
     WHERE nama_petani LIKE ?
     ORDER BY id ASC"
);
$stmt->bind_param("s", $nama);
$stmt->execute();

$result = $stmt->get_result();
$rows = [];

while ($row = $result->fetch_assoc()) {
    $rows[] = $row;
}

echo json_encode([
    "status" => "success",
    "data"   => $rows
]);

$stmt->close();
$conn->close();