const db = require("../config/db");

class Workspace {
  static async create(payload) {
    const { workspace_name, workspace_type, capacity, price_per_day, availability_status, description } = payload;
    const [result] = await db.query(
      `INSERT INTO workspaces
       (workspace_name, workspace_type, capacity, price_per_day, availability_status, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [workspace_name, workspace_type, capacity, price_per_day, availability_status || "Available", description || null]
    );
    return this.findById(result.insertId);
  }

  static async findById(id) {
    const [rows] = await db.query("SELECT * FROM workspaces WHERE workspace_id = ?", [id]);
    return rows[0] || null;
  }

  static async getAll({ search = "", type = "", status = "", page = 1, limit = 12 }) {
    const filters = [];
    const values = [];

    if (search) {
      filters.push("(workspace_name LIKE ? OR description LIKE ?)");
      values.push(`%${search}%`, `%${search}%`);
    }

    if (type) {
      filters.push("workspace_type = ?");
      values.push(type);
    }

    if (status) {
      filters.push("availability_status = ?");
      values.push(status);
    }

    const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    const offset = (Number(page) - 1) * Number(limit);

    const [rows] = await db.query(
      `SELECT * FROM workspaces ${where} ORDER BY workspace_id DESC LIMIT ? OFFSET ?`,
      [...values, Number(limit), offset]
    );
    const [[count]] = await db.query(`SELECT COUNT(*) AS total FROM workspaces ${where}`, values);
    return { rows, total: count.total };
  }

  static async update(id, fields) {
    const allowed = ["workspace_name", "workspace_type", "capacity", "price_per_day", "availability_status", "description"];
    const entries = Object.entries(fields).filter(([key, value]) => allowed.includes(key) && value !== undefined);

    if (!entries.length) return this.findById(id);

    const setClause = entries.map(([key]) => `${key} = ?`).join(", ");
    const values = entries.map(([, value]) => value);
    await db.query(`UPDATE workspaces SET ${setClause} WHERE workspace_id = ?`, [...values, id]);
    return this.findById(id);
  }

  static async remove(id) {
    const [result] = await db.query("DELETE FROM workspaces WHERE workspace_id = ?", [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Workspace;
