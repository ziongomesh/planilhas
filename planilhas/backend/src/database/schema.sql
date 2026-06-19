-- ====== ERP Financeiro - Schema MySQL ======
CREATE DATABASE IF NOT EXISTS software_finance
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE software_finance;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(150),
  software_version ENUM('3.6','4.0.2','4.5.4') NOT NULL,
  plan_type ENUM('mensal','semanal','personalizado') NOT NULL DEFAULT 'mensal',
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  due_date DATE NOT NULL,
  status ENUM('ativo','inativo','vencendo','atrasado') NOT NULL DEFAULT 'ativo',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_clients_due (due_date),
  INDEX idx_clients_status (status),
  INDEX idx_clients_version (software_version)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS financial_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('entrada','saida') NOT NULL,
  category VARCHAR(60) NOT NULL,   -- pagamento, venda, renovacao, vps, funcionarios, apis, marketing, infra, outros
  description VARCHAR(255),
  amount DECIMAL(12,2) NOT NULL,
  transaction_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_fin_type (type),
  INDEX idx_fin_date (transaction_date),
  INDEX idx_fin_cat (category)
) ENGINE=InnoDB;
