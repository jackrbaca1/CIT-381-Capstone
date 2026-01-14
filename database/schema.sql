-- Schema for Project 8: 3D Asset Manager
-- Includes tables, constraints, views, and stored procedures.

DROP USER IF EXISTS 'p8_user'@'%';
CREATE USER 'p8_user'@'%' IDENTIFIED BY 'secure_pass_123';

DROP DATABASE IF EXISTS schema_p8;
CREATE DATABASE schema_p8;
USE schema_p8;

-- 1. Client Table (The 3rd table option)
CREATE TABLE client (
    client_id INT AUTO_INCREMENT PRIMARY KEY,
    client_name VARCHAR(100) NOT NULL,
    contact_email VARCHAR(100) NOT NULL,
    contract_start_date DATE,
    is_active BOOLEAN DEFAULT TRUE
);

-- 2. Project Table (One-to-Many with Client)
CREATE TABLE project (
    project_id INT AUTO_INCREMENT PRIMARY KEY,
    client_ref_id INT NOT NULL,
    project_name VARCHAR(100) NOT NULL,
    description TEXT, -- Added description field
    target_software VARCHAR(50), -- e.g., Unity, Unreal, Blender
    start_date DATE NOT NULL,
    is_complete BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (client_ref_id) REFERENCES client(client_id) ON DELETE CASCADE
);

-- 3. Asset Table (One-to-Many with Project)
CREATE TABLE asset (
    asset_id INT AUTO_INCREMENT PRIMARY KEY,
    project_ref_id INT NOT NULL,
    asset_name VARCHAR(100) NOT NULL,
    description TEXT, -- Added description field
    file_type VARCHAR(10) NOT NULL, -- .fbx, .obj, .blend
    download_url VARCHAR(255), -- Added file link
    poly_count INT DEFAULT 0,
    is_texture BOOLEAN DEFAULT FALSE,
    last_modified DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_ref_id) REFERENCES project(project_id) ON DELETE CASCADE
);

-- Advanced SQL 1: View
-- complex view joining three tables for reporting
CREATE OR REPLACE VIEW v_full_project_summary AS
SELECT 
    c.client_name,
    p.project_name,
    p.is_complete,
    COUNT(a.asset_id) as total_assets,
    SUM(a.poly_count) as total_polygons
FROM 
    client c
JOIN 
    project p ON c.client_id = p.client_ref_id
LEFT JOIN 
    asset a ON p.project_id = a.project_ref_id
GROUP BY 
    p.project_id, c.client_name, p.project_name;

-- Advanced SQL 2: Stored Procedure
-- Updates project status and logs the completion time (simulated logic)
CREATE PROCEDURE sp_complete_project(IN p_project_id INT)
BEGIN
    UPDATE project 
    SET is_complete = TRUE 
    WHERE project_id = p_project_id;
    
    -- Return the updated record confirmation
    SELECT project_id, project_name, is_complete 
    FROM project 
    WHERE project_id = p_project_id;
END;

-- Grant Permissions
GRANT ALL PRIVILEGES ON schema_p8.* TO 'p8_user'@'%';
FLUSH PRIVILEGES;
