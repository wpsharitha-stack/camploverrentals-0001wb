-- Sale price and limited-time offers. offer_ends_at is Sri Lanka time, YYYY-MM-DDTHH:MM.
ALTER TABLE products ADD COLUMN marked_price_cents INTEGER CHECK (marked_price_cents IS NULL OR marked_price_cents >= 0);
ALTER TABLE products ADD COLUMN sale_price_cents INTEGER CHECK (sale_price_cents IS NULL OR sale_price_cents > 0);
ALTER TABLE products ADD COLUMN offer_enabled INTEGER NOT NULL DEFAULT 0 CHECK (offer_enabled IN (0,1));
ALTER TABLE products ADD COLUMN offer_ends_at TEXT;

ALTER TABLE categories ADD COLUMN icon TEXT NOT NULL DEFAULT '';
ALTER TABLE destinations ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 100;

INSERT OR IGNORE INTO destinations (slug, name, location, body, gear_json, sort_order) VALUES
  ('kurunegala', 'Kurunegala', 'Kurunegala District', 'Rock outcrops such as Ethagala and the historic Yapahuwa fortress are within reach.', '["backpacks","lanterns"]', 1),
  ('anuradhapura', 'Anuradhapura', 'Anuradhapura District', 'Ancient city with wide reservoirs and nearby Mihintale. It is warm and dry for much of the year.', '["camping-chairs","lanterns"]', 2),
  ('matale', 'Matale', 'Matale District', 'Gateway to the northern side of the Knuckles range, with spice gardens and green hills.', '["camping-tents","backpacks"]', 3),
  ('kandy', 'Kandy', 'Kandy District', 'Hill capital with forest walks and views around the city.', '["backpacks","sleeping-bags"]', 4),
  ('nuwara-eliya', 'Nuwara Eliya', 'Nuwara Eliya District', 'Tea country with cool days and cold nights.', '["sleeping-bags","camping-tents"]', 5);

-- Announcement above the header. Edit or clear it in Admin > Settings.
INSERT OR IGNORE INTO website_settings (key, value) VALUES
  ('promoText', 'Camping gear for rent · Pickup: Kurunegala, Matale, Kandy, Anuradhapura · Book online or message us on WhatsApp');
