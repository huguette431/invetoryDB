const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./dbConnect");
const { verifyToken, isAdmin } = require("./authMiddleware");

const router = express.Router();

// admin gusa niwe ukora register
router.post("/register", async (req, res) => {
  const { full_name, username, email, password, role } = req.body;

  if (!full_name || !username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const query =
      "INSERT INTO users (full_name, username, email, password, role) VALUES (?, ?, ?, ?, ?)";

    db.execute(
      query,
      [full_name, username, email, hashedPassword, role || 'user'],
      (err, result) => {
        if (err) {
          console.log("Error occurred:", err);
          return res.status(500).json({ message: "Database error" });
        }

        res.status(201).json({
          message: "User created successfully"
        });
      }
    );
  } catch (error) {
    console.log("Server error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// buri wese yakora login okee
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const query = "SELECT * FROM users WHERE email = ?";

  db.execute(query, [email], async (err, results) => {
    if (err) {
      console.log("Database error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token,
      role: user.role
    });
  });
});

// onl y admins
router.get("/", verifyToken, isAdmin, (req, res) => {
  const query = "SELECT id, full_name, username, email, role, created_at FROM users";

  db.execute(query, (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    res.json(results);
  });
});

// onl y admins
router.delete("/:id", verifyToken, isAdmin, (req, res) => {
  const { id } = req.params;

  const query = "DELETE FROM users WHERE id = ?";

  db.execute(query, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  });
});

module.exports = router;