/**
 * Database Utility Module for Saarthi Card KYC System
 * 
 * This module provides a consistent interface for database operations
 * throughout the application.
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Database file path
const DB_PATH = path.join(__dirname, 'saarthi_kyc.db');

// Ensure the database directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Create a database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    db.serialize(() => {
        // Create users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            enrollment_id TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            aadhaar TEXT NOT NULL,
            date_of_birth TEXT NOT NULL,
            gender TEXT NOT NULL,
            address TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT,
            photo_filename TEXT,
            fingerprint_filename TEXT,
            qr_data TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Create verification_logs table
        db.run(`CREATE TABLE IF NOT EXISTS verification_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            enrollment_id TEXT NOT NULL,
            verification_type TEXT NOT NULL,
            verification_result TEXT NOT NULL,
            verified_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (enrollment_id) REFERENCES users (enrollment_id)
        )`);

        // Create indexes for better performance
        db.run(`CREATE INDEX IF NOT EXISTS idx_users_enrollment_id ON users(enrollment_id)`);
        db.run(`CREATE INDEX IF NOT EXISTS idx_verification_logs_enrollment_id ON verification_logs(enrollment_id)`);
    });
}

/**
 * User operations
 */
const userOperations = {
    // Create a new user
    createUser: (userData) => {
        return new Promise((resolve, reject) => {
            const {
                enrollment_id,
                full_name,
                aadhaar,
                date_of_birth,
                gender,
                address,
                phone,
                email,
                photo_filename,
                fingerprint_filename,
                qr_data
            } = userData;

            const sql = `INSERT INTO users (
                enrollment_id, full_name, aadhaar, date_of_birth, gender, 
                address, phone, email, photo_filename, fingerprint_filename, qr_data
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

            db.run(sql, [
                enrollment_id,
                full_name,
                aadhaar,
                date_of_birth,
                gender,
                address,
                phone,
                email || null,
                photo_filename || null,
                fingerprint_filename || null,
                qr_data
            ], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({
                        id: this.lastID,
                        enrollment_id
                    });
                }
            });
        });
    },

    // Get user by enrollment ID
    getUserByEnrollmentId: (enrollment_id) => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM users WHERE enrollment_id = ?`;
            
            db.get(sql, [enrollment_id], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    },

    // Get user by Aadhaar number
    getUserByAadhaar: (aadhaar) => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM users WHERE aadhaar = ?`;
            
            db.get(sql, [aadhaar], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    },

    // Get all users
    getAllUsers: () => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM users ORDER BY created_at DESC`;
            
            db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }
};

/**
 * Verification operations
 */
const verificationOperations = {
    // Log a verification attempt
    logVerification: (verificationData) => {
        return new Promise((resolve, reject) => {
            const {
                enrollment_id,
                verification_type,
                verification_result
            } = verificationData;

            const sql = `INSERT INTO verification_logs (
                enrollment_id, verification_type, verification_result
            ) VALUES (?, ?, ?)`;

            db.run(sql, [
                enrollment_id,
                verification_type,
                verification_result
            ], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({
                        id: this.lastID
                    });
                }
            });
        });
    },

    // Get verification logs for a user
    getVerificationLogs: (enrollment_id) => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM verification_logs 
                        WHERE enrollment_id = ? 
                        ORDER BY verified_at DESC`;
            
            db.all(sql, [enrollment_id], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }
};

// Export the database and operations
module.exports = {
    db,
    userOperations,
    verificationOperations
};