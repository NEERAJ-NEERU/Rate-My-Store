import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../ratemystore.db');

// Initialize database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database initialization error:', err);
  } else {
    console.log('Connected to SQLite database');
    db.run('PRAGMA foreign_keys = ON');
  }
});

// Function to initialize database schema
export const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    try {
      const schemaPath = path.join(__dirname, '../database/schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      
      // Split by semicolon and execute each statement sequentially
      const statements = schema.split(';').filter(stmt => stmt.trim());
      
      let completed = 0;
      const executeNext = () => {
        if (completed >= statements.length) {
          console.log('Database schema initialized successfully');
          // Load sample data after schema is fully initialized
          loadSampleData().then(resolve).catch(reject);
          return;
        }
        
        const statement = statements[completed];
        if (statement.trim()) {
          db.run(statement, (err) => {
            if (err) {
              console.error('Error executing statement:', err);
              reject(err);
              return;
            }
            completed++;
            executeNext();
          });
        } else {
          completed++;
          executeNext();
        }
      };
      
      executeNext();
    } catch (error) {
      console.error('Error initializing database schema:', error);
      reject(error);
    }
  });
};

// Function to load sample data
const loadSampleData = () => {
  return new Promise((resolve) => {
    // Sample data disabled - use init endpoint instead
    resolve();
  });
};

// Helper function to run queries
export const executeQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    if (query.trim().toUpperCase().startsWith('SELECT')) {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    } else {
      db.run(query, params, function(err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
      });
    }
  });
};

// Helper function to run a single row query
export const getOne = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Helper function for insert operations
export const insertRecord = (table, data) => {
  return new Promise((resolve, reject) => {
    const columns = Object.keys(data);
    const placeholders = columns.map(() => '?').join(', ');
    const query = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`;
    
    db.run(query, Object.values(data), function(err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
};

// Helper function for update operations
export const updateRecord = (table, data, id) => {
  return new Promise((resolve, reject) => {
    const columns = Object.keys(data);
    const setClause = columns.map(col => `${col} = ?`).join(', ');
    const query = `UPDATE ${table} SET ${setClause} WHERE id = ?`;
    
    db.run(query, [...Object.values(data), id], function(err) {
      if (err) reject(err);
      else resolve(this.changes);
    });
  });
};

// Helper function for delete operations
export const deleteRecord = (table, id) => {
  return new Promise((resolve, reject) => {
    const query = `DELETE FROM ${table} WHERE id = ?`;
    
    db.run(query, [id], function(err) {
      if (err) reject(err);
      else resolve(this.changes);
    });
  });
};

export default db;
