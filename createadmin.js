require('dotenv').config();
const bcrypt = require("bcrypt");
const db = require("./dbConnect");

async function createAdmin() {
  const full_name = "Admin User";
  const username = "admin";
  const email = "admin@example.com";
  const password = "admin123"; // Change this to whatever you want
  const role = "admin";

  const hashedPassword = await bcrypt.hash(password, 10);

  const query = "INSERT INTO users (full_name, username, email, password, role) VALUES (?, ?, ?, ?, ?)";

  db.execute(query, [full_name, username, email, hashedPassword, role], (err, result) => {
    if (err) {
      console.log("Error:", err);
    } else {
      console.log("Admin created successfully!");
      console.log("Email: admin@example.com");
      console.log("Password: admin123");
    }
    process.exit();
  });
}

createAdmin();