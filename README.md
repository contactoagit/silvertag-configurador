# Configurador Silvertag (prototipos)

Prototipos del nuevo personalizador de Silvertag para comparar contra el flujo actual de Zepto en una prueba A/B.

- `v2.html`: estilo Cartier (pantalla completa, pulsera de pie). Incluye el paso "Hazla en par" y una foto de respaldo si no hay 3D (`v2.html?sin3d` para verla).
- `v1.html`: panel lateral.
- `index.html`: portada con links a ambas.

Son archivos autocontenidos (3D con three.js, grabado en vivo). Todavía no agregan al carrito; el resumen muestra las propiedades que llegarían al pedido, con los nombres exactos de los campos de Zepto.

## Editar
El código está en `fuente/`. Para recompilar: `cd fuente && npm install && sh build.sh` (v1) o `sh build2.sh` (v2).
