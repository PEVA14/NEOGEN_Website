/**
 * Spanish (es-MX) — the SOURCE dictionary.
 *
 * Its shape defines the `Dictionary` type, so every other locale is compelled
 * by the type checker to stay complete. Add a key here first.
 *
 * Rules:
 *  - UI copy lives here, never in product/world configuration.
 *  - No product claims, prices, certifications or shipping promises.
 */
const es = {
  meta: {
    siteName: "NEOGEN",
    tagline: "Laboratorio Vivo",
    description:
      "Compuestos de investigación con documentación técnica. Envío incluido a todo México y agua bacteriostática de regalo con cada producto.",
    /**
     * Per-page description templates.
     *
     * Every page used to inherit `meta.description`, so 88 Spanish URLs shipped
     * the same one-line summary — including all 83 product pages, which is the
     * text a search result shows and the strongest duplicate-content signal the
     * site was sending. `{name}`, `{classification}`, `{presentations}` and
     * `{count}` are filled from the registry, so every value is a fact the
     * catalogue already holds and none of them is a product claim.
     */
    descriptions: {
      product:
        "{name} — {classification}. Presentaciones: {presentations}. Envío incluido a todo México y agua bacteriostática de regalo.",
      catalog:
        "{count} compuestos de investigación en cuatro categorías: metabólicos, péptidos, mezclas y disolventes. Catálogo NEOGEN México.",
      researchReferences:
        "Índice completo de las fuentes citadas en NEOGEN: cada referencia con sus identificadores y los compuestos cuya ficha la cita.",
      qualityExplorer:
        "Documentación de calidad de NEOGEN, vinculada a la presentación y al lote exactos que examina.",
      research:
        "Índice de compuestos NEOGEN, áreas de investigación y el modelo con que se documenta la calidad de cada presentación.",
      about:
        "Una marca mexicana de compuestos para investigación y una biblioteca abierta a quien llega con una pregunta. Conoce al equipo de NEOGEN.",
      faq: "Envíos, documentación, pagos y uso en investigación: las preguntas frecuentes de NEOGEN México.",
      articles:
        "Notas de NEOGEN sobre vocabulario de laboratorio, documentación analítica y manejo de materiales liofilizados.",
      compendium:
        "Compendio de {count} compuestos de investigación: búsqueda por nombre, área o línea de investigación, con registros científicos y sus fuentes.",
      compound:
        "{name}: registro científico con {statements} afirmaciones y {references} referencias numeradas. NEOGEN Research.",
      lines:
        "Líneas de investigación de NEOGEN: receptores, vías y procesos que estudia la literatura, con los compuestos que examina cada una.",
      line: "{name}: compuestos estudiados en esta línea de investigación, con la afirmación y la fuente que sustentan cada uno.",
      glossary:
        "Glosario de NEOGEN: {count} términos de estructura, mecanismo, estudios, calidad y materiales, con los registros que los usan.",
      handling:
        "Manejo en laboratorio de materiales liofilizados: recepción, estabilidad, errores comunes y almacenamiento. NEOGEN Research.",
      start:
        "Empezar aquí: qué es NEOGEN Research, cómo se organiza, cómo leer un registro científico y cómo evaluar su documentación.",
      cart: "Tu carrito de NEOGEN México.",
      checkout: "Proceso de pago de NEOGEN México.",
    },
  },

  /**
   * NEOGEN ATLAS — el mapa personal de investigación.
   *
   * Explora el catálogo; no evalúa salud ni cuerpos y no indica cantidades,
   * formas de uso ni horarios. El texto de `compose` pasa por el mismo validador
   * que la salida del modelo, así que evita vocabulario de efectos o resultados.
   */
  atlas: {
    name: "Atlas",
    eyebrow: "NEOGEN Atlas",
    title: "Tu asesor personal",
    lede: "Cuéntale a Atlas qué buscas, cómo compras y cuánto quieres invertir. Revisa el catálogo completo y te dice por dónde empezar, qué más considerar y por qué.",
    metaDescription:
      "NEOGEN Atlas: tu asesor personal. Responde unas preguntas sobre tus objetivos, tu experiencia y tu presupuesto, y recibe una selección de productos NEOGEN explicada para ti.",
    intro: {
      start: "Empezar",
      duration: "Unos dos minutos",
      boundary:
        "Atlas elige con base en tus objetivos, preferencias y presupuesto. No usa información de salud, peso ni medicamentos, y no indica cantidades, formas de uso ni horarios.",
      sources:
        "Precios, presentaciones y documentación salen directamente del catálogo. Atlas sólo escribe la explicación.",
    },
    progress: "Paso {n} de {total}",
    /* Chrome the RENDERER needs; every question's own words live in
       src/content/atlas/questionnaire.ts. */
    field: {
      optional: "Opcional",
      selected: "{n} de {max} elegidos",
      limit: "Ya elegiste {max}. Quita uno para cambiarlo.",
      ranks: ["Prioridad 1", "Prioridad 2", "Prioridad 3"],
      search: "Buscar un producto",
      empty: "Ningún producto coincide.",
      remove: "Quitar {name}",
      counter: "{n} / {max}",
      meta: {
        products: "{n} productos",
        compounds: "{n} compuestos",
        compoundOne: "1 compuesto",
        from: "Desde",
      },
    },
    controls: {
      back: "Anterior",
      next: "Siguiente",
      generate: "Ver mi selección",
      restart: "Empezar de nuevo",
      edit: "Cambiar respuestas",
    },
    generating: {
      title: "Preparando tu selección",
      stages: [
        "Leyendo tus respuestas",
        "Buscando en el catálogo completo",
        "Comparando precios, presentaciones y documentación",
        "Escribiendo tu selección",
      ],
      note: "Precios, presentaciones y documentación salen del catálogo; Atlas escribe la explicación.",
    },
    error: {
      title: "No pudimos preparar tu selección",
      body: "Algo falló. Tus respuestas siguen aquí.",
      retry: "Intentar de nuevo",
      rateLimited: "Pediste varias selecciones seguidas. Espera unos minutos e inténtalo de nuevo.",
      invalid: "Algunas respuestas no son válidas. Revísalas e inténtalo de nuevo.",
    },
    result: {
      eyebrow: "Tu selección",
      for: "Para {name}",
      welcomeBack: "Qué gusto verte de nuevo",
      modes: {
        ai: "Escrita por IA · verificada contra el catálogo",
        development: "Composición de desarrollo · sin IA configurada",
        catalogue: "Selección del catálogo · explicación con IA no disponible",
      },
      stats: {
        start: "Para empezar",
        more: "Para considerar",
        topics: "Temas",
        pool: "Productos revisados",
      },
      about: { title: "Lo que entendimos de ti" },
      start: {
        title: "Empieza aquí",
        lede: "Lo primero que te sugerimos, con la presentación que mejor encaja con tus respuestas.",
      },
      more: {
        title: "También para ti",
        lede: "Vale la pena considerarlos ahora o en tu siguiente pedido.",
      },
      supplies: { title: "Insumos", lede: "Los insumos que pediste incluir." },
      product: {
        inMind: "Lo tenías en mente",
        why: "Por qué",
        suggested: "Te sugerimos",
        presentations: "Presentaciones",
        entry: "Desde",
        documented: "Con documentación pública",
        undocumented: "Sin documentación pública todavía",
        fits: "Cabe en tu presupuesto",
        over: "Sobre tu presupuesto",
        signature: "Insignia",
        overlap: "Cruza tus temas",
        topics: "Temas",
        research: "Qué hace",
        studied: "Qué se ha estudiado",
        source: "{n} fuente publicada",
        sources: "{n} fuentes publicadas",
        open: "Ver producto",
        addAll: "Añadir lo de «Empieza aquí» al carrito",
        addedAll: "Añadido al carrito",
      },
      map: {
        title: "Cómo se conecta",
        lede: "Tus temas y los productos de tu selección. Cada línea une un producto con un tema en el que está.",
        label: "Mapa de tus temas y los productos de tu selección",
        column: "Productos",
        legend: { start: "Empieza aquí", more: "También para ti", bridges: "Cruza tus temas" },
      },
      topics: {
        title: "Tus temas",
        count: "{n} productos",
        from: "Desde",
        open: "Ver tema",
      },
      budget: {
        title: "Tu presupuesto",
        open: "Sin tope: no descartamos productos por precio.",
        cap: "Tu tope",
        start: "Empieza aquí",
        all: "Toda la selección",
        fits: "Dentro de tu presupuesto",
        over: "Sobre tu presupuesto",
        unknown: "Sin precio publicado",
        method:
          "Suma de la presentación sugerida de cada producto, con precios del catálogo. Envío incluido.",
      },
      detail: { show: "Ver el mapa y tus temas", hide: "Ocultar el mapa y tus temas" },
      next: { title: "Siguientes pasos" },
      tips: { title: "Consejos para tu compra" },
      documentation: {
        title: "Documentación",
        none: "Todavía no hay documentación pública para los productos de tu selección. Cuando exista, aparecerá vinculada a la presentación exacta que examina.",
        some: "{n} registros públicos vinculados a los productos de tu selección.",
        model: "Cómo documentamos cada producto",
        explorer: "Explorar la documentación",
        references: "Referencias públicas",
      },
      ledger: {
        title: "Cómo usó Atlas tus respuestas",
        lede: "Cada respuesta, y lo que Atlas hizo con ella. Lo que no se usa para elegir productos no sale de tu dispositivo.",
        question: "Pregunta",
        answer: "Tu respuesta",
        used: "Se usó para",
        skipped: "Sin respuesta",
        notUsed: "No se usó",
        noteGiven: "Nota incluida",
        yes: "Sí",
        no: "No",
        uses: {
          "candidate-selection": "Elegir y ordenar productos",
          retrieval: "Elegir qué investigación mostrarte",
          "ai-context": "Explicarte la selección",
          recap: "Mostrártela de vuelta",
          presentation: "Presentar esta página",
        },
        withheld: {
          health:
            "Salud y medicación: Atlas no elige productos con esta información, y no sale de tu dispositivo.",
          body: "Datos corporales: Atlas no elige productos con esta información, y no sale de tu dispositivo.",
          lifestyle:
            "Hábitos: Atlas no elige productos con esta información, y no sale de tu dispositivo.",
          administration:
            "Cómo y por cuánto tiempo se usaría: Atlas no da indicaciones de uso. No sale de tu dispositivo.",
          outcome:
            "Resultado personal: Atlas no relaciona productos con resultados personales. No sale de tu dispositivo.",
          "use-history":
            "Historial de uso: Atlas no elige productos con esta información, y no sale de tu dispositivo.",
          unclassified: "Todavía no tiene un uso asignado, así que no sale de tu dispositivo.",
          goal: "La política actual no usa esta respuesta para elegir productos. No sale de tu dispositivo.",
          experience:
            "La política actual no usa esta respuesta para elegir productos. No sale de tu dispositivo.",
          context: "La política actual no usa esta respuesta. No sale de tu dispositivo.",
          commerce: "La política actual no usa esta preferencia. No sale de tu dispositivo.",
          identity: "Sólo se usa en esta página.",
          "health-note":
            "Tu nota incluía temas de salud, así que se descartó completa antes de preparar tu selección. Tus demás respuestas se trataron como muestra esta tabla.",
          "name-private": "Sólo se usa en esta página; no se envía a la IA.",
        },
      },
      reasons: {
        "named-by-visitor": "Lo mencionaste",
        "policy-pin": "Incluido por la política de Atlas",
        "area-match": "En {ref}",
        "function-match": "Etiquetado con {ref}",
        "spans-areas": "Cruza varios de tus temas",
        signature: "Línea insignia",
        documented: "Con documentación pública",
        referenced: "Con fuentes publicadas",
        value: "Precio de entrada accesible",
        "within-budget": "Dentro de tu presupuesto",
        "over-budget": "Sobre tu presupuesto",
        unavailable: "No disponible por ahora",
        "catalogue-wide": "Destacado del catálogo",
      },
      empty: {
        title: "No encontramos productos",
        body: "Con este formato no hay productos en tus temas. Quita el filtro de formato o elige otros temas.",
      },
      healthNotice:
        "Tu nota mencionaba temas personales o de salud. Atlas no evalúa salud ni medicación y no la tomó en cuenta. Cualquier decisión sobre tu salud corresponde a un profesional de la salud.",
      screenedNotice:
        "Tu nota incluía información de salud, así que se descartó antes de preparar tu selección. Tus demás respuestas se trataron como siempre.",
      disclaimer:
        "Atlas te ayuda a elegir dentro del catálogo de NEOGEN con base en tus objetivos, preferencias y presupuesto. No es consejo médico: no evalúa tu salud y no indica cantidades, formas de uso ni horarios.",
    },
    destinations: {
      catalogue: "Catálogo completo",
      "research-index": "Índice de productos",
      "quality-model": "Cómo documentamos",
      explorer: "Explorador de documentación",
    },
    compose: {
      and: "y",
      headline: {
        "first-order": "Tu primer pedido, empezando por {topic}",
        compare: "Tus opciones en {topic}, lado a lado",
        deepen: "{topic} a fondo: por dónde empezar",
        "cover-topics": "{topics} en un solo pedido",
        browse: "Un recorrido por {topics}",
      },
      headlineArea: "Tu selección en {topic}",
      headlineCatalogue: "Una selección del catálogo de NEOGEN",
      summary:
        "Empieza con {start}. Después, considera {more} productos más. Los elegimos por {reasons}.",
      summaryNoMore: "Empieza con {start}. Lo elegimos por {reasons}.",
      reasons: {
        topics: "el tema del catálogo que corresponde a tu objetivo",
        catalogue: "la línea insignia y la documentación disponible",
        inMind: "los productos que ya tenías en mente",
        budget: "tu presupuesto",
        priorities: {
          documentation: "la documentación disponible",
          price: "el precio",
          signature: "tu interés en la línea insignia",
          overlap: "que cubran varios de tus temas",
        },
      },
      aboutYou: {
        topics: "partimos de {topics}, el tema del catálogo que corresponde a tu objetivo.",
        catalogue:
          "tu objetivo no corresponde a un solo tema del catálogo, así que partimos del catálogo completo.",
        experience: "{experience}.",
        intent: "quieres {intent}.",
        budget: "buscas opciones {budget}, {horizon}.",
      },
      experience: {
        new: "es tu primera vez con productos como estos",
        some: "ya has comprado productos como estos",
        experienced: "tienes mucha experiencia con productos como estos",
      },
      intent: {
        "first-order": "hacer tu primer pedido",
        compare: "comparar opciones antes de decidir",
        deepen: "conocer a fondo un tema",
        "cover-topics": "cubrir varios temas en un pedido",
        browse: "explorar el catálogo sin prisa",
      },
      budgetOpen: "sin un tope de presupuesto",
      budgetSet: "dentro de un presupuesto definido",
      horizon: {
        "one-order": "para comprar en un solo pedido",
        "over-time": "para ir comprando poco a poco",
      },
      why: {
        inMind: "Lo tenías en mente.",
        policy: "Lo incluye la política de Atlas.",
        catalogue: "Es uno de los productos destacados del catálogo.",
        primary: "Está en {topic}, tu tema principal.",
        secondary: "Está en {topic}, otro de tus temas.",
        outside: "Lo elegiste aunque está fuera de tus temas.",
        overlap: "Aparece en {topics}, así cubre más de uno de tus temas.",
        signature: "Es parte de la línea insignia de NEOGEN.",
        documented: "Tiene documentación pública.",
        undocumented: "Todavía no tiene documentación pública.",
        value: "Su precio de entrada está entre los más accesibles de tus temas.",
        fits: "Cabe en tu presupuesto.",
        over: "Queda por encima de tu presupuesto; tenlo en cuenta para después.",
        size: {
          smallest: "Te mostramos su presentación más pequeña.",
          largest: "Te mostramos su presentación más grande dentro de tu presupuesto.",
        },
        supply: "Es uno de los insumos que pediste incluir.",
      },
      topic: "{topic} tiene {count} productos en el catálogo.",
      topicPicked: "{count} están en tu selección.",
      path: {
        area: "Ve todos los productos de {label}, con sus presentaciones.",
        product: "Abre {label} para ver todas sus presentaciones y precios.",
        catalogue: "Compara con el catálogo completo y sus filtros.",
        "research-index": "Busca cualquier producto en el índice de NEOGEN Research.",
        "quality-model": "Mira cómo se vincula cada documento a la presentación que examina.",
        explorer: "Explora la documentación pública disponible.",
      },
      tips: {
        new: "Abre la ficha de cada producto antes de decidir: ahí ves todas sus presentaciones y precios.",
        compare:
          "Compara las fichas lado a lado: presentaciones, precio de entrada y documentación.",
        overTime: "Empieza con lo de «Empieza aquí» y guarda lo demás para tus siguientes pedidos.",
        soon: "Revisa la disponibilidad en cada ficha antes de pedir.",
        documentation:
          "Mira cómo documentamos cada producto para saber qué respalda cada presentación.",
        price: "Compara los precios de cada presentación en su ficha antes de elegir.",
      },
    },
  },

  a11y: {
    skipToContent: "Saltar al contenido principal",
    mainNavigation: "Navegación principal",
    footerNavigation: "Navegación del pie de página",
    languageSwitcher: "Cambiar idioma",
    currentLanguage: "Idioma actual",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    breadcrumb: "Ruta de navegación",
  },

  /** Lo que rodea a un anuncio. Sus palabras las escribe el panel. */
  announcement: {
    close: "Cerrar el anuncio",
    newTab: "se abre en otra pestaña",
    effectsOff: "Quitar los efectos",
    effectsOn: "Mostrar los efectos",
  },

  /**
   * LOS AVISOS PEQUEÑOS DE LA TIENDA (`domain/notices`). Los que hablan de
   * pedidos salen de pedidos pagados y solo cuando alcanzan el mínimo del
   * panel. Dicen cuántos pedidos hubo; nunca para qué sirve un producto.
   */
  notices: {
    label: "Avisos de la tienda",
    close: "Cerrar los avisos",
    shipping: { title: "Envío incluido", text: "A todo México" },
    gift: { title: "Agua de regalo", text: "Bacteriostática, con cada producto" },
    range: {
      title: "{compounds} compuestos",
      text: "{presentations} presentaciones para elegir",
    },
    popular: { title: "Entre los 5 más pedidos", text: "{name}, últimos 30 días" },
    month: {
      exactly: "{n} pedidos",
      more: "Más de {n} pedidos",
      text: "{name}, últimos 30 días",
    },
    recent: {
      title: "Pedido reciente",
      now: "{name}, hace menos de una hora",
      hour: "{name}, hace 1 hora",
      hours: "{name}, hace {n} horas",
      day: "{name}, hace un día",
    },
  },

  nav: {
    home: "Inicio",
    products: "Productos",
    research: "Investigación",
    peptides: "Péptidos",
    faq: "Preguntas",
    atlas: "Atlas",
    cart: "Carrito",
    checkout: "Pago",
    /** Se dice «Carrito» en todo el sitio en español (dueño, enero de 2027). */
    bag: "Carrito",
    about: "Nosotros",
  },

  /**
   * «Sobre NEOGEN». El texto es del propietario (2 de enero de 2027), palabra por
   * palabra; la página solo lo reparte. Lo añadido son los nombres de las letras,
   * los dos controles y las descripciones de las imágenes.
   */
  about: {
    eyebrow: "Sobre NEOGEN",
    title: "Una silla más",
    first:
      "Es tu primer día en un laboratorio. Todos parecen entender lo que hay en la pantalla. Tú llevas diez minutos intentando descifrar las mismas tres letras.",
    ask: "Preguntar",
    second:
      "Por fin te animas a preguntar. Alguien acerca una silla, gira la pantalla hacia ti y te dice",
    quote: "«Ven, lo vemos juntos».",
    openingAlt:
      "Una habitación con sol. Sobre una mesa de piedra, una pantalla con las letras G, H y K, y dos sillas de laboratorio: una blanca y una azul.",
    letters: [
      { letter: "G", name: "Glicina" },
      { letter: "H", name: "Histidina" },
      { letter: "K", name: "Lisina" },
    ],
    forget: "Quizá con el tiempo se te olvide qué significaban esas tres letras.",
    remember:
      "Es más difícil olvidar a quien te hizo sentir que ahí también había un lugar para ti.",
    idea: "Con esa idea creamos NEOGEN.",
    who: "Somos una marca mexicana de compuestos para investigación. Llevamos 4 años en el mercado y contamos con un equipo de expertos.",
    asking: "Al armar el catálogo nos hicimos una pregunta muy sencilla.",
    question: "¿Qué podemos ofrecerle a quien llega hasta aquí sin intención de comprar nada?",
    library: {
      lead: "Así nació nuestra biblioteca de investigación.",
      start: "Un espacio donde puedes empezar por algo tan sencillo como ",
      guide: "entender qué es un péptido",
      or: " o ",
      studies: "profundizar en los estudios sobre un compuesto",
      where: ". Donde ",
      unknown: "reconocer lo que todavía desconocemos",
      end: " es tan importante como compartir lo que sabemos.",
    },
    believe: "Creemos",
    beliefs: [
      "que la curiosidad merece una respuesta,",
      "que la confianza se construye con transparencia",
      "y que el conocimiento adquiere un valor especial cuando se comparte.",
    ],
    answer:
      "Si un día sales de aquí con una respuesta que puedes explicarle a alguien más, nos dará mucho gusto.",
    yours: "Sobre todo si esta vez eres tú quien acerca la silla.",
    signature: "El equipo de NEOGEN",
    bring: "Acerca la silla",
    closingAlt:
      "La misma habitación al final de la tarde. En la pantalla hay otras tres letras, K, P y V, y la silla azul vuelve a estar aparte.",
  },

  /**
   * EL BUSCADOR DEL SITIO — uno, desde el encabezado de cualquier página.
   * `{q}` es lo que se escribió; `{n}`, un número; `{price}`, un precio.
   */
  siteSearch: {
    trigger: "Buscar en NEOGEN",
    title: "Buscar en NEOGEN",
    label: "Nombre, presentación o tema",
    placeholder: "Nombre o presentación",
    hint: "Por ejemplo, TB-500, BPC-157 10 mg o GHK-Cu. Con o sin guiones, espacios y acentos.",
    clear: "Borrar",
    close: "Cerrar el buscador",
    loading: "Buscando…",
    failed: "No se pudo cargar el buscador. Revisa tu conexión.",
    retry: "Reintentar",
    products: "Productos",
    topics: "Investigación y documentos",
    productOne: "1 producto",
    productMany: "{n} productos",
    topicOne: "1 lectura",
    topicMany: "{n} lecturas",
    and: " y ",
    none: "Nada coincide con «{q}».",
    noProducts: "Ningún producto coincide.",
    closeTo: "Quizá buscas:",
    edit: "Editar la búsqueda",
    catalog: "Abrir el catálogo",
    all: "Ver los {n} productos en el catálogo",
    more: "Ver {n} más",
    from: "Desde {price}",
    mixed: "Según presentación",
    kinds: {
      compound: "Registro científico",
      guide: "Guía",
      line: "Línea de investigación",
      word: "Glosario",
      page: "Documento",
    },
  },

  home: {
    hero: {
      eyebrow: "NEOGEN — Laboratorio Vivo",
      title: "NEOGEN",
      lede: "Compuestos de investigación construidos sobre evidencia.",
      cta: "Explorar productos",
      scrollCue: "Desplaza",
      meta: ["México", "Compuestos de investigación"],
      vialAlt: "Vial de vidrio NEOGEN con etiqueta RETA, inclinado sobre un fondo oscuro.",
      loadingLabel: "Cargando modelo",
      staticLabel: "Vista estática",
    },

    /**
     * EL ÍNDICE — la puerta de entrada, bajo el hero. Todo lo que muestra sale
     * del registro: cuentas, áreas, precios de entrada y rutas que existen. El
     * explorador de documentación solo aparece cuando hay un documento público.
     */
    hub: {
      index: "01",
      label: "Índice",
      title: "Dónde empezar",
      lede: "El catálogo completo, las áreas en que se organiza, los tres mundos insignia y el modelo con que se documenta cada presentación.",
      counts: {
        products: "Compuestos",
        presentations: "Presentaciones",
        areas: "Áreas",
        worlds: "Mundos",
      },
      previewLabel: "Vista",
      rows: {
        catalog: {
          name: "Catálogo",
          descriptor: "Cada compuesto con su escala de presentaciones y su precio.",
          action: "Ver catálogo",
        },
        areas: {
          name: "Áreas",
          descriptor: "Ocho entradas al catálogo, por el terreno en que se investiga.",
          action: "Ver áreas",
        },
        worlds: {
          name: "Mundos",
          descriptor: "RETA, GLOW y GHK-Cu: los tres compuestos con entorno propio.",
          action: "Ver insignias",
        },
        research: {
          name: "Investigación",
          descriptor: "El índice de compuestos, las áreas y las referencias públicas.",
          // Shortened from "Ir a NEOGEN Research": at 182px of ink it was half
          // again as long as any other action label and collided with the
          // row's mark below ~1360px, where the row leaves it only 42px.
          action: "NEOGEN Research",
        },
        quality: {
          name: "Calidad",
          descriptor: "Cómo se vincula un documento a la presentación exacta que examina.",
          action: "Ver el modelo",
        },
      },
      research: {
        index: "Índice de compuestos",
        areas: "Áreas de investigación",
        model: "Modelo de evidencia",
      },
      quality: {
        points: [
          "Un análisis nombra la presentación exacta que examinó.",
          "Un certificado de lote cubre ese lote y ningún otro.",
          "Donde no existe un documento, no aparece un sello.",
        ],
        explorer: "Explorar la documentación",
      },
      keys: "Cada destino es un enlace; al enfocarlo se muestra su vista previa.",
      atlas: {
        label: "Nuevo",
        title: "Tu asesor personal",
        body: "Cuéntale a Atlas qué buscas, cómo compras y cuánto quieres invertir. Revisa el catálogo completo y te dice por dónde empezar, y por qué.",
        action: "Empezar con Atlas",
      },
    },

    evolution: {
      index: "02",
      label: "NEOGEN",
      title: "Evolución creativa",
      lede: "Un nuevo entorno para la investigación molecular. Compuestos precisos, evidencia documentada, presentación premium.",
      points: [
        {
          title: "Científico",
          body: "Los compuestos se describen según estructuras moleculares documentadas. Realidades químicas presentadas sin inflación de marketing ni ruido visual genérico.",
        },
        {
          title: "Preciso",
          body: "Cantidad por vial y composición cuando la fuente la declara. Nada se infiere a partir de un nombre.",
        },
        {
          title: "Documentado",
          body: "La documentación se vincula a la presentación y al lote exactos que examina. Donde no existe un documento, no aparece un sello en su lugar.",
        },
      ],
    },

    reta: {
      cta: "Ver RETA",
      /*
       * RETA EN LA PORTADA — hechos con etiqueta, no poesía.
       *
       * Cada bloque dice una cosa comprobable: qué es, cómo se vende, cómo
       * es el envase y qué se publica. Las cifras (área, presentaciones,
       * precios, viales) se leen del registro. Nada describe mecanismos,
       * efectos, pureza ni lote (CLAUDE.md, CONVENTIONS §8).
       */
      eyebrow: "Compuesto insignia · Precisión",
      title: "RETA",
      subtitle: "Retatrutide Research",
      lede: "El primero de los tres compuestos insignia de NEOGEN, presentado en su propio entorno.",
      /** La frase del mundo: la usa también la página del producto. */
      statement: "El entorno se vuelve precisión.",
      facts: {
        what: {
          label: "Qué es",
          title: "Retatrutide, para investigación",
          body: "Un compuesto de investigación del área {area}, que se vende por vial.",
          bodyNoPack: "Un compuesto de investigación del área {area}.",
        },
        packaging: {
          label: "El envase",
          title: "Vidrio claro, sello de aluminio",
          body: "Vidrio transparente, sello de aluminio satinado y una etiqueta técnica con el nombre del compuesto.",
        },
        presentations: {
          label: "Presentaciones",
          title: "{n} concentraciones, cada una con su precio",
        },
        documentation: {
          label: "Documentación",
          title: "Certificados bajo solicitud",
          body: "Los certificados y la documentación de validación están disponibles bajo solicitud después de la compra. En su lugar, el sitio no muestra sellos ni cifras de pureza.",
        },
      },
      vialAlt:
        "Vial de vidrio NEOGEN con etiqueta RETA, inclinado en un entorno oscuro con luz azul.",
      loadingLabel: "Cargando modelo",
      staticLabel: "Vista estática",
    },

    catalog: {
      index: "03",
      label: "Descubrimiento",
      title: "Explora el catálogo",
      action: "Todos los productos",
      categories: [
        {
          index: "01",
          title: "Péptidos",
          body: "Cadenas peptídicas de grado investigación.",
          link: "Explorar catálogo",
        },
        {
          index: "02",
          title: "Compuestos",
          body: "Agentes químicos aislados, precursores de materia prima y estándares analíticos de laboratorio.",
          link: "Explorar catálogo",
        },
        {
          index: "03",
          title: "Materiales",
          body: "Disolventes y consumibles de laboratorio.",
          link: "Explorar catálogo",
        },
      ],
    },

    glow: {
      /*
       * GLOW EN LA PORTADA — la luz, descompuesta en lo que contiene.
       *
       * GLOW es una mezcla, y eso es lo primero que hay que decir. La
       * composición, los miligramos, las proporciones, el empaque y los
       * precios salen del registro. Nada describe efectos ni usos.
       */
      eyebrow: "Compuesto insignia · Luminoso",
      title: "GLOW",
      /** La frase del mundo: la usa también la página del producto. */
      statement: "El entorno se vuelve luz.",
      lede: "{n} péptidos en un solo vial de {total} mg.",
      blend: {
        label: "La mezcla",
        share: "{pct} % de la mezcla",
        alone: "También por separado",
        from: "Desde",
      },
      presentation: {
        label: "La presentación",
        pack: "{strength} · {n} vial",
        perVial: "{price} por vial",
      },
      cta: "Ver GLOW",
    },

    /**
     * EL RIEL DE COMPUESTOS.
     *
     * Esta sección mostraba un registro de tres filas — los tres insignia —
     * con una columna de documentación que decía "—" tres veces. Un catálogo
     * de 85 compuestos se presentaba con tres renglones y un vacío. Ahora
     * muestra compuestos reales a escala de producto, uno por área, y termina
     * en el catálogo completo.
     */
    research: {
      index: "04",
      label: "Investigación",
      title: "NEOGEN Research",
      action: "Ir a investigación",
      lede: "El índice de compuestos, las áreas en que se estudian y el modelo con que se documenta su calidad.",
      railLabel: "Compuestos del catálogo",
      tailLabel: "Compuestos publicados",
      tailAction: "Ver catálogo completo",
    },

    quality: {
      index: "05",
      label: "Calidad",
      title: "Evidencia, no sellos",
      lede: "Cada estado de calidad en NEOGEN proviene de un documento que puede consultarse, vinculado a la presentación exacta que examina.",
      action: "Cómo se documenta",
    },

    ghkcu: {
      /*
       * GHK-Cu EN LA PORTADA — su expediente, en capas.
       *
       * Material es peso y superficie; aquí el peso es literal: dos
       * presentaciones dibujadas a escala. Presentaciones, precios, áreas,
       * la mezcla que lo contiene y las referencias salen del registro.
       * Nada describe efectos ni usos.
       */
      eyebrow: "Compuesto insignia · Material",
      title: "GHK-Cu",
      /** La frase del mundo: la usa también la página del producto. */
      statement: "El entorno se vuelve materia.",
      lede: "Un compuesto de investigación en {n} presentaciones: {list}.",
      strata: {
        presentations: {
          label: "Presentaciones",
          pack: "{n} vial",
          perVial: "{price} por vial",
        },
        areas: { label: "Áreas" },
        usedIn: { label: "También en", body: "{mg} mg en cada vial de {total} mg" },
        research: {
          label: "Investigación",
          body: "Perfil con fuentes · {n} referencias",
          action: "Leer el perfil",
        },
      },
      cta: "Ver GHK-Cu",
    },

    /**
     * APARCADO — el ticker del catálogo existe como componente pero no se
     * muestra (decisión del dueño, 2026-09-15). Su copia se conserva para
     * cuando encuentre lugar. La tienda de insignias vive ahora en la ficha
     * de cada compuesto insignia: ver `pdp.shop`.
     */
    ticker: {
      label: "Catálogo completo",
      from: "Desde",
      pause: "Pausar el catálogo en movimiento",
      play: "Reanudar el catálogo en movimiento",
    },

    /**
     * V1 — EL ESTANTE. El catálogo aparece temprano y entero: un compuesto por
     * área, el total contado y el camino a todos.
     */
    shelf: {
      index: "02",
      label: "Catálogo",
      title: "{n} compuestos, un solo catálogo",
      lede: "Un compuesto de entrada por área, con su escala de presentaciones y su precio.",
      action: "Ver todo el catálogo",
      areasLabel: "Comprar por área",
    },

    /**
     * V1 — LA CIENCIA RESPALDA LA COMPRA. Una franja breve, contada de los
     * registros: perfiles con fuentes y referencias públicas.
     */
    science: {
      index: "03",
      label: "Evidencia",
      title: "Cada perfil, con su fuente",
      lede: "Los perfiles de compuesto de NEOGEN citan literatura publicada: autores, revista, DOI. Nada se afirma sin una referencia que pueda abrirse.",
      profiles: "Perfiles con fuentes",
      references: "Referencias públicas",
      areas: "Áreas de investigación",
      action: "Ir a NEOGEN Research",
      referencesAction: "Ver las referencias",
      structure: {
        hint: "Cada marca es uno de ellos. Señala una —o desliza sobre su fila— para ver con qué se conecta.",
        scrubProfiles: "Recorrer los perfiles",
        scrubReferences: "Recorrer las referencias",
        scrubAreas: "Recorrer las áreas",
        refs: "{n} referencias",
        refsOne: "1 referencia",
        areas: "{n} áreas",
        areasOne: "1 área",
        cited: "Citada en {n} perfiles",
        citedOne: "Citada en 1 perfil",
        profiles: "{n} perfiles",
        profilesOne: "1 perfil",
      },
    },

    /**
     * V1 HOMEPAGE — the store opening up after the brand introduction.
     * Every figure in these strings is filled from the registry; nothing here
     * states a claim, a promise or a popularity signal.
     */
    line: {
      title: "Del",
      emphasis: "catálogo",
      action: "Ver los {n} compuestos",
      swipe: "Desliza para ver los seis",
    },
    gateway: {
      index: "01",
      label: "Explora",
      title: "Explora NEOGEN",
      lede: "Compuestos, áreas e investigación. Elige por dónde entrar.",
      aside: "Ciencia. Productos. Catálogo.",
      products: {
        name: "Productos",
        body: "El catálogo completo, cada compuesto con su escala de presentaciones y su precio.",
        facts: "{products} compuestos · {presentations} presentaciones",
        from: "Desde",
      },
      research: {
        name: "Investigación",
        body: "Perfiles de compuesto con fuentes publicadas, organizados por área.",
        profiles: "Perfiles con fuentes",
        references: "Referencias",
        areas: "Áreas",
        latest: "Últimas referencias",
      },
      areas: {
        name: "Por área",
        body: "{n} entradas al catálogo.",
        all: "Ver las áreas",
        count: "{n} compuestos",
      },
      search: {
        name: "Buscar",
        label: "Buscar un compuesto",
        placeholder: "Ej. BPC157, 10 mg",
        submit: "Buscar",
        try: "Prueba",
        byStrength: "Por concentración",
        index: "{products} compuestos · {presentations} presentaciones en el índice",
      },
      worlds: {
        name: "Insignia",
        body: "Tres compuestos, tres entornos.",
      },
      quality: {
        name: "Calidad",
        body: "Documentación pública por presentación.",
      },
    },
    worlds: {
      index: "04",
      label: "Insignia",
      title: "Tres mundos",
      lede: "Tres compuestos con su propio entorno, y una colección más amplia detrás.",
      action: "Catálogo completo",
      taglines: {
        reta: "El entorno se vuelve precisión.",
        glow: "El entorno se vuelve luz.",
        "ghk-cu": "El entorno se vuelve materia.",
      },
      view: "Ver {name}",
    },
    collection: {
      index: "05",
      label: "Colección",
      title: "{n} compuestos. {areas} áreas.",
      action: "Ver todo el catálogo",
      count: "{n} compuestos",
    },
    explorer: {
      index: "02",
      label: "Áreas",
      title: "Explora por área",
      tabsLabel: "Áreas del catálogo",
      count: "{n} compuestos",
      from: "Desde",
      enter: "Ver el área",
      all: "Los {n} compuestos del área",
    },
    closing: {
      index: "06",
      label: "Catálogo",
      title: "Todo el catálogo",
      lede: "{products} compuestos y {presentations} presentaciones, cada una con su precio. Por área, de la A a la Z.",
      count: "{n} compuestos",
      more: "Los {n} de {area}",
      facts: "{products} compuestos · {presentations} presentaciones · {areas} áreas",
      action: "Ver el catálogo completo",
      search: "Buscar un compuesto",
    },
    products: {
      index: "01",
      label: "Insignia",
      title: "Compuestos insignia",
      action: "Catálogo completo",
      cta: "Ver ficha",
      mediaLabel: "Imagen pendiente",
      worldLabels: {
        reta: "Precisión",
        glow: "Luminoso",
        "ghk-cu": "Material",
      },
    },
  },

  pdp: {
    /*
     * La ficha de producto. Describe el envase, la compra y la estructura de
     * la página. Nunca farmacología, pureza, dosis ni conservación: esos son
     * datos con fuente, o no aparecen.
     */
    inspectionLabel: "Medio de producto",
    /* LA GALERÍA. Cada imagen es un render del envase, y lo dice. */
    gallery: {
      label: "Imágenes de {name}",
      views: {
        live: "3D",
        front: "Frente",
        angle: "Ángulo",
        label: "Etiqueta",
        closure: "Cierre",
        included: "Incluido",
      },
      captions: {
        live: "{name}, {strength}. Gíralo con el cursor o el dedo.",
        front: "Vial de {name}, {strength}",
        angle: "Vial de {name}, {strength}, visto desde arriba",
        label: "Etiqueta de la presentación de {strength}",
        closure: "Tapa azul y casquillo de aluminio",
        included: "Lo que recibes por cada vial. Tamaños no a escala.",
      },
      note: "Renders 3D del envase. El producto físico puede variar.",
      powder: "Se envía en polvo. Las imágenes lo muestran líquido.",
      otherContainer: "Renders 3D con el vial de 3 ml: el envase de esta presentación es distinto.",
      zoom: "Ampliar",
      close: "Cerrar",
      previous: "Anterior",
      next: "Siguiente",
      magnify: "Acercar la imagen",
      reduce: "Alejar la imagen",
    },
    commerce: {
      trailLabel: "Ubicación en el catálogo",
      trail: "Productos",
      variantLabel: "Presentación",
      quantityLabel: "Cantidad",
      priceLabel: "Precio",
      totalLabel: "Total",
      perVial: "por vial",
      tax: "IVA incluido",
      /** Beside the price at the top of the page on a phone. */
      currencyTax: "MXN, IVA incluido",
      noPrice: "Sin precio publicado",
      documentation: "Ver calidad y documentación",
      vial: "Vial",
      vials: "Viales",
      gift: "de regalo",
      giftValue: "Por separado cuesta {price}.",
      estimate: "{zone}: {priority} día hábil. Resto del país: hasta {national} días hábiles.",
      shippingLink: "Ver envío",
    },
    specifications: {
      title: "Presentaciones y especificaciones",
      compound: "Compuesto",
      alias: "También llamado",
      /*
       * "Clasificación", not "Categoría". The value is the catalogue bucket a
       * compound is filed under — one of four — and labelling it "Categoría"
       * inside a technical specification table read as a claim about what the
       * substance IS. Several compounds filed under "Péptidos" are not
       * peptides.
       */
      classification: "Clasificación de catálogo",
      composition: "Composición",
      packaging: "Envase",
      packagingValue: "Vial de vidrio con tapa azul y casquillo de aluminio",
      labelled: "Condición de uso",
      table: {
        caption: "Presentaciones y precios de {name}",
        presentation: "Presentación",
        contents: "Cada compra contiene",
        price: "Precio por vial",
        availability: "Disponibilidad",
        noPrice: "Sin precio publicado",
        choose: "Elegir",
        chosen: "Elegida",
      },
      contents: "{n} vial",
      contentsGift: "{n} vial + {gift} de {size} de regalo",
      priceNote: "Precios en MXN con IVA incluido.",
    },
    shipping: {
      title: "Envío",
      coverage: { term: "Cobertura", value: "Enviamos a todo México." },
      cost: {
        term: "Costo",
        value: "Incluido en todos los pedidos, sin mínimo de compra.",
      },
      time: {
        term: "Tiempo estimado",
        priority: "{zone}: {days} día hábil.",
        madeToOrder: "Sobre pedido: unas {weeks} semanas.",
        standard: "Resto del país: hasta {days} días hábiles.",
      },
      faster: {
        term: "¿Lo necesitas antes?",
        value:
          "Elige envío prioritario al pagar, cuando esté disponible para tu dirección, y cubre solo la diferencia.",
      },
      track: "Rastrear mi pedido",
    },
    research: {
      label: "Investigación",
      qualifier: "Referencias y áreas",
      title: "Investigación relacionada",
      lede: "Las referencias que cita esta página y las áreas donde continuar leyendo.",
      routes: "Continuar por área",
      /* Las tres salidas del perfil hacia NEOGEN Research: el área (catálogo),
         la línea de investigación (por qué se estudia) y el vocabulario. */
      lines: "Líneas de investigación",
      terms: "Términos del glosario",
      continueReading: "Continuar leyendo",
      hub: "Índice de NEOGEN Research",
      record: "Leer el registro científico completo",
    },
    quality: {
      label: "Calidad",
      qualifier: "Evidencia por presentación",
      title: "Calidad y documentación",
      alt: "Vial NEOGEN sobre una pila de hojas de papel.",
    },
    overview: {
      label: "Resumen científico",
      qualifier: "Con fuentes",
      title: "Resumen científico",
      /* Lo que este resumen muestra del registro, y el camino a todo. */
      depth: "{shown} de {total} afirmaciones con fuente",
      full: "El registro científico reúne {statements}, {references} y {lines}.",
      read: "Leer el registro científico completo",
      researchContext: "Contexto de investigación",
      areas: "Áreas de investigación",
      mechanism: "Mecanismo y vías",
      technical: "Notas técnicas",
      keyReferences: "Referencias principales",
    },
    interlude: {
      presentations: "Presentaciones",
      range: "Escala",
      area: "Área",
    },
    media: {
      alternate: "Vista",
      detail: "Detalle",
      packaging: "Empaque",
    },
    /**
     * CROSS-SELL — laboratory consumables, listed as adjacent products.
     *
     * Deliberately verb-free. Naming a solvent next to a compound is a
     * merchandising adjacency, not an instruction: nothing here says what to
     * do with either, and no reconstitution or administration language may
     * ever be added to this section.
     */
    /**
     * LA TIENDA DE INSIGNIAS — en la ficha de un compuesto insignia, con los
     * OTROS dos mundos. El panel de compra de esta página ya vende este
     * producto; repetirlo aquí sería la misma acción dos veces.
     */
    shop: {
      label: "Tienda",
      qualifier: "Compuestos insignia",
      title: "Otros productos insignia",
      lede: "Con todas sus presentaciones y precios.",
      tabsLabel: "Compuestos insignia",
      composition: "Composición",
      presentation: "Presentación",
      presentations: "{n} en catálogo",
      /* Solo si algún día se vuelve a vender en empaques de varios viales. */
      unit: "{price} por vial · empaque de {n}",
      add: "Añadir al carrito",
      added: "Añadido",
      view: "Ver producto",
    },
    materials: {
      index: "06",
      label: "Materiales",
      qualifier: "Consumibles de laboratorio",
      title: "Materiales de investigación",
      action: "Ver materiales",
    },
    /* WHERE THE PRODUCT SITS — its catalogue area, A to Z, and the
       laboratory materials. An area is a filing context, so the lede says
       what it does not mean: no similar effect, combination or substitute. */
    related: {
      title: "Más en {area}",
      /* Two of 85 have no approved area. */
      noArea: "En el catálogo",
      lede: "Compartir área no implica efectos similares, combinación ni sustitución.",
      all: "Los {n} compuestos del área",
      action: "Catálogo completo",
    },
  },

  products: {
    title: "Catálogo",
    detailTitle: "Ficha de producto",
    /*
     * The catalogue's own copy.
     *
     * Every control below operates on data that actually exists — the compound
     * names and the product worlds. Facets that would need a taxonomy we have
     * not verified (format, concentration, category) are NOT rendered as empty
     * dropdowns; they are named once, as pending, the same way the product
     * page treats its variant selector.
     */
    /**
     * LO QUE REVELA UNA TARJETA — al pasar el cursor, al enfocar o con el botón
     * «+» en pantallas táctiles. Solo datos del registro: presentaciones con su
     * precio, empaque, precio por vial, tipo y áreas. `{name}` lo completa la
     * tarjeta.
     */
    card: {
      open: "Ver detalles de {name}",
      close: "Ocultar detalles de {name}",
      presentations: "Presentaciones",
      composition: "Composición",
      choose: "Presentación de {name}",
      /* Se vende por vial: siempre "1 vial". */
      pack: "{n} vial",
      /* "$390 por vial" */
      perVial: "{price} por vial",
    },
    catalog: {
      index: "01",
      label: "Catálogo",
      qualifier: "Compuestos de investigación",
      title: "Compuestos",
      lede: "Cada compuesto se presenta con su ficha de material y su documentación técnica.",
      searchLabel: "Buscar",
      searchPlaceholder: "Nombre, clase o concentración",
      searchClear: "Borrar búsqueda",
      filterLabel: "Compuesto",
      filterAll: "Todos",
      categoryLabels: {
        metabolic: "Metabólicos",
        peptides: "Péptidos",
        blends: "Mezclas",
        solvents: "Disolventes",
      },
      sortLabel: "Orden",
      sortIndex: "Índice",
      sortName: "Nombre",
      viewLabel: "Vista",
      viewGrid: "Cuadrícula",
      /* NOT "Índice" — that is the sort key's label, and two controls sharing
         a word is two controls a reader cannot tell apart. "Registro" also
         names what the view actually is: the compound register. */
      viewIndex: "Registro",
      countLabel: "Mostrando",
      sortPriceAsc: "Precio ↑",
      sortPriceDesc: "Precio ↓",
      sortNameDesc: "Nombre Z–A",
      sortPresentations: "Más presentaciones",
      /**
       * FILTROS — cada uno opera sobre un dato que el registro sí contiene.
       *
       * Disponibilidad, documentación y fotografía existen como filtros pero no
       * aparecen mientras sus datos estén vacíos: un filtro que no puede
       * filtrar es peor que uno ausente.
       */
      facets: {
        /* El panel de filtros se puede ocultar; entre paréntesis, cuántos hay activos. */
        hide: "Ocultar filtros",
        show: "Mostrar filtros",
        heading: "Filtrar",
        area: "Área",
        alsoIn: "También en",
        category: "Clasificación",
        type: "Tipo de producto",
        format: "Formato",
        vials: "Viales por empaque",
        availability: "Disponibilidad",
        price: "Precio desde",
        priceMin: "Mínimo",
        priceMax: "Máximo",
        selection: "Selección",
        flagship: "Solo compuestos insignia",
        documented: "Con documentación pública",
        photographed: "Con fotografía",
        formats: {
          solid: "Sólido (mg)",
          solution: "Solución (mg/ml)",
          volume: "Volumen (ml)",
          iu: "Unidades (UI)",
          blend: "Mezcla",
        },
        vialsValue: "{n} vial",
        active: "Filtros activos",
        /* "Quitar filtro: Metabolismo" */
        remove: "Quitar filtro",
        clearAll: "Limpiar filtros",
        /* "Ver 16 resultados" */
        showResults: "Ver {n} resultados",
        showResult: "Ver 1 resultado",
      },
      typeLabel: "Tipo",
      filtersLabel: "Filtros",
      filtersApplied: "activos",
      filterApplied: "activo",
      /** Qualifier before a "from" price on a card. */
      from: "Desde",
      /** Shown when the filters exclude everything. Never a fabricated state. */
      empty: "Ningún compuesto coincide con los filtros aplicados.",
      /** A search alone found nothing: say what was searched, and what works. */
      emptySearch:
        "Ningún compuesto coincide con «{q}». Busca por nombre o por concentración, como «10 mg».",
      closeTo: "Quizá buscas:",
      clearSearch: "Limpiar búsqueda",
      clear: "Limpiar filtros",
      /** The architecture exists; the taxonomy does not. Stated, not faked. */
      /** Column heads for the index view. */
      /**
       * REGISTRO — la vista de tabla del catálogo es una matriz de
       * presentaciones: concentraciones y precios de empaque reales.
       */
      /** THE STOREFRONT — /productos as NEOGEN's primary store (2026-09-18). */
      store: {
        eyebrow: "NEOGEN · Tienda",
        stats: "{products} compuestos · {presentations} presentaciones · {areas} áreas",
        searchLabel: "Buscar en el catálogo",
        searchPlaceholder: "Nombre o concentración",
        searchSubmit: "Buscar",
        browseAll: "Ver todo el catálogo",
        rowAlt: "Nueve viales NEOGEN en fila sobre fondo negro; al frente, Retatrutide de 60 mg.",
        areas: {
          index: "02",
          label: "Áreas",
          title: "Compra por área",
          count: "{n} compuestos",
          all: "Ver todos los compuestos",
          open: "Abrir la página de {area}",
        },
        collection: {
          index: "03",
          label: "Colección",
          title: "Todo el catálogo",
        },
        more: {
          show: "Ver {n} más",
          showing: "{shown} de {total}",
        },
      },
      matrix: {
        caption: "Presentaciones y precios de los compuestos mostrados",
        othersCaption: "Presentaciones en otras unidades",
        others: "Otras unidades",
        compound: "Compuesto",
        from: "Desde",
        unitLabel: "Precio",
        perPack: "Por empaque",
        perVial: "Por vial",
        packNote: "Empaques de {n} viales",
        step: "Presentación {n}",
      },
    },
    sections: {
      experience: "Experiencia",
      commerce: "Compra",
      specifications: "Especificaciones",
      documentation: "Documentación",
      research: "Investigación",
      related: "Productos relacionados",
    },
  },

  research: {
    title: "NEOGEN Research",
    /**
     * LA NAVEGACIÓN LOCAL DE INVESTIGACIÓN (pase de arquitectura, 2026-10-05):
     * dónde estoy dentro de Investigación y a dónde puedo ir, en cada página,
     * sin pasar por la portada. Palabras de navegación, no de ciencia: el
     * término científico sigue en el título de cada página.
     */
    nav: {
      label: "Investigación",
      menu: "Secciones de Investigación",
      home: "Inicio",
      compounds: "Compuestos",
      start: "Empezar aquí",
      deeper: "Profundizar",
      search: "Buscar un compuesto",
      searchPlaceholder: "Nombre, alias o presentación",
      submit: "Buscar",
      /* El compuesto que se estaba investigando: la vuelta a él desde una
         línea, un término o una fuente. */
      back: "Volver a {name}",
      items: {
        lines: {
          title: "Líneas de investigación",
          body: "Receptores, vías y procesos que estudia la literatura",
        },
        map: { title: "Mapa: compuestos por línea", body: "Cada afirmación, en su línea" },
        references: { title: "Referencias", body: "Todas las fuentes, por año" },
        glossary: { title: "Glosario", body: "Los términos de los registros, definidos" },
        quality: {
          title: "Cómo se documenta la calidad",
          body: "Documentos por presentación y lote",
        },
        handling: { title: "Manejo en laboratorio", body: "Recepción, registro y estabilidad" },
        guides: { title: "Guías breves", body: "Vocabulario y documentación, sin jerga" },
      },
    },
    articleTitle: "Artículo",
    /* The reference index page: /investigacion/referencias */
    references: {
      index: "01",
      label: "Referencias",
      qualifier: "Índice completo",
      title: "Índice de referencias",
      lede: "Todas las fuentes que respaldan una afirmación en la ficha de un compuesto, agrupadas por año. Cada una indica qué compuestos la citan.",
      countLabel: "Referencias",
      compoundsLabel: "Compuestos que citan",
      citedBy: "Citada por",
      backToHub: "Volver a NEOGEN Research",
      years: "Ir al año",
    },
    /*
     * THE KNOWLEDGE HUB. An entry point with hierarchy, not a grid of links:
     * a search into the compendium for the reader who knows what they want,
     * three routes by reader for the one who does not, and then the areas,
     * the lines, the quality model, the notes and the sources.
     */
    /* EL ARTÍCULO «¿Qué es un péptido?» (diseño D, 2027-01-01). El cuerpo es la
       guía aprobada (`content/editorial`); aquí están los pasos del principio y
       las figuras. Ningún texto dice más que la guía y el glosario. */
    article: {
      label: "Construye un péptido, paso a paso",
      turn: "Arrastra para girarla. Es un esquema.",
      steps: {
        one: {
          lead: "Empieza con una pieza.",
          text: "Esto representa un aminoácido: una molécula pequeña. Veinte distintos son las piezas con las que se construyen los péptidos y las proteínas.",
          next: "Añadir dos piezas",
        },
        three: {
          title: "Tres, en orden.",
          lead: "Glicina, histidina, lisina",
          text: "Unidas una tras otra ya son un péptido, y tiene nombre: GHK.",
          next: "Cambiar la primera",
        },
        changed: {
          title: "Cambia la primera.",
          lead: "Alanina, histidina, lisina",
          text: "Es otra molécula, con otro nombre: AHK. El orden de las piezas es la identidad de un péptido.",
          next: "Añadir más",
        },
        more: {
          title: "Sigue añadiendo.",
          lead: "",
          text: "Con unas pocas decenas de piezas sigue siendo un péptido. Es lo bastante corto para producirlo de forma reproducible en un laboratorio.",
          next: "Llegar a cientos",
        },
        protein: {
          title: "Con cientos, es una proteína.",
          lead: "",
          text: "La gris también es una sola cadena, y se pliega sobre sí misma. La diferencia con el péptido azul es, sobre todo, de tamaño.",
          next: "Ver cómo se encuentran",
        },
        meet: {
          title: "Y se encuentran.",
          lead: "",
          text: "Un receptor es una proteína. Los de la familia dibujada aquí cruzan la membrana siete veces y dejan un hueco. Cuando la molécula que reconocen entra en él, la célula responde.",
          next: "Ahora muévelo tú",
        },
      },
      reading: "Ahora muévelo tú.",
      orderTitle: "¿Importa el orden de las piezas?",
      length: {
        label: "Figura: alarga la cadena",
        hint: "Mueve el control, o elige un compuesto.",
        slider: "Número de piezas de la cadena",
        value: "{n} piezas",
        picture: "Una cadena de {n} piezas",
        one: "Un solo aminoácido. Todavía no hay cadena.",
        named: "{name}: {n} piezas. Es un péptido.",
        short: "Una cadena corta: un péptido.",
        between: "Entre decenas y cientos no hay una frontera exacta.",
        long: "Cientos de piezas. La cadena se pliega sobre sí misma: una proteína.",
        protein: "Una proteína",
        page: "Abrir su página",
      },
      build: {
        label: "Figura: construye un péptido de tres piezas",
        hint: "Elige tres piezas, en orden. Después toca una para cambiarla.",
        slots: "Tu cadena",
        slot: "Posición {n}: {piece}",
        empty: "vacía",
        pieces: "Piezas",
        names: {
          G: "Glicina",
          H: "Histidina",
          K: "Lisina",
          A: "Alanina",
          P: "Prolina",
          V: "Valina",
        },
        missing: "Faltan {n} piezas.",
        missingOne: "Falta una pieza.",
        known: "Es un péptido que tiene página aquí: {name}.",
        copper: "Es un péptido, y unido a cobre tiene página aquí: {name}.",
        unknown:
          "También es un péptido, y es otra molécula. Ninguna de nuestras páginas la nombra.",
        page: "Abrir su página",
        try: "Cadenas que sí tienen nombre aquí:",
        reset: "Empezar otra vez",
      },
      fit: {
        label: "Figura: busca el orden que encaja",
        hint: "Toca dos piezas para intercambiarlas. Solo un orden entra en el receptor.",
        picture: "Un receptor con tres huecos y una cadena de tres piezas",
        shapes: { round: "pieza redonda", square: "pieza recta", point: "pieza en punta" },
        place: "{shape}, posición {n}",
        out: "Así no entra.",
        pick: "Ahora toca la pieza con la que quieres cambiarla.",
        in: "Encaja. Mismas piezas, otro orden, y ahora el receptor la reconoce.",
      },
      schematic:
        "Las figuras son esquemas: un aminoácido real no es una esfera, y una proteína real tiene su propia forma.",
      next: {
        title: "Podrías preguntarte ahora",
        ghk: "¿Qué se sabe de GHK-Cu, el de tres piezas?",
        reta: "¿Qué pasa si una cadena actúa sobre tres receptores?",
        known: "¿Cómo está organizado este archivo, y cómo se lee?",
        words: "¿Qué significan las demás palabras?",
      },
    },
    hub: {
      /* LA ENTRADA (diseño D, 2026-12-31): seis distancias, del vial a tres
         aminoácidos. Los tamaños y de dónde salen: `research/home/levels.ts`. */
      zoom: {
        label: "De un vial a tres aminoácidos",
        scale: "Distancia",
        limit: "Hasta aquí, un microscopio de luz",
        approach: "Acercarse",
        search: "Buscar un compuesto",
        skip: "Ir directo a los compuestos",
        close: "Cerrar",
        levels: {
          vial: {
            short: "El vial",
            name: "Acércate a lo que se sabe, y a lo que no.",
            size: "",
            text: "En el vial está el compuesto. En la placa, el tejido donde se estudia. Baja y la imagen se acerca, paso a paso, hasta las piezas de las que está hecho un péptido.",
          },
          tejido: {
            short: "Un tejido",
            name: "Un tejido",
            size: "Cerca de una décima de milímetro",
            text: "Fibras de colágeno y, entre ellas, células. La que está en el centro es la que vas a ver ahora.",
          },
          celula: {
            short: "Una célula",
            name: "Una célula",
            size: "Unas 20 micras",
            text: "En un milímetro caben cincuenta como esta. A esta escala trabajan los estudios in vitro: células en una placa, fuera de un organismo.",
          },
          membrana: {
            short: "La membrana",
            name: "La membrana",
            size: "Unos 4 nanómetros de grosor",
            text: "El borde de la célula, donde llegan las señales. Un microscopio de luz ya no lo distingue. Desde aquí el gris es una decisión nuestra, y el azul marca el péptido.",
          },
          receptor: {
            short: "Un receptor",
            name: "Un receptor",
            size: "Unos pocos nanómetros",
            text: "Cruza la membrana siete veces y deja un hueco. Cuando entra en él una molécula que lo activa, la célula responde. No todos los receptores tienen esta forma.",
          },
          aminoacidos: {
            short: "Tres aminoácidos",
            name: "Tres aminoácidos",
            size: "De 0.4 a 1 nanómetro cada uno",
            text: "Glicina, histidina y lisina: GHK, átomo por átomo. Aquí el azul marca los nitrógenos. Un péptido es una cadena como esta, de unas pocas piezas a unas pocas decenas.",
          },
        },
        chains: {
          "ghk-cu": "Estas tres piezas, unidas a cobre",
          "ahk-cu": "Con la primera pieza cambiada",
          kpv: "Lisina, prolina y valina",
        },
      },
      /* LA FRASE QUE TERMINA EL LECTOR. Cada respuesta resume una guía, el
         glosario o la descripción de sus líneas; ninguna añade un dato. */
      sentence: {
        start: "Quiero entender",
        hint: "Cambia las palabras azules de la frase. Las subrayadas del texto se explican ahí mismo, sin salir de la página.",
        topicLabel: "Qué quieres entender",
        depthLabel: "Por dónde empezar",
        depths: { plain: "desde cero", studies: "con los estudios delante" },
        group: {
          count: "Aquí hay {n} compuestos.",
          some: "En {n}, los textos que citamos dan algún resultado en personas.",
          none: "En ninguno dan los textos que citamos un resultado en personas.",
          lines: "Entre lo que se investiga: {lines}.",
          link: "Ver qué se investiga, con sus compuestos",
        },
        topics: {
          peptide: {
            phrase: "qué es un péptido",
            plain:
              "Un péptido es una cadena corta de aminoácidos unidos entre sí. Los aminoácidos son las piezas con las que el cuerpo construye las proteínas, y la diferencia entre un péptido y una proteína es sobre todo de tamaño.",
            studies:
              "El orden de los aminoácidos es la identidad del péptido: cambiar una sola pieza de la secuencia produce una molécula diferente. Por eso se estudian. Su secuencia determina con qué interactúan, y su tamaño permite producirlos y purificarlos de forma reproducible.",
            link: "Leer la guía completa",
          },
          known: {
            phrase: "cómo se sabe lo que se sabe",
            plain:
              "Muchas veces se empieza in vitro, en células fuera de un organismo. Después puede pasar a un modelo animal. Y solo a veces llega a un ensayo clínico, con personas. Cada paso responde una pregunta distinta, y ninguno responde la del siguiente.",
            studies:
              "Un resultado en un modelo animal no demuestra el mismo efecto en personas. Un resultado de fase 2 todavía es exploratorio. Y un número sin su placebo al lado no dice cuánto habría cambiado de todos modos.",
            link: "Verlo en un caso: BPC157",
          },
          metabolic: {
            phrase: "qué se estudia del metabolismo",
            plain:
              "El metabolismo es cómo el cuerpo obtiene, guarda y gasta energía. Aquí están los compuestos que actúan sobre receptores de hormonas intestinales como el GLP-1, y los que se estudian por su relación con la grasa, la glucosa o la mitocondria.",
          },
          "tissue-repair": {
            phrase: "cómo se estudia la reparación de tejidos",
            plain:
              "Cuando un tejido se lesiona, las células migran, forman vasos nuevos (angiogénesis) y reconstruyen el material que las sostiene. Aquí están los compuestos que se estudian en alguno de esos pasos, sobre todo en modelo animal, y otros que se estudian por la masa muscular o el folículo piloso.",
          },
          "neuro-endocrine": {
            phrase: "cómo se envían señales las células",
            plain:
              "Las células se hablan con moléculas: una la libera y otra tiene el receptor que la reconoce. Aquí están los compuestos que se estudian en esa conversación, desde la hormona de crecimiento hasta el ritmo de día y noche.",
          },
          immune: {
            phrase: "qué se investiga sobre la inmunidad",
            plain:
              "El sistema inmunitario reconoce lo ajeno y regula la inflamación. Aquí están los péptidos que se estudian por cómo modulan esa respuesta o por su actividad frente a microorganismos.",
          },
          cellular: {
            phrase: "qué pasa dentro de una célula",
            plain:
              "Aquí están los compuestos que se estudian por lo que ocurre dentro de la célula: la energía que produce la mitocondria, la senescencia celular, los extremos de los cromosomas o la expresión génica.",
          },
          certificate: {
            phrase: "cómo leer un certificado de análisis",
            plain:
              "Un certificado de análisis es el informe de un laboratorio sobre una muestra concreta: qué se analizó, con qué método y con qué resultado.",
            studies:
              "Cubre el lote analizado, no el compuesto en general. La pureza suele medirse por cromatografía líquida de alta resolución, y la identidad por espectrometría de masas: la masa medida se compara con la esperada para la secuencia declarada.",
            link: "Leer la guía completa",
          },
          storage: {
            phrase: "cómo se conserva un material",
            plain:
              "Muchos materiales llegan en forma de liofilizado: un sólido seco que tolera mejor el transporte y el almacenamiento que una solución.",
            studies:
              "Un liofilizado es higroscópico, y algunos materiales son fotosensibles. La degradación ocurre con el agua, el oxígeno o la luz. Por eso las condiciones concretas se publican por producto, no como regla general.",
            link: "Leer la guía completa",
          },
        },
      },
      /* EL BUSCADOR: cada guía, compuesto, línea y palabra, escrito como la
         pregunta que responde. */
      search: {
        open: "Busca entre {n} preguntas",
        title: "Todas las preguntas",
        label: "Buscar entre las preguntas",
        placeholder: "Busca: receptor, GHK, placebo",
        kinds: "Tipo de pregunta",
        all: "Todas",
        kind: {
          guide: "Para empezar",
          compound: "Compuestos",
          line: "Qué se investiga",
          word: "Palabras",
        },
        ask: {
          compound: "¿Qué se sabe de {name}?",
          line: "{name}: ¿qué se investiga?",
          word: "¿Qué significa «{name}»?",
        },
        members: "Compuestos: {names}.",
        more: {
          guide: "Leer la guía",
          compound: "Abrir su página",
          line: "Ver qué dice cada estudio",
          word: "Verla en el glosario",
        },
        count: "{n} preguntas",
        one: "1 pregunta",
        none: "Nada con «{q}». Prueba con el nombre de un compuesto o con una palabra más corta.",
        elsewhere: "Buscar «{q}» en todos los compuestos",
        showMore: "Ver más preguntas",
        loading: "Abriendo las preguntas",
        failed: "No se pudieron abrir las preguntas.",
        close: "Cerrar la búsqueda",
      },
      areas: {
        title: "Explorar por área",
        lede: "Abre un área para ver sus compuestos, de la A a la Z.",
        all: "Todos los compuestos",
        compendium: "Abrir en Compuestos",
        catalog: "Ver en el catálogo",
      },
      first: {
        title: "¿Primera vez aquí? Construye un péptido.",
        body: "Empieza con una sola pieza y termina dentro de un receptor. Sin saber nada antes.",
        start: "Empezar",
        guides: "Guías breves",
        archive: "Cómo está organizado este archivo, y cómo se lee",
      },
      paths: {
        title: "Por dónde empezar",
        begin: {
          start: {
            title: "Empezar aquí",
            body: "El recorrido completo: cinco pasos, de cero a leer un registro.",
          },
          glossary: { title: "Glosario", body: "{n} términos, con los registros que los usan." },
        },
        explore: {
          body: "Si no tienes un nombre: los compuestos de cada campo de estudio.",
          compendium: {
            title: "Todos los compuestos",
            body: "{n} compuestos de la A a la Z, {records} con registro científico.",
          },
          lines: {
            title: "Líneas de investigación",
            body: "{n} receptores, vías y procesos estudiados.",
          },
        },
        evaluate: {
          map: {
            title: "Mapa: compuestos por línea",
            body: "{n} afirmaciones con fuente, cada una en su línea de investigación.",
          },
          references: { title: "Referencias", body: "{n} fuentes, cada una con DOI o PMID." },
          quality: {
            title: "Cómo se documenta la calidad",
            body: "Cómo se vincula un documento a una presentación o a un lote.",
          },
          handling: {
            title: "Manejo en laboratorio",
            body: "Estabilidad, recepción y almacenamiento de liofilizados.",
          },
        },
      },
      stats: { records: "Registros científicos" },
      deeper: {
        title: "Profundizar",
        lede: "Qué estudia la literatura, de dónde sale cada afirmación y cómo se documenta la calidad.",
      },
      lines: {
        title: "Mapa: compuestos por línea",
        /* Collapsed on a phone; the map is a wide instrument. */
        show: "Ver el mapa",
        lede: "Receptores, vías y procesos que estudia la literatura citada en los registros. Un compuesto aparece en una línea sólo si una afirmación con fuente de su registro lo sustenta.",
        all: "Todas las líneas de investigación",
        map: {
          rest: "Cada punto es una afirmación con fuente que sitúa a un compuesto en una línea. Pasa el cursor para leerla.",
          lines: "líneas",
          compounds: "compuestos",
          points: "afirmaciones con fuente",
          lineCount: "{n} compuestos",
          compoundCount: "{n} líneas",
          sources: "{n} fuentes",
          source: "1 fuente",
          openRecord: "Abrir el registro",
          openLine: "Abrir la línea",
          hint: "Teclado: Tab entra a los puntos, flechas para moverse, Enter fija.",
          dot: "{compound} en {line}",
          scrub: "Recorrer los compuestos",
          scrubIdle: "Ningún compuesto elegido",
          touchHint:
            "Desliza sobre la barra de áreas para recorrer los compuestos. Toca una línea para ver los suyos.",
          clear: "Quitar la selección",
        },
      },
      quality: {
        title: "Cómo se documenta la calidad",
        lede: "Un documento se vincula a lo más específico que examina: la presentación, o el lote. Nada se extiende de una presentación a otra, y ningún estado aparece sin un documento detrás.",
        explorer: "Explorar documentación",
      },
      references: { citedBy: "Citada en" },
      note: "Las imágenes son ilustraciones 3D, no micrografías, y los tamaños son aproximados. Tamaños de la célula, la membrana y los aminoácidos: Cell Biology by the Numbers. Límite del microscopio de luz: Molecular Expressions, Florida State University.",
    },
  },

  /**
   * EL SISTEMA DE CONOCIMIENTO — compendio, registro, líneas, glosario,
   * manejo y el recorrido de inicio.
   *
   * Nada aquí describe lo que hace un compuesto: eso vive en los registros, con
   * su fuente. Estas cadenas son el marco — cómo se lee, cómo se navega y qué
   * no se publica.
   */
  knowledge: {
    crumbs: {
      /* The breadcrumb trail's own name, distinct from every other nav. */
      trail: "Ruta",
      research: "Investigación",
      compendium: "Compuestos",
      lines: "Líneas de investigación",
      deeper: "Profundizar",
      references: "Referencias",
      guides: "Guías breves",
    },
    counts: {
      compounds: "{n} compuestos",
      compound: "1 compuesto",
      terms: "{n} términos",
      term: "1 término",
      references: "{n} referencias",
      reference: "1 referencia",
      statements: "{n} afirmaciones",
      statement: "1 afirmación",
      lines: "{n} líneas",
      line: "1 línea",
    },

    compendium: {
      label: "Compendio",
      qualifier: "Índice de compuestos",
      title: "Compendio de compuestos",
      lede: "Todos los compuestos del catálogo en un solo índice. Abre cualquiera para ver su vista rápida; los que tienen registro científico llevan al registro completo, con sus afirmaciones y sus fuentes numeradas.",
      legend: {
        label: "Cómo leer el índice",
        depth:
          "Las cuatro marcas indican qué secciones tiene el registro: mecanismo, investigación publicada, notas técnicas y referencias.",
        none: "Un guion indica que el compuesto no tiene registro científico: tiene ficha de producto, pero ninguna afirmación con fuente publicada.",
      },
      controls: {
        search: "Buscar",
        searchPlaceholder: "Nombre, alias o presentación",
        area: "Área",
        areaAll: "Todas las áreas",
        line: "Línea de investigación",
        lineAll: "Todas las líneas",
        record: "Sólo con registro científico",
        clear: "Limpiar filtros",
        filters: "Filtros",
        results: "{n} compuestos",
        result: "1 compuesto",
        empty: "Ningún compuesto coincide. Prueba con otro nombre o quita un filtro.",
        letters: "Índice alfabético",
      },
      columns: {
        compound: "Compuesto",
        areas: "Área",
        lines: "Líneas de investigación",
        record: "Registro",
      },
      depth: {
        label: "Secciones del registro",
        mechanism: "Mecanismo",
        research: "Investigación publicada",
        notes: "Notas técnicas",
        references: "Referencias",
        none: "Sin registro científico",
        refs: "{n} ref.",
      },
      preview: {
        open: "Vista rápida",
        dialog: "Vista rápida de {name}",
        close: "Cerrar",
        previous: "Anterior",
        next: "Siguiente",
        position: "{i} de {n}",
        identity: "Identidad",
        type: "Tipo",
        alias: "Designación alternativa",
        composition: "Composición",
        presentations: "Presentaciones",
        areas: "Áreas",
        lines: "Líneas de investigación",
        mechanism: "Mecanismo, según la fuente",
        research: "Investigación publicada, según la fuente",
        sources: "{n} fuentes",
        source: "1 fuente",
        contents: "En el registro",
        record: "Abrir registro científico",
        product: "Ver en el catálogo",
        noRecord:
          "Este compuesto no tiene registro científico: no hay afirmaciones con fuente publicadas sobre él. Su ficha de producto tiene la identidad y las presentaciones.",
        documentation: "Documentación",
        documentationNone: "Sin documentación pública",
        claims: "{n} afirmaciones con fuente",
        claim: "1 afirmación con fuente",
        noRecordShort: "Sin registro científico",
        productFrom: "desde {price}",
      },
      quick: {
        tabsLabel: "Secciones de la ficha",
        tabs: {
          overview: "Resumen",
          evidence: "Evidencia",
          safety: "Seguridad y límites",
          sources: "Fuentes",
        },
        loading: "Cargando el registro…",
        error: "No se pudo cargar el registro de este compuesto.",
        retry: "Reintentar",
        strip: {
          claims: "{n} afirmaciones con fuente",
          claim: "1 afirmación con fuente",
          sources: "{n} fuentes",
          source: "1 fuente",
          noRecord: "Sin registro científico",
        },
        overview: {
          lead: "Lo que describe la fuente",
          studiedIn: "Estudiado en",
          areas: "Áreas",
          lines: "Líneas de investigación",
          contents: "En este registro",
          identity: "Identidad molecular",
          identityNone:
            "Fórmula, masa y secuencia se publican solo con una fuente verificable, y este registro aún no tiene una.",
          identityFormula: "Fórmula",
          identityMass: "Masa molecular",
          identitySequence: "Secuencia",
          identityCas: "CAS",
          identitySource: "Fuente",
          terms: "Términos del glosario",
          noRecord:
            "Este compuesto no tiene registro científico: ninguna afirmación con fuente publicada lo describe. Lo que sigue es su información de producto.",
        },
        product: {
          label: "Producto NEOGEN",
          note: "Información comercial, separada de la evidencia científica.",
          presentations: "Presentaciones",
          noPrice: "Sin precio",
          docs: "Documentación NEOGEN",
          docsNone:
            "Los certificados y la documentación de validación están disponibles bajo solicitud después de la compra.",
          docsCounts: "{p} de producto · {v} por presentación · {l} por lote",
          docsLink: "Calidad y documentación",
        },
        evidence: {
          mechanism: "Mecanismo, según las fuentes",
          findings: "Investigación publicada",
          areas: "Investigación por área",
          inRecord: "En el registro",
          moved: "{n} afirmaciones sobre seguridad y límites de la evidencia",
        },
        safety: {
          status: "Estatus",
          safety: "Seguridad, eventos adversos y estatus regulatorio",
          safetyNone:
            "Este registro no contiene afirmaciones con fuente sobre eventos adversos, toxicidad o estatus regulatorio. La ausencia de datos no indica que el compuesto sea seguro.",
          limits: "Límites de la evidencia",
          note: "Nota del registro",
          noteHint:
            "Redactada por NEOGEN a partir de las fuentes, sobre lo que estas cubren; no es una afirmación con fuente propia.",
        },
        sources: {
          lede: "Numeradas como en el registro completo. Cada fuente dice qué afirmaciones la citan.",
          citedBy: "Citada en",
          open: "Abrir fuente",
          noLink: "Sin enlace público",
        },
        cite: {
          show: "Mostrar la fuente {n}",
          seeInSources: "Ver en Fuentes",
        },
        labels: { mechanism: "Mecanismo {n}", research: "Investigación {n}", area: "{area} {n}" },
      },
    },

    record: {
      label: "Registro científico",
      /* Qué es esta página, para quien llega directo (pase de arquitectura). */
      purpose:
        "Lo que la literatura publicada describe de este compuesto, con sus fuentes. No es una guía de uso.",
      sections: {
        mechanism: "Mecanismo",
        research: "Investigación publicada",
        documentation: "Documentación",
        product: "En el catálogo",
      },
      identity: {
        caption: "Identidad del compuesto",
        alias: "Designación alternativa",
        type: "Tipo",
        composition: "Composición",
        presentations: "Presentaciones",
        areas: "Áreas",
        lines: "Líneas de investigación",
        formula: "Fórmula molecular",
        mass: "Masa molecular",
        sequence: "Secuencia",
        cas: "Número CAS",
        source: "Fuente de la identidad",
      },
      /* La página del compuesto (diseño D, aprobado el 31 de diciembre de 2026). */
      reader: {
        depth: {
          label: "Cuánto quieres leer",
          ask: "Cuéntamelo",
          steps: ["En una frase", "Con detalle", "Con las fuentes"],
          more: "Quiero más detalle",
        },
        pictures: {
          tissue: "Un tejido, de cerca. Ilustración.",
          cells: "Células, de cerca. Ilustración.",
          membrane: "La membrana de una célula. Ilustración.",
          receptor: "Un receptor en la membrana. Ilustración.",
          three: "Tres receptores en la membrana. Ilustración.",
          tripeptide: "GHK, átomo por átomo, sin el cobre. Ilustración.",
        },
        lens: { label: "Acercarse a un receptor", all: "Los tres", source: "Fuente:" },
        shelves: {
          title: "Lo que se ha visto, y en quién",
          many: "afirmaciones con fuente",
          one: "afirmación con fuente",
        },
        models: {
          lab: {
            label: "En el laboratorio",
            meaning:
              "Con células, tejidos, receptores o modelos por computadora. Muestra qué puede pasar fuera de un organismo, no qué ocurre dentro de uno.",
          },
          animal: {
            label: "En animales",
            meaning:
              "Muestra qué ocurre en un organismo completo. No demuestra el mismo efecto en personas.",
          },
          human: {
            label: "En personas",
            meaning:
              "Responde una pregunta concreta en un grupo concreto. El diseño, la fase y el número de participantes dicen cuánto se puede concluir.",
          },
        },
        questions: {
          mechanism: "¿Cómo actúa, según las fuentes?",
          findings: "¿Qué han encontrado los estudios?",
          areas: "¿Qué se ha examinado en cada área?",
          people: "¿Cuántas personas participaron?",
          safety: "¿Qué efectos adversos y límites señalan?",
          open: "¿Qué no se sabe todavía?",
          sources: "¿De dónde sale todo esto?",
          next: "Podrías preguntarte ahora",
          compound: "¿Qué se sabe de {name}?",
          peptide: "¿Qué es un péptido?",
        },
        people: { count: "{n} personas.", phase: "fase {n}", dot: "Cada punto es una." },
        note: { label: "Fuente", how: "Cómo sabemos en quién:" },
        guess: {
          ask: "Antes de ver el resultado: a las {weeks} semanas, ¿cuánto crees que bajó de peso, en promedio, el grupo que recibió placebo?",
          close: "Muy cerca.",
          answer:
            "El grupo con placebo bajó {n} % en promedio. Sin ese dato, cualquier otro número parece más grande de lo que es.",
          slider: "Tu estimación del cambio de peso con placebo, en porcentaje",
          value: "menos {n} por ciento",
          show: "Ver qué pasó",
          legend:
            "Cada cuenta es un punto porcentual de cambio medio de peso corporal. Un resultado de fase 2 todavía es exploratorio.",
          percent: "−{n} %",
          yours: "tu estimación, con placebo",
          said: "lo que dijiste",
          placebo: "con placebo",
          least: "el grupo con {name} que menos cambió",
          most: "el grupo con {name} que más cambió",
        },
        never: "Nada en esta página es una indicación ni una recomendación de uso en personas.",
      },
      citation: "Referencia {n}",
      termOpen: "Abrir en el glosario",
      documentation: {
        link: "Ver la documentación del producto",
        count: "{n} documentos públicos",
        one: "1 documento público",
      },
      product: {
        body: "Este registro describe el compuesto que NEOGEN vende en estas presentaciones.",
        link: "Ver en el catálogo",
      },
      related: {
        compoundsBody:
          "Estudiados en al menos una de las líneas de este registro. No implica efectos parecidos ni una combinación.",
        back: "Todos los compuestos",
      },
    },

    lines: {
      label: "Líneas de investigación",
      qualifier: "Qué se estudia",
      title: "Líneas de investigación",
      lede: "Los receptores, vías y procesos que estudia la literatura citada en los registros, con los compuestos que examina cada uno.",
      principle: {
        label: "Qué es una línea",
        body: "Una línea agrupa compuestos por lo que la investigación publicada ha estudiado en ellos, no por lo que convenga combinar. Cada compuesto figura en una línea porque una afirmación con fuente de su propio registro lo sustenta, y esa afirmación se cita en la página de la línea.",
      },
      open: "Ver la línea",
      line: {
        purpose:
          "Una línea de investigación reúne los compuestos cuyo registro cita estudios sobre este receptor, vía o proceso.",
        back: "Todas las líneas",
        why: "Por qué figura aquí",
        record: "Registro científico",
        product: "Ver en el catálogo",
        references: "Referencias de esta línea",
        others: "Otras líneas del grupo",
        compounds: "Compuestos estudiados en esta línea",
        note: "Una línea no es una recomendación. Los compuestos aparecen en el orden del catálogo, y lo que dice cada uno está respaldado por su propia fuente.",
      },
    },

    glossary: {
      label: "Glosario",
      qualifier: "Vocabulario",
      title: "Glosario",
      lede: "Las palabras con las que están escritos los registros, definidas una sola vez. Cada término indica qué registros lo usan.",
      scope:
        "Definiciones generales. Ningún término describe lo que hace un compuesto: eso está en su registro, con su fuente.",
      search: "Buscar un término",
      searchPlaceholder: "Término o abreviatura",
      categories: {
        all: "Todos",
        structure: "Estructura",
        mechanism: "Mecanismo",
        evidence: "Estudios y evidencia",
        quality: "Calidad y documentación",
        materials: "Materiales",
        framework: "Cómo lee NEOGEN",
      },
      view: {
        label: "Orden",
        category: "Por tema",
        alphabet: "A–Z",
      },
      results: "{n} términos",
      result: "1 término",
      empty: "Ningún término coincide con la búsqueda.",
      seeAlso: "Véase también",
      usedIn: "Se usa en",
      more: "y {n} más",
      readMore: "Leer la nota",
      letters: "Ir a la letra",
      goTo: "Ir al término",
      backTerm: "Volver a {term}",
      backRecord: "Volver al registro de {name}",
      dismiss: "Cerrar",
      destinations: {
        peptides: "Qué es un péptido",
        compendium: "Compendio",
        lines: "Líneas de investigación",
        handling: "Manejo en laboratorio",
        start: "Empezar aquí",
        references: "Referencias",
        "quality-model": "Modelo de documentación",
      },
    },

    handling: {
      label: "Referencia de laboratorio",
      qualifier: "Manejo",
      title: "Manejo en laboratorio",
      lede: "Cómo llega un material liofilizado, qué afecta a su estabilidad y qué registrar al recibirlo. Una referencia para el trabajo de laboratorio, y para ningún otro uso.",
      index: "En esta referencia",
      arrives: {
        label: "Recepción",
        title: "Qué llega",
        body: "El material viaja liofilizado, en un vial sellado, protegido de la luz y del golpe. Un liofilizado es un sólido seco, y su estabilidad depende sobre todo de que siga seco.",
        facts: [
          { term: "Forma", value: "Sólido liofilizado" },
          { term: "Envase", value: "Vial de vidrio sellado" },
          { term: "Presentación", value: "Un vial, con la cantidad que declara la ficha" },
          {
            term: "Documentación",
            value: "Certificados y validación: bajo solicitud, después de la compra",
          },
        ],
      },
      receiving: {
        label: "Registro",
        title: "Qué registrar al recibirlo",
        items: [
          "La presentación recibida contra la del pedido: cantidad por vial y número de viales.",
          "El estado del sello y del vial antes de guardarlo.",
          "La fecha de recepción y las condiciones en que se guarda.",
          "El lote, cuando la documentación lo indica, y el documento que le corresponde.",
        ],
      },
      stability: {
        label: "Estabilidad",
        title: "Qué afecta a un liofilizado",
        lede: "Los tres factores que se vigilan en cualquier laboratorio, y un cuarto menos evidente.",
        factors: [
          {
            term: "Temperatura",
            body: "El frío ralentiza la degradación química. Importa tanto la estabilidad de la temperatura como su valor: constante es preferible a baja pero fluctuante.",
          },
          {
            term: "Humedad",
            body: "La liofilización retira el agua. Un vial abierto en un ambiente húmedo recupera parte de ella, y con ella la vía de degradación que se había eliminado.",
          },
          {
            term: "Luz",
            body: "Algunas secuencias son sensibles a la luz ultravioleta. Guardar el material en oscuridad es la práctica habitual precisamente porque no cuesta nada.",
          },
          {
            term: "Cambios de condición",
            body: "Cada paso de frío a temperatura ambiente, y de vuelta, somete el material a condensación. Sacar un vial una vez no es lo mismo que sacarlo diez.",
          },
        ],
      },
      errors: {
        label: "Errores comunes",
        title: "Lo que suele salir mal",
        items: [
          {
            title: "Abrir un vial todavía frío",
            body: "Si se abre antes de alcanzar la temperatura del ambiente, la humedad del aire se condensa dentro.",
          },
          {
            title: "Mover el material entre condiciones",
            body: "Sacarlo del frío y devolverlo una y otra vez acumula cambios de temperatura y condensación.",
          },
          {
            title: "Guardarlo a la luz",
            body: "Un estante iluminado expone el material sin que nadie lo haya decidido.",
          },
          {
            title: "Tomar un documento como general",
            body: "Un certificado describe el lote analizado. No cubre otra presentación ni otra producción del mismo compuesto.",
          },
          {
            title: "Suponer las condiciones",
            body: "Las condiciones concretas de un compuesto son un dato documentado. Sin el documento, no hay una cifra que seguir.",
          },
        ],
      },
      documented: {
        label: "Datos por compuesto",
        title: "Condiciones documentadas",
        body: "La temperatura de almacenamiento y la vida útil de un compuesto concreto son datos de su documentación, y aparecen en su ficha junto al documento que los respalda. Esta referencia no da cifras generales porque ninguna cifra general sería cierta para todo el catálogo.",
      },
      boundary: {
        label: "Alcance",
        title: "Lo que esta referencia no incluye",
        body: "No hay procedimientos de preparación, cantidades, cálculos ni instrucciones de uso. No es una omisión: el catálogo se vende para trabajo de investigación, y un sitio que publica cómo emplear un material ha dicho qué uso espera de él.",
      },
      materials: {
        label: "Catálogo",
        title: "Materiales de laboratorio",
        body: "Lo que el catálogo vende como material de laboratorio, con sus presentaciones.",
      },
      faq: {
        label: "Preguntas",
        title: "Preguntas sobre manejo",
      },
      related: {
        label: "Relacionado",
        title: "Seguir leyendo",
        terms: "Términos",
      },
    },

    start: {
      label: "Empezar aquí",
      qualifier: "Recorrido",
      title: "Empezar aquí",
      lede: "Cinco pasos para pasar de no saber qué es un péptido a leer un registro científico y evaluar su documentación. Unos minutos, sin jerga.",
      progress: "Pasos del recorrido",
      what: {
        index: "01",
        label: "Qué es esto",
        title: "Un archivo de compuestos de investigación",
        body: "NEOGEN vende compuestos para trabajo de laboratorio, y este archivo explica qué es cada uno según la literatura publicada. La mayoría son péptidos: cadenas cortas de aminoácidos cuya secuencia define qué molécula son.",
        condition:
          "Todo el catálogo se vende bajo una condición: uso exclusivo en investigación. Ninguna página de este archivo describe cómo emplear un compuesto ni lo que haría en una persona.",
        peptides: "Qué es un péptido",
        research: "Qué significa «uso en investigación»",
      },
      map: {
        index: "02",
        label: "Organización",
        title: "Cómo está organizado",
        body: "Para empezar basta un compuesto: búscalo, o explóralo por área; ábrelo en vista rápida y sigue a su registro científico. Detrás hay cinco niveles, de lo general a lo concreto, y cada uno lleva al siguiente.",
        levels: {
          areas: { title: "Áreas", body: "Secciones del catálogo por campo de estudio." },
          lines: {
            title: "Líneas de investigación",
            body: "Receptores, vías y procesos que estudia la literatura.",
          },
          compounds: {
            title: "Compuestos",
            body: "Todo el catálogo, con su identidad y sus presentaciones.",
          },
          records: {
            title: "Registros científicos",
            body: "Lo que reportan las fuentes, afirmación por afirmación.",
          },
          references: { title: "Referencias", body: "Las fuentes publicadas, con DOI o PMID." },
        },
      },
      anatomy: {
        index: "03",
        label: "Lectura",
        title: "Cómo leer un registro",
        body: "Un fragmento real del registro de {name}. Cada parte cumple una función.",
        figure: "Fragmento del registro de {name}, anotado",
        notes: {
          section: {
            title: "Sección",
            body: "Mecanismo, investigación publicada, notas técnicas: el registro separa cómo se describe la acción del compuesto de lo que se ha medido.",
          },
          statement: {
            title: "Afirmación con fuente",
            body: "Dice lo que reporta la fuente, en sus términos: el modelo, la cifra y el límite. Nunca lo que un compuesto haría por quien lo lee.",
          },
          marker: {
            title: "Marcador de cita",
            body: "El número remite a la lista de referencias del registro. Cada referencia se abre en su fuente original.",
          },
          model: {
            title: "El modelo importa",
            body: "In vitro, en ratones o en un ensayo de fase 2: el mismo resultado pesa distinto según dónde se obtuvo. El glosario explica cada término.",
          },
        },
        open: "Abrir el registro completo",
      },
      evidence: {
        index: "04",
        label: "Documentación",
        title: "Cómo evaluar la documentación",
        body: "Un documento analítico responde tres preguntas, y pertenece a lo más concreto que examina: una presentación o un lote, nunca el compuesto en abstracto.",
        questions: [
          "¿Qué muestra se analizó, y de qué lote procede?",
          "¿Con qué método: HPLC para la pureza, espectrometría de masas para la identidad?",
          "¿Quién lo firma, y se puede verificar el informe?",
        ],
        note: "Cómo leer un certificado de análisis",
      },
      next: {
        index: "05",
        label: "Siguiente",
        title: "A dónde ir ahora",
        compendium: {
          title: "Buscar un compuesto",
          body: "Todos los compuestos, con vista rápida.",
        },
        lines: {
          title: "Explorar por lo que se estudia",
          body: "Las líneas de investigación y sus compuestos.",
        },
        glossary: {
          title: "Consultar una palabra",
          body: "El glosario, con los registros que usan cada término.",
        },
        handling: {
          title: "Manejo en laboratorio",
          body: "Estabilidad y almacenamiento de liofilizados.",
        },
      },
    },
  },

  cart: {
    /* «Carrito», no «Bag» (dueño, enero de 2027: controles en español). */
    title: "Carrito",
    heading: "Tu carrito",
    items: { one: "{n} artículo", many: "{n} artículos" },
    empty: "Tu carrito está vacío.",
    /*
     * Says WHY it cannot be filled. Without this the empty state reads as a
     * step the reader failed to complete rather than as the state of the site.
     */
    emptyNote:
      "La compra aún no está habilitada. El catálogo puede consultarse por completo; los pedidos se activarán al concluir la revisión regulatoria.",
    /* Used when purchasing IS enabled — see the bag page for why the
       regulatory note must not render then. */
    emptyNoteEnabled: "Añade compuestos desde el catálogo para verlos aquí.",
    browse: "Ver catálogo",
    summary: {
      title: "Resumen",
      shipping: "Envío",
      total: "Total",
    },
    checkout: "Continuar al pago",
    /* Shown while the server reprices the bag and opens the checkout draft. */
    checkoutBusy: "Preparando el pedido…",
    /* Taken from the project's own regulatory position, not invented. */
    checkoutPending: "La compra se activará al concluir la revisión regulatoria.",
  },

  /**
   * POLICY DOCUMENTS.
   *
   * Titles and chrome only — the BODIES are not here and are not anywhere.
   * Legal text is written by counsel and lives in `content/policies.ts` with
   * an approval status; nothing in this file may become a legal statement.
   * Every policy route 404s until one is approved.
   */
  policies: {
    index: "01",
    label: "Documentos",
    qualifier: "Políticas",
    approvedLabel: "Vigente desde",
    /* Solo se muestra fuera de Producción, mientras el texto está en revisión. */
    draft: {
      label: "Borrador en revisión",
      note: "Este texto no se publica en Producción hasta que se apruebe. Si ves datos entre corchetes, todavía faltan.",
      blank: "[Falta: {fact}]",
      facts: {
        sellerAddress: "domicilio del vendedor",
        returnsTerms:
          "regla de cancelaciones y devoluciones: si se puede cancelar antes del envío, qué se puede devolver, en qué plazo y quién paga el envío de regreso",
        venue: "ciudad y estado de los tribunales",
      },
    },
    description: "{title} — NEOGEN.",
    titles: {
      terms: "Términos y condiciones",
      privacy: "Aviso de privacidad",
      shipping: "Envíos",
      returns: "Devoluciones y reembolsos",
      quality: "Calidad y documentación",
      "research-use": "Uso en investigación",
      "medical-disclaimer": "Aviso médico",
    },
  },
  /**
   * QUALITY — the evidence ledger and the rules it follows.
   *
   * Every state label below names a DOCUMENT that exists, never a property of
   * a substance: "Certificado de análisis" says a certificate is available, not
   * that anything is pure. And no label renders unless `domain/quality`
   * resolved a real, public, approved document for that exact presentation.
   *
   * The empty-state copy states the policy once, plainly. It is not "pending"
   * and it promises no date.
   */
  quality: {
    record: {
      panelLabel: "Estado de calidad",
      coverageLabel: "Cobertura",
      coverage: "{n} de {total} presentaciones con documentación pública",
      emptyTitle: "Certificados y validación, bajo solicitud tras la compra.",
      emptyBody:
        "Los certificados y la documentación de validación de NEOGEN están disponibles bajo solicitud después de la compra. No se publican en el sitio, así que aquí no aparece un sello ni una cifra de pureza en su lugar.",
      tableCaption: "Documentación publicada por presentación",
      columns: {
        presentation: "Presentación",
        state: "Estado",
        type: "Tipo",
        issuer: "Emisor",
        lot: "Lote",
        date: "Fecha",
        document: "Documento",
      },
      noRecord: "Sin documento público",
      compoundLevel: "Compuesto",
      states: {
        "documentation-available": "Documentación técnica",
        "coa-available": "Certificado de análisis",
        "lot-coa": "Certificado de lote",
        "third-party-tested": "Análisis independiente",
        "janoshik-verified": "Informe Janoshik verificable",
      },
      types: {
        "technical-document": "Documento técnico",
        "supplier-documentation": "Documentación de proveedor",
        coa: "Certificado de análisis",
        "lot-coa": "Certificado de análisis de lote",
        "third-party-analysis": "Análisis de tercero",
        "handling-storage": "Almacenamiento y manejo",
        "analytical-report": "Informe analítico",
      },
      issuerRoles: {
        "independent-laboratory": "Laboratorio independiente",
        manufacturer: "Fabricante",
        supplier: "Proveedor",
        neogen: "NEOGEN",
      },
      reportId: "Informe",
      view: "Ver documento",
      external: "abre en otra pestaña",
      /* The presentation being bought, held up to the record. The count is
         the resolver's; nothing here can raise it. */
      inHand: {
        label: "Presentación",
        choose: "Elegir presentación",
        documents: "Documentos públicos",
        /** With nothing published: the policy, not a zero. */
        onRequestLabel: "Certificados y validación",
        onRequest: "Bajo solicitud tras la compra",
      },
      guides: {
        coa: "Cómo leer un certificado de análisis",
        model: "Cómo se vincula la documentación",
      },
      chain: {
        label: "Cómo se resuelve la evidencia",
        steps: {
          product: {
            title: "Compuesto",
            rule: "Solo documentación técnica. Ningún análisis se asigna al compuesto completo.",
          },
          variant: {
            title: "Presentación",
            rule: "Un análisis nombra la presentación exacta que examinó.",
          },
          lot: {
            title: "Lote",
            rule: "Un certificado de lote cubre ese lote y ningún otro.",
          },
          document: {
            title: "Documento",
            rule: "Cada estado visible proviene de un documento que puede consultarse.",
          },
        },
        resolved: "con documento público",
        unresolved: "sin documento público",
      },
    },
    explorer: {
      index: "01",
      label: "Investigación",
      qualifier: "Calidad",
      title: "Documentación de calidad",
      lede: "Cada documento público del catálogo, con la presentación y el lote exactos que examina.",
      devNotice:
        "Vista de desarrollo. Esta página no se publica mientras no exista ningún documento público.",
      filters: {
        product: "Compuesto",
        presentation: "Presentación",
        lot: "Lote",
        type: "Tipo",
        issuer: "Emisor",
        all: "Todos",
      },
      results: "{n} documentos",
      result: "{n} documento",
      empty: "Ningún documento coincide con los filtros.",
      caption: "Documentos públicos",
      columns: {
        product: "Compuesto",
        presentation: "Presentación",
        lot: "Lote",
        type: "Tipo",
        issuer: "Emisor",
        date: "Fecha",
        document: "Documento",
      },
      view: "Ver documento",
      external: "abre en otra pestaña",
    },
  },

  /** Reference presentation. No summaries: NEOGEN does not paraphrase sources. */
  citations: {
    label: "Referencias",
    sourceTypes: {
      "journal-article": "Artículo",
      "review-article": "Revisión",
      "clinical-trial-registry": "Registro de ensayo",
      preprint: "Preprint",
      book: "Libro",
      "regulatory-document": "Documento regulatorio",
      dataset: "Conjunto de datos",
      other: "Fuente",
    },
    doi: "DOI",
    pmid: "PMID",
    open: "Abrir fuente",
    external: "abre en otra pestaña",
    etAl: "et al.",
  },

  checkout: {
    title: "Compra",
    help: "¿Necesitas ayuda? Llámanos:",
    /* What the button says while the server answers. */
    saving: "Guardando…",
    /* Said beside the few fields that may be left empty. */
    optional: "opcional",

    /*
     * THE THREE STEPS. Confirmation is not one of them: it is what comes after,
     * and counting it told people there was one more thing to do. `parts` is
     * what the first one asks, all of it in one form (owner, 2027-01-02).
     */
    progress: {
      label: "Pasos de la compra",
      stepOf: "Paso {n} de {total}",
      completed: "completado",
      edit: "Editar",
      steps: {
        details: "Tus datos",
        review: "Revisión",
        payment: "Pago",
        confirmation: "Confirmación",
      },
      parts: { contact: "Contacto", shipping: "Dirección", delivery: "Entrega" },
      /* Before an answer that needs a name: "Recibe: …". */
      answers: { recipient: "Recibe", notes: "Indicaciones" },
    },

    steps: {
      contact: {
        /* No account, and it is worth saying so: an unexpected sign-up wall is
           the most common reason a checkout is abandoned. */
        note: "Para enviarte el comprobante y coordinar la entrega. No necesitas crear una cuenta.",
        email: "Correo electrónico",
        emailHint: "Aquí llega el comprobante de tu pedido.",
        /* ONE name field. Mexican names commonly carry two surnames, and a
           fixed first/last pair gets them wrong. */
        name: "Nombre completo",
        phone: "Teléfono",
        phoneHint: "10 dígitos. La paquetería puede necesitar llamarte.",
      },

      shipping: {
        note: "Entregamos en todo México.",
        recipient: "Quién recibe",
        /* Left empty, it is the buyer: the same name is not asked twice. */
        recipientHint: "Solo si es otra persona.",
        street: "Calle",
        numeroExterior: "Núm. exterior",
        numeroInterior: "Núm. interior",
        postalCode: "Código postal",
        /* The postal code proposes the state, municipality and colonias, and never
           changes one written by hand: when the two disagree, both are said. */
        postalPlace: "El código postal {cp} es de {place}.",
        postalUse: "Cambiar a {place}",
        postalUnknown:
          "No encontramos el código postal {cp}. Revísalo; si es correcto, escribe tu municipio y colonia.",
        postalFailed: "No pudimos consultar el código postal. Escribe tu municipio y colonia.",
        coloniaChoose: "Elige tu colonia",
        coloniaOther: "No está en la lista",
        coloniaBack: "Elegir de la lista",
        /* The credit its licence asks for. {source} and {license} are links. */
        source: "Municipios y colonias: datos de {source}, adaptados. Licencia {license}.",
        colonia: "Colonia",
        city: "Ciudad o municipio",
        state: "Estado",
        statePlaceholder: "Selecciona un estado",
        country: "País",
        notes: "Indicaciones para la entrega",
        notesHint: "Referencias, horarios, portón.",
      },

      delivery: {
        note: "El envío está incluido en tu pedido.",
        /* No date before the destination is known to have service. */
        before:
          "Escribe tu código postal, estado, ciudad y colonia para ver los tiempos de entrega.",
        later: "Confirmamos tu envío al revisar el pedido.",
        options: {
          legend: "Servicio de entrega",
          tiers: {
            standard: { title: "Envío estándar", detail: "NEOGEN cubre el costo." },
            priority: {
              title: "Envío prioritario",
              detail: "El servicio más rápido para tu dirección. Pagas solo la diferencia.",
            },
          },
          /* Spanish agrees in number, and every priority delivery is one day. */
          estimateDays: { one: "{n} día hábil", many: "{n} días hábiles" },
          carrierDays: {
            one: "{n} día, estimado de la paquetería",
            many: "{n} días, estimado de la paquetería",
          },
          madeToOrderEstimate: "Unas {n} semanas",
          madeToOrder: {
            title: "Tu pedido llega en unas {n} semanas",
            body: "Incluye producto sobre pedido. Cuando lo recibimos, enviamos todo junto.",
          },
          free: "Incluido",
          handlingPending: "Los envíos no incluyen cadena de frío.",
          none: "No hay servicio disponible para esta dirección.",
          /* Tarifas reales de paquetería (D1, Skydropx). */
          quoted: {
            errorTitle: "No pudimos calcular tu envío",
            errors: {
              invalid_address:
                "No reconocimos esta dirección. Revisa el código postal, la colonia y la ciudad.",
              no_coverage: "Por ahora ninguna paquetería da servicio a esta dirección.",
              timeout: "La consulta tardó demasiado. Intenta de nuevo en un momento.",
              provider_error: "No pudimos consultar el envío en este momento. Intenta de nuevo.",
              rate_limited:
                "Hiciste muchas consultas seguidas. Espera unos minutos e intenta de nuevo.",
            },
            retry: "Consultar de nuevo",
            editAddress: "Corregir la dirección",
            unavailableTitle: "Cambió tu envío",
            unavailable:
              "El envío prioritario ya no está disponible para este pedido. Va con el envío estándar, incluido.",
            loading: {
              title: "Preparando tu envío…",
              note: "Estamos consultando los tiempos de entrega para tu dirección.",
            },
          },
        },
        submit: "Revisar mi pedido",
      },

      review: {
        /* A customer who bought here in the last day is not asked again. */
        prefilledTitle: "Usamos los datos de tu último pedido",
        prefilled: "Comprueba que sigan siendo correctos antes de continuar.",
        note: "Revisa tus datos y lo que estás pidiendo. Al continuar, tu pedido queda registrado con estos importes y pasas al pago.",
        submit: "Continuar al pago",
        busy: "Registrando tu pedido…",
        acknowledgements: {
          title: "Declaraciones",
          read: "Leer {title}",
          newTab: "(se abre en otra pestaña)",
          /*
           * EL TEXTO EXACTO QUE SE ACEPTA, por id de declaración.
           *
           * Cambiar una palabra de aquí obliga a subir la versión en
           * `domain/acknowledgements`: lo aceptado se guarda como `id@version`
           * y un texto nuevo no hereda el consentimiento del anterior.
           */
          declarations: {
            terms: "Tengo 18 años o más, y leí y acepto los Términos y condiciones de NEOGEN.",
            /* Opcional, en el paso de contacto. Nunca viene marcada. */
            marketing:
              "Quiero recibir promociones y novedades de NEOGEN por correo y en mi teléfono. Es opcional y puedo cancelarlo cuando quiera.",
            "research-use":
              "Confirmo que adquiero estos materiales para uso exclusivo en investigación y que no los destinaré a consumo ni a uso humano o veterinario.",
          },
        },
        blocked: {
          title: "Falta un paso",
          /* When nothing the customer did is missing. */
          notNow: "Todavía no podemos registrar tu pedido",
          empty: "No hay artículos en el pedido.",
          contact_incomplete: "Los datos de contacto están incompletos.",
          shipping_incomplete: "La dirección de envío está incompleta.",
          delivery_missing: "Falta elegir el servicio de entrega.",
          delivery_unquotable: "Falta el servicio de entrega para calcular el total.",
          acknowledgements_missing: "Marca las declaraciones para continuar.",
          already_placed: "Este pedido ya fue registrado.",
          payment_unavailable:
            "El pago no está disponible en este momento. Tus datos siguen guardados.",
          rate_limited:
            "Se registraron demasiados pedidos desde esta conexión en poco tiempo. Espera unos minutos e inténtalo de nuevo.",
          action: "Ir al paso",
        },
        /* La tarifa del envío prioritario venció y se volvió a cotizar. */
        shippingRepricedTitle: "Cambió el costo de envío",
        shippingRepriced:
          "La tarifa que elegiste venció y se consultó de nuevo. Revisa el total antes de continuar.",
      },

      payment: {
        /*
         * States the ENGINEERING position: card data is typed into Mercado
         * Pago's own secure fields, inside this page, and never passes through
         * a form NEOGEN authors.
         */
        note: "Escribe los datos de tu tarjeta en los campos seguros de Mercado Pago. NEOGEN nunca recibe ni guarda el número.",
        /* The order is registered: nothing in it can be edited from here. */
        frozen:
          "Este pedido ya está registrado y no se puede modificar. Para cambiar algo, haz uno nuevo desde tu carrito.",
        slot: {
          states: {
            no_provider: {
              title: "El pago no está disponible en este momento",
              body: "No se puede hacer ningún cargo ahora. Tu pedido queda registrado, sin pagar.",
              contactLabel: "Para cualquier pregunta, llámanos:",
            },
            embedded: {
              title: "Tarjeta de crédito o débito",
              body: "El cargo es exactamente el total de tu pedido.",
              mountLabel: "Campos seguros de Mercado Pago",
            },
            redirect: {
              title: "Continúa en el sitio de pago",
              body: "Te llevaremos al sitio de pago y volverás aquí al terminar.",
              action: "Ir al sitio de pago",
            },
            instructions: {
              title: "Transferencia",
              body: "Haz la transferencia con esta referencia. Tu pedido espera hasta que se confirme la recepción.",
              referenceLabel: "Referencia",
              amountLabel: "Importe",
              expiresLabel: "Vigencia",
            },
            processing: {
              title: "Pago en proceso",
              body: "Estamos esperando la respuesta. No necesitas hacer nada más.",
            },
            failed: {
              title: "El pago no se completó",
              body: "No se realizó ningún cargo. Puedes intentar de nuevo.",
              reasons: {
                unavailable: "El pago no está disponible en este momento.",
                invalid_state: "Este pedido ya no admite un pago.",
                declined: "El pago fue rechazado.",
                provider_error: "Hubo una falla temporal. Puedes intentar de nuevo.",
              },
            },
            approved: {
              title: "Pago aprobado",
              body: "Tu pago está confirmado.",
            },
          },
        },
        card: {
          amountLabel: "Total a pagar",
          orderLabel: "Pedido",
          provider: "Pago procesado por Mercado Pago.",
          loading: "Cargando los campos seguros de Mercado Pago…",
          loadErrorTitle: "No se cargaron los campos de pago",
          loadError: "No se realizó ningún cargo. Revisa tu conexión y vuelve a cargarlos.",
          reload: "Volver a cargar",
          submitting: "Procesando el pago. No cierres esta página…",
          testMode:
            "Modo de prueba: Mercado Pago está en su entorno de pruebas y no se realiza ningún cargo real. Usa las tarjetas de prueba de Mercado Pago.",
          formSubmit: "Pagar",
          errors: {
            unavailable: "El pago no está disponible en este momento. No se realizó ningún cargo.",
            not_found: "No encontramos este pedido en este navegador.",
            invalid_state: "Este pedido ya no admite un nuevo pago. Mostrando su estado actual…",
            provider_error:
              "No pudimos completar la operación con Mercado Pago. No se realizó ningún cargo; puedes intentar de nuevo.",
            invalid_request: "Los datos de pago llegaron incompletos. Vuelve a escribirlos.",
            rate_limited:
              "Demasiados intentos de pago en poco tiempo. No se realizó ningún cargo; espera unos minutos e inténtalo de nuevo.",
          },
        },
        retry: {
          title: "El pago no se completó",
          note: "Tu pedido sigue registrado y tu carrito no cambió.",
        },
        declines: {
          insufficient_funds: "La tarjeta no tiene fondos suficientes. Prueba con otra tarjeta.",
          card_data:
            "Revisa los datos de la tarjeta (número, vencimiento o código de seguridad) e inténtalo de nuevo.",
          call_for_authorize:
            "Tu banco necesita autorizar este pago. Comunícate con él y vuelve a intentarlo, o usa otra tarjeta.",
          card_disabled:
            "La tarjeta está inhabilitada. Usa otra tarjeta o comunícate con tu banco.",
          high_risk:
            "El pago fue rechazado por una revisión de seguridad. Prueba con otra tarjeta.",
          issuer_rejected:
            "El banco emisor rechazó el pago. Prueba con otra tarjeta o comunícate con tu banco.",
          amount_limit: "El importe supera el límite de la tarjeta. Prueba con otra tarjeta.",
          installments: "La tarjeta no admite esta modalidad de pago. Prueba con otra tarjeta.",
          attempts_exceeded: "Se alcanzó el máximo de intentos con esta tarjeta. Usa otra tarjeta.",
          expired: "El tiempo para completar el pago terminó. Puedes intentarlo de nuevo.",
          cancelled: "El intento de pago fue cancelado. Puedes intentarlo de nuevo.",
          unconfirmed:
            "No recibimos respuesta del intento anterior y no hay ningún pago registrado. Puedes intentarlo de nuevo.",
          out_of_stock:
            "Un producto de tu pedido se acaba de agotar y ahora es sobre pedido: la entrega tarda unas {n} semanas. No se realizó ningún cargo. Si estás de acuerdo, vuelve a pagar.",
          generic: "El pago fue rechazado. Prueba de nuevo o usa otra tarjeta.",
        },
        back: "Ir a mi carrito",
      },
    },

    /* --- the order, on every step -------------------------------------- */
    summary: {
      title: "Tu pedido",
      items: { one: "{n} artículo", many: "{n} artículos" },
      subtotal: "Subtotal",
      shipping: "Envío",
      shippingFree: "Incluido",
      total: "Total",
      estimate: "Entrega estimada",
      estimateDays: { one: "{n} día hábil", many: "{n} días hábiles" },
      carrierDays: { one: "{n} día", many: "{n} días" },
      madeToOrderEstimate: "Unas {n} semanas",
      madeToOrder: "Sobre pedido",
      note: "Precios en MXN con IVA incluido.",
      editBag: "Editar el carrito",
    },

    /* --- what the server changed -------------------------------------- */
    adjustments: {
      title: "Cambios en tu pedido",
      note: "El total ya incluye estos cambios.",
      removedUnknown: "Se retiró un artículo que ya no está en el catálogo ({id}).",
      removedUnpriced: "{name} se retiró: no tiene precio confirmado.",
      removedUnavailable: "{name} se retiró: no está disponible.",
      nowMadeToOrder:
        "{name} se agotó y ahora es sobre pedido: tu pedido llega en unas {n} semanas.",
      nowInStock: "{name} ya está en existencia: no tienes que esperarlo.",
      repriced: "{name} cambió de precio: antes {was}, ahora {now}.",
      quantityClamped: "{name}: la cantidad se ajustó de {from} a {to}.",
    },

    errors: {
      title: "Revisa estos campos",
      required: "Falta este dato",
      email_invalid: "Revisa el formato del correo",
      phone_invalid: "Escribe 10 dígitos, o 12 con la clave 52",
      postal_invalid: "El código postal tiene cinco dígitos",
      state_unknown: "Selecciona un estado de la lista",
      too_long: "Demasiado largo",
      country_unsupported: "Solo enviamos dentro de México",
    },

    /* --- whole-page states -------------------------------------------- */
    unavailable: {
      title: "La compra aún no está habilitada",
      body: "El catálogo puede consultarse por completo. Los pedidos se activarán al concluir la revisión regulatoria.",
      catalogue: "Ver catálogo",
      bag: "Ver el carrito",
    },
    expired: {
      title: "No hay un pedido en curso",
      body: "Tu carrito está vacío o la sesión de compra terminó. Puedes volver al catálogo y comenzar de nuevo.",
      catalogue: "Ver catálogo",
      bag: "Ver el carrito",
    },

    confirmation: {
      title: "Pedido registrado",
      referenceLabel: "Número de pedido",
      referenceNote: "Guárdalo. Con este número y tu correo puedes rastrear tu pedido.",
      placedLabel: "Registrado el {date}",
      states: {
        /*
         * Every heading is taken from `order.state`, which only the provider's
         * own answer can move. None of these says "paid" unless it is.
         */
        created: {
          badge: "Pendiente",
          title: "Tu pedido está registrado. Falta el pago.",
          body: "Aún no se realizó ningún cargo. Completa el pago para confirmar el pedido.",
        },
        pending_payment: {
          badge: "En espera",
          title: "Falta completar el pago",
          body: "Mercado Pago espera una acción para completar el pago. Tu pedido queda registrado mientras tanto.",
        },
        payment_processing: {
          badge: "Procesando",
          title: "Estamos confirmando tu pago",
          body: "Mercado Pago está resolviendo la operación. Esta página se actualiza sola; no vuelvas a pagar.",
        },
        paid: {
          badge: "Pagado",
          title: "Gracias. Tu pago está confirmado.",
          body: "Tu pedido está en fila para prepararse.",
        },
        payment_failed: {
          badge: "Rechazado",
          title: "El pago no se completó",
          body: "No se realizó ningún cargo. Tu pedido sigue registrado y puedes intentar el pago de nuevo.",
        },
        cancelled: {
          badge: "Cancelado",
          title: "Pedido cancelado",
          body: "Este pedido fue cancelado y no se realizará ningún cargo.",
        },
        refunded: {
          badge: "Reembolsado",
          title: "Pedido reembolsado",
          body: "El importe de este pedido fue devuelto.",
        },
        disputed: {
          badge: "En disputa",
          title: "El pago de este pedido está en disputa",
          body: "El titular de la tarjeta disputó el cargo con su banco. El pedido queda en revisión hasta que la disputa se resuelva.",
        },
      },
      /* Only once it is paid. Nothing here is a date we do not have. */
      nextSteps: {
        title: "Qué sigue",
        prepare: "Preparamos tu pedido.",
        prepareMadeToOrder:
          "Esperamos el producto sobre pedido. Cuando llegue, preparamos todo junto.",
        ship: "Cuando salga, verás la paquetería y el número de rastreo en la página de tu pedido.",
        arrive: "Entrega estimada: {estimate}.",
      },
      order: "Lo que pediste",
      contact: "Contacto",
      shipping: "Dirección de entrega",
      shippingUpgrade: "Pagaste solo la diferencia por el envío prioritario.",
      acknowledgedLabel: "Lo que declaraste",
      acknowledgedOn: "Aceptado el {date}",
      actions: {
        catalogue: "Ver más productos",
        pay: "Completar el pago",
        retry: "Intentar el pago de nuevo",
      },
      watching: "Actualizando el estado del pago…",
      watchStopped: "El pago sigue en proceso. Recarga la página más tarde para ver su estado.",
      notFound: {
        title: "No encontramos ese pedido",
        body: "La referencia no corresponde a un pedido de este navegador. Si la tienes por escrito, consérvala y comunícate por teléfono.",
        catalogue: "Ver catálogo",
        bag: "Ver el carrito",
      },
    },

    /* --- order status: following an order after checkout ----------- */
    status: {
      title: "Estado del pedido",
      headline: {
        unpaid: "Tu pedido espera el pago",
        confirmed: "Pedido confirmado",
        preparing: "Estamos preparando tu pedido",
        ready: "Tu pedido está listo para salir",
        in_transit: "Tu pedido va en camino",
        exception: "Hay un problema con la entrega",
        delivered: "Tu pedido fue entregado",
        returned: "El envío regresó a NEOGEN",
        review: "Tu pedido está en revisión",
        disputed: "El pago de este pedido está en disputa",
        cancelled: "Pedido cancelado",
        refunded: "Pedido reembolsado",
      },
      body: {
        unpaid: "Aún no se realizó ningún cargo. El pedido avanzará cuando el pago se confirme.",
        confirmed: "Tu pago está confirmado. El pedido está en fila para prepararse.",
        preparing: "Tu pedido se está preparando para el envío.",
        ready: "Tu pedido está empacado y espera a la paquetería.",
        in_transit: "La paquetería tiene tu pedido.",
        /* `exceptionDetail` says which, when the carrier told us. */
        exception: "La paquetería reportó un problema. Para cualquier pregunta, llámanos.",
        delivered: "La paquetería reporta tu pedido como entregado.",
        returned: "El paquete regresó a NEOGEN. Para cualquier pregunta, llámanos.",
        review: "Lo estamos revisando antes de continuar. Para cualquier pregunta, llámanos.",
        disputed:
          "El titular de la tarjeta disputó el cargo con su banco. El pedido queda detenido hasta que la disputa se resuelva.",
        cancelled: "Este pedido fue cancelado y no se enviará.",
        refunded: "El reembolso de este pedido está confirmado.",
      },
      steps: {
        label: "Progreso del pedido",
        paid: "Pago confirmado",
        preparing: "En preparación",
        shipped: "En camino",
        delivered: "Entregado",
        done: "Completado",
        current: "Ahora",
        upcoming: "Pendiente",
      },
      madeToOrder: {
        tag: "Sobre pedido",
        note: "Incluye producto sobre pedido: la entrega tarda unas {n} semanas desde tu compra.",
      },
      refund: {
        open: "El reembolso está registrado y aún no se confirma.",
        confirmed: "Se confirmó el reembolso de {amount}.",
      },
      tracking: {
        title: "Rastreo",
        carrier: "Paquetería",
        number: "Número de rastreo",
        link: "Rastrear con la paquetería",
        newTab: "(se abre en otra pestaña)",
        none: "La paquetería y el número de rastreo aparecerán aquí cuando tu pedido salga.",
      },
      /* Qué significa una incidencia de la paquetería para el cliente (D1). */
      exceptionDetail: {
        delivery_attempt:
          "La paquetería intentó entregar tu pedido y no pudo. Consulta el rastreo o llámanos para coordinar la entrega.",
        at_branch:
          "Tu pedido está en una sucursal de la paquetería, esperando a que lo recojas. Consulta el rastreo para ver los detalles.",
        returning: "Tu pedido va de regreso a NEOGEN. Llámanos para resolverlo.",
        carrier:
          "La paquetería reportó una incidencia con tu envío. Consulta el rastreo o llámanos.",
      },
      destination: "Destino",
      items: "Lo que pediste",
      total: "Total",
      payment: "Pago",
      help: "¿Alguna pregunta sobre tu pedido? Llámanos:",
      pay: "Completar el pago",
      notFound: {
        title: "No encontramos ese pedido",
        body: "La referencia no corresponde a un pedido de este navegador, o el enlace ya no es válido. Si tienes la referencia por escrito, consérvala y comunícate por teléfono.",
        catalogue: "Ver catálogo",
        track: "Rastrear un pedido",
      },
      follow: "Seguir mi pedido",
    },
  },

  /**
   * BAG — the live bag surface.
   *
   * Shipping is included in every order and IVA in every price (owner,
   * 2026-12-30). Both are facts, not offers with a condition.
   */
  bagUi: {
    each: "cada uno",
    remove: "Quitar",
    removed: "Quitaste {name}.",
    undo: "Deshacer",
    giftRow: "Agua bacteriostática de regalo",
    giftCount: "{n} de regalo",
    decrease: "Reducir cantidad",
    increase: "Aumentar cantidad",
    shippingFree: "Incluido",
    totalsNote: "Precios en MXN con IVA incluido.",
    /** El resumen que se abre al añadir, sobre cualquier página. */
    added: "Añadiste {name}, {presentation}.",
    addedMany: "Añadiste {n} productos.",
    close: "Cerrar",
    keepShopping: "Seguir comprando",
    fullBag: "Abrir el carrito completo",
    delivery: "Entrega",
    madeToOrder: {
      title: "Unas {weeks} semanas",
      body: "Incluye producto sobre pedido. Cuando lo recibimos, enviamos todo junto.",
    },
    /* Lo que cambió desde que se añadió: se dice antes de continuar. */
    repriced: "{name}: el precio cambió de {was} a {now}.",
    gone: "{name} ya no está disponible y salió del carrito.",
    unchecked: "No pudimos comprobar precios y plazos ahora. Se revisan al continuar.",
  },

  /** Commerce controls on a product page. */
  commerceUi: {
    add: "Añadir al carrito",
    added: "Añadido",
    soldOut: "Agotado",
    unavailable: "La compra se activará al concluir la revisión regulatoria.",
    decrease: "Reducir cantidad",
    increase: "Aumentar cantidad",
  },

  /**
   * COMMERCE VOCABULARY.
   *
   * The three stock states, and nothing warmer. "En existencia" is a claim
   * about our own supply, so it may only ever be rendered from a value an
   * owner has actually set — never as a default.
   */
  commerce: {
    availability: {
      "in-stock": "En existencia",
      "made-to-order": "Sobre pedido",
      unavailable: "Agotado",
    },
    /* Se puede pedir sin existencias (dueño, 2027-01-01): solo tarda más. */
    madeToOrder: "Sobre pedido: llega en unas {weeks} semanas",
  },

  /**
   * LA CONDICIÓN DE INVESTIGACIÓN — una sola redacción para todo el sitio.
   *
   * La usa `components/commerce/ResearchUseNotice` en catálogo, ficha de
   * producto, carrito, guía y preguntas frecuentes. Si cambia aquí, cambia en
   * todas partes: es exactamente lo que evita que la misma condición se diga
   * de tres maneras distintas en tres pantallas.
   *
   * La declaración que se acepta al comprar NO está aquí: vive en
   * `checkout.steps.review.acknowledgements.declarations`, con su versión.
   */
  researchUse: {
    label: "Uso exclusivo en investigación",
    statement:
      "Materiales destinados a trabajo de laboratorio. No son medicamentos, suplementos ni cosméticos, y no se venden para consumo ni para uso humano o veterinario.",
    readMore: "Qué significa",
  },

  /**
   * LO QUE VA INCLUIDO (dirección del propietario, 2026-12-30): el envío y un
   * agua bacteriostática de regalo. Se dice igual en toda la tienda. `{price}`
   * sale de la lista de precios.
   *
   * Nunca se explica para qué se usa el agua ni cómo: solo qué es, cuánto trae
   * y que va de regalo.
   */
  offer: {
    label: "Incluido en tu compra",
    strip: {
      shipping: "Envío incluido a todo México",
      shippingShort: "Envío incluido",
      gift: "Agua bacteriostática de regalo con cada producto",
      giftShort: "Agua de regalo",
    },
    band: {
      title: "Cada compra incluye más",
      shipping: {
        figure: "$0",
        title: "Envío incluido, siempre",
        body: "En todos los pedidos, a todo México y sin mínimo de compra. ¿Lo necesitas antes? Elige envío prioritario al pagar y cubre solo la diferencia.",
        alt: "Caja NEOGEN junto a un vial de tirzepatide de 10 mg.",
      },
      gift: {
        title: "Agua bacteriostática de regalo",
        body: "Un vial de 3 ml con cada producto que compras. Se agrega solo a tu pedido.",
        value: "Por separado: {price}",
        free: "Gratis",
        alt: "Vial NEOGEN de agua bacteriostática.",
      },
    },
    product: {
      gift: "Agua bacteriostática de 3 ml, de regalo",
      giftNote: "Una con cada vial. Por separado cuesta {price}.",
      shipping: "Envío incluido a todo México",
      shippingNote: "Sin mínimo de compra.",
    },
    line: { tag: "De regalo", price: "Gratis", quantity: "Cantidad" },
  },

  /**
   * ENVÍOS — plantillas, no promesas.
   *
   * Los valores ({zone}, {days}, {amount}) los rellena
   * `components/commerce/ShippingNote` desde `config/site` y
   * `domain/fulfilment`, que son las mismas fuentes que cotiza el checkout.
   * Ninguna cadena de aquí puede afirmar una cobertura que el dominio no
   * respalde: `check:content` falla si aparece una promesa de 24 horas
   * nacionales o de entrega el mismo día.
   */
  shipping: {
    label: "Envíos",
    national: "Envíos a todo México.",
    priority: "{zone}: entrega estimada en {days} día hábil.",
    standard: "Resto del país: hasta {days} días hábiles.",
    madeToOrder: "Productos sobre pedido: unas {weeks} semanas.",
    free: "Incluido en todos los pedidos, sin mínimo de compra.",
    and: "y",
  },

  /**
   * NOTAS — la sección editorial.
   *
   * Vive bajo /investigacion porque una nota es material de lectura del mismo
   * tipo que el índice de referencias, no una sección de marketing aparte.
   */
  editorial: {
    eyebrow: "NEOGEN Research",
    title: "Guías breves",
    lede: "Vocabulario, documentación y manejo de materiales de laboratorio. Lo que se puede explicar con honestidad, explicado.",
    index: "Todas las guías",
    topics: {
      vocabulary: "Vocabulario",
      documentation: "Documentación",
      handling: "Manejo",
      "research-use": "Uso en investigación",
    },
    published: "Publicado",
    updated: "Actualizado",
    readNext: "Seguir leyendo",
    backToIndex: "Volver a las notas",
    relatedProducts: "Compuestos relacionados",
    relatedAreas: "Áreas relacionadas",
    readingNote: "Nota editorial de NEOGEN. No describe el uso de ningún compuesto.",
  },

  /**
   * PREGUNTAS FRECUENTES.
   *
   * Las preguntas y respuestas viven en `content/faq`, no aquí: llevan estado
   * de revisión y valores interpolados desde los hechos confirmados. Aquí solo
   * está el marco de la página.
   */
  faq: {
    eyebrow: "Ayuda",
    title: "Preguntas frecuentes",
    lede: "Lo que la gente pregunta antes de comprar, respondido con lo que realmente sabemos.",
    all: "Ver todas las preguntas",
    topics: {
      peptides: "Sobre los péptidos",
      "research-use": "Uso en investigación",
      documentation: "Documentación y calidad",
      ordering: "Pedidos y pago",
      shipping: "Envíos",
      handling: "Manejo y almacenamiento",
      contact: "Contacto",
    },
    contactTitle: "¿No está tu pregunta?",
    contactBody: "El teléfono es el canal de atención que opera hoy.",
  },

  /**
   * DISCOVERY — customer-facing merchandising copy.
   *
   * DRAFT COPY, PENDING OWNER REVIEW. Area names and descriptions are
   * merchandising language, and the descriptions below name a FIELD OF STUDY
   * rather than anything a product does. None of them may be rewritten into a
   * statement about an outcome.
   *
   * Nothing here renders until an area has at least one non-draft assignment,
   * so approving an area's products is also what puts its wording live.
   */
  discovery: {
    label: "Áreas de investigación",
    /** Eyebrow above the product name on a PDP. */
    productLabel: "Área de investigación",
    all: "Todo el catálogo",
    countLabel: "Compuestos",
    /**
     * EL ÁREA COMO ALCANCE (pase de identidad de áreas, 2026-10-05): lo que
     * una lista muestra al acotarse a un área — su signo, su nombre, cuánto
     * hay, y el paso entre catálogo e investigación.
     */
    scope: {
      products: "{n} compuestos en el catálogo",
      research: "{n} compuestos en el compendio",
      several: "{n} áreas",
      toProducts: "Productos del área",
      toResearch: "Investigación del área",
      productsOf: "Productos · {area}",
    },
    /**
     * VISTA PREVIA DE DISEÑO — solo en desarrollo.
     *
     * La ruta `…/area/<slug>/vista-previa` no existe en producción. Estas
     * cadenas nunca llegan a un cliente.
     */
    preview: {
      label: "Vista previa de diseño · Datos ficticios",
      body: "Contexto, investigación y documentación con datos de muestra para revisar el diseño. Esta página solo existe en desarrollo y nunca se publica.",
      back: "Ver la página real",
    },
    /**
     * INVESTIGACIÓN CONECTADA — solo existe cuando hay referencias públicas.
     *
     * Ya no hay texto para el caso vacío. Una sección que anuncia "ningún
     * compuesto cita referencias" es un marcador de ausencia; la página
     * simplemente no la muestra.
     */
    research: {
      title: "Investigación conectada",
      lede: "Las referencias que citan los compuestos de esta área y su contexto.",
      references: "Referencias",
      citingCompounds: "Compuestos que citan",
      hub: "Índice de NEOGEN Research",
      /** The sources folded after the first ones. */
      more: "Ver las {n} referencias restantes",
    },
    related: {
      title: "Áreas relacionadas",
      /* "{n} compuestos en común" */
      shared: "{n} en común",
    },
    /**
     * LA PÁGINA DE ÁREA — secciones después de la portada.
     *
     * Cada sección aparece solo cuando sus datos existen. Ningún texto de esta
     * sección dice que un compuesto sea popular, recomendado o más vendido: no
     * existe dato que lo respalde.
     */
    page: {
      context: {
        title: "Contexto del área",
        themes: "Temas de investigación",
        pathways: "Vías estudiadas",
      },
      compounds: {
        title: "Todos los compuestos",
      },
      evidence: {
        title: "Documentación en esta área",
        lede: "Cada documento cubre únicamente la presentación o el lote que examina. Un registro no se extiende al resto del área.",
        records: "Registros públicos",
        compounds: "Compuestos con registro",
        presentations: "Presentaciones con registro",
        caption: "Registros públicos de documentación de los compuestos de esta área",
        explorer: "Explorar la documentación",
      },
      continue: {
        title: "Seguir explorando",
        nextArea: "Siguiente área",
        catalogue: "Catálogo",
        catalogueName: "Todos los compuestos",
        research: "Investigación",
        researchName: "NEOGEN Research",
        researchMeta: "Índice de compuestos y áreas",
        materials: "Consumibles",
      },
    },
    /**
     * EACH AREA CARRIES TWO NAMES.
     *
     * `short` is the commercial one — one word, set large, the way a shop
     * names a department. `title` is the research framing, set small beside
     * it. Eight headings that all began "Investigación …" read as eight
     * versions of one category; the short name is what makes them eight
     * places.
     *
     * Both are class A: merchandising labels the owner decided. Neither says
     * anything about what a compound does, and the `body` line keeps the
     * "estudiados en el contexto de" framing that does the careful work.
     */
    areas: {
      metabolic: {
        short: "Metabolismo",
        title: "Investigación metabólica",
        body: "Compuestos estudiados en el contexto de la regulación metabólica.",
      },
      recovery: {
        short: "Recuperación",
        title: "Recuperación y reparación",
        body: "Compuestos estudiados en el contexto de la reparación tisular.",
      },
      longevity: {
        short: "Longevidad",
        title: "Longevidad y función celular",
        body: "Compuestos estudiados en el contexto del envejecimiento celular.",
      },
      growth: {
        short: "Desarrollo",
        title: "Desarrollo y rendimiento",
        body: "Compuestos estudiados en el contexto de las vías de crecimiento.",
      },
      skin: {
        short: "Piel",
        title: "Piel y estética",
        body: "Compuestos estudiados en el contexto de la matriz dérmica y el pigmento.",
      },
      neuro: {
        short: "Neuro",
        title: "Neurología y sueño",
        body: "Compuestos estudiados en el contexto de la función cognitiva y el sueño.",
      },
      hormonal: {
        short: "Hormonal",
        title: "Hormonal y reproductiva",
        body: "Compuestos estudiados en el contexto de la regulación hormonal.",
      },
      materials: {
        short: "Materiales",
        title: "Materiales de investigación",
        body: "Disolventes y consumibles para preparación y manejo en laboratorio.",
      },
    },
  },

  /**
   * PRODUCT TYPE — the factual axis.
   *
   * `compound` is the default and says only "a substance". Every other label
   * is a statement about what something is, and only renders where an owner
   * has confirmed it.
   */
  productTypes: {
    compound: "Compuesto",
    peptide: "Péptido",
    protein: "Proteína",
    "small-molecule": "Molécula pequeña",
    "vitamin-cofactor": "Vitamina / cofactor",
    "amino-acid-derivative": "Derivado de aminoácido",
    blend: "Mezcla",
    solvent: "Disolvente",
  },

  status: {
    /**
     * Neutral verification vocabulary.
     *
     * `pending` is the only honest state for a document that has not been
     * produced; `placeholder` marks a field whose value is not yet a business
     * fact. Neither may ever be paired with a positive assertion.
     */
    pending: "Pendiente de verificación",
    placeholder: "PLACEHOLDER",
  },

  track: {
    title: "Rastrear mi pedido",
    intro:
      "Escribe el número de tu pedido y el correo con el que lo hiciste. Verás en qué paso va y, cuando salga, su paquetería y número de rastreo.",
    notesLabel: "Sobre el rastreo",
    where:
      "Tu número de pedido empieza con NG- y aparece en la confirmación. Si recibiste un correo de tu pedido, su enlace abre el pedido completo sin escribir nada.",
    privacy:
      "Por tu privacidad, aquí solo se muestra el estado y el rastreo. La dirección completa aparece únicamente desde el enlace de tus correos o en el navegador donde hiciste el pedido.",
    help: "¿No encuentras tu número de pedido? Llámanos:",
    form: {
      order: { label: "Número de pedido", hint: "Por ejemplo, NG-MV0I9PJD-FQD." },
      email: { label: "Correo", hint: "El mismo que usaste al hacer el pedido." },
      submit: "Ver estado",
      pending: "Buscando…",
      errors: {
        terms_required: "Para ver tu pedido, primero acepta los Términos y condiciones.",
        invalid: "Revisa el número de pedido (empieza con NG-) y el correo.",
        no_match:
          "No encontramos un pedido con ese número y ese correo. Revisa los dos datos e inténtalo de nuevo.",
        rate_limited:
          "Demasiados intentos en poco tiempo. Espera unos minutos e inténtalo de nuevo.",
      },
    },
  },

  footer: {
    tagline: "Compuestos de investigación. Construidos sobre evidencia.",
    about: "Laboratorio de compuestos de investigación. Metodología orientada a la documentación.",
    contact: "Contacto",
    serviceArea: "Zona de servicio",
    national: "Nacional",
    columns: {
      products: "Productos",
      research: "Investigación",
      help: "Ayuda",
    },
    links: {
      compendium: "Compuestos",
      lines: "Líneas de investigación",
      glossary: "Glosario",
      start: "Empezar aquí",
      handling: "Manejo en laboratorio",
      allCompounds: "Todos los compuestos",
      documentation: "Cómo se documenta la calidad",
      peptides: "Qué es un péptido",
      notes: "Guías breves",
      faq: "Preguntas frecuentes",
      track: "Rastrear mi pedido",
    },
  },

  error: {
    notFoundTitle: "Página no encontrada",
    notFoundBody: "La página que buscas no existe o cambió de dirección.",
    genericTitle: "Algo salió mal",
    genericBody: "Ocurrió un error inesperado. Intenta de nuevo.",
    retry: "Reintentar",
    backHome: "Volver al inicio",
    loading: "Cargando…",
  },
} as const;

export default es;
