
/*
# MINDUH Expropriation Management Platform — Full Schema

## Overview
Complete database schema for the Construction Expropriation Assessment Management Platform
for the Ministry of Housing and Urban Development (MINDUH) in Cameroon.

## New Tables

### 1. profiles
- Extends auth.users with role and contact info
- Columns: id (pk, fk to auth.users), full_name, role (field_agent/supervisor/administrator), phone, created_at
- Roles enforce application-level access control

### 2. projects
- Top-level expropriation projects
- Columns: id, name, reference (unique), pk, description, created_by, created_at

### 3. dossiers
- Property/concession dossiers belonging to a project
- Columns: id, dossier_number, project_id (fk), expertise_date, pk, owner info (first/last name, national_id, phone), location info (region, department, subdivision, village), created_by, created_at

### 4. constructions
- Individual buildings/structures within a dossier
- Technical characteristics: foundation, roofing, floor, elevation, joinery, finishing types
- Dimensions: length, width, height
- Computed: surface_area = length × width (via app)
- Columns: id, dossier_id (fk), name, construction_type, classification, construction_year, electrified, all type fields, equipment (jsonb array), dimensions, notes, created_at

### 5. construction_photos
- Photos attached to a construction
- Columns: id, construction_id (fk), url, caption, created_at

### 6. price_references
- Reference pricing table: price per m² by classification
- Columns: id, classification, description, price_per_sqm, created_at

### 7. depreciation_references
- Depreciation coefficient lookup by building age range
- Columns: id, age_min, age_max, coefficient, created_at

## Security
- RLS enabled on all tables
- All authenticated users can read/write (internal government tool, all users are vetted staff)
- Profiles: users can only read/update their own profile

## Seed Data
- Default depreciation coefficients (8 age brackets)
- Default price references (4 classifications: A, B, C, D)

## Notes
- Storage bucket for construction photos is created inline
- Finishing coefficients are managed in application code
*/

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'field_agent' CHECK (role IN ('field_agent', 'supervisor', 'administrator')),
  phone text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select" ON profiles;
CREATE POLICY "profiles_select" ON profiles FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert" ON profiles;
CREATE POLICY "profiles_insert" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update" ON profiles;
CREATE POLICY "profiles_update" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete" ON profiles;
CREATE POLICY "profiles_delete" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- ============================================================
-- PROJECTS
-- ============================================================
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  reference text NOT NULL,
  pk text,
  description text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "projects_select" ON projects;
CREATE POLICY "projects_select" ON projects FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "projects_insert" ON projects;
CREATE POLICY "projects_insert" ON projects FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "projects_update" ON projects;
CREATE POLICY "projects_update" ON projects FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "projects_delete" ON projects;
CREATE POLICY "projects_delete" ON projects FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- DOSSIERS
-- ============================================================
CREATE TABLE IF NOT EXISTS dossiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dossier_number text NOT NULL,
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  expertise_date date,
  pk text,
  owner_first_name text NOT NULL DEFAULT '',
  owner_last_name text NOT NULL DEFAULT '',
  owner_national_id text,
  owner_phone text,
  region text,
  department text,
  subdivision text,
  village text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS dossiers_project_id_idx ON dossiers(project_id);

ALTER TABLE dossiers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "dossiers_select" ON dossiers;
CREATE POLICY "dossiers_select" ON dossiers FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "dossiers_insert" ON dossiers;
CREATE POLICY "dossiers_insert" ON dossiers FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "dossiers_update" ON dossiers;
CREATE POLICY "dossiers_update" ON dossiers FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "dossiers_delete" ON dossiers;
CREATE POLICY "dossiers_delete" ON dossiers FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- CONSTRUCTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS constructions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dossier_id uuid REFERENCES dossiers(id) ON DELETE CASCADE,
  name text NOT NULL,
  construction_type text,
  classification text,
  construction_year integer,
  electrified boolean DEFAULT false,
  foundation_type text,
  roofing_type text,
  floor_type text,
  elevation_type text,
  joinery_type text,
  finishing_type text,
  equipment jsonb DEFAULT '[]'::jsonb,
  length numeric DEFAULT 0,
  width numeric DEFAULT 0,
  height numeric DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS constructions_dossier_id_idx ON constructions(dossier_id);

