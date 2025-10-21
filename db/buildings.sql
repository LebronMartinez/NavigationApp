-- Create tables for buildings, rooms and images
-- Safe to run multiple times (idempotent)

-- Ensure pgcrypto is available for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Buildings table
CREATE TABLE IF NOT EXISTS public.buildings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text,
  description text,
  campus text,
  address text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_buildings_code ON public.buildings ((lower(code)));
CREATE INDEX IF NOT EXISTS idx_buildings_name ON public.buildings ((lower(name)));

-- Rooms within a building
CREATE TABLE IF NOT EXISTS public.building_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id uuid REFERENCES public.buildings(id) ON DELETE CASCADE,
  name text NOT NULL,
  floor integer,
  capacity integer,
  description text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_building_rooms_building ON public.building_rooms(building_id);

-- Optional images attached to a building (store URLs)
CREATE TABLE IF NOT EXISTS public.building_images (
  id bigserial PRIMARY KEY,
  building_id uuid REFERENCES public.buildings(id) ON DELETE CASCADE,
  url text NOT NULL,
  caption text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_building_images_building ON public.building_images(building_id);

-- Small helper: update `updated_at` on row modification for buildings
CREATE OR REPLACE FUNCTION public.touch_buildings_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'touch_buildings_updated_at') THEN
    CREATE TRIGGER touch_buildings_updated_at
    BEFORE UPDATE ON public.buildings
    FOR EACH ROW
    EXECUTE FUNCTION public.touch_buildings_updated_at();
  END IF;
END$$;

-- Example: a small convenience view (optional) to get building with primary image
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_views WHERE schemaname = 'public' AND viewname = 'buildings_with_image'
  ) THEN
    EXECUTE $sql$
      CREATE VIEW public.buildings_with_image AS
      SELECT b.*, bi.url AS primary_image_url
      FROM public.buildings b
      LEFT JOIN LATERAL (
        SELECT url FROM public.building_images bi2 WHERE bi2.building_id = b.id ORDER BY bi2.id LIMIT 1
      ) bi ON true;
    $sql$;
  END IF;
END
$$;

-- End of buildings migration
