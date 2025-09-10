/**
 * Database Initialization Script for Saarthi Card KYC System
 * 
 * This script initializes the database with the required tables and indexes.
 * Run this script to set up a fresh database or update an existing one.
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Database file path
const DB_PATH = path.join(__dirname, '..', 'saarthi_kyc.db');

// Ensure the database directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Create a database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        process.exit(1);
    } else {
        console.log('Connected to SQLite database at:', DB_PATH);
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    console.log('Initializing database tables...');
    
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
        )`, (err) => {
            if (err) {
                console.error('Error creating users table:', err.message);
            } else {
                console.log('Users table created or already exists');
            }
        });

        // Create verification_logs table
        db.run(`CREATE TABLE IF NOT EXISTS verification_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            enrollment_id TEXT NOT NULL,
            verification_type TEXT NOT NULL,
            verification_result TEXT NOT NULL,
            verified_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (enrollment_id) REFERENCES users (enrollment_id)
        )`, (err) => {
            if (err) {
                console.error('Error creating verification_logs table:', err.message);
            } else {
                console.log('Verification logs table created or already exists');
            }
        });

        // Create indexes for better performance
        db.run(`CREATE INDEX IF NOT EXISTS idx_users_enrollment_id ON users(enrollment_id)`, (err) => {
            if (err) {
                console.error('Error creating index on users.enrollment_id:', err.message);
            } else {
                console.log('Index on users.enrollment_id created or already exists');
            }
        });

        db.run(`CREATE INDEX IF NOT EXISTS idx_verification_logs_enrollment_id ON verification_logs(enrollment_id)`, (err) => {
            if (err) {
                console.error('Error creating index on verification_logs.enrollment_id:', err.message);
            } else {
                console.log('Index on verification_logs.enrollment_id created or already exists');
            }
        });

        // Add sample data if needed for testing
        // Uncomment the following code to add sample data
        /*
        db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
            if (err) {
                console.error('Error checking users count:', err.message);
            } else if (row.count === 0) {
                console.log('Adding sample user data for testing...');
                // Add sample user here
            }
        });
        */

        console.log('Database initialization completed');
        
        // Close the database connection
        db.close((err) => {
            if (err) {
                console.error('Error closing database:', err.message);
            } else {
                console.log('Database connection closed');
            }
            process.exit(0);
        });
    });
}