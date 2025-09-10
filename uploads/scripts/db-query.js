/**
 * Database Query Utility for Saarthi Card KYC System
 * 
 * This script allows running SQL queries against the database.
 * Usage: node scripts/db-query.js "SELECT * FROM users LIMIT 5"
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Database file path
const DB_PATH = path.join(__dirname, '..', 'saarthi_kyc.db');

// Get SQL query from command line args
const sqlQuery = process.argv[2];

if (!sqlQuery) {
    console.error('Error: SQL query is required');
    console.log('Usage: node scripts/db-query.js "SQL QUERY"');
    process.exit(1);
}

// Check if database file exists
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
        executeQuery();
    }
});

// Execute the SQL query
function executeQuery() {
    console.log(`Executing query: ${sqlQuery}`);
    
    // Determine if the query is a SELECT statement
    const isSelectQuery = sqlQuery.trim().toUpperCase().startsWith('SELECT');
    
    if (isSelectQuery) {
        // For SELECT queries, use db.all to get all results
        db.all(sqlQuery, [], (err, rows) => {
            if (err) {
                console.error('Error executing query:', err.message);
            } else {
                if (rows.length === 0) {
                    console.log('Query returned no results.');
                } else {
                    console.log(`Query returned ${rows.length} rows:`);
                    console.table(rows);
                }
            }
            closeDatabase();
        });
    } else {
        // For non-SELECT queries (INSERT, UPDATE, DELETE, etc.), use db.run
        db.run(sqlQuery, function(err) {
            if (err) {
                console.error('Error executing query:', err.message);
            } else {
                console.log('Query executed successfully.');
                if (this.changes > 0) {
                    console.log(`Rows affected: ${this.changes}`);
                }
                if (this.lastID) {
                    console.log(`Last inserted ID: ${this.lastID}`);
                }
            }
            closeDatabase();
        });
    }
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