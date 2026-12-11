# Migración 002 - módulos del funcionario

Archivo: `002_modulos_funcionario.sql`

Esta migración agrega cuatro tablas nuevas:

- `funcionario_ruta`: asignación de rutas y camiones a funcionarios.
- `registro_carga_residuo`: cantidades recolectadas, tipo y clasificación de residuos.
- `actividad_funcionario`: bitácora para historial y métricas de desempeño.
- `reporte_prioridad`: prioridades asignadas por administración, conservando el historial.

No modifica ni elimina las tablas actuales. Las relaciones usan claves foráneas hacia `funcionario`, `ruta`, `camion`, `reporte` y `usuario`.

## Ejecución en Neon

1. Genera un respaldo de la base de datos.
2. Abre el proyecto correcto en Neon y entra a **SQL Editor**.
3. Abre `002_modulos_funcionario.sql`, copia todo su contenido y ejecútalo una sola vez.
4. Verifica que existan las cuatro tablas con la consulta de verificación comentada al final del SQL.

La migración no crea registros de ejemplo ni asigna rutas automáticamente. Esos datos deben registrarse desde los módulos y las pantallas de administración correspondientes.
