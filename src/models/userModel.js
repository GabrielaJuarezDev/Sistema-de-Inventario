const { pool: db } = require("../config/db");

async function getByUsername(username) {
  const [rows] = await db.query(
    `
      SELECT id, username, full_name, password_hash, is_active
      FROM users
      WHERE username = ?
      LIMIT 1
    `,
    [username]
  );
  return rows[0];
}

async function getAll(search = "") {
  const searchValue = `%${search}%`;
  const [rows] = await db.query(
    `
      SELECT id, username, full_name, is_active, last_login_at, created_at
      FROM users
      WHERE username LIKE ? OR full_name LIKE ?
      ORDER BY id DESC
    `,
    [searchValue, searchValue]
  );
  return rows;
}

async function getById(id) {
  const [rows] = await db.query(
    `
      SELECT id, username, full_name, is_active
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [id]
  );
  return rows[0];
}

async function create({ username, fullName, passwordHash }) {
  const [result] = await db.query(
    `
      INSERT INTO users (username, full_name, password_hash, is_active)
      VALUES (?, ?, ?, 1)
    `,
    [username, fullName, passwordHash]
  );
  return result.insertId;
}

async function update(id, { username, fullName, passwordHash }) {
  if (passwordHash) {
    await db.query(
      `
        UPDATE users
        SET username = ?, full_name = ?, password_hash = ?
        WHERE id = ?
      `,
      [username, fullName, passwordHash, id]
    );
    return;
  }

  await db.query(
    `
      UPDATE users
      SET username = ?, full_name = ?
      WHERE id = ?
    `,
    [username, fullName, id]
  );
}

async function remove(id) {
  await db.query("DELETE FROM users WHERE id = ?", [id]);
}

async function setStatus(id, isActive) {
  await db.query(
    `
      UPDATE users
      SET is_active = ?
      WHERE id = ?
    `,
    [isActive ? 1 : 0, id]
  );
}

async function setLoginState(id, isActive) {
  await db.query(
    `
      UPDATE users
      SET is_active = ?, last_login_at = ?
      WHERE id = ?
    `,
    [isActive ? 1 : 0, isActive ? new Date() : null, id]
  );
}

async function countUsers() {
  const [rows] = await db.query("SELECT COUNT(*) AS total FROM users");
  return Number(rows[0]?.total || 0);
}

module.exports = {
  getByUsername,
  getAll,
  getById,
  create,
  update,
  remove,
  setStatus,
  setLoginState,
  countUsers,
};

