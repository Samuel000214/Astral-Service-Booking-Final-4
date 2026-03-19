-- ASTRAL Backend Migration
-- Generated from Drizzle ORM schema files

-- ============================================================
-- ENUMS
-- ============================================================
DO $$ BEGIN
  CREATE TYPE "user_role" AS ENUM ('customer', 'technician', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "price_type" AS ENUM ('fixed', 'hourly', 'starting_at');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "booking_status" AS ENUM ('pending', 'assigned', 'in_progress', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "payment_status" AS ENUM ('unpaid', 'pending_verification', 'paid');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "product_type" AS ENUM ('physical', 'digital');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "order_status" AS ENUM ('pending', 'processing', 'shipped', 'delivered', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "payment_method" AS ENUM ('gcash', 'credit_card', 'bank_transfer', 'cash');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- TABLES
-- ============================================================

-- 1. Services
CREATE TABLE IF NOT EXISTS "services" (
  "id" SERIAL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "price" NUMERIC(10, 2) NOT NULL,
  "price_type" "price_type" NOT NULL DEFAULT 'fixed',
  "duration" TEXT,
  "image_url" TEXT,
  "is_featured" BOOLEAN NOT NULL DEFAULT false,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 2. Bookings
CREATE TABLE IF NOT EXISTS "bookings" (
  "id" SERIAL PRIMARY KEY,
  "customer_id" INTEGER NOT NULL,
  "technician_id" INTEGER,
  "service_id" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "status" "booking_status" NOT NULL DEFAULT 'pending',
  "scheduled_at" TIMESTAMP,
  "completed_at" TIMESTAMP,
  "total_amount" NUMERIC(10, 2),
  "payment_status" "payment_status" NOT NULL DEFAULT 'unpaid',
  "address" TEXT,
  "notes" TEXT,
  "payment_proof_url" TEXT,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 3. Products
CREATE TABLE IF NOT EXISTS "products" (
  "id" SERIAL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "type" "product_type" NOT NULL DEFAULT 'physical',
  "category" TEXT NOT NULL,
  "price" NUMERIC(10, 2) NOT NULL,
  "stock" INTEGER,
  "image_url" TEXT,
  "download_url" TEXT,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 4. Orders
CREATE TABLE IF NOT EXISTS "orders" (
  "id" SERIAL PRIMARY KEY,
  "customer_id" INTEGER NOT NULL,
  "status" "order_status" NOT NULL DEFAULT 'pending',
  "payment_method" "payment_method" NOT NULL,
  "payment_status" TEXT NOT NULL DEFAULT 'unpaid',
  "total_amount" NUMERIC(10, 2) NOT NULL,
  "shipping_address" TEXT,
  "payment_proof_url" TEXT,
  "ocr_result" TEXT,
  "tracking_number" TEXT,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 5. Order Items
CREATE TABLE IF NOT EXISTS "order_items" (
  "id" SERIAL PRIMARY KEY,
  "order_id" INTEGER NOT NULL REFERENCES "orders"("id"),
  "product_id" INTEGER NOT NULL REFERENCES "products"("id"),
  "quantity" INTEGER NOT NULL,
  "price" NUMERIC(10, 2) NOT NULL,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 6. Conversations (Chat)
CREATE TABLE IF NOT EXISTS "conversations" (
  "id" SERIAL PRIMARY KEY,
  "booking_id" INTEGER,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 7. Conversation Participants
CREATE TABLE IF NOT EXISTS "conversation_participants" (
  "id" SERIAL PRIMARY KEY,
  "conversation_id" INTEGER NOT NULL REFERENCES "conversations"("id"),
  "user_id" INTEGER NOT NULL,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 8. Messages
CREATE TABLE IF NOT EXISTS "messages" (
  "id" SERIAL PRIMARY KEY,
  "conversation_id" INTEGER NOT NULL REFERENCES "conversations"("id"),
  "sender_id" INTEGER NOT NULL,
  "content" TEXT NOT NULL,
  "is_read" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 9. Blog Posts
CREATE TABLE IF NOT EXISTS "blog_posts" (
  "id" SERIAL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "slug" TEXT NOT NULL UNIQUE,
  "excerpt" TEXT,
  "content" TEXT NOT NULL,
  "image_url" TEXT,
  "category" TEXT,
  "is_published" BOOLEAN NOT NULL DEFAULT false,
  "author_id" INTEGER,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================
-- RLS POLICIES (enable row-level security on new tables)
-- ============================================================
ALTER TABLE "services" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bookings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "orders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "order_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "conversations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "conversation_participants" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "messages" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "blog_posts" ENABLE ROW LEVEL SECURITY;

-- project_admin full access policies
CREATE POLICY "project_admin_policy" ON "services" FOR ALL TO project_admin USING (true) WITH CHECK (true);
CREATE POLICY "project_admin_policy" ON "bookings" FOR ALL TO project_admin USING (true) WITH CHECK (true);
CREATE POLICY "project_admin_policy" ON "products" FOR ALL TO project_admin USING (true) WITH CHECK (true);
CREATE POLICY "project_admin_policy" ON "orders" FOR ALL TO project_admin USING (true) WITH CHECK (true);
CREATE POLICY "project_admin_policy" ON "order_items" FOR ALL TO project_admin USING (true) WITH CHECK (true);
CREATE POLICY "project_admin_policy" ON "conversations" FOR ALL TO project_admin USING (true) WITH CHECK (true);
CREATE POLICY "project_admin_policy" ON "conversation_participants" FOR ALL TO project_admin USING (true) WITH CHECK (true);
CREATE POLICY "project_admin_policy" ON "messages" FOR ALL TO project_admin USING (true) WITH CHECK (true);
CREATE POLICY "project_admin_policy" ON "blog_posts" FOR ALL TO project_admin USING (true) WITH CHECK (true);

-- Public read for services and products
CREATE POLICY "Anyone can view active services" ON "services" FOR SELECT TO public USING (is_active = true);
CREATE POLICY "Anyone can view active products" ON "products" FOR SELECT TO public USING (is_active = true);
CREATE POLICY "Anyone can view published blog posts" ON "blog_posts" FOR SELECT TO public USING (is_published = true);

-- ============================================================
-- TRIGGERS (auto-update updated_at)
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON "services" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON "bookings" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON "products" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON "orders" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON "conversations" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON "blog_posts" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
