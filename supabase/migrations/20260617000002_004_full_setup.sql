-- ============================================
-- FULL SETUP — Run this in Supabase SQL Editor
-- ============================================

-- Drop tables if they exist (safe reset)
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS holidays CASCADE;
DROP TABLE IF EXISTS working_hours CASCADE;
DROP TABLE IF EXISTS barbers CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- ── Profiles ──────────────────────────────────
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Services ──────────────────────────────────
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 30,
  price DECIMAL(10,2) NOT NULL,
  image TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Haircuts',
  popular BOOLEAN NOT NULL DEFAULT false,
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Barbers ───────────────────────────────────
CREATE TABLE barbers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  image TEXT NOT NULL DEFAULT '',
  rating DECIMAL(2,1) NOT NULL DEFAULT 4.5,
  experience INTEGER NOT NULL DEFAULT 0,
  specialties TEXT[] NOT NULL DEFAULT '{}',
  bio TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Working Hours ─────────────────────────────
CREATE TABLE working_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day INTEGER NOT NULL CHECK (day BETWEEN 0 AND 6),
  open_time TEXT NOT NULL DEFAULT '09:00',
  close_time TEXT NOT NULL DEFAULT '20:00',
  is_closed BOOLEAN NOT NULL DEFAULT false
);

-- ── Holidays ──────────────────────────────────
CREATE TABLE holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Bookings ──────────────────────────────────
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES profiles(id),
  service_id UUID NOT NULL REFERENCES services(id),
  barber_id UUID REFERENCES barbers(id),
  booking_date DATE NOT NULL,
  booking_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  advance_paid DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Payments ──────────────────────────────────
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  amount DECIMAL(10,2) NOT NULL,
  payment_type TEXT NOT NULL DEFAULT 'advance' CHECK (payment_type IN ('advance', 'full')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_method TEXT DEFAULT 'razorpay',
  transaction_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Enable RLS ────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE barbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE working_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- ── RLS Policies ──────────────────────────────

-- Profiles
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- Services
CREATE POLICY "read_services" ON services FOR SELECT TO authenticated USING (true);
CREATE POLICY "anon_read_services" ON services FOR SELECT TO anon USING (true);
CREATE POLICY "admin_insert_services" ON services FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "admin_update_services" ON services FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "admin_delete_services" ON services FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Barbers
CREATE POLICY "read_barbers" ON barbers FOR SELECT TO authenticated USING (true);
CREATE POLICY "anon_read_barbers" ON barbers FOR SELECT TO anon USING (true);
CREATE POLICY "admin_insert_barbers" ON barbers FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "admin_update_barbers" ON barbers FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "admin_delete_barbers" ON barbers FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Working hours
CREATE POLICY "read_working_hours" ON working_hours FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin_manage_working_hours" ON working_hours FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Holidays
CREATE POLICY "read_holidays" ON holidays FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin_manage_holidays" ON holidays FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Bookings
CREATE POLICY "select_own_bookings" ON bookings FOR SELECT TO authenticated
  USING (customer_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "insert_own_bookings" ON bookings FOR INSERT TO authenticated
  WITH CHECK (customer_id = auth.uid());
CREATE POLICY "update_own_bookings" ON bookings FOR UPDATE TO authenticated
  USING (customer_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "delete_own_bookings" ON bookings FOR DELETE TO authenticated
  USING (customer_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Payments
CREATE POLICY "select_own_payments" ON payments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM bookings b WHERE b.id = payments.booking_id
    AND (b.customer_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))));
CREATE POLICY "admin_manage_payments" ON payments FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- ── Auto-create profile on signup ─────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── Seed Data ─────────────────────────────────

INSERT INTO working_hours (day, open_time, close_time, is_closed) VALUES
  (0, '10:00', '18:00', false),
  (1, '09:00', '20:00', false),
  (2, '09:00', '20:00', false),
  (3, '09:00', '20:00', false),
  (4, '09:00', '20:00', false),
  (5, '09:00', '20:00', false),
  (6, '09:00', '18:00', false);

INSERT INTO services (name, description, duration, price, image, category, popular, sort_order) VALUES
  ('Classic Haircut',        'Precision cut tailored to your style. Includes wash, cut, and style.',            30,  399,  'https://images.pexels.com/photos/1804638/pexels-photo-1804638.jpeg?auto=compress&cs=tinysrgb&w=600',  'Haircuts',   true,  1),
  ('Premium Haircut & Beard','Complete grooming with haircut, beard trim, and hot towel treatment.',            45,  599,  'https://images.pexels.com/photos/7447120/pexels-photo-7447120.jpeg?auto=compress&cs=tinysrgb&w=600',  'Haircuts',   true,  2),
  ('Hot Towel Shave',        'Traditional straight razor shave with premium products.',                         30,  299,  'https://images.pexels.com/photos/6007400/pexels-photo-6007400.jpeg?auto=compress&cs=tinysrgb&w=600',  'Shaves',     false, 3),
  ('Beard Sculpting',        'Expert beard shaping and styling with premium products.',                         25,  249,  'https://images.pexels.com/photos/7447146/pexels-photo-7447146.jpeg?auto=compress&cs=tinysrgb&w=600',  'Beard',      false, 4),
  ('Hair Coloring',          'Professional coloring with ammonia-free products.',                               60,  799,  'https://images.pexels.com/photos/3993291/pexels-photo-3993291.jpeg?auto=compress&cs=tinysrgb&w=600',  'Color',      false, 5),
  ('Kids Haircut',           'Fun and gentle haircut for children under 12.',                                   20,  199,  'https://images.pexels.com/photos/5282408/pexels-photo-5282408.jpeg?auto=compress&cs=tinysrgb&w=600',  'Haircuts',   false, 6),
  ('Facial Treatment',       'Deep cleansing facial with charcoal mask and moisturizing.',                      40,  499,  'https://images.pexels.com/photos/2521978/pexels-photo-2521978.jpeg?auto=compress&cs=tinysrgb&w=600',  'Treatments', true,  7),
  ('The Royal Package',      'Full-service: haircut, beard, shave, facial, and scalp massage.',                 90, 1199,  'https://images.pexels.com/photos/13138476/pexels-photo-13138476.jpeg?auto=compress&cs=tinysrgb&w=600', 'Packages',   true,  8);

INSERT INTO barbers (name, title, image, rating, experience, specialties, bio) VALUES
  ('Marcus Rivera',  'Master Barber',  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',  4.9, 12, ARRAY['Fades', 'Beard Sculpting', 'Hot Towel Shave'], 'Over a decade of experience with flawless fades and meticulous detail.'),
  ('James Chen',     'Senior Stylist', 'https://images.pexels.com/photos/428361/pexels-photo-428361.jpeg?auto=compress&cs=tinysrgb&w=300',  4.8,  8, ARRAY['Classic Cuts', 'Hair Coloring', 'Styling'],      'Contemporary edge to classic techniques, specializing in modern styling.'),
  ('Dante Williams', 'Style Expert',   'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=300', 4.7,  6, ARRAY['Textured Cuts', 'Kids Cuts', 'Facial Treatments'],'Creative approach and warm personality for an enjoyable experience.');
