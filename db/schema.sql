-- 9jaSource production schema (PostgreSQL 15+). Syntax-validated by loading into PostgreSQL 16; no application code uses it yet (the prototype is localStorage-based).
-- Money is stored in kobo (integer) to avoid floating-point errors. Timestamps are UTC.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TYPE user_role AS ENUM ('buyer','manufacturer','admin','verifier','support');
CREATE TYPE verification_level AS ENUM ('L0_listed','L1_identity','L2_premises','L3_quality');
CREATE TYPE check_type AS ENUM ('identity','registration','premises','quality_docs','reference');
CREATE TYPE rfq_status AS ENUM ('draft','open','quoted','awarded','closed','expired');
CREATE TYPE quote_status AS ENUM ('sent','accepted','declined','expired','withdrawn');
CREATE TYPE order_status AS ENUM ('confirmed','in_production','quality_check','dispatched','delivered','cancelled');
CREATE TYPE payment_status AS ENUM ('unpaid','pending','paid','refunded','failed');
CREATE TYPE dispute_status AS ENUM ('open','under_review','resolved','closed');

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email citext UNIQUE NOT NULL,
  phone_e164 text UNIQUE CHECK (phone_e164 ~ '^\+234[789][01][0-9]{8}$'),
  password_hash text,                       -- argon2id; null if OTP/social only
  role user_role NOT NULL,
  full_name text NOT NULL,
  email_verified_at timestamptz, phone_verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz
);
CREATE TABLE manufacturers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES users(id),
  slug text UNIQUE NOT NULL, business_name text NOT NULL, rc_number text,
  about text, state text NOT NULL, city text NOT NULL, address text NOT NULL, lat numeric(9,6), lng numeric(9,6),
  moq int, capacity_note text, lead_time_days int, customisation text[], certifications jsonb DEFAULT '[]',
  export_ready_declared boolean DEFAULT false, whatsapp_e164 text,
  level verification_level NOT NULL DEFAULT 'L0_listed',   -- derived by trigger/service from verification_checks
  status text NOT NULL DEFAULT 'active', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE verification_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  manufacturer_id uuid NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
  check_type check_type NOT NULL, passed boolean NOT NULL,
  evidence_file_id uuid, notes text,
  performed_by uuid NOT NULL REFERENCES users(id), performed_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,                    -- re-verification cycle (e.g. 12 months)
  UNIQUE (manufacturer_id, check_type, performed_at)
);
CREATE TABLE categories (id serial PRIMARY KEY, parent_id int REFERENCES categories(id), slug text UNIQUE NOT NULL, name text NOT NULL);
CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), manufacturer_id uuid NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
  category_id int NOT NULL REFERENCES categories(id), name text NOT NULL, description text,
  moq int NOT NULL CHECK (moq > 0), lead_time_days int, attributes jsonb DEFAULT '{}',   -- sizes, colours, materials
  accepts_custom boolean DEFAULT false, status text NOT NULL DEFAULT 'draft',            -- draft|published|archived
  search tsvector GENERATED ALWAYS AS (to_tsvector('simple', coalesce(name,'')||' '||coalesce(description,''))) STORED,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_search_idx ON products USING gin(search);
CREATE INDEX products_name_trgm ON products USING gin(name gin_trgm_ops);
CREATE TABLE price_tiers (
  product_id uuid REFERENCES products(id) ON DELETE CASCADE, min_qty int NOT NULL CHECK (min_qty > 0),
  unit_price_kobo bigint NOT NULL CHECK (unit_price_kobo > 0), PRIMARY KEY (product_id, min_qty)
);
CREATE TABLE files (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_user_id uuid REFERENCES users(id), object_key text NOT NULL,
  mime text NOT NULL, size_bytes bigint NOT NULL, purpose text NOT NULL, scanned_at timestamptz, created_at timestamptz DEFAULT now());
CREATE TABLE product_images (product_id uuid REFERENCES products(id) ON DELETE CASCADE, file_id uuid REFERENCES files(id), position int, PRIMARY KEY (product_id, file_id));

CREATE TABLE rfqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), buyer_id uuid NOT NULL REFERENCES users(id),
  target_manufacturer_id uuid REFERENCES manufacturers(id),     -- null = open RFQ
  category_id int REFERENCES categories(id), title text NOT NULL, specifications text NOT NULL, quantity int NOT NULL CHECK (quantity > 0),
  preferred_state text, budget_min_kobo bigint, budget_max_kobo bigint, delivery_city text NOT NULL, delivery_state text NOT NULL,
  required_by date NOT NULL, customisation text, status rfq_status NOT NULL DEFAULT 'open', expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), rfq_id uuid NOT NULL REFERENCES rfqs(id), manufacturer_id uuid NOT NULL REFERENCES manufacturers(id),
  unit_price_kobo bigint NOT NULL CHECK (unit_price_kobo > 0), quantity int NOT NULL, lead_time_days int NOT NULL, valid_until date NOT NULL,
  terms text, status quote_status NOT NULL DEFAULT 'sent', created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (rfq_id, manufacturer_id)
);
CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), po_number text UNIQUE NOT NULL, quote_id uuid UNIQUE NOT NULL REFERENCES quotes(id),
  buyer_id uuid NOT NULL REFERENCES users(id), manufacturer_id uuid NOT NULL REFERENCES manufacturers(id),
  quantity int NOT NULL, unit_price_kobo bigint NOT NULL, total_kobo bigint NOT NULL,
  status order_status NOT NULL DEFAULT 'confirmed', payment_status payment_status NOT NULL DEFAULT 'unpaid',
  delivery_address text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE order_events (id bigserial PRIMARY KEY, order_id uuid NOT NULL REFERENCES orders(id), actor_id uuid REFERENCES users(id), event text NOT NULL, detail jsonb, created_at timestamptz DEFAULT now());
CREATE TABLE payments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL REFERENCES orders(id), provider text NOT NULL,
  provider_ref text UNIQUE NOT NULL, amount_kobo bigint NOT NULL, status payment_status NOT NULL, raw_webhook jsonb, created_at timestamptz DEFAULT now());
CREATE TABLE shipments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL REFERENCES orders(id), logistics_partner_id uuid,
  tracking_ref text, status text NOT NULL DEFAULT 'pending', eta date, created_at timestamptz DEFAULT now());
CREATE TABLE logistics_partners (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, services text[], coverage_states text[], contact jsonb, status text DEFAULT 'pending_review');
CREATE TABLE disputes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL REFERENCES orders(id), raised_by uuid NOT NULL REFERENCES users(id),
  reason text NOT NULL, status dispute_status NOT NULL DEFAULT 'open', resolution text, created_at timestamptz DEFAULT now(), resolved_at timestamptz);
CREATE TABLE reviews (order_id uuid PRIMARY KEY REFERENCES orders(id), buyer_id uuid NOT NULL REFERENCES users(id), manufacturer_id uuid NOT NULL REFERENCES manufacturers(id),
  rating smallint CHECK (rating BETWEEN 1 AND 5), body text, created_at timestamptz DEFAULT now());   -- only insertable for delivered orders
CREATE TABLE audit_log (id bigserial PRIMARY KEY, actor_id uuid, action text NOT NULL, entity text NOT NULL, entity_id text, meta jsonb, ip inet, created_at timestamptz DEFAULT now());
CREATE INDEX rfqs_open_idx ON rfqs(status, category_id, preferred_state);
CREATE INDEX orders_party_idx ON orders(buyer_id, manufacturer_id);
