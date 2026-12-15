const express = require('express'),cors = require('cors'), helmet = require('helmet');

const app = express();
const { pool } = require('./src/config/db');
const allowed = ["employees", "payroll_runs", "payroll_items"];
const userRoutes = require('./src/routes/user.Routes');

// Database route 
app.get('/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');

        res.status(200).json({
            success: true,
            message: 'Neon PostgreSQL DB is live',
            timestamp: result.rows[0].now
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Database connection failed'
        });
    }
});
    
// Health check
app.get('/api/health', async (req, res) => {
   try{
          await pool.query('SELECT 1');
            
            res.json({ status: 'ok', database: 'Neon PostgreSQL connected'});
            
        }catch(err){
            console.log(err);
            res.status(500).json({ error: 'Database connection failed' });
        }
    })


// Middlewares
app.use(helmet());
app.use(cors({origin:(process.env.CLIENT_URL||'http:/localhost:5173').split(',')}));
app.use(express.json({limit:'1mb'}));
app.use('/api/auth', userRoutes);

module.exports = app;