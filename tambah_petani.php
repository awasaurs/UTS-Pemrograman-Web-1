<?php
header("Content-Type: application/json; charset=utf-8");
require_once "koneksi.php";

$rawInput = file_get_contents("php://input");
$data = json_decode($rawInput, true);

$idPetani   = trim($data["idPetani"] ?? $_POST["id_petani"] ?? "");
$namaPetani = trim($data["namaPetani"] ?? $_POST["nama_petani"] ?? "");
$alamat     = trim($data["alamat"] ?? $_POST["alamat"] ?? "");
$luasLahan  = floatval($data["luasLahan"] ?? $_POST["luas_lahan"] ?? 0);

// Validasi input agar nama petani dan ID petani tidak kosong
if ($idPetani === "" || $namaPetani === "") {
    http_response_code(400);
    echo json_encode([
        "status"  => "error",
        "message" => "ID Petani dan Nama Petani wajib diisi."
    ]);
    exit;
}

if ($luasLahan <= 0) {
    http_response_code(400);
    echo json_encode([
        "status"  => "error",
        "message" => "Luas lahan harus lebih dari 0 hektare."
    ]);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO petani (id_petani, nama_petani, alamat, luas_lahan) VALUES (?, ?, ?, ?)"
);
$stmt->bind_param("sssd", $idPetani, $namaPetani, $alamat, $luasLahan);

if ($stmt->execute()) {
    echo json_encode([
        "status"  => "success",
        "message" => "Data petani berhasil ditambahkan ke database."
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status"  => "error",
        "message" => "Gagal menyimpan data: " . $stmt->error
    ]);
}

$stmt->close();
$conn->close();