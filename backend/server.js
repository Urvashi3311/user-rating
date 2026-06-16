const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = 5000;

// Database connection
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'rating_db',
    password: 'password', // CHANGE THIS to your PostgreSQL password
    port: 5432,
});

app.use(cors());
app.use(express.json());

// SIMPLE LOGIN - No password check
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    
    console.log('Login attempt for:', email);
    
    try {
        // Find user by email only (ignore password)
        const result = await pool.query('SELECT id, name, email, role FROM users WHERE email = $1', [email]);
        
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'User not found' });
        }
        
        const user = result.rows[0];
        
        // Create token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            'mysecretkey2024',
            { expiresIn: '7d' }
        );
        
        console.log('Login successful for:', email);
        res.json({ user, token });
        
    } catch (error) {
        console.error('Error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Register endpoint
app.post('/api/auth/register', async (req, res) => {
    const { name, email, address, password } = req.body;
    
    try {
        const result = await pool.query(
            'INSERT INTO users (name, email, password_hash, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role',
            [name, email, 'dummy_hash', address, 'normal']
        );
        
        const token = jwt.sign(
            { id: result.rows[0].id, email: result.rows[0].email, role: result.rows[0].role },
            'mysecretkey2024',
            { expiresIn: '7d' }
        );
        
        res.json({ user: result.rows[0], token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Admin dashboard
app.get('/api/admin/dashboard', async (req, res) => {
    try {
        const users = await pool.query('SELECT COUNT(*) FROM users');
        const stores = await pool.query('SELECT COUNT(*) FROM stores');
        const ratings = await pool.query('SELECT COUNT(*) FROM ratings');
        
        res.json({
            totalUsers: parseInt(users.rows[0].count),
            totalStores: parseInt(stores.rows[0].count),
            totalRatings: parseInt(ratings.rows[0].count)
        });
    } catch (error) {
        res.json({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
    }
});

// Get all stores with sorting
app.get('/api/stores', async (req, res) => {
    try {
        const { search, sortBy = 'name', sortOrder = 'ASC' } = req.query;
        
        let query = `
            SELECT s.id, s.name, s.address, s.email,
                   COALESCE(AVG(r.rating), 0) as overall_rating
            FROM stores s
            LEFT JOIN ratings r ON s.id = r.store_id
            WHERE 1=1
        `;
        let params = [];
        let paramCount = 1;
        
        if (search) {
            query += ` AND (s.name ILIKE $${paramCount} OR s.address ILIKE $${paramCount})`;
            params.push(`%${search}%`);
            paramCount++;
        }
        
        query += ` GROUP BY s.id ORDER BY ${sortBy} ${sortOrder}`;
        
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.json([]);
    }
});

// Submit rating
app.post('/api/stores/rating', async (req, res) => {
    const { storeId, rating } = req.body;
    const token = req.headers.authorization?.split(' ')[1];
    
    try {
        const decoded = jwt.verify(token, 'mysecretkey2024');
        await pool.query(
            'INSERT INTO ratings (store_id, user_id, rating) VALUES ($1, $2, $3) ON CONFLICT (store_id, user_id) DO UPDATE SET rating = $3',
            [storeId, decoded.id, rating]
        );
        res.json({ message: 'Rating saved' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get users (admin)
app.get('/api/admin/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT id, name, email, address, role FROM users');
        res.json(result.rows);
    } catch (error) {
        res.json([]);
    }
});

// Add user (admin)
app.post('/api/admin/users', async (req, res) => {
    const { name, email, password, address, role } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO users (name, email, password_hash, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, role',
            [name, email, 'dummy_hash', address, role]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add store (admin)
app.post('/api/admin/stores', async (req, res) => {
    const { name, email, address, ownerId } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, email, address, ownerId || null]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get admin stores
app.get('/api/admin/stores', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT s.*, COALESCE(AVG(r.rating), 0) as rating, COUNT(r.id) as rating_count
            FROM stores s
            LEFT JOIN ratings r ON s.id = r.store_id
            GROUP BY s.id
        `);
        res.json(result.rows);
    } catch (error) {
        res.json([]);
    }
});

// Owner dashboard
app.get('/api/owner/dashboard', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    try {
        const decoded = jwt.verify(token, 'mysecretkey2024');

        const store = await pool.query(
            'SELECT * FROM stores WHERE owner_id = $1',
            [decoded.id]
        );

        if (store.rows.length === 0) {
            return res.json({
                store_info: null,
                ratings: [],
                average_rating: 0
            });
        }

        const storeId = store.rows[0].id;

        const ratings = await pool.query(`
            SELECT r.*, u.name
            FROM ratings r
            JOIN users u ON r.user_id = u.id
            WHERE r.store_id = $1
        `, [storeId]);

        const avg = await pool.query(`
            SELECT COALESCE(AVG(rating),0) AS average
            FROM ratings
            WHERE store_id = $1
        `, [storeId]);

        res.json({
            store_info: store.rows[0],
            ratings: ratings.rows,
            average_rating: Number(avg.rows[0].average)
        });

    } catch (error) {
        console.error(error);
        res.json({
            store_info: null,
            ratings: [],
            average_rating: 0
        });
    }
});

// Get single user details
app.get('/api/admin/users/:id', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: 'No token' });
        }
        
        const decoded = jwt.verify(token, 'mysecretkey2024');
        if (decoded.role !== 'admin') {
            return res.status(403).json({ error: 'Admin only' });
        }
        
        const userId = req.params.id;
        
        const userResult = await pool.query(
            'SELECT id, name, email, address, role FROM users WHERE id = $1',
            [userId]
        );
        
        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        const user = userResult.rows[0];
        
        if (user.role === 'store_owner') {
            const storeInfo = await pool.query(
                `SELECT s.name, s.address, COALESCE(AVG(r.rating), 0) as rating
                 FROM stores s
                 LEFT JOIN ratings r ON s.id = r.store_id
                 WHERE s.owner_id = $1
                 GROUP BY s.id`,
                [userId]
            );
            user.store = storeInfo.rows[0] || null;
        }
        
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});