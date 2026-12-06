const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT tokens and authenticate users.
 * Extracts the token from the Bearer header and attaches the decoded user payload to the request.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express next middleware function.
 */
const authMiddleware = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.id || decoded._id;
      req.user = {
        _id: userId,
        id: userId,
        role: decoded.role,
        fullName: decoded.fullName
      };
      next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

module.exports = authMiddleware;
