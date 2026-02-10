const jwt = require("jsonwebtoken");
const db = require("./dbConnect");

// Middleware to verify JWT token
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userEmail = decoded.email;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

// Middleware to check if user is admin
function isAdmin(req, res, next) {
  const query = "SELECT role FROM users WHERE id = ?";

  db.execute(query, [req.userId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0 || results[0].role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    next();
  });
}

module.exports = { verifyToken, isAdmin };