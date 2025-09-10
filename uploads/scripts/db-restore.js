/**
 * Database Restore Script for Saarthi Card KYC System
 * 
 * This script restores a backup of the SQLite database.
 * Usage: node scripts/db-restore.js <backup-file>
 */

const fs = require('fs');
const path = require('path');

// Target database path
const DB_PATH = path.join(__dirname, '..', 'saarthi_kyc.db');

// Get backup file from command line args
const backupFile = process.argv[2];

if (!backupFile) {
    console.error('Error: Backup file name is required');
    console.log('Usage: node scripts/db-restore.js <backup-file>');
    
    // List available backups
    const backupsDir = path.join(__dirname, '..', 'backups');
    if (fs.existsSync(backupsDir)) {
        const backups = fs.readdirSync(backupsDir).filter(file => file.endsWith('.db'));
        if (backups.length > 0) {
            console.log('\nAvailable backups:');
            backups.forEach(backup => console.log(`- ${backup}`));
        } else {
            console.log('\nNo backups found in the backups directory.');
        }
    }
    
    process.exit(1);
}

// Resolve backup file path
let backupPath;
if (path.isAbsolute(backupFile)) {
    backupPath = backupFile;
} else {
    // Check if the file exists in the backups directory
    const backupsDir = path.join(__dirname, '..', 'backups');
    backupPath = path.join(backupsDir, backupFile);
    
    // If not found, try adding .db extension
    if (!fs.existsSync(backupPath) && !backupFile.endsWith('.db')) {
        backupPath = path.join(backupsDir, `${backupFile}.db`);
    }
}

// Check if backup file exists
if (!fs.existsSync(backupPath)) {
    console.error(`Error: Backup file not found at ${backupPath}`);
    process.exit(1);
}

// Create a backup of the current database before restoring
if (fs.existsSync(DB_PATH)) {
    const timestamp = Date.now();
    const currentBackupPath = path.join(__dirname, '..', 'backups', `pre-restore-${timestamp}.db`);
    
    try {
        // Ensure backups directory exists
        const backupsDir = path.join(__dirname, '..', 'backups');
        if (!fs.existsSync(backupsDir)) {
            fs.mkdirSync(backupsDir, { recursive: true });
        }
        
        fs.copyFileSync(DB_PATH, currentBackupPath);
        console.log(`Created backup of current database: ${currentBackupPath}`);
    } catch (error) {
        console.error(`Warning: Failed to backup current database: ${error.message}`);
        console.log('Continuing with restore operation...');
    }
}

// Restore database by copying the backup file
try {
    fs.copyFileSync(backupPath, DB_PATH);
    console.log(`Database restored successfully from: ${backupPath}`);
    process.exit(0);
} catch (error) {
    console.error(`Error restoring database: ${error.message}`);
    process.exit(1);
}