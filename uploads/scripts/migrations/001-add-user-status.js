/**
 * Migration: Add user_status column to users table
 * 
 * This migration adds a status column to track user account status
 */

module.exports = {
    // Apply the migration
    up: function(db) {
        return new Promise((resolve, reject) => {
            // Add user_status column to users table
            db.run(`ALTER TABLE users ADD COLUMN user_status TEXT DEFAULT 'active'`, (err) => {
                if (err) {
                    reject(err);
                } else {
                    console.log('Added user_status column to users table');
                    resolve();
                }
            });
        });
    },
    
    // Revert the migration (if needed in the future)
    down: function(db) {
        // SQLite doesn't support dropping columns directly
        // This would require recreating the table without the column
        return Promise.resolve();
    }
};