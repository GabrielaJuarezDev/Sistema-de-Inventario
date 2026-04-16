const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  connectTimeout: 3000,
};

const dbName = process.env.DB_NAME || "project";
let dbReady = false;

const pool = mysql.createPool({
  ...dbConfig,
  database: dbName,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function initDatabase() {
  const connection = await mysql.createConnection(dbConfig);
  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await connection.end();
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS product_type (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS product (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      proname VARCHAR(100) NOT NULL,
      amount INT UNSIGNED NOT NULL,
      product_type_id INT UNSIGNED NOT NULL,
      time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_product_product_type
        FOREIGN KEY (product_type_id)
        REFERENCES product_type(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(60) NOT NULL UNIQUE,
      full_name VARCHAR(120) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      last_login_at TIMESTAMP NULL DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active TINYINT(1) NOT NULL DEFAULT 1"
  );
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP NULL DEFAULT NULL"
  );

  const adminUsername = process.env.AUTH_USER || "admin";
  const adminPassword = process.env.AUTH_PASSWORD || "admin123";
  const [existingUsers] = await pool.query(
    "SELECT id FROM users WHERE username = ? LIMIT 1",
    [adminUsername]
  );

  if (!existingUsers.length) {
    const adminHash = await bcrypt.hash(adminPassword, 10);
    await pool.query(
      `
        INSERT INTO users (username, full_name, password_hash)
        VALUES (?, ?, ?)
      `,
      [adminUsername, "Administrador", adminHash]
    );
  }

  dbReady = true;
}

function isDbReady() {
  return dbReady;
}

module.exports = {
  pool,
  initDatabase,
  isDbReady,
};
