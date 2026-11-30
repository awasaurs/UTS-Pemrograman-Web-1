CREATE DATABASE IF NOT EXISTS kopi_giri_mekar
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kopi_giri_mekar;

CREATE TABLE IF NOT EXISTS petani (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_petani VARCHAR(50) NOT NULL UNIQUE,
  nama_petani VARCHAR(120) NOT NULL,
  alamat TEXT NOT NULL,
  luas_lahan DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS data_panen (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_petani VARCHAR(50) NOT NULL,
  periode_panen VARCHAR(30) NOT NULL,
  hasil_panen_kg DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  tanggal_catat DATE NOT NULL,
  CONSTRAINT fk_panen_petani FOREIGN KEY (id_petani)
    REFERENCES petani(id_petani)
    ON UPDATE CASCADE
    ON DELETE CASCADE
);

INSERT INTO petani (id_petani, nama_petani, alamat, luas_lahan) VALUES
('GM-001', 'Asep Suryana', 'Kp. Giri Mekar RT 01/RW 02', 1.50),
('GM-002', 'Dedi Kurniawan', 'Kp. Babakan Kopi RT 03/RW 04', 2.20),
('GM-003', 'Siti Aminah', 'Kp. Pasir Luhur RT 02/RW 06', 1.10)
ON DUPLICATE KEY UPDATE nama_petani = VALUES(nama_petani);

INSERT INTO data_panen (id_petani, periode_panen, hasil_panen_kg, tanggal_catat) VALUES
('GM-001', '2026-Q2', 850.00, '2026-06-15'),
('GM-002', '2026-Q2', 1240.00, '2026-06-18'),
('GM-003', '2026-Q2', 620.00, '2026-06-20');