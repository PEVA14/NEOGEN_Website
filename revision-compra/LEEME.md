# Revisión de bag y compra

Abrir: `bash revision-compra/abrir.sh`, luego http://localhost:3160. Compila solo si hace falta (valores inventados, `entorno.sh`).

Rehacer las imágenes de antes y después: `node revision-compra/comparar.mjs`, con los sitios encendidos. Los estados están en `estados.js`. Otros puertos: `CENTRO`, `PROPUESTA` y `ACTUAL`.

## Revisión terminada (31 dic 2026)
Vista a 390, 768, 1024, 1440 y 1728 px, en español e inglés, con los estados menos comunes. Corregido:
- Confirmación, en preparación y entregado: los viales salían sobre un recuadro blanco, en todos los tamaños.
- Bag a 1024: los viales de un producto tapaban a los del siguiente y el último se cortaba.
- La foto muestra el número exacto de viales hasta cinco (antes, tres).
- Dirección a 1024: campos desalineados y "Selecciona un estado" cortado.
- A 1728 la compra no quedaba alineada con el logo.
- Falla de la paquetería: el aviso tocaba el botón "Consultar de nuevo".
- El simulador no mostraba "sin cobertura" ni "falla del servicio"; ahora sí.

## Pendiente
- Leer los textos reescritos (la dirección A quedó aprobada el 31 dic 2026).
- Comprobar los campos reales de Mercado Pago en Preview con credenciales de prueba.
- Safari y un teléfono real: solo se probó en Chrome.
- Sin JavaScript alguno, `checkout/loading.tsx` deja la página en "NEOGEN" (ya pasaba antes). Si solo fallan los archivos de script, la compra funciona.
