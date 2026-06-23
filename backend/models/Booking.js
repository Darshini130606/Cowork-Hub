const db = require("../config/db");

class Booking {
  static async hasConflict({ workspace_id, booking_date, start_time, end_time, exclude_booking_id = null }) {
    const params = [workspace_id, booking_date, start_time, end_time];
    let exclude = "";

    if (exclude_booking_id) {
      exclude = "AND booking_id <> ?";
      params.push(exclude_booking_id);
    }

    const [rows] = await db.query(
      `SELECT booking_id FROM bookings
       WHERE workspace_id = ?
       AND booking_date = ?
       AND booking_status IN ('Pending', 'Approved')
       AND (? < end_time AND ? > start_time)
       ${exclude}
       LIMIT 1`,
      params
    );

    return rows.length > 0;
  }

  static async create({ user_id, workspace_id, booking_date, start_time, end_time }) {
    if (start_time >= end_time) {
      const error = new Error("End time must be after start time.");
      error.statusCode = 422;
      throw error;
    }

    const [workspaceRows] = await db.query(
      "SELECT price_per_day, availability_status FROM workspaces WHERE workspace_id = ?",
      [workspace_id]
    );
    if (!workspaceRows.length) {
      const error = new Error("Workspace not found.");
      error.statusCode = 404;
      throw error;
    }

    if (workspaceRows[0].availability_status !== "Available") {
      const error = new Error("This workspace is not available for booking.");
      error.statusCode = 409;
      throw error;
    }

    const conflict = await this.hasConflict({ workspace_id, booking_date, start_time, end_time });
    if (conflict) {
      const error = new Error("This workspace is already booked for the selected time.");
      error.statusCode = 409;
      throw error;
    }

    const [result] = await db.query(
      `INSERT INTO bookings (user_id, workspace_id, booking_date, start_time, end_time, booking_status)
       VALUES (?, ?, ?, ?, ?, 'Pending')`,
      [user_id, workspace_id, booking_date, start_time, end_time]
    );

    await db.query(
      "INSERT INTO payments (booking_id, amount, payment_status, payment_method) VALUES (?, ?, 'Pending', 'Pay at Desk')",
      [result.insertId, workspaceRows[0].price_per_day]
    );

    return this.findById(result.insertId);
  }

  static async findById(id) {
    const [rows] = await db.query(
      `SELECT b.*, u.name AS user_name, u.email AS user_email, w.workspace_name, w.workspace_type, p.amount, p.payment_status
       FROM bookings b
       JOIN users u ON b.user_id = u.user_id
       JOIN workspaces w ON b.workspace_id = w.workspace_id
       LEFT JOIN payments p ON p.booking_id = b.booking_id
       WHERE b.booking_id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  static async getAll({ userId = null, status = "", page = 1, limit = 10 }) {
    const filters = [];
    const values = [];

    if (userId) {
      filters.push("b.user_id = ?");
      values.push(userId);
    }

    if (status) {
      filters.push("b.booking_status = ?");
      values.push(status);
    }

    const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    const offset = (Number(page) - 1) * Number(limit);
    const [rows] = await db.query(
      `SELECT b.*, u.name AS user_name, w.workspace_name, w.workspace_type, p.amount, p.payment_status
       FROM bookings b
       JOIN users u ON b.user_id = u.user_id
       JOIN workspaces w ON b.workspace_id = w.workspace_id
       LEFT JOIN payments p ON p.booking_id = b.booking_id
       ${where}
       ORDER BY b.booking_date DESC, b.start_time DESC
       LIMIT ? OFFSET ?`,
      [...values, Number(limit), offset]
    );
    const [[count]] = await db.query(`SELECT COUNT(*) AS total FROM bookings b ${where}`, values);
    return { rows, total: count.total };
  }

  static async updateStatus(id, status) {
    await db.query("UPDATE bookings SET booking_status = ? WHERE booking_id = ?", [status, id]);
    if (status === "Approved") {
      await db.query("UPDATE payments SET payment_status = 'Paid', payment_date = CURRENT_TIMESTAMP WHERE booking_id = ?", [id]);
    }
    if (status === "Cancelled") {
      await db.query("UPDATE payments SET payment_status = 'Refunded' WHERE booking_id = ?", [id]);
    }
    return this.findById(id);
  }

  static async cancelForUser(id, userId) {
    const [result] = await db.query(
      "UPDATE bookings SET booking_status = 'Cancelled' WHERE booking_id = ? AND user_id = ? AND booking_status <> 'Cancelled'",
      [id, userId]
    );
    if (result.affectedRows) {
      await db.query("UPDATE payments SET payment_status = 'Refunded' WHERE booking_id = ?", [id]);
    }
    return result.affectedRows > 0 ? this.findById(id) : null;
  }
}

module.exports = Booking;
