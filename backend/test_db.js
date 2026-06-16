const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'rating_db',
    password: 'password', // CHANGE THIS TO YOUR ACTUAL PASSWORD
    port: 5432,
});

async function test() {
    try {
        const result = await pool.query('SELECT * FROM users');
        console.log('SUCCESS! Users:', result.rows);
    } catch (err) {
        console.error('FAILED:', err.message);
    }
}

test();