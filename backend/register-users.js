const http = require('http');

const testUsers = [
  { name: 'Admin User Account Admin', email: 'admin@ratemystore.com', password: 'test123', role: 'admin', address: 'Admin Office, Tech Street' },
  { name: 'John Michael Store Owner', email: 'john@example.com', password: 'test123', role: 'owner', address: '123 Main Street, New York, NY' },
  { name: 'Jane Anderson Store Owner', email: 'jane@example.com', password: 'test123', role: 'owner', address: '456 Oak Avenue, Los Angeles, CA' },
  { name: 'Mike Johnson Regular User', email: 'mike@example.com', password: 'test123', role: 'user', address: '789 Pine Road, Chicago, IL' },
  { name: 'Sarah Williams Regular User', email: 'sarah@example.com', password: 'test123', role: 'user', address: '321 Elm Street, Boston, MA' },
  { name: 'Robert Brown Regular User', email: 'robert@example.com', password: 'test123', role: 'user', address: '654 Maple Drive, Seattle, WA' }
];

function registerUser(user, callback) {
  const postData = JSON.stringify(user);
  
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/signup',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        if (res.statusCode === 201) {
          console.log(`✓ Registered ${user.email}`);
        } else {
          console.log(`! ${user.email}: ${response.message}`);
        }
      } catch (e) {
        console.log(`Error registering ${user.email}:`, data);
      }
      callback();
    });
  });

  req.on('error', (e) => {
    console.error(`Error for ${user.email}:`, e.message);
    callback();
  });

  req.write(postData);
  req.end();
}

async function registerAllUsers() {
  for (const user of testUsers) {
    await new Promise(resolve => registerUser(user, resolve));
  }
  console.log('\nAll users registered! Password for all: test123');
  process.exit(0);
}

registerAllUsers();
