const bcryptjs = require('bcryptjs');

// Generate hash for "test123"
bcryptjs.hash('test123', 10, (err, hash) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Hash for "test123":');
    console.log(hash);
  }
});
