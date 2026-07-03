CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE inventory (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  size TEXT,
  rate NUMERIC NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE bills (
  id SERIAL PRIMARY KEY,
  invoice_no SERIAL,
  customer_name TEXT NOT NULL,
  phone TEXT,
  out_date DATE NOT NULL,
  return_date DATE NOT NULL,
  total NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'out',
  returned_on DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE bill_items (
  id SERIAL PRIMARY KEY,
  bill_id INTEGER REFERENCES bills(id) ON DELETE CASCADE,
  item_id INTEGER REFERENCES inventory(id),
  item_name TEXT NOT NULL,
  qty INTEGER NOT NULL,
  rate NUMERIC NOT NULL
);