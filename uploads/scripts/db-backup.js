/**
 * Database Backup Script for Saarthi Card KYC System
 * 
 * This script creates a backup of the SQLite database.
 * Usage: node scripts/db-backup.js [backup-name]
 */

const fs = require('fs');
const path = require('path');

// Source database path
const DB_PATH = path.join(__dirname, '..', 'saarthi_kyc.db');

// Get backup name from command line args or use timestamp
const backupName = process.argv[2] || `backup-${Date.now()}`;

// Create backups directory if it doesn't exist
const backupsDir = path.join(__dirname, '..', 'backups');
if (!fs.existsSync(backupsDir)) {
    fs.mkdirSync(backupsDir, { recursive: true });
    console.log(`Created backups directory: ${backupsDir}`);
}

// Backup file path
const backupPath = path.join(backupsDir, `${backupName}.db`);

// Check if source database exists
if (!fs.existsSync(DB_PATH)) {
    console.error(`Error: Database file not found at ${DB_PATH}`);
    process.exit(1);
}

// Create backup by copying the database file
try {
    fs.copyFileSync(DB_PATH, backupPath);
    console.log(`Database backup created successfully: ${backupPath}`);
    process.exit(0);
} catch (error) {
    console.error(`Error creating database backup: ${error.message}`);
    process.exit(1);
}