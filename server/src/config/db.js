const { Pool } = require('pg');
require('dotenv').config();

if (!process.env.NEON_DATABASE_URL) {
    console.error('NEON_DATABASE_URL is missing in .env file');
    process.exit(1);
}

const pool = new Pool({
    connectionString: process.env.NEON_DATABASE_URL,

    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
});

pool.on('error', (error) => {
    console.error('Unexpected PostgreSQL error:', error.message);
});

const connectDB = async () => {
    try {
        await pool.query('SELECT NOW()');

        //console.log('NEON_DATABASE_URL loaded:', Boolean(process.env.NEON_DATABASE_URL));
       //console.log('NEON_DATABASE_URL type:', typeof process.env.NEON_DATABASE_URL);

        console.log('Neon PostgreSQL DB connected successfully');
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
};

module.exports = { pool, connectDB };