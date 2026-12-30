export const schemaSql = `
CREATE TABLE IF NOT EXISTS branches (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  segment TEXT NOT NULL CHECK (segment IN ('RETAIL', 'SME', 'CORPORATE')),
  branch_id INTEGER NOT NULL REFERENCES branches(id)
);

CREATE TABLE IF NOT EXISTS onboarding_applications (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  status TEXT NOT NULL CHECK (status IN ('APPROVED', 'REJECTED', 'PENDING')),
  submitted_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  amount REAL NOT NULL CHECK (amount >= 0),
  transacted_at TEXT NOT NULL
);
`;
