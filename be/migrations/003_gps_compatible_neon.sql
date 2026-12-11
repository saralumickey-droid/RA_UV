-- Rastreo Ambiental - compatibilidad del seguimiento GPS con Neon.
-- Esta migracion es ADITIVA: conserva id_ubicacion, id_camion, latitud,
-- longitud, velocidad y fecha_hora, y no elimina ni renombra columnas.
-- Ejecutar una sola vez despues de realizar un respaldo de la base de datos.

BEGIN;

ALTER TABLE public.ubicacion_camion
    ADD COLUMN IF NOT EXISTS id_conductor INTEGER,
    ADD COLUMN IF NOT EXISTS precision_metros NUMERIC(10, 2),
    ADD COLUMN IF NOT EXISTS rumbo_grados NUMERIC(7, 2),
    ADD COLUMN IF NOT EXISTS seguimiento_activo BOOLEAN NOT NULL DEFAULT FALSE;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'fk_ubicacion_camion_conductor'
          AND conrelid = 'public.ubicacion_camion'::regclass
    ) THEN
        ALTER TABLE public.ubicacion_camion
            ADD CONSTRAINT fk_ubicacion_camion_conductor
            FOREIGN KEY (id_conductor)
            REFERENCES public.conductor (id_conductor)
            ON DELETE SET NULL;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_ubicacion_precision'
          AND conrelid = 'public.ubicacion_camion'::regclass
    ) THEN
        ALTER TABLE public.ubicacion_camion
            ADD CONSTRAINT chk_ubicacion_precision
            CHECK (precision_metros IS NULL OR precision_metros >= 0);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_ubicacion_velocidad'
          AND conrelid = 'public.ubicacion_camion'::regclass
    ) THEN
        ALTER TABLE public.ubicacion_camion
            ADD CONSTRAINT chk_ubicacion_velocidad
            CHECK (velocidad IS NULL OR velocidad >= 0);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_ubicacion_rumbo'
          AND conrelid = 'public.ubicacion_camion'::regclass
    ) THEN
        ALTER TABLE public.ubicacion_camion
            ADD CONSTRAINT chk_ubicacion_rumbo
            CHECK (rumbo_grados IS NULL OR rumbo_grados BETWEEN 0 AND 360);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_ubicacion_camion_fecha_hora
    ON public.ubicacion_camion (id_camion, fecha_hora DESC);

CREATE INDEX IF NOT EXISTS idx_ubicacion_conductor_fecha_hora
    ON public.ubicacion_camion (id_conductor, fecha_hora DESC)
    WHERE id_conductor IS NOT NULL;

COMMENT ON COLUMN public.ubicacion_camion.velocidad IS
    'Velocidad reportada por Geolocation API, almacenada en metros por segundo (m/s).';
COMMENT ON COLUMN public.ubicacion_camion.fecha_hora IS
    'Fecha y hora de recepción de la coordenada GPS.';
COMMENT ON COLUMN public.ubicacion_camion.id_conductor IS
    'Conductor asociado a la coordenada; puede ser NULL para registros históricos anteriores a esta migración.';

COMMIT;

-- Verificación posterior:
-- SELECT column_name, data_type
-- FROM information_schema.columns
-- WHERE table_schema = 'public' AND table_name = 'ubicacion_camion'
-- ORDER BY ordinal_position;
