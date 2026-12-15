const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

// Register User
const registerUser =  async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password || password.length < 8) {
            return res.status(400).json({
                error: 'Valid email and password of at least 8 characters required'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users (email, password_hash)
             VALUES ($1, $2)
             RETURNING id, email`,
            [email, passwordHash]
        );

        console.log('user created');
        
        res.status(201).json({
            message: 'User registered successfully',
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        res.status(500).json({
            error: 'Registration failed'
        });
    }
};

// Login User
const loginUser =  async (req, res) => {
    try {
        const { email, password } = req.body;

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        const user = result.rows[0];

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        console.log('User login successful');

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            error: 'Login failed'
        });
    }
};

// Get Records
const getuserRecords =  async (req, res) => {
    const table = req.params.table;

    const allowed = ["employees", "users", "payroll_items"];

    if (!allowed.includes(table)) {
        return res.status(404).json({
            error: 'Unknown resource'
        });
    }

    try {
        const result = await pool.query(
            `SELECT * FROM ${table} LIMIT 500`
        );

        res.json({
            data: result.rows
        });

    } catch (error) {
        res.status(500).json({
            error: 'Database query failed'
        });
    }
};

// Create Employee
const createEmployee =  async (req, res) => {
    try {
        const {
            employee_code,
            full_name,
            email,
            department,
            designation,
            monthly_salary
        } = req.body;

        const result = await pool.query(
            `INSERT INTO employees
            (employee_code, full_name, email, department,
             designation, monthly_salary)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                employee_code,
                full_name,
                email,
                department,
                designation,
                monthly_salary
            ]
        );

        console.log('Employee created');

        res.status(201).json({
            data: result.rows[0]
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
};

// Delete Employee
const deleteEmployee =   async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM employees WHERE id = $1 RETURNING id',
            [req.params.id]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                error: 'Employee not found'
            });
        }

        console.log('Employee record deleted');

        res.json({
            success: true,
            message: 'Employee deleted successful'
        });

    } catch (error) {
        res.status(500).json({
            error: 'Delete operation failed'
        });
    }
};

module.exports = { registerUser,
                   loginUser,
                   getuserRecords,
                   createEmployee,
                   deleteEmployee };