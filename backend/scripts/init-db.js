import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../ratemystore.db');

async function initDB() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        reject(err);
        return;
      }

      console.log('Initializing database...');
      
      db.run('PRAGMA foreign_keys = ON', (err) => {
        if (err) {
          reject(err);
          return;
        }

        const schemaPath = path.join(__dirname, '../database/schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf-8');
        
        const statements = schema.split(';').filter(stmt => stmt.trim());
        let executed = 0;

        const executeNextStatement = () => {
          if (executed >= statements.length) {
            console.log('✓ Database schema created');
            loadSampleData();
            return;
          }

          const stmt = statements[executed];
          if (stmt.trim()) {
            db.run(stmt, (err) => {
              if (err) {
                console.error('Error:', err.message);
              }
              executed++;
              executeNextStatement();
            });
          } else {
            executed++;
            executeNextStatement();
          }
        };

        const loadSampleData = () => {
          const sampleDataPath = path.join(__dirname, '../database/sample-data.sql');
          const sampleData = fs.readFileSync(sampleDataPath, 'utf-8');
          
          const sampleStatements = sampleData.split('\n').filter(line => 
            line.trim() && !line.trim().startsWith('--')
          ).join('\n').split(';').filter(stmt => stmt.trim());
          
          let sampleExecuted = 0;

          const executeNextSample = () => {
            if (sampleExecuted >= sampleStatements.length) {
              console.log('✓ Sample data inserted');
              console.log('✓ Database initialization complete!');
              console.log('\nTest credentials:');
              console.log('Admin:    admin@ratemystore.com / TestPass123!');
              console.log('Owner 1:  john@example.com / TestPass123!');
              console.log('Owner 2:  jane@example.com / TestPass123!');
              console.log('User 1:   mike@example.com / TestPass123!');
              console.log('User 2:   sarah@example.com / TestPass123!');
              db.close();
              resolve();
              return;
            }

            const stmt = sampleStatements[sampleExecuted];
            if (stmt.trim()) {
              db.run(stmt, (err) => {
                if (err) {
                  console.error('Sample data error:', err.message);
                }
                sampleExecuted++;
                executeNextSample();
              });
            } else {
              sampleExecuted++;
              executeNextSample();
            }
          };

          executeNextSample();
        };

        executeNextStatement();
      });
    });
  });
}

initDB()
  .then(() => {
    console.log('\nDatabase ready!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error initializing database:', error.message);
    process.exit(1);
  });
