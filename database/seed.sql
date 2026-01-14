-- Seed Data for Project 8

USE schema_p8;

-- Clients
INSERT INTO client (client_name, contact_email, contract_start_date) VALUES
('PolyDyne Systems', 'contact@polydyne.com', '2023-01-15'),
('Nebula Studios', 'art@nebulastudios.net', '2023-03-10'),
('Vanguard Games', 'producer@vanguard.io', '2023-06-22');

-- Projects
-- Linking to clients 1, 2, and 3
INSERT INTO project (client_ref_id, project_name, description, target_software, start_date, is_complete) VALUES
(1, 'CyberPunk UI Kit', 'Neon-style HUD elements for mobile game', 'Unity', '2023-02-01', TRUE),
(1, 'Vehicle Pack A', 'Low-poly racing cars', 'Unreal Engine 5', '2023-04-15', FALSE),
(2, 'Character Base Mesh', 'Anatomy study for main hero', 'Blender', '2023-03-20', TRUE),
(3, 'Fantasy Weapons', 'Swords and axes with hand-painted textures', 'Maya', '2023-07-01', FALSE);

-- Assets
-- Linked to various projects
INSERT INTO asset (project_ref_id, asset_name, description, download_url, file_type, poly_count, is_texture) VALUES
(1, 'Holographic Button', 'Transparent blue UI element', 'https://drive.google.com/file/d/fake1', 'PNG', 0, TRUE),
(1, 'Cyber Panel', 'Modular wall panel with glowing edges', 'https://drive.google.com/file/d/fake2', 'FBX', 1200, FALSE),
(2, 'Sports Car Chassis', 'High-poly main body mesh', 'https://dropbox.com/s/fake3', 'OBJ', 45000, FALSE),
(2, 'Tire Rubber', 'Tread pattern texture', NULL, 'TGA', 0, TRUE),
(3, 'Human Male Base', 'Rigged character mesh', 'https://drive.google.com/file/d/fake4', 'BLEND', 15000, FALSE),
(4, 'Broadsword', 'Standard iron sword', NULL, 'FBX', 3200, FALSE),
(4, 'Magic Staff', 'Wooden staff with crystal top', 'https://onedrive.live.com/?id=fake5', 'FBX', 4500, FALSE);
