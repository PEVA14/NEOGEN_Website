# Evolución interactiva: qué había y dónde quedó

Rama `evolucion/interactiva`, desde `c1e584a`. Solo local: sin commit, push ni despliegue.
Clips en `clips/`; comparativas en `capturas/` (izquierda, versión base; derecha, esta).

| Original | Ahora |
| --- | --- |
| Portada: hero, NEOGEN gigante, vial 3D | Igual; luz nueva en sala, vidrio y metal. Las seis letras bajan y quedan detrás de los seis viales |
| — | **Del catálogo**, nueva, justo después del hero |
| Explora NEOGEN | Vuelve a los cinco bloques originales, como mosaico de borde a borde que llena la ventana: Productos e Investigación fotografiados, las ocho áreas como pigmentos, la búsqueda escrita sobre la etiqueta en blanco y las tres insignias en primer plano |
| NEOGEN en letra condensada | Las letras del logo, dibujadas como vector (`brand/Wordmark`): hero, seis viales, Explora, encabezado, pie e imagen para compartir. El resto de la tipografía no cambia |
| Beneficios | Igual |
| Tres mundos | Igual, con cada mundo fotografiado a todo el panel |
| Ocho áreas | Igual (enlaces a cada área) |
| Experiencias RETA, GLOW, GHK-Cu; explorador; investigación | Iguales |
| Directorio y cierre | Igual, más una franja con la fotografía de conjunto |
| Catálogo: título, búsqueda, aviso de uso | Sobre la fila de nueve viales, sin animación al cargar; los viales siguen al mouse |
| Catálogo: franja de tres insignias | En la cuadrícula, como tarjetas dobles |
| Catálogo: beneficios y envíos | Al final de los resultados |
| Compra por área | Mismas ocho tarjetas; ahora filtran. Al bajar se quedan fijas bajo el menú y se cierran hasta dejar símbolo y nombre |
| Filtros laterales | En el panel "Mostrar filtros"; el área sale de él porque vive en las tarjetas |
| Orden, registro, chips, paginación | Iguales; cuatro columnas en vez de cinco |
| Producto: 3D, frente, etiqueta, cierre, incluido | Iguales, más "Detalle" |

## Diferencias funcionales

- La tarjeta tiene selector de presentación; el producto abre en ella y la dirección la guarda (`?presentacion=`).
- Para no dejar huecos, una insignia puede quedar un lugar después de lo que indica el orden elegido.
- "Ver más" completa la última fila: muestra 24 a 27 tarjetas en vez de 24 exactas.

## Recursos provisionales

- `images/home/explora-*-v1.webp` (`scripts/photo/scenes/blocks.py`): fotografías provisionales, etiquetas sin verificar.
- Etiquetas y envases de las imágenes no verificados contra el producto físico.
- 15 presentaciones conservan su imagen anterior por no tener etiqueta preparada (incluidos los frascos de 10 ml, que no se modelaron).
- En "Detalle", los nombres largos entran en sombra o se cortan a la derecha.
