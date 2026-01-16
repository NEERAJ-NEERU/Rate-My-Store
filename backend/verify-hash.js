import bcryptjs from 'bcryptjs';

async function generateAndTestHash() {
  try {
    // Generate hash for 'test123'
    const hash = await bcryptjs.hash('test123', 10);
    console.log('Generated hash:', hash);
    
    // Test if it matches
    const matches = await bcryptjs.compare('test123', hash);
    console.log('Hash verification:', matches ? 'SUCCESS' : 'FAILED');
    
    if (matches) {
      console.log('\nUse this hash in sample-data.sql:');
      console.log(hash);
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
  process.exit(0);
}

generateAndTestHash();
