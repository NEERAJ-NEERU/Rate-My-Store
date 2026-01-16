import sqlite3 from 'sqlite3';
import bcryptjs from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, './ratemystore.db');

const db = new sqlite3.Database(dbPath);

async function initializeUsers() {
  const testUsers = [
    { name: 'Admin User Account Admin', email: 'admin@ratemystore.com', password: 'test123', role: 'admin', address: 'Admin Office, Tech Street' },
    { name: 'John Michael Store Owner', email: 'john@example.com', password: 'test123', role: 'owner', address: '123 Main Street, New York, NY' },
    { name: 'Jane Anderson Store Owner', email: 'jane@example.com', password: 'test123', role: 'owner', address: '456 Oak Avenue, Los Angeles, CA' },
    { name: 'Mike Johnson Regular User', email: 'mike@example.com', password: 'test123', role: 'user', address: '789 Pine Road, Chicago, IL' },
    { name: 'Sarah Williams Regular User', email: 'sarah@example.com', password: 'test123', role: 'user', address: '321 Elm Street, Boston, MA' },
    { name: 'Robert Brown Regular User', email: 'robert@example.com', password: 'test123', role: 'user', address: '654 Maple Drive, Seattle, WA' },
    { name: 'Emily Davis Restaurant Owner', email: 'emily@example.com', password: 'test123', role: 'owner', address: '987 Garden Lane, Denver, CO' },
    { name: 'David Martinez Regular User', email: 'david@example.com', password: 'test123', role: 'user', address: '555 River Road, Portland, OR' },
    { name: 'Lisa Chen Regular User', email: 'lisa@example.com', password: 'test123', role: 'user', address: '777 Ocean Drive, San Diego, CA' },
    { name: 'James Wilson Store Owner', email: 'james@example.com', password: 'test123', role: 'owner', address: '222 Forest Avenue, Austin, TX' },
    { name: 'Amanda Thomas Regular User', email: 'amanda@example.com', password: 'test123', role: 'user', address: '333 Park Street, Miami, FL' },
    { name: 'Christopher Lee Regular User', email: 'christopher@example.com', password: 'test123', role: 'user', address: '444 Valley Road, Phoenix, AZ' },
    { name: 'Jessica Taylor Regular User', email: 'jessica@example.com', password: 'test123', role: 'user', address: '666 Mountain Path, Las Vegas, NV' },
    { name: 'Daniel Harris Store Owner', email: 'daniel@example.com', password: 'test123', role: 'owner', address: '888 Meadow Lane, Atlanta, GA' },
    { name: 'Victoria White Regular User', email: 'victoria@example.com', password: 'test123', role: 'user', address: '111 Spring Drive, Philadelphia, PA' }
  ];

  console.log('Creating test users...');
  let createdCount = 0;

  for (const user of testUsers) {
    try {
      const hashedPassword = await bcryptjs.hash(user.password, 10);
      
      await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO users (name, email, password, role, address) VALUES (?, ?, ?, ?, ?)',
          [user.name, user.email, hashedPassword, user.role, user.address],
          function(err) {
            if (err) {
              if (err.message.includes('UNIQUE constraint failed')) {
                console.log(`  ✓ ${user.email} (already exists)`);
                createdCount++;
              } else {
                reject(err);
              }
            } else {
              console.log(`  ✓ Created ${user.email}`);
              createdCount++;
            }
            resolve();
          }
        );
      });
    } catch (error) {
      console.error(`  ✗ Error creating ${user.email}: ${error.message}`);
    }
  }

  // Create stores
  console.log('\nCreating test stores...');
  const stores = [
    { name: 'Pizza Palace Restaurant', email: 'pizzapalace@stores.com', address: '123 Main Street, New York, NY 10001', owner_id: 2 },
    { name: 'Tech Hub Electronics Store', email: 'techhub@stores.com', address: '456 Oak Avenue, San Francisco, CA 94102', owner_id: 2 },
    { name: 'Coffee Corner Cafe Shop', email: 'coffeecorner@stores.com', address: '789 Pine Road, Los Angeles, CA 90001', owner_id: 3 },
    { name: 'Fashion Forward Boutique', email: 'fashionforward@stores.com', address: '321 Elm Street, Chicago, IL 60601', owner_id: 3 },
    { name: 'Book Haven Library Store', email: 'bookhaven@stores.com', address: '654 Maple Drive, Boston, MA 02101', owner_id: 2 },
    { name: 'Garden Fresh Produce Market', email: 'gardenfresh@stores.com', address: '987 Garden Lane, Denver, CO 80202', owner_id: 7 },
    { name: 'Vintage Collectibles Emporium', email: 'vintage@stores.com', address: '555 Antique Way, Portland, OR 97201', owner_id: 10 },
    { name: 'Wellness & Spa Center', email: 'wellness@stores.com', address: '777 Zen Lane, San Diego, CA 92101', owner_id: 10 },
    { name: 'Gourmet Burger Joint', email: 'gourmetburger@stores.com', address: '222 Flavor Street, Austin, TX 78701', owner_id: 10 },
    { name: 'Organic Beauty Supply', email: 'organicbeauty@stores.com', address: '333 Natural Path, Miami, FL 33101', owner_id: 14 }
  ];

  for (const store of stores) {
    await new Promise((resolve) => {
      db.run(
        'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
        [store.name, store.email, store.address, store.owner_id],
        function(err) {
          if (!err) {
            console.log(`  ✓ Created store: ${store.name}`);
          } else if (err.message.includes('UNIQUE constraint failed')) {
            console.log(`  ✓ ${store.name} (already exists)`);
          }
          resolve();
        }
      );
    });
  }

  // Create ratings for stores
  console.log('\nCreating test ratings...');
  const ratings = [
    { user_id: 4, store_id: 1, rating: 5, comment: 'Amazing pizza! Best in the city. Highly recommend!' },
    { user_id: 5, store_id: 1, rating: 4, comment: 'Loved the atmosphere and service. Will visit again.' },
    { user_id: 6, store_id: 1, rating: 5, comment: 'Outstanding pizza quality. Perfect toppings combination.' },
    { user_id: 8, store_id: 2, rating: 4, comment: 'Great selection, good prices. Customer service was helpful.' },
    { user_id: 9, store_id: 2, rating: 3, comment: 'Good electronics store. Some items a bit overpriced.' },
    { user_id: 11, store_id: 2, rating: 4, comment: 'Fast shipping and good warranty. Very reliable.' },
    { user_id: 4, store_id: 3, rating: 5, comment: 'Best coffee I have had! Very friendly staff.' },
    { user_id: 5, store_id: 3, rating: 4, comment: 'Nice place to relax with excellent pastries.' },
    { user_id: 12, store_id: 3, rating: 5, comment: 'Perfect spot for morning coffee. Always fresh!' },
    { user_id: 6, store_id: 4, rating: 4, comment: 'Nice clothing options. Very professional staff.' },
    { user_id: 8, store_id: 4, rating: 5, comment: 'Fashionable designs at reasonable prices!' },
    { user_id: 13, store_id: 4, rating: 3, comment: 'Good variety but wish sizes were more consistent.' },
    { user_id: 4, store_id: 5, rating: 5, comment: 'Excellent book selection and knowledgeable staff.' },
    { user_id: 9, store_id: 5, rating: 4, comment: 'Good variety, friendly owners. Great ambiance.' },
    { user_id: 11, store_id: 5, rating: 5, comment: 'Extensive collection and helpful recommendations.' },
    { user_id: 5, store_id: 6, rating: 5, comment: 'Fresh produce daily. Amazing quality vegetables!' },
    { user_id: 12, store_id: 6, rating: 4, comment: 'Very clean and well-organized store.' },
    { user_id: 8, store_id: 7, rating: 4, comment: 'Great vintage finds. Owner is very knowledgeable.' },
    { user_id: 6, store_id: 8, rating: 5, comment: 'Relaxing atmosphere. Best spa treatments in town!' },
    { user_id: 9, store_id: 9, rating: 5, comment: 'Delicious burgers! Highly recommend the special sauce.' },
    { user_id: 11, store_id: 9, rating: 4, comment: 'Quality ingredients and friendly service.' },
    { user_id: 4, store_id: 10, rating: 5, comment: 'Natural products that actually work!' },
    { user_id: 13, store_id: 10, rating: 4, comment: 'Great organic options. A bit pricey but worth it.' }
  ];

  for (const rating of ratings) {
    await new Promise((resolve) => {
      db.run(
        'INSERT INTO ratings (user_id, store_id, rating, comment) VALUES (?, ?, ?, ?)',
        [rating.user_id, rating.store_id, rating.rating, rating.comment],
        function(err) {
          if (!err) {
            // Silent success
          } else if (!err.message.includes('UNIQUE constraint failed')) {
            console.log(`  ℹ Rating by user ${rating.user_id} for store ${rating.store_id} (${rating.rating} stars)`);
          }
          resolve();
        }
      );
    });
  }

  console.log('  ✓ Ratings created/updated');

  console.log('\n✅ Test data initialization complete!');
  console.log('Password for all test users: test123');
  db.close();
  process.exit(0);
}

initializeUsers().catch(err => {
  console.error('Fatal error:', err);
  db.close();
  process.exit(1);
});
