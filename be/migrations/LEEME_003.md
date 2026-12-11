# Migración 003 - Compatibilidad GPS con Neon

## Objetivo

Adaptar el backend al esquema real de `public.ubicacion_camion` que ya existe en Neon, sin eliminar ni renombrar las seis columnas verificadas:

- `id_ubicacion`
- `id_camion`
- `latitud`
- `longitud`
- `velocidad`
- `fecha_hora`

La migración agrega `id_conductor`, `precision_metros`, `rumbo_grados` y `seguimiento_activo`. `id_conductor` queda nullable para conservar los registros GPS históricos que no tienen conductor asociado.

## Antes de ejecutar

1. Realizar un respaldo de Neon.
2. Confirmar que se está trabajando en la base de datos correcta.
3. Ejecutar `003_gps_compatible_neon.sql` una sola vez.
4. Ejecutar la consulta de verificación incluida al final del SQL.

Esta migración es aditiva. No ejecuta `DROP`, no renombra columnas y no borra registros.

## Convención de velocidad

El frontend recibe `GeolocationCoordinates.speed` en metros por segundo. El backend lo almacena en la columna existente `velocidad`, interpretada como m/s. No se crea una segunda columna de velocidad.

## Cambios de código

- `gps.controller.ts`: usa `velocidad` y `fecha_hora`; agrega y consulta las columnas de seguimiento; el inicio y la detención usan transacciones y bloqueo de la fila del camión.
- `map.controller.ts`: obtiene la última ubicación ordenando por `fecha_hora` e `id_ubicacion`.
- `Mapa.tsx` y `ControlGPS.tsx`: consumen el nombre `fecha_hora`.

## Importante

La migración SQL todavía debe ejecutarse manualmente en Neon y verificarse. No se ha aplicado automáticamente a la base de datos. Antes de probar el GPS se necesita un conductor con una asignación vigente en `camion_conductor` y un camión registrado.
