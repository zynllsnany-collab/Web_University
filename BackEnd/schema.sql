CREATE DATABASE IF NOT EXISTS university_admission CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE university_admission;
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS officers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS colleges (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS majors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    college_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    fee DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_majors_college FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS applications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(200) NOT NULL,
    email VARCHAR(150) NULL,
    phone VARCHAR(50) NULL,
    college_id INT NULL,
    major_id INT NULL,
    grade DECIMAL(5,2) DEFAULT 0.00,
    status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_applications_college FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE SET NULL,
    CONSTRAINT fk_applications_major FOREIGN KEY (major_id) REFERENCES majors(id) ON DELETE SET NULL
) DEFAULT CHARSET=utf8mb4;

INSERT INTO admins (name, email, code)
VALUES ('زين السناني', 'admin@university.edu', '2026')
ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email), code = VALUES(code);

INSERT INTO colleges (name)
VALUES ('كلية الهندسة'), ('كلية الطب'), ('كلية العلوم الإدارية')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO majors (college_id, name)
SELECT c.id, seed.name
FROM colleges c
JOIN (
    SELECT 'كلية الهندسة' AS college_name, 'تقنية معلومات' AS name
    UNION ALL SELECT 'كلية الهندسة', 'الهندسة المدنية'
    UNION ALL SELECT 'كلية الطب', 'طب بشري'
    UNION ALL SELECT 'كلية الطب', 'صيدلة'
    UNION ALL SELECT 'كلية العلوم الإدارية', 'إدارة أعمال'
    UNION ALL SELECT 'كلية العلوم الإدارية', 'محاسبة'
) seed ON seed.college_name = c.name
WHERE NOT EXISTS (
    SELECT 1 FROM majors existing WHERE existing.college_id = c.id AND existing.name = seed.name
);
