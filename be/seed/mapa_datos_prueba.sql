-- Datos ficticios para validar el mapa ciudadano en Bogotá.
-- Ejecutar una sola vez en Neon (o cambiar los nombres si ya existen).
BEGIN;

WITH
p1 AS (
  INSERT INTO public.punto_reciclaje
    (nombre, direccion, latitud, longitud, tipo_material, descripcion, horario_atencion, estado)
  VALUES
    ('Punto RA - Plástico', 'Parque de los Periodistas, Bogotá', 4.7112, -74.0723,
     'Plástico', 'Punto de prueba para recepción de envases plásticos.',
     'Lunes a sábado, 8:00 a. m. - 5:00 p. m.', TRUE)
  RETURNING id_punto_reciclaje
),
p2 AS (
  INSERT INTO public.punto_reciclaje
    (nombre, direccion, latitud, longitud, tipo_material, descripcion, horario_atencion, estado)
  VALUES
    ('Punto RA - Papel y cartón', 'Plaza de Bolívar, Bogotá', 4.5981, -74.0758,
     'Papel y cartón', 'Punto de prueba para papel y cartón limpios.',
     'Lunes a viernes, 9:00 a. m. - 4:00 p. m.', TRUE)
  RETURNING id_punto_reciclaje
),
p3 AS (
  INSERT INTO public.punto_reciclaje
    (nombre, direccion, latitud, longitud, tipo_material, descripcion, horario_atencion, estado)
  VALUES
    ('Punto RA - Vidrio', 'Parque Nacional, Bogotá', 4.6250, -74.0630,
     'Vidrio', 'Punto de prueba para envases de vidrio.',
     'Martes a domingo, 8:00 a. m. - 3:00 p. m.', TRUE)
  RETURNING id_punto_reciclaje
),
r AS (
  INSERT INTO public.ruta
    (nombre, descripcion, fecha_creacion, hora_inicio, hora_fin, estado)
  VALUES
    ('Ruta de prueba - Centro', 'Recorrido de demostración por tres puntos de reciclaje.',
     CURRENT_TIMESTAMP, '08:00', '12:00', 'Activa')
  RETURNING id_ruta
),
links AS (
  INSERT INTO public.ruta_punto_reciclaje (id_ruta, id_punto_reciclaje, orden_visita)
  SELECT r.id_ruta, p.id_punto_reciclaje, p.orden
  FROM r
  CROSS JOIN (
    SELECT id_punto_reciclaje, 1 AS orden FROM p1
    UNION ALL SELECT id_punto_reciclaje, 2 FROM p2
    UNION ALL SELECT id_punto_reciclaje, 3 FROM p3
  ) p
  RETURNING id_ruta
),
z AS (
  INSERT INTO public.zona
    (nombre, descripcion, localidad, direccion_referencia, poligono, estado)
  VALUES
    ('Zona de prueba - Centro', 'Polígono demostrativo para validar la capa de zonas.',
     'La Candelaria', 'Centro de Bogotá',
     '{"type":"Polygon","coordinates":[[[-74.0800,4.5900],[-74.0600,4.5900],[-74.0600,4.6350],[-74.0800,4.6350],[-74.0800,4.5900]]]}',
     TRUE)
  RETURNING id_zona
),
zone_link AS (
  INSERT INTO public.ruta_zona (id_ruta, id_zona)
  SELECT r.id_ruta, z.id_zona FROM r CROSS JOIN z
  RETURNING id_ruta
)
SELECT
  (SELECT id_ruta FROM r) AS id_ruta_creada,
  (SELECT COUNT(*) FROM links) AS puntos_asociados,
  (SELECT COUNT(*) FROM zone_link) AS zonas_asociadas;

COMMIT;
