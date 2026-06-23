const db = require("../config/db");

class Report {
  static async dashboard() {
    const [[users]] = await db.query("SELECT COUNT(*) AS totalUsers FROM users");
    const [[workspaces]] = await db.query("SELECT COUNT(*) AS totalWorkspaces FROM workspaces");
    const [[today]] = await db.query("SELECT COUNT(*) AS todaysBookings FROM bookings WHERE booking_date = CURDATE()");
    const [[available]] = await db.query("SELECT COUNT(*) AS availableWorkspaces FROM workspaces WHERE availability_status = 'Available'");
    const [[revenue]] = await db.query("SELECT COALESCE(SUM(amount), 0) AS revenue FROM payments WHERE payment_status = 'Paid'");
    const [recentBookings] = await db.query(
      `SELECT b.booking_id, b.booking_date, b.start_time, b.end_time, b.booking_status,
              u.name AS user_name, w.workspace_name, p.amount
       FROM bookings b
       JOIN users u ON b.user_id = u.user_id
       JOIN workspaces w ON b.workspace_id = w.workspace_id
       LEFT JOIN payments p ON p.booking_id = b.booking_id
       ORDER BY b.created_at DESC
       LIMIT 6`
    );

    return {
      totalUsers: users.totalUsers,
      totalWorkspaces: workspaces.totalWorkspaces,
      todaysBookings: today.todaysBookings,
      availableWorkspaces: available.availableWorkspaces,
      revenue: revenue.revenue,
      recentBookings
    };
  }

  static async daily(date) {
    const reportDate = date || new Date().toISOString().slice(0, 10);
    const [rows] = await db.query(
      `SELECT b.booking_date, COUNT(*) AS total_bookings, COALESCE(SUM(p.amount), 0) AS revenue
       FROM bookings b
       LEFT JOIN payments p ON p.booking_id = b.booking_id AND p.payment_status = 'Paid'
       WHERE b.booking_date = ?
       GROUP BY b.booking_date`,
      [reportDate]
    );
    return rows[0] || { booking_date: reportDate, total_bookings: 0, revenue: 0 };
  }

  static async monthly(year, month) {
    const [rows] = await db.query(
      `SELECT DATE(b.booking_date) AS booking_date, COUNT(*) AS total_bookings, COALESCE(SUM(p.amount), 0) AS revenue
       FROM bookings b
       LEFT JOIN payments p ON p.booking_id = b.booking_id AND p.payment_status = 'Paid'
       WHERE YEAR(b.booking_date) = ? AND MONTH(b.booking_date) = ?
       GROUP BY DATE(b.booking_date)
       ORDER BY booking_date`,
      [year, month]
    );
    return rows;
  }

  static async booking() {
    const [rows] = await db.query(
      `SELECT booking_status, COUNT(*) AS total
       FROM bookings
       GROUP BY booking_status`
    );
    return rows;
  }

  static async revenue() {
    const [rows] = await db.query(
      `SELECT DATE(payment_date) AS payment_date, COALESCE(SUM(amount), 0) AS revenue
       FROM payments
       WHERE payment_status = 'Paid'
       GROUP BY DATE(payment_date)
       ORDER BY payment_date DESC
       LIMIT 30`
    );
    return rows;
  }
}

module.exports = Report;
