ALTER TABLE products ADD COLUMN stock INTEGER NOT NULL DEFAULT 12
  CHECK (stock BETWEEN 0 AND 9007199254740991);

ALTER TABLE orders ADD COLUMN status TEXT NOT NULL DEFAULT 'confirmed'
  CHECK (status IN ('confirmed', 'fulfilled', 'cancelled'));
