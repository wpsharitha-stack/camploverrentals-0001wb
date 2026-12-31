-- Stars and the rented item, for reviews that customers send from the website.
ALTER TABLE testimonials ADD COLUMN rating INTEGER CHECK (rating IS NULL OR rating BETWEEN 1 AND 5);
ALTER TABLE testimonials ADD COLUMN equipment TEXT;
