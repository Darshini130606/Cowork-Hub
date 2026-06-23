const jwt = require("jsonwebtoken");

const authenticate = (roles = []) => {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: "Authentication token is required." });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (allowedRoles.length && !allowedRoles.includes(decoded.role)) {
        return res.status(403).json({ message: "You do not have permission to access this resource." });
      }

      req.auth = decoded;
      next();
    } catch (error) {
      return res.status(401).json({ message: "Invalid or expired authentication token." });
    }
  };
};

module.exports = { authenticate };
