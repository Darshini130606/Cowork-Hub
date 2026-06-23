const db = require("../config/db");

class Payment {
  static async getAll({ page = 1, limit = 10 }) {
    const offset = (Number(page) - 1) * Number(limit);
    const [rows] = await db.query(
      `SELECT p.*, b.booking_date, u.name AS user_name, w.workspace_name
       FROM payments p
       JOIN bookings b ON p.booking_id = b.booking_id
       JOIN users u ON b.user_id = u.user_id
       JOIN workspaces w ON b.workspace_id = w.workspace_id
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [Number(limit), offset]
    );
    const [[count]] = await db.query("SELECT COUNT(*) AS total FROM payments");
    return { rows, total: count.total };
  }
}

module.exports = Payment;
