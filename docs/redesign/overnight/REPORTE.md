# Reporte de la noche, 31 de diciembre de 2026

Todo vive en una rama local, `noche/2026-12-31`. Nada se subió, se fusionó ni se
publicó. Precios, pagos, base de datos y restricciones de compra no se tocaron.

## Cómo verlo

1. Abre http://localhost:3100. Es el centro de revisión, con las trece partes de
   tu brief, vistas vivas, capturas y grabaciones.
2. Si reiniciaste la Mac, corre `bash revision/abrir.sh` dentro de
   `.claude/worktrees/noche`.

| Sitio                                          | Dirección             |
| ---------------------------------------------- | --------------------- |
| Centro de revisión                             | http://localhost:3100 |
| Propuesta integrada                            | http://localhost:3120 |
| Punto de partida, intacto                      | http://localhost:3110 |
| Direcciones anteriores con scroll, conservadas | http://localhost:3111 |

## Qué recomiendo

- **Explora B, Cantera. Elegida por ti el 31 de diciembre; ya está en la portada.** Es tu idea de los bloques, hecha con piedra, pigmento y
  viales de verdad. En escritorio cabe en una pantalla y al pasar el cursor cae la noche y se
  ilumina lo que eliges.
- **Tipografía A, Tinta.** Es la letra de tu logotipo, la que ya elegiste. Las
  otras tres llaman más la atención y le quitan fuerza a los viales.
- **Movimiento B, Lámpara.** Nada se mueve hasta que mueves el ratón, como pediste.

La versión integrada ya lleva la tipografía A y Cantera en Explora. Conserva
la fila del catálogo como estaba, hasta que decidas.

## Qué cambió

- **Fotografía.** Las 132 presentaciones con etiqueta acordada tienen foto de
  frente recortada, de ángulo y de etiqueta. El cierre y los materiales tienen
  sus propias macros.
- **Orden del catálogo.** Antes la cuadrícula movía productos para tapar huecos.
  Ahora el orden que eliges se respeta exacto y las filas quedan llenas.
- **Tarjetas.** Las concentraciones se eligen en la tarjeta. En teléfono, si no caben
  todas, la última se desvanece y la fila se desliza. Foto, etiqueta, precio
  y enlace cambian juntos, y al buscar «60 mg» la tarjeta abre en 60 mg.
- **Nombres largos.** La vista «Detalle» los perdía en la sombra. Ahora «Etiqueta»
  muestra la etiqueta completa con luz pareja y hay una vista nueva, «Ángulo».
- **Errores que encontré y corregí.** Sin WebGL, la portada enseñaba un vial
  viejo que no es tu envase. A 1024 px, un vial tapaba el buscador y parte del
  aviso de uso en investigación. Al desplazarte muy rápido, el 3D lanzaba un error.

## Qué se conservó

Todas las secciones de la portada, el 3D vivo del hero y de los tres mundos, las
letras que viajan del hero a los viales, el viaje del vial de la tarjeta a la
ficha, las ocho áreas fijas al bajar, la búsqueda, los filtros y el registro.

## Fotografía

| Parte                                           | Estado                                                    |
| ----------------------------------------------- | --------------------------------------------------------- |
| Lote principal, 2000 × 2500 px                  | 132 de 132, sin fallas                                    |
| Frente, ángulo y etiqueta para el sitio         | 132 de cada una                                           |
| Grupos y composiciones editoriales              | 8                                                         |
| Escenas de Explora, macros y materiales         | terminadas                                                |
| Etiquetas leídas por máquina contra el catálogo | 132 de 132 en el lote y 132 de 132 en las fotos del sitio |
| Sin foto nueva                                  | 15                                                        |

**Las 15 sin foto nueva:** 12 van en envase de 10 ml, que no está medido. Las otras
3 son las aguas de 3 ml (Sterile Water, BAC Water y AA. Water), cuya
etiqueta no tiene texto acordado. Conservan su imagen anterior.

Las fotos son candidatas a producción: **ninguna etiqueta se ha comparado con una
impresa**, y el manifiesto lo dice.

Espacio usado: 3.6 GB en total (3.5 GB del lote principal). Quedan 30 GB libres en el disco.

## Pruebas

| Prueba                                           | Resultado                                                                                           |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Compilación, tipos, lint y las 12 verificaciones | Pasan                                                                                               |
| 375, 390, 768, 1024, 1440 y 1728 px              | Sin desborde horizontal, imágenes rotas ni errores de consola                                       |
| Saltos de diseño (CLS)                           | Portada 0; catálogo 0.047 como máximo; Explora A 0.089 al abrir un panel                            |
| Peso con la página recorrida completa            | Portada: 800 KB de JS y 500 a 655 KB de imágenes. Catálogo: 501 KB de JS y 129 a 631 KB de imágenes |
| Filtros, historial, recarga, atrás y adelante    | Pasan                                                                                               |
| Orden, seis criterios en tres anchos             | Exacto                                                                                              |
| Teclado, movimiento reducido, sin WebGL          | Pasan                                                                                               |
| Inglés                                           | Revisado en portada, catálogo, ficha y las tres Exploras                                            |

## Lo que falta o no se probó

- Solo probé en Chrome. Faltan Safari, Firefox y un teléfono de verdad.
- Los tiempos de carga se midieron en esta Mac mientras renderizaba; no sirven
  como dato de campo.
- Motion+ no se usó: necesita que tú autorices el acceso con `/mcp`.
- Los títulos del catálogo y de las fichas siguen en la letra condensada. No la
  cambié porque pediste no reemplazar la tipografía del sitio.
- `CLAUDE.md` todavía dice que el lote de fotos está en pausa. Lo dejé para que lo
  actualices tú.

## Decisiones tuyas

1. ~~¿Explora A, B, C o tu mosaico?~~ Cantera.
2. ¿Qué tipografía para NEOGEN?
3. ¿La fila del catálogo se queda como está o usa la Lámpara?
4. Etiquetas impresas, para compararlas con las fotos.
5. Medidas y fotos del envase de 10 ml, y el texto de las tres aguas de 3 ml.
