-- Delivo 91 / CoopBite — PostgreSQL schema (Spec 03, abridged)
-- Money in paise (BIGINT). All tables have id UUID PK, created_at/updated_at timestamptz.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE order_status AS ENUM ('CREATED','ACCEPTED','PREPARING','READY','RIDER_ASSIGNED','PICKED_UP','ON_WAY','DELIVERED','CANCELLED','REFUNDED','DISPUTED');
CREATE TYPE payment_status AS ENUM ('PENDING','PAID','FAILED','REFUNDED','PARTIAL');
CREATE TYPE role_kind AS ENUM ('customer','restaurant','rider','admin','support','finance','moderator');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone TEXT UNIQUE NOT NULL,
  name TEXT,
  email TEXT,
  locale TEXT DEFAULT 'en',
  is_active BOOLEAN DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users ON DELETE CASCADE,
  role role_kind NOT NULL,
  UNIQUE(user_id, role)
);
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users ON DELETE CASCADE,
  label TEXT,
  line1 TEXT NOT NULL, line2 TEXT,
  city TEXT, state TEXT, pincode TEXT NOT NULL,
  lat DECIMAL(9,6), lng DECIMAL(9,6),
  is_default BOOLEAN DEFAULT false
);
CREATE TABLE service_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  pincode TEXT,
  polygon JSONB,
  is_active BOOLEAN DEFAULT true
);
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  owner_user_id UUID REFERENCES users,
  address TEXT, city TEXT, pincode TEXT,
  cuisine TEXT[], rating DECIMAL(2,1) DEFAULT 0,
  is_active BOOLEAN DEFAULT false,
  commission_pct DECIMAL(5,2) DEFAULT 18.00
);
CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants ON DELETE CASCADE,
  sku TEXT, name TEXT NOT NULL, description TEXT,
  price_paise BIGINT NOT NULL,
  is_veg BOOLEAN DEFAULT true,
  is_available BOOLEAN DEFAULT true,
  image_url TEXT
);
CREATE TABLE menu_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID REFERENCES menu_items ON DELETE CASCADE,
  name TEXT NOT NULL, price_paise BIGINT NOT NULL
);
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES users,
  restaurant_id UUID REFERENCES restaurants,
  address_id UUID REFERENCES addresses,
  status order_status DEFAULT 'CREATED',
  subtotal_paise BIGINT, discount_paise BIGINT,
  delivery_fee_paise BIGINT, total_paise BIGINT,
  payment_type TEXT, -- cod | upi_on_delivery | online
  idempotency_key TEXT UNIQUE,
  placed_at timestamptz DEFAULT now()
);
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders ON DELETE CASCADE,
  item_id UUID REFERENCES menu_items,
  name TEXT, qty INT, unit_price_paise BIGINT,
  addons JSONB
);
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders,
  provider TEXT DEFAULT 'razorpay',
  provider_payment_id TEXT UNIQUE,
  amount_paise BIGINT, status payment_status DEFAULT 'PENDING',
  raw JSONB
);
CREATE TABLE refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders,
  payment_id UUID REFERENCES payments,
  amount_paise BIGINT, reason TEXT, status TEXT DEFAULT 'PENDING'
);
CREATE TABLE delivery_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users,
  vehicle TEXT, plate TEXT,
  is_online BOOLEAN DEFAULT false,
  lat DECIMAL(9,6), lng DECIMAL(9,6)
);
CREATE TABLE assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders,
  partner_id UUID REFERENCES delivery_partners,
  status TEXT DEFAULT 'OFFERED',
  offered_at timestamptz DEFAULT now(),
  accepted_at timestamptz
);
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  type TEXT, value_paise BIGINT,
  min_order_paise BIGINT, is_active BOOLEAN DEFAULT true
);
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT
);
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users,
  channel TEXT DEFAULT 'push',
  title TEXT, body TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at timestamptz DEFAULT now()
);
CREATE TABLE support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users,
  order_id UUID REFERENCES orders,
  category TEXT, priority TEXT DEFAULT 'normal',
  status TEXT DEFAULT 'OPEN',
  subject TEXT, body TEXT
);
CREATE TABLE ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders,
  kind TEXT, amount_paise BIGINT, -- signed
  created_at timestamptz DEFAULT now()
);
CREATE TABLE settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants,
  period TEXT, amount_paise BIGINT, status TEXT DEFAULT 'PENDING'
);
CREATE TABLE payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES delivery_partners,
  amount_paise BIGINT, status TEXT DEFAULT 'PENDING'
);
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users,
  action TEXT, target TEXT, meta JSONB,
  created_at timestamptz DEFAULT now()
);
