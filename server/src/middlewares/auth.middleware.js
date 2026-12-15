
const jwt = require('jsonwebtoken');

const jwtAuth = (req, res, next) => {
    try {
        const h = req.headers.authorization || '';

        // Check authorization header
        if (!h.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Authentication required'
            });
        }

        // Extract JWT token
        const token = h.slice(7).trim();

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        // Attach authenticated user
        req.user = decoded;

    } catch (error) {
        console.error('Authentication Error:', error.message);

        return res.status(401).json({
            error: 'Invalid or expired session'
        });
    }

    next();
};

module.exports = jwtAuth;
