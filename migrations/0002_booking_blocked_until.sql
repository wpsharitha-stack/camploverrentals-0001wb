-- Last day this booking keeps stock (return day + cleaning day).
ALTER TABLE bookings ADD COLUMN blocked_until TEXT;
