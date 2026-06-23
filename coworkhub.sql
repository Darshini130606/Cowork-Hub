USE inter2_db;

CREATE TABLE hub_users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  address TEXT,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE admins (
  admin_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE workspaces (
  workspace_id INT AUTO_INCREMENT PRIMARY KEY,
  workspace_name VARCHAR(150) NOT NULL,
  workspace_type ENUM('Hot Desk', 'Dedicated Desk', 'Meeting Room', 'Private Cabin') NOT NULL,
  capacity INT NOT NULL,
  price_per_day DECIMAL(10, 2) NOT NULL,
  availability_status ENUM('Available', 'Unavailable', 'Maintenance') NOT NULL DEFAULT 'Available',
  description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
  booking_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  workspace_id INT NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  booking_status ENUM('Pending', 'Approved', 'Cancelled') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(workspace_id) ON DELETE CASCADE,
  CONSTRAINT chk_booking_time CHECK (start_time < end_time),
  INDEX idx_booking_conflict (workspace_id, booking_date, start_time, end_time, booking_status),
  INDEX idx_booking_user (user_id)
);

CREATE TABLE payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL UNIQUE,
  amount DECIMAL(10, 2) NOT NULL,
  payment_status ENUM('Pending', 'Paid', 'Refunded', 'Failed') NOT NULL DEFAULT 'Pending',
  payment_method VARCHAR(50) NOT NULL DEFAULT 'Pay at Desk',
  payment_date TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);

INSERT INTO admins (name, email, password) VALUES
('System Admin', 'admin@example.com', '$2b$10$jKH9eQYlO7IyATvHNs4cKuhokuTim0k4FiJiY.gFG/Rt/6vm26iXW');

INSERT INTO hub_users (name, email, password, phone, address, status) VALUES
('Avery Morgan', 'user@example.com', '$2b$10$I3FRAFFKPsnMuEQ8OOx0ZuL4/C.6ZptNBpViB8bkcc/6dh9q3tTQ.', '+1-555-0142', '120 Market Street, Suite 8', 'Active'),
('Jordan Lee', 'jordan@example.com', '$2b$10$I3FRAFFKPsnMuEQ8OOx0ZuL4/C.6ZptNBpViB8bkcc/6dh9q3tTQ.', '+1-555-0188', '44 Innovation Road', 'Active');

INSERT INTO workspaces
(workspace_name, workspace_type, capacity, price_per_day, availability_status, description) VALUES
('Atrium Hot Desk A1', 'Hot Desk', 1, 25.00, 'Available', 'Flexible day-pass desk near natural light and shared amenities.'),
('Focus Desk D4', 'Dedicated Desk', 1, 45.00, 'Available', 'Reserved desk with lockable storage, ergonomic chair, and monitor stand.'),
('Summit Meeting Room', 'Meeting Room', 8, 140.00, 'Available', 'Presentation-ready meeting room with display, whiteboard, and conference audio.'),
('Studio Cabin 2', 'Private Cabin', 4, 190.00, 'Available', 'Quiet private cabin for small teams needing secure, focused space.'),
('Workshop Room East', 'Meeting Room', 14, 225.00, 'Maintenance', 'Large collaboration room currently under scheduled maintenance.'),
('Window Hot Desk B7', 'Hot Desk', 1, 30.00, 'Available', 'Bright desk close to lounge, pantry, printer, and phone booths.');

INSERT INTO bookings (user_id, workspace_id, booking_date, start_time, end_time, booking_status) VALUES
(1, 3, CURDATE(), '10:00:00', '13:00:00', 'Approved'),
(1, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:00:00', '17:00:00', 'Pending'),
(2, 4, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '09:30:00', '16:30:00', 'Approved');

INSERT INTO payments (booking_id, amount, payment_status, payment_method, payment_date) VALUES
(1, 140.00, 'Paid', 'Card', CURRENT_TIMESTAMP),
(2, 25.00, 'Pending', 'Pay at Desk', NULL),
(3, 190.00, 'Paid', 'Bank Transfer', CURRENT_TIMESTAMP);
