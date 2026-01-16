const bcryptjs = require('bcryptjs');

bcryptjs.hash('password123', 10, (err, hash) => {
  if (err) {
    console.error('Error generating hash:', err);
    process.exit(1);
  }
  console.log('Correct hash for "password123":');
  console.log(hash);
  process.exit(0);
});
