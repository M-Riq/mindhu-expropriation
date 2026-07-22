-- ============================================================
-- USER MANAGEMENT V1
-- Préparation de la gestion complète des utilisateurs
-- ============================================================

-- ------------------------------------------------------------
-- Statut du compte
-- ------------------------------------------------------------

ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS status text NOT NULL
DEFAULT 'active'
CHECK (
  status IN (
    'active',
    'inactive'
  )
);

-- ------------------------------------------------------------
-- Date de dernière modification
-- ------------------------------------------------------------

ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS updated_at timestamptz
DEFAULT now();

-- ------------------------------------------------------------
-- Dernière connexion
-- ------------------------------------------------------------

ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS last_login_at timestamptz;

-- ============================================================
-- Trigger : updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at
ON profiles;

CREATE TRIGGER profiles_updated_at
BEFORE UPDATE
ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();