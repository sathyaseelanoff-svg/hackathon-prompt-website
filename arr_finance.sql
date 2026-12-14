CREATE DATABASE IF NOT EXISTS arr_finance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE arr_finance;

SET FOREIGN_KEY_CHECKS=0;
DROP TABLE IF EXISTS lead_followups, leads, ev_cost_records, risk_assessments, ownership_costs, affordability_profiles, recommendations, vehicle_features, vehicles, dealers, users;
SET FOREIGN_KEY_CHECKS=1;

CREATE TABLE users (
 id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(120) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL,
 role ENUM('admin','dealer','customer') NOT NULL DEFAULT 'customer',
 phone VARCHAR(30) NULL,
 is_active TINYINT(1) NOT NULL DEFAULT 1,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE dealers (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL UNIQUE,
 business_name VARCHAR(160) NOT NULL,
 city VARCHAR(100),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_dealer_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE vehicles (
 id INT AUTO_INCREMENT PRIMARY KEY,
 dealer_id INT NULL,
 make VARCHAR(80) NOT NULL,
 model VARCHAR(100) NOT NULL,
 year SMALLINT NOT NULL,
 price DECIMAL(13,2) NOT NULL,
 fuel ENUM('Petrol','Diesel','Electric','Hybrid') NOT NULL,
 body_type ENUM('Sedan','SUV','Hatchback','Bike','Other') NOT NULL DEFAULT 'Other',
 transmission ENUM('Manual','Automatic','Other') NOT NULL DEFAULT 'Manual',
 mileage DECIMAL(7,2) NOT NULL DEFAULT 0,
 status ENUM('available','reserved','sold') NOT NULL DEFAULT 'available',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_vehicle_search(status,price,fuel,body_type),
 CONSTRAINT fk_vehicle_dealer FOREIGN KEY(dealer_id) REFERENCES dealers(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE vehicle_features (
 id INT AUTO_INCREMENT PRIMARY KEY,
 vehicle_id INT NOT NULL,
 feature VARCHAR(120) NOT NULL,
 CONSTRAINT fk_feature_vehicle FOREIGN KEY(vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE recommendations (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 preferences_json JSON NOT NULL,
 results_json JSON NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE affordability_profiles (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 monthly_income DECIMAL(13,2) NOT NULL,
 monthly_expenses DECIMAL(13,2) NOT NULL,
 existing_emi DECIMAL(13,2) NOT NULL,
 down_payment DECIMAL(13,2) NOT NULL,
 suggested_emi DECIMAL(13,2) NOT NULL,
 estimated_budget DECIMAL(13,2) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE ownership_costs (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 vehicle_price DECIMAL(13,2) NOT NULL,
 annual_distance DECIMAL(10,2) NOT NULL,
 years TINYINT NOT NULL,
 total_cost DECIMAL(13,2) NOT NULL,
 assumptions_json JSON NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE risk_assessments (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 vehicle_age DECIMAL(5,1) NOT NULL,
 odometer_km DECIMAL(12,1) NOT NULL,
 accident_status VARCHAR(20) NOT NULL,
 service_status VARCHAR(20) NOT NULL,
 document_status VARCHAR(20) NOT NULL,
 risk_score TINYINT NOT NULL,
 risk_level VARCHAR(20) NOT NULL,
 flags_json JSON NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE ev_cost_records (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 annual_distance DECIMAL(10,2) NOT NULL,
 petrol_cost DECIMAL(13,2) NOT NULL,
 ev_energy_cost DECIMAL(13,2) NOT NULL,
 annual_saving DECIMAL(13,2) NOT NULL,
 premium DECIMAL(13,2) NOT NULL,
 assumptions_json JSON NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE leads (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 customer_name VARCHAR(120) NOT NULL,
 phone VARCHAR(30) NOT NULL,
 vehicle_interest VARCHAR(180),
 assigned_dealer_id INT NULL,
 created_by INT NOT NULL,
 status ENUM('new','contacted','qualified','won','lost') NOT NULL DEFAULT 'new',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_lead_dealer(assigned_dealer_id,status),
 FOREIGN KEY(assigned_dealer_id) REFERENCES users(id) ON DELETE SET NULL,
 FOREIGN KEY(created_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE lead_followups (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 lead_id BIGINT NOT NULL,
 user_id INT NOT NULL,
 note TEXT,
 status VARCHAR(20) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(lead_id) REFERENCES leads(id) ON DELETE CASCADE,
 FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- Demo password for both accounts: Password@123
INSERT INTO users(name,email,password_hash,role,phone) VALUES
('ARR Administrator','admin@arrfinance.local','$2y$12$kkAOSj4IbqvqcHEcuwgnrO9v3g2V.6VfiSzcuz/YD8/FypkErebC6','admin','9000000001'),
('Demo Dealer','dealer@arrfinance.local','$2y$12$kkAOSj4IbqvqcHEcuwgnrO9v3g2V.6VfiSzcuz/YD8/FypkErebC6','dealer','9000000002'),
('Demo Customer','customer@arrfinance.local','$2y$12$kkAOSj4IbqvqcHEcuwgnrO9v3g2V.6VfiSzcuz/YD8/FypkErebC6','customer','9000000003');

INSERT INTO dealers(user_id,business_name,city) VALUES(2,'ARR Demo Motors','Coimbatore');

INSERT INTO vehicles(dealer_id,make,model,year,price,fuel,body_type,transmission,mileage) VALUES
(1,'Hyundai','Verna',2023,1250000,'Petrol','Sedan','Automatic',18.6),
(1,'Tata','Nexon',2024,1180000,'Petrol','SUV','Manual',17.4),
(1,'Maruti Suzuki','Baleno',2023,850000,'Petrol','Hatchback','Manual',22.3),
(1,'Mahindra','XUV700',2022,1950000,'Diesel','SUV','Automatic',15.0),
(1,'Tata','Nexon EV',2024,1550000,'Electric','SUV','Automatic',7.2),
(1,'Toyota','Hyryder Hybrid',2023,1780000,'Hybrid','SUV','Automatic',27.0),
(1,'Honda','City',2021,950000,'Petrol','Sedan','Manual',17.8),
(1,'Royal Enfield','Classic 350',2024,210000,'Petrol','Bike','Manual',35.0);

INSERT INTO leads(customer_name,phone,vehicle_interest,assigned_dealer_id,created_by,status) VALUES
('Sample Customer','9876543210','Tata Nexon',2,1,'new'),
('Another Customer','9876501234','Hyundai Verna',2,1,'contacted');