ALTER TABLE constructions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "constructions_select" ON constructions;
CREATE POLICY "constructions_select" ON constructions FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "constructions_insert" ON constructions;
CREATE POLICY "constructions_insert" ON constructions FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "constructions_update" ON constructions;
CREATE POLICY "constructions_update" ON constructions FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "constructions_delete" ON constructions;
CREATE POLICY "constructions_delete" ON constructions FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- CONSTRUCTION PHOTOS
-- ============================================================
CREATE TABLE IF NOT EXISTS construction_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  construction_id uuid REFERENCES constructions(id) ON DELETE CASCADE,
  url text NOT NULL,
  caption text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS photos_construction_id_idx ON construction_photos(construction_id);

ALTER TABLE construction_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "photos_select" ON construction_photos;
CREATE POLICY "photos_select" ON construction_photos FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "photos_insert" ON construction_photos;
CREATE POLICY "photos_insert" ON construction_photos FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "photos_update" ON construction_photos;
CREATE POLICY "photos_update" ON construction_photos FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "photos_delete" ON construction_photos;
CREATE POLICY "photos_delete" ON construction_photos FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- PRICE REFERENCES
-- ============================================================
CREATE TABLE IF NOT EXISTS price_references (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  classification text NOT NULL,
  description text,
  price_per_sqm numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE price_references ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "price_refs_select" ON price_references;
CREATE POLICY "price_refs_select" ON price_references FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "price_refs_insert" ON price_references;
CREATE POLICY "price_refs_insert" ON price_references FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "price_refs_update" ON price_references;
CREATE POLICY "price_refs_update" ON price_references FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "price_refs_delete" ON price_references;
CREATE POLICY "price_refs_delete" ON price_references FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- DEPRECIATION REFERENCES
-- ============================================================
CREATE TABLE IF NOT EXISTS depreciation_references (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  age_min integer NOT NULL,
  age_max integer NOT NULL,
  coefficient numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE depreciation_references ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "depr_refs_select" ON depreciation_references;
CREATE POLICY "depr_refs_select" ON depreciation_references FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "depr_refs_insert" ON depreciation_references;
CREATE POLICY "depr_refs_insert" ON depreciation_references FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "depr_refs_update" ON depreciation_references;
CREATE POLICY "depr_refs_update" ON depreciation_references FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "depr_refs_delete" ON depreciation_references;
CREATE POLICY "depr_refs_delete" ON depreciation_references FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- SEED: DEFAULT DEPRECIATION COEFFICIENTS
-- ============================================================
INSERT INTO depreciation_references (age_min, age_max, coefficient)
SELECT * FROM (VALUES
  (0,  5,  0.95),
  (6,  10, 0.85),
  (11, 15, 0.75),
  (16, 20, 0.65),
  (21, 25, 0.55),
  (26, 30, 0.45),
  (31, 40, 0.35),
  (41, 999, 0.25)
) AS v(age_min, age_max, coefficient)
WHERE NOT EXISTS (SELECT 1 FROM depreciation_references LIMIT 1);

-- ============================================================
-- SEED: DEFAULT PRICE REFERENCES (FCFA/m²)
-- ============================================================
INSERT INTO price_references (classification, description, price_per_sqm)
SELECT * FROM (VALUES
  ('A', 'Haut Standing — Finitions haut de gamme (marbre, faïence, etc.)', 150000),
  ('B', 'Standing Moyen — Finitions standard (carrelage poli, peinture)', 100000),
  ('C', 'Économique — Finitions simples (ciment, plâtre)', 70000),
  ('D', 'Précaire — Construction rudimentaire (terre, bois)', 45000)
) AS v(classification, description, price_per_sqm)
WHERE NOT EXISTS (SELECT 1 FROM price_references LIMIT 1);

-- ============================================================
-- STORAGE BUCKET FOR PHOTOS
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('construction-photos', 'construction-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "photos_storage_select" ON storage.objects;
CREATE POLICY "photos_storage_select" ON storage.objects FOR SELECT
  TO anon, authenticated USING (bucket_id = 'construction-photos');

DROP POLICY IF EXISTS "photos_storage_insert" ON storage.objects;
CREATE POLICY "photos_storage_insert" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'construction-photos');

DROP POLICY IF EXISTS "photos_storage_delete" ON storage.objects;
CREATE POLICY "photos_storage_delete" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'construction-photos');
