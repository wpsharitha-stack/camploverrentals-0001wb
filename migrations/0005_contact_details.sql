-- The owner's contact details. A value already saved in Admin > Settings is kept.
INSERT INTO website_settings (key, value) VALUES
  ('address', 'Puttalam Road, Nisalathenna, Kurunegala, Sri Lanka'),
  ('phone', '+94 71 434 2478'),
  ('whatsapp', '94714342478'),
  ('email', 'hasantha2233@gmail.com')
ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now') WHERE website_settings.value = '';
