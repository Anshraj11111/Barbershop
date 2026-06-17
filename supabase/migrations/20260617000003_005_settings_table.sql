-- Settings table for app-wide config (UPI ID, etc.)
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can read settings (needed for booking page to fetch UPI ID)
CREATE POLICY "read_settings" ON settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "anon_read_settings" ON settings FOR SELECT TO anon USING (true);

-- Only admin can write
CREATE POLICY "admin_write_settings" ON settings FOR ALL TO authenticated
  USING (public.get_my_role() = 'admin')
  WITH CHECK (public.get_my_role() = 'admin');

-- Default empty UPI ID
INSERT INTO settings (key, value) VALUES ('upi_id', '') ON CONFLICT (key) DO NOTHING;
