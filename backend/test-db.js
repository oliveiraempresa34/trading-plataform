const { Pool } = require('pg');

console.log('DATABASE_URL from env:', process.env.DATABASE_URL);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.connect()
  .then(client => {
    console.log('✅ Connected successfully!');
    return client.query('SELECT current_user, current_database()');
  })
  .then(result => {
    console.log('Result:', result.rows[0]);
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Connection failed:', err.message);
    console.error('Full error:', err);
    process.exit(1);
  });
