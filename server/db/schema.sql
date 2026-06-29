-- PostgreSQL schema for Multi-Channel Content Publisher

-- Enable UUID extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Custom Types
CREATE TYPE user_role AS ENUM ('super_admin', 'editor', 'viewer');

-- 2. Users Table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role user_role NOT NULL DEFAULT 'viewer',
  created_at timestamptz DEFAULT now()
);

-- 3. Posts Table
CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  content text NOT NULL,
  media_url text,
  channels text[] NOT NULL,           -- e.g. ['web', 'telegram', 'whatsapp']
  status text NOT NULL DEFAULT 'draft', -- draft | scheduled | published | failed
  scheduled_at timestamptz,
  published_at timestamptz,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- 4. Publish Logs Table
CREATE TABLE IF NOT EXISTS publish_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE,
  channel text NOT NULL,              -- web, telegram, whatsapp
  status text NOT NULL,               -- success | failed
  error_message text,
  attempted_at timestamptz DEFAULT now()
);

-- 5. Row Level Security Setup
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE publish_logs ENABLE ROW LEVEL SECURITY;

-- 6. Helper Functions for Express Client Session Variables
-- These retrieve the active user details set by the Node client using standard transaction local settings.
-- Fallback uses native auth.uid() or auth.jwt() for Supabase direct access.
CREATE OR REPLACE FUNCTION current_app_user_id() RETURNS uuid AS $$
  SELECT coalesce(
    nullif(current_setting('app.current_user_id', true), '')::uuid,
    auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION current_app_user_role() RETURNS text AS $$
  SELECT coalesce(
    nullif(current_setting('app.current_user_role', true), ''),
    coalesce(auth.jwt() ->> 'role', 'viewer')
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- 7. RLS Policies

-- Users Policies
CREATE POLICY "Allow users to read their own record" ON users
  FOR SELECT TO authenticated, anon
  USING (id = current_app_user_id());

CREATE POLICY "Allow super_admin to manage users" ON users
  FOR ALL TO authenticated
  USING (current_app_user_role() = 'super_admin');

-- Posts Policies
CREATE POLICY "Allow authenticated users to read posts" ON posts
  FOR SELECT TO authenticated
  USING (true);

-- Public Feed policy: allows anonymous access to posts published on the web channel
CREATE POLICY "Allow public to read published web posts" ON posts
  FOR SELECT TO anon, authenticated
  USING (status = 'published' AND 'web' = ANY(channels));

CREATE POLICY "Allow super_admin and editor to manage posts" ON posts
  FOR ALL TO authenticated
  USING (current_app_user_role() IN ('super_admin', 'editor'))
  WITH CHECK (current_app_user_role() IN ('super_admin', 'editor'));

-- Publish Logs Policies
CREATE POLICY "Allow authenticated users to read publish logs" ON publish_logs
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Allow super_admin and editor to insert publish logs" ON publish_logs
  FOR INSERT TO authenticated
  WITH CHECK (current_app_user_role() IN ('super_admin', 'editor'));
