const db = require("../config/db");

class User {
  static async create({ name, email, password, phone = null, address = null }) {
    const [result] = await db.query(
      "INSERT INTO users (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)",
      [name, email, password, phone, address]
    );
    return this.findById(result.insertId);
  }

  static async findByEmail(email) {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    return rows[0] || null;
  }

  static async findById(id) {
    const [rows] = await db.query(
      "SELECT user_id, name, email, phone, address, status, created_at, updated_at FROM users WHERE user_id = ?",
      [id]
    );
    return rows[0] || null;
  }

  static async getAll({ search = "", page = 1, limit = 10 }) {
    const offset = (Number(page) - 1) * Number(limit);
    const like = `%${search}%`;
    const [rows] = await db.query(
      `SELECT user_id, name, email, phone, address, status, created_at
       FROM users
       WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [like, like, like, Number(limit), offset]
    );
    const [[count]] = await db.query(
      "SELECT COUNT(*) AS total FROM users WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?",
      [like, like, like]
    );
    return { rows, total: count.total };
  }

  static async update(id, fields) {
    const allowed = ["name", "phone", "address", "status"];
    const entries = Object.entries(fields).filter(([key, value]) => allowed.includes(key) && value !== undefined);

    if (!entries.length) return this.findById(id);

    const setClause = entries.map(([key]) => `${key} = ?`).join(", ");
    const values = entries.map(([, value]) => value);
    await db.query(`UPDATE users SET ${setClause} WHERE user_id = ?`, [...values, id]);
    return this.findById(id);
  }

  static async remove(id) {
    const [result] = await db.query("DELETE FROM users WHERE user_id = ?", [id]);
    return result.affectedRows > 0;
  }
}

module.exports = User;
