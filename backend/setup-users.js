import bcryptjs from 'bcryptjs';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../ratemystore.db');

const db = new sqlite3.Database(dbPath);

async function createTestUsers() {
  // Generate hashes for password 'test123'
  const passwordHash = await bcryptjs.hash('test123', 10);
  
  console.log('Generated hash for test123:', passwordHash);
  
  const users = [
    { name: 'Admin User Account Admin', email: 'admin@ratemystore.com', role: 'admin', address: 'Admin Office, Tech Street' },
    { name: 'John Michael Store Owner', email: 'john@example.com', role: 'owner', address: '123 Main Street, New York, NY' },
    { name: 'Jane Anderson Store Owner', email: 'jane@example.com', role: 'owner', address: '456 Oak Avenue, Los Angeles, CA' },
    { name: 'Mike Johnson Regular User', email: 'mike@example.com', role: 'user', address: '789 Pine Road, Chicago, IL' },
    { name: 'Sarah Williams Regular User', email: 'sarah@example.com', role: 'user', address: '321 Elm Street, Boston, MA' },
    { name: 'Robert Brown Regular User', email: 'robert@example.com', role: 'user', address: '654 Maple Drive, Seattle, WA' }
  ];
  
  for (const user of users) {
    const insertStmt = `INSERT OR IGNORE INTO users (name, email, password, role, address) VALUES (?, ?, ?, ?, ?)`;
    
    db.run(insertStmt, [user.name, user.email, passwordHash, user.role, user.address], (err) => {
      if (err) console.error(`Error inserting ${user.email}:`, err);
      else console.log(`Inserted ${user.email}`);
    });
  }
  
  // Add stores
  const stores = [
    { name: 'Pizza Palace Restaurant', email: 'pizzapalace@stores.com', address: '123 Main Street, New York, NY 10001', owner_id: 2 },
    { name: 'Tech Hub Electronics Store', email: 'techhub@stores.com', address: '456 Oak Avenue, San Francisco, CA 94102', owner_id: 2 },
    { name: 'Coffee Corner Cafe Shop', email: 'coffeecorner@stores.com', address: '789 Pine Road, Los Angeles, CA 90001', owner_id: 3 },
    { name: 'Fashion Forward Boutique', email: 'fashionforward@stores.com', address: '321 Elm Street, Chicago, IL 60601', owner_id: 3 },
    { name: 'Book Haven Library Store', email: 'bookhaven@stores.com', address: '654 Maple Drive, Boston, MA 02101', owner_id: 2 }
  ];
  
  for (const store of stores) {
    const insertStmt = `INSERT OR IGNORE INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)`;
    
    db.run(insertStmt, [store.name, store.email, store.address, store.owner_id], (err) => {
      if (err) console.error(`Error inserting store ${store.name}:`, err);
      else console.log(`Inserted store ${store.name}`);
    });
  }
  
  setTimeout(() => {
    db.close();
    console.log('Test users and stores created successfully!');
  }, 1000);
}

createTestUsers().catch(err => {
  console.error('Error:', err);
  db.close();
  process.exit(1);
});
