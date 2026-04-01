import jwt from 'jsonwebtoken';


export const authMiddleware = (req, res, next) => {
    try {
        // 🍪 Get token from cookie
        const token = req.cookies['x-auth-token'];
    

        if (!token) {
            return res.status(401).json({ message: 'Access denied. No token provided.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 🆔 Attach user ID to request
        req.user = { id: decoded._id };

        next();
    } catch (err) {
        console.error('Auth error:', err.message);
        res.status(500).json({ message: 'Internal server error' });
    }
};
