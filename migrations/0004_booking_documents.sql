-- Optional ID copy for a booking. The file is in R2; only its key is stored here.
CREATE TABLE booking_documents (
  booking_id   INTEGER PRIMARY KEY REFERENCES bookings(id),
  r2_key       TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes   INTEGER NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
-- One-time permission to upload, given to the browser that made the booking.
CREATE TABLE booking_upload_tokens (
  booking_id INTEGER PRIMARY KEY REFERENCES bookings(id),
  token_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
