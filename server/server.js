// server.js - Project 8 Capstone API
const express = require('express');
const mysql = require('mysql');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve frontend files

// Database Connection
const pool = mysql.createPool({
    connectionLimit: 10,
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'p8_user',
    password: process.env.DB_PASSWORD || 'secure_pass_123',
    database: process.env.DB_DATABASE || 'schema_p8'
});

// Test DB Connection
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to database:', err);
    } else {
        console.log('Connected to MySQL database');
        connection.release();
    }
});

// --- API ENDPOINTS ---

// 1. PROJECTS (CRUD)

// GET All Projects (with Client Name via JOIN)
app.get('/api/projects', (req, res) => {
    const sql = `
        SELECT p.*, c.client_name 
        FROM project p 
        JOIN client c ON p.client_ref_id = c.client_id
        ORDER BY p.start_date DESC
    `;
    pool.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET Single Project
app.get('/api/projects/:id', (req, res) => {
    const sql = 'SELECT * FROM project WHERE project_id = ?';
    pool.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: 'Project not found' });
        res.json(results[0]);
    });
});

// CREATE Project
app.post('/api/projects', (req, res) => {
    const { client_ref_id, project_name, description, target_software, start_date } = req.body;
    if (!project_name || !client_ref_id) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    const sql = 'INSERT INTO project (client_ref_id, project_name, description, target_software, start_date) VALUES (?, ?, ?, ?, ?)';
    pool.query(sql, [client_ref_id, project_name, description, target_software, start_date], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, message: 'Project created' });
    });
});

// UPDATE Project
app.put('/api/projects/:id', (req, res) => {
    const { project_name, description, target_software, is_complete } = req.body;
    
    // Dynamic update query helper to handle partial updates
    // For simplicity in this capstone, we'll just update all fields provided or keep existing if handled by frontend
    // But here we will just use a standard UPDATE for all fields
    const sql = 'UPDATE project SET project_name=?, description=?, target_software=?, is_complete=? WHERE project_id=?';
    pool.query(sql, [project_name, description, target_software, is_complete, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Project updated' });
    });
});

// TOGGLE STATUS (Unmark/Mark)
app.put('/api/projects/:id/status', (req, res) => {
    const { is_complete } = req.body;
    const sql = 'UPDATE project SET is_complete=? WHERE project_id=?';
    pool.query(sql, [is_complete, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Project status updated' });
    });
});

// DELETE Project
app.delete('/api/projects/:id', (req, res) => {
    const sql = 'DELETE FROM project WHERE project_id = ?';
    pool.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Project deleted' });
    });
});

// 2. ASSETS (CRUD)

// GET All Assets
app.get('/api/assets', (req, res) => {
    const sql = 'SELECT * FROM asset ORDER BY asset_name';
    pool.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET Assets by Project
app.get('/api/projects/:id/assets', (req, res) => {
    const sql = 'SELECT * FROM asset WHERE project_ref_id = ?';
    pool.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// CREATE Asset
app.post('/api/assets', (req, res) => {
    const { project_ref_id, asset_name, description, download_url, file_type, poly_count, is_texture } = req.body;
    const sql = 'INSERT INTO asset (project_ref_id, asset_name, description, download_url, file_type, poly_count, is_texture) VALUES (?, ?, ?, ?, ?, ?, ?)';
    pool.query(sql, [project_ref_id, asset_name, description, download_url, file_type, poly_count, is_texture], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, message: 'Asset created' });
    });
});

// UPDATE Asset
app.put('/api/assets/:id', (req, res) => {
    const { asset_name, description, project_ref_id, download_url, file_type, poly_count, is_texture } = req.body;
    const sql = 'UPDATE asset SET asset_name=?, description=?, project_ref_id=?, download_url=?, file_type=?, poly_count=?, is_texture=? WHERE asset_id=?';
    pool.query(sql, [asset_name, description, project_ref_id, download_url, file_type, poly_count, is_texture, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Asset updated' });
    });
});

// DELETE Asset
app.delete('/api/assets/:id', (req, res) => {
    const sql = 'DELETE FROM asset WHERE asset_id = ?';
    pool.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Asset deleted' });
    });
});

// 3. CLIENTS & OPTIONS

// GET All Clients
app.get('/api/clients', (req, res) => {
    const sql = 'SELECT client_id, client_name FROM client ORDER BY client_name';
    pool.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// POST New Client (for "Other" option)
app.post('/api/clients', (req, res) => {
    const { client_name, contact_email } = req.body;
    if (!client_name) return res.status(400).json({ error: 'Client name required' });
    
    const sql = 'INSERT INTO client (client_name, contact_email, contract_start_date) VALUES (?, ?, CURDATE())';
    pool.query(sql, [client_name, contact_email || 'pending@example.com'], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ client_id: result.insertId, client_name });
    });
});

// GET Distinct Software Options
app.get('/api/options/software', (req, res) => {
    pool.query('SELECT DISTINCT target_software FROM project WHERE target_software IS NOT NULL ORDER BY target_software', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results.map(r => r.target_software));
    });
});

// GET Distinct File Types
app.get('/api/options/filetypes', (req, res) => {
    pool.query('SELECT DISTINCT file_type FROM asset WHERE file_type IS NOT NULL ORDER BY file_type', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results.map(r => r.file_type));
    });
});

// --- ADVANCED SQL ENDPOINTS ---

// Advanced 1: View (Summary Report)
app.get('/api/reports/summary', (req, res) => {
    // Querying the Database View created in schema.sql
    const sql = 'SELECT * FROM v_full_project_summary';
    pool.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Advanced 2: Stored Procedure (Mark Project Complete)
app.post('/api/projects/:id/complete', (req, res) => {
    const projectId = req.params.id;
    // Calling the Stored Procedure
    const sql = 'CALL sp_complete_project(?)';
    pool.query(sql, [projectId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        // Stored procedures return an array of result sets. 
        // The first element is the result of the SELECT inside the SP.
        res.json({ message: 'Project marked complete via Stored Procedure', data: results[0] });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
