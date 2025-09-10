/**
 * Database Migration Script for Saarthi Card KYC System
 * 
 * This script applies database migrations to update the schema.
 * Usage: node scripts/db-migrate.js
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Database file path
const DB_PATH = path.join(__dirname, '..', 'saarthi_kyc.db');

// Ensure the database exists
if (!fs.existsSync(DB_PATH)) {
    console.error(`Error: Database file not found at ${DB_PATH}`);
    console.log('Please run npm run init-db first to create the database.');
    process.exit(1);
}

// Create a database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        process.exit(1);
    } else {
        console.log('Connected to SQLite database at:', DB_PATH);
        runMigrations();
    }
});

// Run migrations
async function runMigrations() {
    console.log('Checking for migrations...');
    
    // Create migrations table if it doesn't exist
    await createMigrationsTable();
    
    // Get applied migrations
    const appliedMigrations = await getAppliedMigrations();
    
    // Get available migrations
    const migrationsDir = path.join(__dirname, 'migrations');
    if (!fs.existsSync(migrationsDir)) {
        fs.mkdirSync(migrationsDir, { recursive: true });
        console.log(`Created migrations directory: ${migrationsDir}`);
    }
    
    const availableMigrations = fs.readdirSync(migrationsDir)
        .filter(file => file.endsWith('.js'))
        .sort();
    
    if (availableMigrations.length === 0) {
        console.log('No migrations found in the migrations directory.');
        closeDatabase();
        return;
    }
    
    // Filter migrations that haven't been applied yet
    const pendingMigrations = availableMigrations.filter(migration => {
        return !appliedMigrations.includes(migration);
    });
    
    if (pendingMigrations.length === 0) {
        console.log('Database is up to date. No migrations to apply.');
        closeDatabase();
        return;
    }
    
    console.log(`Found ${pendingMigrations.length} pending migrations.`);
    
    // Apply pending migrations
    for (const migration of pendingMigrations) {
        try {
            console.log(`Applying migration: ${migration}`);
            
            // Import and run migration
            const migrationPath = path.join(migrationsDir, migration);
            const migrationModule = require(migrationPath);
            
            if (typeof migrationModule.up !== 'function') {
                throw new Error(`Migration ${migration} does not export an 'up' function.`);
            }
            
            await migrationModule.up(db);
            
            // Record migration as applied
            await recordMigration(migration);
            
            console.log(`Migration ${migration} applied successfully.`);
        } catch (error) {
            console.error(`Error applying migration ${migration}:`, error.message);
            closeDatabase();
            process.exit(1);
        }
    }
    
    console.log('All migrations applied successfully.');
    closeDatabase();
}

// Create migrations table
function createMigrationsTable() {
    return new Promise((resolve, reject) => {
        db.run(`CREATE TABLE IF NOT EXISTS migrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                reject(err);
            } else {
                resolve();
            }
        });
    });
}

// Get applied migrations
function getAppliedMigrations() {
    return new Promise((resolve, reject) => {
        db.all('SELECT name FROM migrations ORDER BY id', (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows.map(row => row.name));
            }
        });
    });
}

// Record migration as applied
function recordMigration(migrationName) {
    return new Promise((resolve, reject) => {
        db.run('INSERT INTO migrations (name) VALUES (?)', [migrationName], (err) => {
            if (err) {
                reject(err);
            } else {
                resolve();
            }
        });
    });
}

// Close database connection
function closeDatabase() {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed.');
        }
        process.exit(0);
    });
}