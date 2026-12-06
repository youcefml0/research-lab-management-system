/**
 * Middleware factory for role-based access control (RBAC).
 * Restricts access to endpoints based on the authenticated user's role.
 * @param {...string} roles - Array of permitted roles (e.g., 'Admin', 'Professor').
 * @returns {Function} Express middleware function.
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied: insufficient permissions" });
    }
    next();
  };
};

module.exports = requireRole;
