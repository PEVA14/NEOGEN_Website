import type { Dictionary } from "../types";

/**
 * English (en-US).
 *
 * Typed as `Dictionary`, which is derived from the Spanish source dictionary —
 * a missing or misspelled key is a type error, not a runtime surprise.
 */
const en: Dictionary = {
  meta: {
    siteName: "NEOGEN",
    tagline: "Living Laboratory",
    description:
      "Research compounds with technical documentation. Shipping included anywhere in Mexico and free bacteriostatic water with every product.",
    /**
     * Per-page description templates.
     *
     * Every page used to inherit `meta.description`, so 88 English URLs shipped
     * the same one-line summary — including all 83 product pages, which is the
     * text a search result shows and the strongest duplicate-content signal the
     * site was sending. `{name}`, `{classification}`, `{presentations}` and
     * `{count}` are filled from the registry, so every value is a fact the
     * catalogue already holds and none of them is a product claim.
     */
    descriptions: {
      product:
        "{name} — {classification}. Presentations: {presentations}. Shipping included anywhere in Mexico and free bacteriostatic water.",
      catalog:
        "{count} research compounds across four categories: metabolic, peptides, blends and solvents. NEOGEN Mexico catalogue.",
      researchReferences:
        "The full index of sources cited across NEOGEN: every reference with its identifiers and the compounds whose profile cites it.",
      qualityExplorer:
        "NEOGEN quality documentation, tied to the exact presentation and lot each document examines.",
      research:
        "NEOGEN compound index, research areas, and the model each presentation's quality is documented by.",
      about:
        "A Mexican brand of research compounds, and a library open to anyone who arrives with a question. Meet the team behind NEOGEN.",
      faq: "Shipping, documentation, payment and research use: frequently asked questions for NEOGEN Mexico.",
      articles:
        "NEOGEN notes on laboratory vocabulary, analytical documentation and the handling of lyophilised materials.",
      compendium:
        "Compendium of {count} research compounds: search by name, area or research line, with scientific records and their sources.",
      compound:
        "{name}: scientific record with {statements} statements and {references} numbered references. NEOGEN Research.",
      lines:
        "NEOGEN research lines: receptors, pathways and processes the literature studies, with the compounds each one examines.",
      line: "{name}: compounds studied in this research line, with the statement and source behind each one.",
      glossary:
        "NEOGEN glossary: {count} terms on structure, mechanism, studies, quality and materials, with the records that use them.",
      handling:
        "Laboratory handling of lyophilised materials: receipt, stability, common errors and storage. NEOGEN Research.",
      start:
        "Start here: what NEOGEN Research is, how it is organised, how to read a scientific record and how to weigh its documentation.",
      cart: "Your NEOGEN Mexico bag.",
      checkout: "NEOGEN Mexico payment process.",
    },
  },

  atlas: {
    name: "Atlas",
    eyebrow: "NEOGEN Atlas",
    title: "Your personal advisor",
    lede: "Tell Atlas what you're looking for, how you like to buy and how much you want to spend. It goes through the whole catalogue and tells you where to start, what else to consider, and why.",
    metaDescription:
      "NEOGEN Atlas: your personal advisor. Answer a few questions about your goals, experience and budget, and get a selection of NEOGEN products explained for you.",
    intro: {
      start: "Get started",
      duration: "About two minutes",
      boundary:
        "Atlas chooses from your goals, preferences and budget. It does not use health, weight or medication information, and it does not suggest amounts, methods of use or schedules.",
      sources:
        "Prices, presentations and documentation come straight from the catalogue. Atlas only writes the explanation.",
    },
    progress: "Step {n} of {total}",
    /* Chrome the RENDERER needs; every question's own words live in
       src/content/atlas/questionnaire.ts. */
    field: {
      optional: "Optional",
      selected: "{n} of {max} chosen",
      limit: "You've chosen {max}. Remove one to change it.",
      ranks: ["Priority 1", "Priority 2", "Priority 3"],
      search: "Search for a product",
      empty: "No product matches.",
      remove: "Remove {name}",
      counter: "{n} / {max}",
      meta: {
        products: "{n} products",
        compounds: "{n} compounds",
        compoundOne: "1 compound",
        from: "From",
      },
    },
    controls: {
      back: "Back",
      next: "Next",
      generate: "See my selection",
      restart: "Start over",
      edit: "Change answers",
    },
    generating: {
      title: "Preparing your selection",
      stages: [
        "Reading your answers",
        "Searching the whole catalogue",
        "Comparing prices, presentations and documentation",
        "Writing your selection",
      ],
      note: "Prices, presentations and documentation come from the catalogue; Atlas writes the explanation.",
    },
    error: {
      title: "We couldn't prepare your selection",
      body: "Something went wrong. Your answers are still here.",
      retry: "Try again",
      rateLimited: "You asked for several selections in a row. Wait a few minutes and try again.",
      invalid: "Some answers aren't valid. Check them and try again.",
    },
    result: {
      eyebrow: "Your selection",
      for: "For {name}",
      welcomeBack: "Good to see you again",
      modes: {
        ai: "Written by AI · checked against the catalogue",
        development: "Development composition · no AI configured",
        catalogue: "Catalogue selection · AI explanation unavailable",
      },
      stats: {
        start: "To start",
        more: "To consider",
        topics: "Topics",
        pool: "Products reviewed",
      },
      about: { title: "What we understood about you" },
      start: {
        title: "Start here",
        lede: "What we suggest first, in the presentation that best fits your answers.",
      },
      more: {
        title: "Also for you",
        lede: "Worth considering now or in your next order.",
      },
      supplies: { title: "Supplies", lede: "The supplies you asked to include." },
      product: {
        inMind: "You had this in mind",
        why: "Why",
        suggested: "We suggest",
        presentations: "Presentations",
        entry: "From",
        documented: "Public documentation",
        undocumented: "No public documentation yet",
        fits: "Fits your budget",
        over: "Over your budget",
        signature: "Signature",
        overlap: "Spans your topics",
        topics: "Topics",
        research: "What it does",
        studied: "What has been studied",
        source: "{n} published source",
        sources: "{n} published sources",
        open: "View product",
        addAll: "Add “Start here” to the bag",
        addedAll: "Added to the bag",
      },
      map: {
        title: "How it connects",
        lede: "Your topics and the products in your selection. Each line joins a product to a topic it sits in.",
        label: "Map of your topics and the products in your selection",
        column: "Products",
        legend: { start: "Start here", more: "Also for you", bridges: "Spans your topics" },
      },
      topics: {
        title: "Your topics",
        count: "{n} products",
        from: "From",
        open: "View topic",
      },
      budget: {
        title: "Your budget",
        open: "No cap: we don't rule anything out on price.",
        cap: "Your cap",
        start: "Start here",
        all: "Whole selection",
        fits: "Within your budget",
        over: "Over your budget",
        unknown: "No published price",
        method:
          "The sum of each product's suggested presentation, at catalogue prices. Shipping included.",
      },
      detail: { show: "Show the map and your topics", hide: "Hide the map and your topics" },
      next: { title: "Next steps" },
      tips: { title: "Tips for your order" },
      documentation: {
        title: "Documentation",
        none: "There is no public documentation for the products in your selection yet. When there is, it will appear tied to the exact presentation it examines.",
        some: "{n} public records linked to the products in your selection.",
        model: "How we document each product",
        explorer: "Explore the documentation",
        references: "Public references",
      },
      ledger: {
        title: "How Atlas used your answers",
        lede: "Every answer, and what Atlas did with it. Anything not used to choose products never leaves your device.",
        question: "Question",
        answer: "Your answer",
        used: "Used to",
        skipped: "Not answered",
        notUsed: "Not used",
        noteGiven: "Note included",
        yes: "Yes",
        no: "No",
        uses: {
          "candidate-selection": "Choose and order products",
          retrieval: "Choose which research to show you",
          "ai-context": "Explain the selection to you",
          recap: "Show it back to you",
          presentation: "Shape this page",
        },
        withheld: {
          health:
            "Health and medication: Atlas does not choose products from this, and it never leaves your device.",
          body: "Body data: Atlas does not choose products from this, and it never leaves your device.",
          lifestyle:
            "Habits: Atlas does not choose products from this, and it never leaves your device.",
          administration:
            "How and for how long something would be used: Atlas gives no instructions for use. It never leaves your device.",
          outcome:
            "Personal outcome: Atlas does not match products to personal outcomes. It never leaves your device.",
          "use-history":
            "Use history: Atlas does not choose products from this, and it never leaves your device.",
          unclassified: "Not assigned a use yet, so it never leaves your device.",
          goal: "The current policy does not use this answer to choose products. It never leaves your device.",
          experience:
            "The current policy does not use this answer to choose products. It never leaves your device.",
          context: "The current policy does not use this answer. It never leaves your device.",
          commerce: "The current policy does not use this preference. It never leaves your device.",
          identity: "Used on this page only.",
          "health-note":
            "Your note included health topics, so it was discarded in full before your selection was prepared. Your other answers were handled as this table shows.",
          "name-private": "Used on this page only; never sent to the AI.",
        },
      },
      reasons: {
        "named-by-visitor": "You named it",
        "policy-pin": "Included by Atlas policy",
        "area-match": "In {ref}",
        "function-match": "Tagged with {ref}",
        "spans-areas": "Spans several of your topics",
        signature: "Signature line",
        documented: "Publicly documented",
        referenced: "Published sources",
        value: "Accessible entry price",
        "within-budget": "Within your budget",
        "over-budget": "Over your budget",
        unavailable: "Unavailable for now",
        "catalogue-wide": "Catalogue highlight",
      },
      empty: {
        title: "No products found",
        body: "There are no products in your topics in this format. Remove the format filter or choose other topics.",
      },
      healthNotice:
        "Your note mentioned personal or health topics. Atlas does not assess health or medication and did not take it into account. Any decision about your health belongs with a health professional.",
      screenedNotice:
        "Your note included health information, so it was discarded before your selection was prepared. Your other answers were handled as usual.",
      disclaimer:
        "Atlas helps you choose within NEOGEN's catalogue based on your goals, preferences and budget. It is not medical advice: it does not assess your health and does not suggest amounts, methods of use or schedules.",
    },
    destinations: {
      catalogue: "Full catalogue",
      "research-index": "Product index",
      "quality-model": "How we document",
      explorer: "Documentation explorer",
    },
    compose: {
      and: "and",
      headline: {
        "first-order": "Your first order, starting with {topic}",
        compare: "Your options in {topic}, side by side",
        deepen: "{topic} in depth: where to start",
        "cover-topics": "{topics} in a single order",
        browse: "A tour of {topics}",
      },
      headlineArea: "Your selection in {topic}",
      headlineCatalogue: "A selection from the NEOGEN catalogue",
      summary:
        "Start with {start}. After that, consider {more} more products. We chose them for {reasons}.",
      summaryNoMore: "Start with {start}. We chose it for {reasons}.",
      reasons: {
        topics: "the catalogue topic that matches your goal",
        catalogue: "the signature line and the documentation available",
        inMind: "the products you already had in mind",
        budget: "your budget",
        priorities: {
          documentation: "the documentation available",
          price: "price",
          signature: "your interest in the signature line",
          overlap: "covering several of your topics",
        },
      },
      aboutYou: {
        topics: "we started from {topics}, the catalogue topic that matches your goal.",
        catalogue:
          "your goal doesn't match a single catalogue topic, so we started from the whole catalogue.",
        experience: "{experience}.",
        intent: "you want to {intent}.",
        budget: "you're looking for options {budget}, {horizon}.",
      },
      experience: {
        new: "this is your first time with products like these",
        some: "you've bought products like these before",
        experienced: "you're very experienced with products like these",
      },
      intent: {
        "first-order": "place your first order",
        compare: "compare options before deciding",
        deepen: "go deep on one topic",
        "cover-topics": "cover several topics in one order",
        browse: "explore the catalogue at your own pace",
      },
      budgetOpen: "without a budget cap",
      budgetSet: "within a set budget",
      horizon: {
        "one-order": "to buy in a single order",
        "over-time": "to buy bit by bit",
      },
      why: {
        inMind: "You had it in mind.",
        policy: "Atlas policy includes it.",
        catalogue: "It's one of the catalogue's highlights.",
        primary: "It's in {topic}, your main topic.",
        secondary: "It's in {topic}, another of your topics.",
        outside: "You picked it even though it sits outside your topics.",
        overlap: "It sits in {topics}, so it covers more than one of your topics.",
        signature: "It's part of NEOGEN's signature line.",
        documented: "It has public documentation.",
        undocumented: "It has no public documentation yet.",
        value: "Its entry price is among the most accessible in your topics.",
        fits: "It fits your budget.",
        over: "It's above your budget; keep it in mind for later.",
        size: {
          smallest: "We're showing its smallest presentation.",
          largest: "We're showing its largest presentation within your budget.",
        },
        supply: "One of the supplies you asked to include.",
      },
      topic: "{topic} has {count} products in the catalogue.",
      topicPicked: "{count} are in your selection.",
      path: {
        area: "See every product in {label}, with its presentations.",
        product: "Open {label} to see all its presentations and prices.",
        catalogue: "Compare against the full catalogue and its filters.",
        "research-index": "Look up any product in the NEOGEN Research index.",
        "quality-model": "See how each document is tied to the presentation it examines.",
        explorer: "Explore the public documentation available.",
      },
      tips: {
        new: "Open each product's page before deciding: it shows every presentation and price.",
        compare:
          "Compare the product pages side by side: presentations, entry price and documentation.",
        overTime: "Start with “Start here” and keep the rest for your next orders.",
        soon: "Check availability on each product page before ordering.",
        documentation: "See how we document each product to know what backs each presentation.",
        price: "Compare the price of each presentation on its page before choosing.",
      },
    },
  },

  a11y: {
    skipToContent: "Skip to main content",
    mainNavigation: "Main navigation",
    footerNavigation: "Footer navigation",
    languageSwitcher: "Change language",
    currentLanguage: "Current language",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    breadcrumb: "Breadcrumb",
  },

  announcement: {
    close: "Close the announcement",
    newTab: "opens in another tab",
    effectsOff: "Turn the effects off",
    effectsOn: "Show the effects",
  },

  notices: {
    label: "Shop notices",
    close: "Close the notices",
    shipping: { title: "Shipping included", text: "Anywhere in Mexico" },
    gift: { title: "Free water", text: "Bacteriostatic, with every product" },
    range: {
      title: "{compounds} compounds",
      text: "{presentations} presentations to choose from",
    },
    popular: { title: "Among the 5 most ordered", text: "{name}, last 30 days" },
    month: {
      exactly: "{n} orders",
      more: "More than {n} orders",
      text: "{name}, last 30 days",
    },
    recent: {
      title: "Recent order",
      now: "{name}, less than an hour ago",
      hour: "{name}, 1 hour ago",
      hours: "{name}, {n} hours ago",
      day: "{name}, a day ago",
    },
  },

  nav: {
    home: "Home",
    products: "Products",
    research: "Research",
    peptides: "Peptides",
    faq: "FAQ",
    atlas: "Atlas",
    cart: "Cart",
    checkout: "Checkout",
    /** Brand label. SYSTEM STATUS V1: BAG, not Cart. The route stays /carrito. */
    bag: "BAG",
    about: "About",
  },

  /** "About NEOGEN": translated from the owner's Spanish text (2 January 2027). */
  about: {
    eyebrow: "About NEOGEN",
    title: "One more chair",
    first:
      "It's your first day in a laboratory. Everyone seems to understand what's on the screen. You've spent ten minutes trying to make out the same three letters.",
    ask: "Ask",
    second:
      "At last you work up the courage to ask. Someone pulls up a chair, turns the screen towards you and says",
    quote: "“Come on, let's look at it together.”",
    openingAlt:
      "A sunlit room. On a stone desk, a screen with the letters G, H and K, and two laboratory chairs: one white and one blue.",
    letters: [
      { letter: "G", name: "Glycine" },
      { letter: "H", name: "Histidine" },
      { letter: "K", name: "Lysine" },
    ],
    forget: "In time you may forget what those three letters meant.",
    remember:
      "It's harder to forget the person who made you feel there was a place for you there too.",
    idea: "That idea is why we created NEOGEN.",
    who: "We are a Mexican brand of research compounds. We have been in the market for 4 years and have a team of experts.",
    asking: "While putting the catalogue together, we asked ourselves a very simple question.",
    question: "What can we offer someone who gets this far with no intention of buying anything?",
    library: {
      lead: "That is how our research library was born.",
      start: "A space where you can begin with something as simple as ",
      guide: "understanding what a peptide is",
      or: " or ",
      studies: "go deeper into the studies on a compound",
      where: ". Where ",
      unknown: "recognising what we still don't know",
      end: " matters as much as sharing what we do.",
    },
    believe: "We believe",
    beliefs: [
      "that curiosity deserves an answer,",
      "that trust is built on transparency",
      "and that knowledge takes on a special value when it is shared.",
    ],
    answer:
      "If one day you leave here with an answer you can explain to someone else, we will be very glad.",
    yours: "Especially if this time you are the one pulling up the chair.",
    signature: "The NEOGEN team",
    bring: "Pull up the chair",
    closingAlt:
      "The same room late in the afternoon. The screen shows another three letters, K, P and V, and the blue chair is apart again.",
  },

  siteSearch: {
    trigger: "Search NEOGEN",
    title: "Search NEOGEN",
    label: "Name, presentation or topic",
    placeholder: "Name or presentation",
    hint: "For example, TB-500, BPC-157 10 mg or GHK-Cu. With or without hyphens, spaces and accents.",
    clear: "Clear",
    close: "Close search",
    loading: "Searching…",
    failed: "The search could not be loaded. Check your connection.",
    retry: "Try again",
    products: "Products",
    topics: "Research and documents",
    productOne: "1 product",
    productMany: "{n} products",
    topicOne: "1 thing to read",
    topicMany: "{n} things to read",
    and: " and ",
    none: "Nothing matches “{q}”.",
    noProducts: "No product matches.",
    closeTo: "Did you mean:",
    edit: "Edit the search",
    catalog: "Open the catalogue",
    all: "See all {n} products in the catalogue",
    more: "See {n} more",
    from: "From {price}",
    mixed: "Varies by presentation",
    kinds: {
      compound: "Scientific record",
      guide: "Guide",
      line: "Research line",
      word: "Glossary",
      page: "Document",
    },
  },

  home: {
    hero: {
      eyebrow: "NEOGEN — Living Laboratory",
      title: "NEOGEN",
      lede: "Research compounds built around evidence.",
      cta: "Explore products",
      scrollCue: "Scroll",
      meta: ["Mexico", "Research compounds"],
      vialAlt: "NEOGEN glass vial with a RETA label, tilted against a dark background.",
      loadingLabel: "Loading model",
      staticLabel: "Static view",
    },

    hub: {
      index: "01",
      label: "Index",
      title: "Where to start",
      lede: "The full catalog, the areas it is organised by, the three flagship worlds, and the model every presentation is documented under.",
      counts: {
        products: "Compounds",
        presentations: "Presentations",
        areas: "Areas",
        worlds: "Worlds",
      },
      previewLabel: "Preview",
      rows: {
        catalog: {
          name: "Catalog",
          descriptor: "Every compound with its presentation ladder and its price.",
          action: "See the catalog",
        },
        areas: {
          name: "Areas",
          descriptor: "Eight ways into the catalog, by the ground being studied.",
          action: "See the areas",
        },
        worlds: {
          name: "Worlds",
          descriptor:
            "RETA, GLOW and GHK-Cu: the three compounds with an environment of their own.",
          action: "See the flagships",
        },
        research: {
          name: "Research",
          descriptor: "The compound index, the areas, and the public references.",
          // Shortened from "Go to NEOGEN Research" — see the Spanish note: the
          // long label collided with the row's mark on narrower desktops.
          action: "NEOGEN Research",
        },
        quality: {
          name: "Quality",
          descriptor: "How a document is tied to the exact presentation it examines.",
          action: "See the model",
        },
      },
      research: {
        index: "Compound index",
        areas: "Research areas",
        model: "Evidence model",
      },
      quality: {
        points: [
          "An analysis names the exact presentation it examined.",
          "A lot certificate covers that lot and no other.",
          "Where no document exists, no seal appears in its place.",
        ],
        explorer: "Explore the documentation",
      },
      keys: "Each destination is a link; focusing one shows its preview.",
      atlas: {
        label: "New",
        title: "Your personal advisor",
        body: "Tell Atlas what you're looking for, how you buy and how much you want to spend. It goes through the whole catalogue and tells you where to start, and why.",
        action: "Start with Atlas",
      },
    },

    evolution: {
      index: "02",
      label: "NEOGEN",
      title: "Creative evolution",
      lede: "A new environment for molecular research. Precision compounds, documented evidence, premium presentation.",
      points: [
        {
          title: "Scientific",
          body: "Compounds described according to documented molecular structures. Chemical realities presented without marketing inflation or generic visual noise.",
        },
        {
          title: "Precise",
          body: "Amount per vial, and composition where the source states it. Nothing is inferred from a name.",
        },
        {
          title: "Documented",
          body: "Documentation attaches to the exact presentation and lot it examines. Where no document exists, no seal appears in its place.",
        },
      ],
    },

    reta: {
      cta: "View RETA",
      /*
       * RETA ON THE HOMEPAGE — labelled facts, not poetry.
       *
       * Every block says one checkable thing: what it is, how it is sold, what
       * the packaging is and what gets published. Figures (area,
       * presentations, prices, vials) are read from the registry. Nothing
       * describes mechanisms, effects, purity or lots (CLAUDE.md,
       * CONVENTIONS §8).
       */
      eyebrow: "Signature compound · Precision",
      title: "RETA",
      subtitle: "Retatrutide Research",
      lede: "The first of NEOGEN's three signature compounds, shown in its own environment.",
      /** The world's line: the product page uses it too. */
      statement: "The environment becomes precision.",
      facts: {
        what: {
          label: "What it is",
          title: "Retatrutide, for research",
          body: "A research compound in the {area} area, sold by the vial.",
          bodyNoPack: "A research compound in the {area} area.",
        },
        packaging: {
          label: "The packaging",
          title: "Clear glass, aluminium seal",
          body: "Transparent glass, a satin aluminium seal and a technical label carrying the compound's name.",
        },
        presentations: {
          label: "Presentations",
          title: "{n} strengths, each with its own price",
        },
        documentation: {
          label: "Documentation",
          title: "Certificates on request",
          body: "Certificates and validation documentation are available on request after purchase. The site shows no seal or purity figure in their place.",
        },
      },
      vialAlt: "NEOGEN glass vial labelled RETA, tilted in a dark environment with blue light.",
      loadingLabel: "Loading model",
      staticLabel: "Static view",
    },

    catalog: {
      index: "03",
      label: "Discovery",
      title: "Explore the catalogue",
      action: "All products",
      categories: [
        {
          index: "01",
          title: "Peptides",
          body: "Research-grade peptide chains.",
          link: "Explore catalogue",
        },
        {
          index: "02",
          title: "Compounds",
          body: "Isolated chemical agents, raw material precursors and analytical laboratory standards.",
          link: "Explore catalogue",
        },
        {
          index: "03",
          title: "Materials",
          body: "Solvents and laboratory consumables.",
          link: "Explore catalogue",
        },
      ],
    },

    glow: {
      /*
       * GLOW ON THE HOMEPAGE — the light, split into what it contains.
       *
       * GLOW is a blend, and that is the first thing to say. Composition,
       * milligrams, proportions, pack and prices come from the registry.
       * Nothing describes effects or uses.
       */
      eyebrow: "Signature compound · Luminous",
      title: "GLOW",
      /** The world's line: the product page uses it too. */
      statement: "The environment becomes light.",
      lede: "{n} peptides in a single {total} mg vial.",
      blend: {
        label: "The blend",
        share: "{pct}% of the blend",
        alone: "Also sold alone",
        from: "From",
      },
      presentation: {
        label: "The presentation",
        pack: "{strength} · {n} vial",
        perVial: "{price} per vial",
      },
      cta: "View GLOW",
    },

    /** See the Spanish source for why the three-row register was replaced. */
    research: {
      index: "04",
      label: "Research",
      title: "NEOGEN Research",
      action: "Go to research",
      lede: "The compound index, the areas they are studied in, and the model their quality is documented by.",
      railLabel: "Catalogue compounds",
      tailLabel: "Published compounds",
      tailAction: "See the full catalogue",
    },

    quality: {
      index: "05",
      label: "Quality",
      title: "Evidence, not seals",
      lede: "Every quality status on NEOGEN comes from a document you can open, tied to the exact presentation it examines.",
      action: "How it is documented",
    },

    ghkcu: {
      /*
       * GHK-Cu ON THE HOMEPAGE — its record, in layers.
       *
       * Material is weight and surface; here the weight is literal: two
       * presentations drawn to scale. Presentations, prices, areas, the blend
       * that contains it and the references come from the registry. Nothing
       * describes effects or uses.
       */
      eyebrow: "Signature compound · Material",
      title: "GHK-Cu",
      /** The world's line: the product page uses it too. */
      statement: "The environment becomes material.",
      lede: "A research compound in {n} presentations: {list}.",
      strata: {
        presentations: {
          label: "Presentations",
          pack: "{n} vial",
          perVial: "{price} per vial",
        },
        areas: { label: "Areas" },
        usedIn: { label: "Also in", body: "{mg} mg in every {total} mg vial" },
        research: {
          label: "Research",
          body: "Sourced profile · {n} references",
          action: "Read the profile",
        },
      },
      cta: "View GHK-Cu",
    },

    ticker: {
      label: "Full catalog",
      from: "From",
      pause: "Pause the moving catalog",
      play: "Resume the moving catalog",
    },

    shelf: {
      index: "02",
      label: "Catalogue",
      title: "{n} compounds, one catalogue",
      lede: "One entry compound per area, with its presentation ladder and its price.",
      action: "View the full catalogue",
      areasLabel: "Shop by area",
    },

    science: {
      index: "03",
      label: "Evidence",
      title: "Every profile, with its source",
      lede: "NEOGEN's compound profiles cite published literature: authors, journal, DOI. Nothing is stated without a reference that can be opened.",
      profiles: "Sourced profiles",
      references: "Public references",
      areas: "Research areas",
      action: "Go to NEOGEN Research",
      referencesAction: "View the references",
      structure: {
        hint: "Each mark is one of them. Point at one — or slide along its row — to see what it connects to.",
        scrubProfiles: "Scan the profiles",
        scrubReferences: "Scan the references",
        scrubAreas: "Scan the areas",
        refs: "{n} references",
        refsOne: "1 reference",
        areas: "{n} areas",
        areasOne: "1 area",
        cited: "Cited in {n} profiles",
        citedOne: "Cited in 1 profile",
        profiles: "{n} profiles",
        profilesOne: "1 profile",
      },
    },

    /**
     * V1 HOMEPAGE — the store opening up after the brand introduction.
     * Every figure in these strings is filled from the registry; nothing here
     * states a claim, a promise or a popularity signal.
     */
    line: {
      title: "From the",
      emphasis: "catalogue",
      action: "See all {n} compounds",
      swipe: "Swipe to see all six",
    },
    gateway: {
      index: "01",
      label: "Explore",
      title: "Explore NEOGEN",
      lede: "Compounds, areas and research. Choose where to begin.",
      aside: "Science. Products. Catalogue.",
      products: {
        name: "Products",
        body: "The full catalogue, every compound with its presentation ladder and its price.",
        facts: "{products} compounds · {presentations} presentations",
        from: "From",
      },
      research: {
        name: "Research",
        body: "Compound profiles with published sources, organised by area.",
        profiles: "Sourced profiles",
        references: "References",
        areas: "Areas",
        latest: "Latest references",
      },
      areas: {
        name: "By area",
        body: "{n} ways into the catalogue.",
        all: "See the areas",
        count: "{n} compounds",
      },
      search: {
        name: "Search",
        label: "Search for a compound",
        placeholder: "e.g. BPC157, 10 mg",
        submit: "Search",
        try: "Try",
        byStrength: "By strength",
        index: "{products} compounds · {presentations} presentations indexed",
      },
      worlds: {
        name: "Signature",
        body: "Three compounds, three environments.",
      },
      quality: {
        name: "Quality",
        body: "Public documentation per presentation.",
      },
    },
    worlds: {
      index: "04",
      label: "Signature",
      title: "Three worlds",
      lede: "Three compounds with their own environment, and a broader collection behind them.",
      action: "Full catalogue",
      taglines: {
        reta: "The environment becomes precision.",
        glow: "The environment becomes light.",
        "ghk-cu": "The environment becomes material.",
      },
      view: "View {name}",
    },
    collection: {
      index: "05",
      label: "Collection",
      title: "{n} compounds. {areas} areas.",
      action: "View the whole catalogue",
      count: "{n} compounds",
    },
    explorer: {
      index: "02",
      label: "Areas",
      title: "Explore by area",
      tabsLabel: "Catalogue areas",
      count: "{n} compounds",
      from: "From",
      enter: "View the area",
      all: "All {n} compounds in the area",
    },
    closing: {
      index: "06",
      label: "Catalogue",
      title: "The whole catalogue",
      lede: "{products} compounds and {presentations} presentations, each with its price. By area, A to Z.",
      count: "{n} compounds",
      more: "All {n} in {area}",
      facts: "{products} compounds · {presentations} presentations · {areas} areas",
      action: "View the full catalogue",
      search: "Search for a compound",
    },
    products: {
      index: "01",
      label: "Flagship",
      title: "Flagship compounds",
      action: "Full catalogue",
      cta: "View product",
      mediaLabel: "Image pending",
      worldLabels: {
        reta: "Precision",
        glow: "Luminous",
        "ghk-cu": "Material",
      },
    },
  },

  pdp: {
    /*
     * Names the FRAME, not the product. It used to read "Product media —
     * RETA" and was passed to every product page, so eighty compounds carried
     * another product's name under their own image.
     */
    inspectionLabel: "Product media",
    /** Notes that the media responds to the cursor. Desktop pointers only. */
    gallery: {
      label: "Images of {name}",
      views: {
        live: "3D",
        front: "Front",
        angle: "Angle",
        label: "Label",
        closure: "Closure",
        included: "Included",
      },
      captions: {
        live: "{name}, {strength}. Turn it with your cursor or finger.",
        front: "{name} vial, {strength}",
        angle: "{name} vial, {strength}, seen from above",
        label: "Label of the {strength} presentation",
        closure: "Blue cap and aluminium collar",
        included: "What you receive with each vial. Sizes not to scale.",
      },
      note: "3D renders of the packaging. The physical product may vary.",
      powder: "Ships as powder. The pictures show it as liquid.",
      otherContainer:
        "3D renders of the 3 ml vial: this presentation ships in a different container.",
      zoom: "Enlarge",
      close: "Close",
      previous: "Previous",
      next: "Next",
      magnify: "Zoom in",
      reduce: "Zoom out",
    },
    commerce: {
      trailLabel: "Place in the catalogue",
      trail: "Products",
      variantLabel: "Presentation",
      quantityLabel: "Quantity",
      priceLabel: "Price",
      totalLabel: "Total",
      perVial: "per vial",
      tax: "IVA included",
      /** Beside the price at the top of the page on a phone. */
      currencyTax: "MXN, IVA included",
      noPrice: "No published price",
      documentation: "View quality and documentation",
      vial: "Vial",
      vials: "Vials",
      gift: "free",
      giftValue: "Sold separately for {price}.",
      estimate: "{zone}: {priority} business day. Rest of Mexico: up to {national} business days.",
      shippingLink: "View shipping",
    },
    specifications: {
      title: "Presentations and specifications",
      compound: "Compound",
      alias: "Also called",
      /*
       * "Classification", not "Category". The value is the catalogue bucket a
       * compound is filed under — one of four — and labelling it "Category"
       * inside a technical specification table read as a claim about what the
       * substance IS. Several compounds filed under "Peptides" are not
       * peptides.
       */
      classification: "Catalogue classification",
      composition: "Composition",
      packaging: "Container",
      packagingValue: "Glass vial with a blue cap and aluminium collar",
      labelled: "Condition of use",
      table: {
        caption: "{name} presentations and prices",
        presentation: "Presentation",
        contents: "Each purchase contains",
        price: "Price per vial",
        availability: "Availability",
        noPrice: "No published price",
        choose: "Choose",
        chosen: "Chosen",
      },
      contents: "{n} vial",
      contentsGift: "{n} vial + free {size} {gift}",
      priceNote: "Prices in MXN, IVA included.",
    },
    shipping: {
      title: "Shipping",
      coverage: { term: "Coverage", value: "We ship anywhere in Mexico." },
      cost: { term: "Cost", value: "Included on every order, with no minimum." },
      time: {
        term: "Estimated time",
        priority: "{zone}: {days} business day.",
        madeToOrder: "Made to order: about {weeks} weeks.",
        standard: "Rest of the country: up to {days} business days.",
      },
      faster: {
        term: "Need it sooner?",
        value:
          "Choose priority shipping at checkout, where available for your address, and pay only the difference.",
      },
      track: "Track my order",
    },
    research: {
      label: "Research",
      qualifier: "References and areas",
      title: "Related research",
      lede: "The references this page cites, and the areas to continue reading in.",
      routes: "Continue by area",
      /* The profile's three ways out into NEOGEN Research: the area (the
         catalogue), the research line (why it is studied) and the vocabulary. */
      lines: "Research lines",
      terms: "Glossary terms",
      continueReading: "Continue reading",
      hub: "NEOGEN Research index",
      record: "Read the full scientific record",
    },
    quality: {
      label: "Quality",
      qualifier: "Evidence per presentation",
      title: "Quality and documentation",
      alt: "NEOGEN vial on a stack of sheets of paper.",
    },
    overview: {
      label: "Scientific summary",
      qualifier: "Sourced",
      title: "Scientific summary",
      depth: "{shown} of {total} sourced statements",
      full: "The scientific record holds {statements}, {references} and {lines}.",
      read: "Read the full scientific record",
      researchContext: "Research context",
      areas: "Areas of investigation",
      mechanism: "Mechanism and pathways",
      technical: "Technical notes",
      keyReferences: "Key references",
    },
    interlude: {
      presentations: "Presentations",
      range: "Range",
      area: "Area",
    },
    media: {
      alternate: "View",
      detail: "Detail",
      packaging: "Packaging",
    },
    /**
     * CROSS-SELL — laboratory consumables, listed as adjacent products.
     *
     * Deliberately verb-free. Naming a solvent next to a compound is a
     * merchandising adjacency, not an instruction: nothing here says what to
     * do with either, and no reconstitution or administration language may
     * ever be added to this section.
     */
    shop: {
      label: "Shop",
      qualifier: "Flagship compounds",
      title: "Other flagship products",
      lede: "With every presentation and price.",
      tabsLabel: "Flagship compounds",
      composition: "Composition",
      presentation: "Presentation",
      presentations: "{n} in catalog",
      unit: "{price} per vial · pack of {n}",
      add: "Add to bag",
      added: "Added",
      view: "View product",
    },
    materials: {
      index: "06",
      label: "Materials",
      qualifier: "Laboratory consumables",
      title: "Research materials",
      action: "View materials",
    },
    related: {
      title: "More in {area}",
      /* Two of 85 have no approved area. */
      noArea: "In the catalogue",
      lede: "Sharing an area does not imply similar effects, combination or substitution.",
      all: "All {n} compounds in the area",
      action: "Full catalogue",
    },
  },

  products: {
    title: "Catalog",
    detailTitle: "Product record",
    card: {
      open: "Show details for {name}",
      close: "Hide details for {name}",
      presentations: "Presentations",
      composition: "Composition",
      choose: "{name} presentation",
      pack: "{n} vial",
      perVial: "{price} per vial",
    },
    catalog: {
      index: "01",
      label: "Catalog",
      qualifier: "Research compounds",
      title: "Compounds",
      lede: "Each compound is presented with its material record and its technical documentation.",
      searchLabel: "Search",
      searchPlaceholder: "Name, class or strength",
      searchClear: "Clear search",
      filterLabel: "Compound",
      filterAll: "All",
      categoryLabels: {
        metabolic: "Metabolic",
        peptides: "Peptides",
        blends: "Blends",
        solvents: "Solvents",
      },
      sortLabel: "Sort",
      sortIndex: "Index",
      sortName: "Name",
      viewLabel: "View",
      viewGrid: "Grid",
      viewIndex: "Register",
      countLabel: "Showing",
      sortPriceAsc: "Price ↑",
      sortPriceDesc: "Price ↓",
      sortNameDesc: "Name Z–A",
      sortPresentations: "Most presentations",
      facets: {
        hide: "Hide filters",
        show: "Show filters",
        heading: "Filter",
        area: "Area",
        alsoIn: "Also in",
        category: "Classification",
        type: "Product type",
        format: "Format",
        vials: "Vials per pack",
        availability: "Availability",
        price: "Price from",
        priceMin: "Minimum",
        priceMax: "Maximum",
        selection: "Selection",
        flagship: "Flagship compounds only",
        documented: "With public documentation",
        photographed: "With photography",
        formats: {
          solid: "Solid (mg)",
          solution: "Solution (mg/ml)",
          volume: "Volume (ml)",
          iu: "Units (IU)",
          blend: "Blend",
        },
        vialsValue: "{n} vial",
        active: "Active filters",
        remove: "Remove filter",
        clearAll: "Clear filters",
        showResults: "Show {n} results",
        showResult: "Show 1 result",
      },
      typeLabel: "Type",
      filtersLabel: "Filters",
      filtersApplied: "active",
      filterApplied: "active",
      /** Qualifier before a "from" price on a card. */
      from: "From",
      empty: "No compound matches the applied filters.",
      /** A search alone found nothing: say what was searched, and what works. */
      emptySearch: "No compound matches “{q}”. Search by name or by strength, such as “10 mg”.",
      closeTo: "Did you mean:",
      clearSearch: "Clear search",
      clear: "Clear filters",
      /** THE STOREFRONT — /productos as NEOGEN's primary store (2026-09-18). */
      store: {
        eyebrow: "NEOGEN · Store",
        stats: "{products} compounds · {presentations} presentations · {areas} areas",
        searchLabel: "Search the catalogue",
        searchPlaceholder: "Name or strength",
        searchSubmit: "Search",
        browseAll: "Browse the whole catalogue",
        rowAlt: "Nine NEOGEN vials in a row on black; at the front, Retatrutide 60 mg.",
        areas: {
          index: "02",
          label: "Areas",
          title: "Shop by area",
          count: "{n} compounds",
          all: "View all compounds",
          open: "Open the {area} page",
        },
        collection: {
          index: "03",
          label: "Collection",
          title: "The whole catalogue",
        },
        more: {
          show: "Show {n} more",
          showing: "{shown} of {total}",
        },
      },
      matrix: {
        caption: "Presentations and prices of the listed compounds",
        othersCaption: "Presentations in other units",
        others: "Other units",
        compound: "Compound",
        from: "From",
        unitLabel: "Price",
        perPack: "Per pack",
        perVial: "Per vial",
        packNote: "Packs of {n} vials",
        step: "Presentation {n}",
      },
    },
    sections: {
      experience: "Experience",
      commerce: "Purchase",
      specifications: "Specifications",
      documentation: "Documentation",
      research: "Research",
      related: "Related products",
    },
  },

  research: {
    title: "NEOGEN Research",
    /** Research-local navigation (architecture pass, 2026-10-05). */
    nav: {
      label: "Research",
      menu: "Research sections",
      home: "Overview",
      compounds: "Compounds",
      start: "Start here",
      deeper: "Go deeper",
      search: "Find a compound",
      searchPlaceholder: "Name, alias or presentation",
      submit: "Search",
      back: "Back to {name}",
      items: {
        lines: {
          title: "Research lines",
          body: "Receptors, pathways and processes the literature studies",
        },
        map: { title: "Map: compounds by line", body: "Every statement, in its line" },
        references: { title: "References", body: "Every source, by year" },
        glossary: { title: "Glossary", body: "The records' terms, defined" },
        quality: { title: "How quality is documented", body: "Documents by presentation and lot" },
        handling: { title: "Laboratory handling", body: "Receipt, logging and stability" },
        guides: { title: "Short guides", body: "Vocabulary and documentation, without jargon" },
      },
    },
    articleTitle: "Article",
    /* The reference index page: /investigacion/referencias */
    references: {
      index: "01",
      label: "References",
      qualifier: "Full index",
      title: "Reference index",
      lede: "Every source behind a statement on a compound's page, grouped by year. Each one lists the compounds that cite it.",
      countLabel: "References",
      compoundsLabel: "Compounds citing",
      citedBy: "Cited by",
      backToHub: "Back to NEOGEN Research",
      years: "Jump to year",
    },
    /* THE ARTICLE "What is a peptide?" (design D, 2027-01-01). The body is the
       approved guide (`content/editorial`); here are the opening steps and the
       figures. No text says more than the guide and the glossary do. */
    article: {
      label: "Build a peptide, step by step",
      turn: "Drag to turn it. It is a schematic.",
      steps: {
        one: {
          lead: "Start with one piece.",
          text: "This stands for an amino acid: a small molecule. Twenty different ones are the pieces that peptides and proteins are built from.",
          next: "Add two pieces",
        },
        three: {
          title: "Three, in order.",
          lead: "Glycine, histidine, lysine",
          text: "Joined one after another they are already a peptide, and it has a name: GHK.",
          next: "Change the first one",
        },
        changed: {
          title: "Change the first one.",
          lead: "Alanine, histidine, lysine",
          text: "It is another molecule, with another name: AHK. The order of the pieces is a peptide's identity.",
          next: "Add more",
        },
        more: {
          title: "Keep adding.",
          lead: "",
          text: "With a few dozen pieces it is still a peptide. It is short enough to be produced reproducibly in a laboratory.",
          next: "Go to hundreds",
        },
        protein: {
          title: "With hundreds, it is a protein.",
          lead: "",
          text: "The grey one is a single chain too, and it folds on itself. The difference from the blue peptide is mostly one of size.",
          next: "See them meet",
        },
        meet: {
          title: "And they meet.",
          lead: "",
          text: "A receptor is a protein. Those of the family drawn here cross the membrane seven times and leave a hollow. When the molecule they recognise enters it, the cell responds.",
          next: "Now you move it",
        },
      },
      reading: "Now you move it.",
      orderTitle: "Does the order of the pieces matter?",
      length: {
        label: "Figure: lengthen the chain",
        hint: "Move the control, or choose a compound.",
        slider: "Number of pieces in the chain",
        value: "{n} pieces",
        picture: "A chain of {n} pieces",
        one: "A single amino acid. There is no chain yet.",
        named: "{name}: {n} pieces. It is a peptide.",
        short: "A short chain: a peptide.",
        between: "Between tens and hundreds there is no exact border.",
        long: "Hundreds of pieces. The chain folds on itself: a protein.",
        protein: "A protein",
        page: "Open its page",
      },
      build: {
        label: "Figure: build a peptide of three pieces",
        hint: "Choose three pieces, in order. Then touch one to change it.",
        slots: "Your chain",
        slot: "Position {n}: {piece}",
        empty: "empty",
        pieces: "Pieces",
        names: {
          G: "Glycine",
          H: "Histidine",
          K: "Lysine",
          A: "Alanine",
          P: "Proline",
          V: "Valine",
        },
        missing: "{n} pieces to go.",
        missingOne: "One piece to go.",
        known: "It is a peptide that has a page here: {name}.",
        copper: "It is a peptide, and bound to copper it has a page here: {name}.",
        unknown: "It is a peptide too, and a different molecule. None of our pages names it.",
        page: "Open its page",
        try: "Chains that do have a name here:",
        reset: "Start again",
      },
      fit: {
        label: "Figure: find the order that fits",
        hint: "Touch two pieces to swap them. Only one order goes into the receptor.",
        picture: "A receptor with three hollows and a chain of three pieces",
        shapes: { round: "round piece", square: "square piece", point: "pointed piece" },
        place: "{shape}, position {n}",
        out: "It does not go in like this.",
        pick: "Now touch the piece you want to swap it with.",
        in: "It fits. The same pieces, another order, and now the receptor recognises it.",
      },
      schematic:
        "The figures are schematics: a real amino acid is not a sphere, and a real protein has its own shape.",
      next: {
        title: "You might ask now",
        ghk: "What is known about GHK-Cu, the one with three pieces?",
        reta: "What happens when one chain acts on three receptors?",
        known: "How is this archive organised, and how is it read?",
        words: "What do the other words mean?",
      },
    },
    hub: {
      zoom: {
        label: "From a vial to three amino acids",
        scale: "Distance",
        limit: "As far as a light microscope goes",
        approach: "Get closer",
        search: "Find a compound",
        skip: "Go straight to the compounds",
        close: "Close",
        levels: {
          vial: {
            short: "The vial",
            name: "Get closer to what is known, and to what is not.",
            size: "",
            text: "The compound is in the vial. In the dish, the tissue where it is studied. Scroll down and the picture moves closer, step by step, to the pieces a peptide is made of.",
          },
          tejido: {
            short: "A tissue",
            name: "A tissue",
            size: "About a tenth of a millimetre",
            text: "Collagen fibres and, among them, cells. The one in the middle is the one you will see next.",
          },
          celula: {
            short: "A cell",
            name: "A cell",
            size: "About 20 microns",
            text: "Fifty like this one fit in a millimetre. In vitro studies work at this scale: cells in a dish, outside an organism.",
          },
          membrana: {
            short: "The membrane",
            name: "The membrane",
            size: "About 4 nanometres thick",
            text: "The edge of the cell, where signals arrive. A light microscope can no longer make it out. From here on the grey is our choice, and blue marks the peptide.",
          },
          receptor: {
            short: "A receptor",
            name: "A receptor",
            size: "A few nanometres",
            text: "It crosses the membrane seven times and leaves a hollow. When a molecule that activates it goes in, the cell responds. Not all receptors have this shape.",
          },
          aminoacidos: {
            short: "Three amino acids",
            name: "Three amino acids",
            size: "0.4 to 1 nanometre each",
            text: "Glycine, histidine and lysine: GHK, atom by atom. Here blue marks the nitrogens. A peptide is a chain like this one, from a few pieces to a few dozen.",
          },
        },
        chains: {
          "ghk-cu": "These three pieces, bound to copper",
          "ahk-cu": "With the first piece changed",
          kpv: "Lysine, proline and valine",
        },
      },
      sentence: {
        start: "I want to understand",
        hint: "Change the blue words in the sentence. The underlined ones in the text are explained right there, without leaving the page.",
        topicLabel: "What you want to understand",
        depthLabel: "Where to start from",
        depths: { plain: "from scratch", studies: "with the studies in front of me" },
        group: {
          count: "There are {n} compounds here.",
          some: "For {n}, the texts we cite give some result in people.",
          none: "For none of them do the texts we cite give a result in people.",
          lines: "Among what is studied: {lines}.",
          link: "See what is studied, with its compounds",
        },
        topics: {
          peptide: {
            phrase: "what a peptide is",
            plain:
              "A peptide is a short chain of amino acids joined together. Amino acids are the pieces the body builds proteins from, and the difference between a peptide and a protein is mostly one of size.",
            studies:
              "The order of the amino acids is the peptide's identity: changing a single piece of the sequence makes a different molecule. That is why they are studied. Their sequence determines what they interact with, and their size lets them be produced and purified reproducibly.",
            link: "Read the full guide",
          },
          known: {
            phrase: "how we know what we know",
            plain:
              "It often starts in vitro, in cells outside an organism. Then it may move on to an animal model. And only sometimes does it reach a clinical trial, with people. Each step answers a different question, and none answers the next one's.",
            studies:
              "A result in an animal model does not show the same effect in people. A phase 2 result is still exploratory. And a number without its placebo beside it does not say how much would have changed anyway.",
            link: "See it in one case: BPC157",
          },
          metabolic: {
            phrase: "what is studied about metabolism",
            plain:
              "Metabolism is how the body obtains, stores and spends energy. Here are the compounds that act on receptors of gut hormones such as GLP-1, and those studied in relation to fat, glucose or the mitochondrion.",
          },
          "tissue-repair": {
            phrase: "how tissue repair is studied",
            plain:
              "When a tissue is injured, cells migrate, form new vessels (angiogenesis) and rebuild the material that holds them. Here are the compounds studied in one of those steps, mostly in animal models, and others studied in relation to muscle mass or the hair follicle.",
          },
          "neuro-endocrine": {
            phrase: "how cells signal to each other",
            plain:
              "Cells talk to each other with molecules: one releases it and another has the receptor that recognises it. Here are the compounds studied in that conversation, from growth hormone to the rhythm of day and night.",
          },
          immune: {
            phrase: "what is studied about immunity",
            plain:
              "The immune system recognises what is foreign and regulates inflammation. Here are the peptides studied for how they modulate that response or for their activity against microorganisms.",
          },
          cellular: {
            phrase: "what happens inside a cell",
            plain:
              "Here are the compounds studied for what happens inside the cell: the energy the mitochondrion produces, cellular senescence, the ends of chromosomes or gene expression.",
          },
          certificate: {
            phrase: "how to read a certificate of analysis",
            plain:
              "A certificate of analysis is a laboratory's report on one specific sample: what was analysed, by which method and with what result.",
            studies:
              "It covers the lot analysed, not the compound in general. Purity is usually measured by high-performance liquid chromatography, and identity by mass spectrometry: the mass measured is compared with the one expected for the declared sequence.",
            link: "Read the full guide",
          },
          storage: {
            phrase: "how a material is kept",
            plain:
              "Many materials arrive lyophilised: a dry solid that tolerates transport and storage better than a solution.",
            studies:
              "A lyophilised material is hygroscopic, and some materials are light-sensitive. Degradation happens with water, oxygen or light. That is why specific conditions are published per product, not as a general rule.",
            link: "Read the full guide",
          },
        },
      },
      search: {
        open: "Search {n} questions",
        title: "Every question",
        label: "Search the questions",
        placeholder: "Try: receptor, GHK, placebo",
        kinds: "Kind of question",
        all: "All",
        kind: {
          guide: "To begin with",
          compound: "Compounds",
          line: "What is studied",
          word: "Words",
        },
        ask: {
          compound: "What is known about {name}?",
          line: "{name}: what is studied?",
          word: "What does “{name}” mean?",
        },
        members: "Compounds: {names}.",
        more: {
          guide: "Read the guide",
          compound: "Open its page",
          line: "See what each study says",
          word: "See it in the glossary",
        },
        count: "{n} questions",
        one: "1 question",
        none: "Nothing with “{q}”. Try a compound's name or a shorter word.",
        elsewhere: "Search “{q}” in all compounds",
        showMore: "Show more questions",
        loading: "Opening the questions",
        failed: "The questions could not be opened.",
        close: "Close the search",
      },
      areas: {
        title: "Explore by area",
        lede: "Open an area to see its compounds, from A to Z.",
        all: "All compounds",
        compendium: "Open in Compounds",
        catalog: "See in the catalogue",
      },
      first: {
        title: "First time here? Build a peptide.",
        body: "Start with a single piece and end inside a receptor. No background needed.",
        start: "Start",
        guides: "Short guides",
        archive: "How this archive is organised, and how it is read",
      },
      paths: {
        title: "Where to begin",
        begin: {
          start: {
            title: "Start here",
            body: "The whole path: five steps, from zero to reading a record.",
          },
          glossary: { title: "Glossary", body: "{n} terms, with the records that use them." },
        },
        explore: {
          body: "No name in mind? The compounds of each field of study.",
          compendium: {
            title: "All compounds",
            body: "{n} compounds from A to Z, {records} with a scientific record.",
          },
          lines: {
            title: "Research lines",
            body: "{n} receptors, pathways and processes studied.",
          },
        },
        evaluate: {
          map: {
            title: "Map: compounds by line",
            body: "{n} sourced statements, each in its research line.",
          },
          references: { title: "References", body: "{n} sources, each with a DOI or PMID." },
          quality: {
            title: "How quality is documented",
            body: "How a document attaches to a presentation or a lot.",
          },
          handling: {
            title: "Laboratory handling",
            body: "Stability, receipt and storage of lyophilised materials.",
          },
        },
      },
      stats: { records: "Scientific records" },
      deeper: {
        title: "Go deeper",
        lede: "What the literature studies, where each statement comes from and how quality is documented.",
      },
      lines: {
        title: "Map: compounds by line",
        show: "Show the map",
        lede: "Receptors, pathways and processes studied by the literature the records cite. A compound appears in a line only if a sourced statement in its record supports it.",
        all: "All research lines",
        map: {
          rest: "Each dot is a sourced statement that places a compound in a line. Point at one to read it.",
          lines: "lines",
          compounds: "compounds",
          points: "sourced statements",
          lineCount: "{n} compounds",
          compoundCount: "{n} lines",
          sources: "{n} sources",
          source: "1 source",
          openRecord: "Open the record",
          openLine: "Open the line",
          hint: "Keyboard: Tab into the dots, arrows to move, Enter to pin.",
          dot: "{compound} in {line}",
          scrub: "Scan the compounds",
          scrubIdle: "No compound chosen",
          touchHint: "Slide along the area bar to scan the compounds. Tap a line to see its own.",
          clear: "Clear the selection",
        },
      },
      quality: {
        title: "How quality is documented",
        lede: "A document attaches to the most specific thing it examines: the presentation, or the lot. Nothing extends from one presentation to another, and no status appears without a document behind it.",
        explorer: "Explore documentation",
      },
      references: { citedBy: "Cited on" },
      note: "The pictures are 3D illustrations, not micrographs, and the sizes are approximate. Sizes of the cell, the membrane and the amino acids: Cell Biology by the Numbers. Limit of a light microscope: Molecular Expressions, Florida State University.",
    },
  },

  knowledge: {
    crumbs: {
      trail: "Breadcrumb",
      research: "Research",
      compendium: "Compounds",
      lines: "Research lines",
      deeper: "Go deeper",
      references: "References",
      guides: "Short guides",
    },
    counts: {
      compounds: "{n} compounds",
      compound: "1 compound",
      terms: "{n} terms",
      term: "1 term",
      references: "{n} references",
      reference: "1 reference",
      statements: "{n} statements",
      statement: "1 statement",
      lines: "{n} lines",
      line: "1 line",
    },

    compendium: {
      label: "Compendium",
      qualifier: "Compound index",
      title: "Compound compendium",
      lede: "Every compound in the catalogue in one index. Open any of them for a quick view; those with a scientific record lead on to the full record, with its statements and numbered sources.",
      legend: {
        label: "How to read the index",
        depth:
          "The four marks show which sections a record holds: mechanism, published research, technical notes and references.",
        none: "A dash means the compound has no scientific record: it has a product page, but no sourced statement has been published.",
      },
      controls: {
        search: "Search",
        searchPlaceholder: "Name, alias or presentation",
        area: "Area",
        areaAll: "All areas",
        line: "Research line",
        lineAll: "All lines",
        record: "Only with a scientific record",
        clear: "Clear filters",
        filters: "Filters",
        results: "{n} compounds",
        result: "1 compound",
        empty: "No compound matches. Try another name or remove a filter.",
        letters: "Alphabetical index",
      },
      columns: {
        compound: "Compound",
        areas: "Area",
        lines: "Research lines",
        record: "Record",
      },
      depth: {
        label: "Record sections",
        mechanism: "Mechanism",
        research: "Published research",
        notes: "Technical notes",
        references: "References",
        none: "No scientific record",
        refs: "{n} ref.",
      },
      preview: {
        open: "Quick view",
        dialog: "Quick view of {name}",
        close: "Close",
        previous: "Previous",
        next: "Next",
        position: "{i} of {n}",
        identity: "Identity",
        type: "Type",
        alias: "Alternative designation",
        composition: "Composition",
        presentations: "Presentations",
        areas: "Areas",
        lines: "Research lines",
        mechanism: "Mechanism, as the source describes it",
        research: "Published research, as the source reports it",
        sources: "{n} sources",
        source: "1 source",
        contents: "In the record",
        record: "Open scientific record",
        product: "See in the catalogue",
        noRecord:
          "This compound has no scientific record: no sourced statement about it has been published. Its product page carries its identity and presentations.",
        documentation: "Documentation",
        documentationNone: "No public documentation",
        claims: "{n} sourced statements",
        claim: "1 sourced statement",
        noRecordShort: "No scientific record",
        productFrom: "from {price}",
      },
      quick: {
        tabsLabel: "Record sections",
        tabs: {
          overview: "Overview",
          evidence: "Evidence",
          safety: "Safety & limits",
          sources: "Sources",
        },
        loading: "Loading the record…",
        error: "This compound's record could not be loaded.",
        retry: "Try again",
        strip: {
          claims: "{n} sourced statements",
          claim: "1 sourced statement",
          sources: "{n} sources",
          source: "1 source",
          noRecord: "No scientific record",
        },
        overview: {
          lead: "What the source describes",
          studiedIn: "Studied in",
          areas: "Areas",
          lines: "Research lines",
          contents: "In this record",
          identity: "Molecular identity",
          identityNone:
            "Formula, mass and sequence are published only with a verifiable source, and this record does not have one yet.",
          identityFormula: "Formula",
          identityMass: "Molecular mass",
          identitySequence: "Sequence",
          identityCas: "CAS",
          identitySource: "Source",
          terms: "Glossary terms",
          noRecord:
            "This compound has no scientific record: no published sourced statement describes it. What follows is its product information.",
        },
        product: {
          label: "NEOGEN product",
          note: "Commercial information, kept apart from the scientific evidence.",
          presentations: "Presentations",
          noPrice: "No price",
          docs: "NEOGEN documentation",
          docsNone:
            "Certificates and validation documentation are available on request after purchase.",
          docsCounts: "{p} product · {v} per presentation · {l} per lot",
          docsLink: "Quality and documentation",
        },
        evidence: {
          mechanism: "Mechanism, as the sources describe it",
          findings: "Published research",
          areas: "Research by area",
          inRecord: "In the record",
          moved: "{n} statements on safety and the limits of the evidence",
        },
        safety: {
          status: "Status",
          safety: "Safety, adverse events and regulatory status",
          safetyNone:
            "This record contains no sourced statement on adverse events, toxicity or regulatory status. The absence of data does not indicate that the compound is safe.",
          limits: "Limits of the evidence",
          note: "Record note",
          noteHint:
            "Written by NEOGEN from the sources, about what they cover; it is not a sourced statement of its own.",
        },
        sources: {
          lede: "Numbered as in the full record. Each source lists the statements that cite it.",
          citedBy: "Cited in",
          open: "Open source",
          noLink: "No public link",
        },
        cite: {
          show: "Show source {n}",
          seeInSources: "See in Sources",
        },
        labels: { mechanism: "Mechanism {n}", research: "Research {n}", area: "{area} {n}" },
      },
    },

    record: {
      label: "Scientific record",
      purpose:
        "What the published literature describes about this compound, with its sources. It is not a guide to use.",
      sections: {
        mechanism: "Mechanism",
        research: "Published research",
        documentation: "Documentation",
        product: "In the catalogue",
      },
      identity: {
        caption: "Compound identity",
        alias: "Alternative designation",
        type: "Type",
        composition: "Composition",
        presentations: "Presentations",
        areas: "Areas",
        lines: "Research lines",
        formula: "Molecular formula",
        mass: "Molecular mass",
        sequence: "Sequence",
        cas: "CAS number",
        source: "Source of identity",
      },
      /* The compound page (design D, approved on 31 December 2026). */
      reader: {
        depth: {
          label: "How much you want to read",
          ask: "Tell me",
          steps: ["In a sentence", "In detail", "With the sources"],
          more: "I want more detail",
        },
        pictures: {
          tissue: "A tissue, close up. Illustration.",
          cells: "Cells, close up. Illustration.",
          membrane: "A cell's membrane. Illustration.",
          receptor: "A receptor in the membrane. Illustration.",
          three: "Three receptors in the membrane. Illustration.",
          tripeptide: "GHK, atom by atom, without the copper. Illustration.",
        },
        lens: { label: "Move closer to a receptor", all: "All three", source: "Source:" },
        shelves: {
          title: "What has been seen, and in whom",
          many: "sourced statements",
          one: "sourced statement",
        },
        models: {
          lab: {
            label: "In the laboratory",
            meaning:
              "With cells, tissues, receptors or computer models. It shows what can happen outside an organism, not what happens inside one.",
          },
          animal: {
            label: "In animals",
            meaning:
              "It shows what happens in a whole organism. It does not demonstrate the same effect in people.",
          },
          human: {
            label: "In people",
            meaning:
              "It answers a particular question in a particular group. The design, the phase and the number of participants say how much can be concluded.",
          },
        },
        questions: {
          mechanism: "How does it act, according to the sources?",
          findings: "What have the studies found?",
          areas: "What has been examined in each area?",
          people: "How many people took part?",
          safety: "What adverse effects and limits do they report?",
          open: "What is still unknown?",
          sources: "Where does all this come from?",
          next: "You might ask now",
          compound: "What is known about {name}?",
          peptide: "What is a peptide?",
        },
        people: { count: "{n} people.", phase: "phase {n}", dot: "Each dot is one." },
        note: { label: "Source", how: "How we know in whom:" },
        guess: {
          ask: "Before you see the result: at {weeks} weeks, how much weight do you think the placebo group lost, on average?",
          close: "Very close.",
          answer:
            "The placebo group lost {n}% on average. Without that figure, any other number looks bigger than it is.",
          slider: "Your estimate of the weight change with placebo, as a percentage",
          value: "minus {n} per cent",
          show: "See what happened",
          legend:
            "Each bead is one percentage point of mean change in body weight. A phase 2 result is still exploratory.",
          percent: "−{n}%",
          yours: "your estimate, with placebo",
          said: "what you said",
          placebo: "with placebo",
          least: "the {name} group that changed least",
          most: "the {name} group that changed most",
        },
        never: "Nothing on this page is an indication or a recommendation for use in people.",
      },
      citation: "Reference {n}",
      termOpen: "Open in the glossary",
      documentation: {
        link: "See the product's documentation",
        count: "{n} public documents",
        one: "1 public document",
      },
      product: {
        body: "This record describes the compound NEOGEN sells in these presentations.",
        link: "See in the catalogue",
      },
      related: {
        compoundsBody:
          "Studied in at least one of this record's lines. It implies neither similar effects nor a combination.",
        back: "All compounds",
      },
    },

    lines: {
      label: "Research lines",
      qualifier: "What is studied",
      title: "Research lines",
      lede: "The receptors, pathways and processes studied by the literature the records cite, with the compounds each one examines.",
      principle: {
        label: "What a line is",
        body: "A line groups compounds by what published research has studied in them, not by what might be combined. Each compound is in a line because a sourced statement in its own record supports it, and that statement is quoted on the line's page.",
      },
      open: "View line",
      line: {
        purpose:
          "A research line gathers the compounds whose record cites studies of this receptor, pathway or process.",
        back: "All lines",
        why: "Why it is here",
        record: "Scientific record",
        product: "See in the catalogue",
        references: "References for this line",
        others: "Other lines in the group",
        compounds: "Compounds studied in this line",
        note: "A line is not a recommendation. Compounds appear in catalogue order, and what is said about each one is backed by its own source.",
      },
    },

    glossary: {
      label: "Glossary",
      qualifier: "Vocabulary",
      title: "Glossary",
      lede: "The words the records are written in, defined once. Each term shows which records use it.",
      scope:
        "General definitions. No term describes what a compound does: that is in its record, with its source.",
      search: "Search for a term",
      searchPlaceholder: "Term or abbreviation",
      categories: {
        all: "All",
        structure: "Structure",
        mechanism: "Mechanism",
        evidence: "Studies and evidence",
        quality: "Quality and documentation",
        materials: "Materials",
        framework: "How NEOGEN reads",
      },
      view: {
        label: "Order",
        category: "By topic",
        alphabet: "A–Z",
      },
      results: "{n} terms",
      result: "1 term",
      empty: "No term matches the search.",
      seeAlso: "See also",
      usedIn: "Used in",
      more: "and {n} more",
      readMore: "Read the note",
      letters: "Jump to letter",
      goTo: "Go to the term",
      backTerm: "Back to {term}",
      backRecord: "Back to the {name} record",
      dismiss: "Close",
      destinations: {
        peptides: "What a peptide is",
        compendium: "Compendium",
        lines: "Research lines",
        handling: "Laboratory handling",
        start: "Start here",
        references: "References",
        "quality-model": "Documentation model",
      },
    },

    handling: {
      label: "Laboratory reference",
      qualifier: "Handling",
      title: "Laboratory handling",
      lede: "How a lyophilised material arrives, what affects its stability and what to record on receipt. A reference for laboratory work, and for no other use.",
      index: "In this reference",
      arrives: {
        label: "Receipt",
        title: "What arrives",
        body: "Material travels lyophilised, in a sealed vial, protected from light and impact. A lyophilised material is a dry solid, and its stability depends above all on staying dry.",
        facts: [
          { term: "Form", value: "Lyophilised solid" },
          { term: "Container", value: "Sealed glass vial" },
          {
            term: "Presentation",
            value: "One vial, with the amount the product page states",
          },
          {
            term: "Documentation",
            value: "Certificates and validation: on request, after purchase",
          },
        ],
      },
      receiving: {
        label: "Record",
        title: "What to record on receipt",
        items: [
          "The presentation received against the one ordered: amount per vial and number of vials.",
          "The state of the seal and the vial before storing it.",
          "The date of receipt and the conditions it is stored in.",
          "The lot, where the documentation states one, and the document that belongs to it.",
        ],
      },
      stability: {
        label: "Stability",
        title: "What affects a lyophilised material",
        lede: "The three factors any laboratory watches, and a fourth that is less obvious.",
        factors: [
          {
            term: "Temperature",
            body: "Cold slows chemical degradation. The steadiness of the temperature matters as much as its value: constant is better than low but fluctuating.",
          },
          {
            term: "Humidity",
            body: "Lyophilisation removes the water. A vial opened in a humid room takes some of it back, and with it the degradation route that had been removed.",
          },
          {
            term: "Light",
            body: "Some sequences are sensitive to ultraviolet light. Keeping material in the dark is standard practice precisely because it costs nothing.",
          },
          {
            term: "Changes of condition",
            body: "Every move from cold to room temperature, and back, exposes the material to condensation. Taking a vial out once is not the same as taking it out ten times.",
          },
        ],
      },
      errors: {
        label: "Common errors",
        title: "What tends to go wrong",
        items: [
          {
            title: "Opening a vial while still cold",
            body: "Opened before it reaches room temperature, the air's moisture condenses inside.",
          },
          {
            title: "Moving material between conditions",
            body: "Taking it out of the cold and back again repeatedly accumulates temperature changes and condensation.",
          },
          {
            title: "Storing it in the light",
            body: "A lit shelf exposes the material without anyone having decided to.",
          },
          {
            title: "Reading a document as general",
            body: "A certificate describes the lot analysed. It does not cover another presentation or another production of the same compound.",
          },
          {
            title: "Assuming the conditions",
            body: "A compound's specific conditions are a documented fact. Without the document, there is no figure to follow.",
          },
        ],
      },
      documented: {
        label: "Per-compound data",
        title: "Documented conditions",
        body: "A specific compound's storage temperature and shelf life are facts from its documentation, and appear on its page beside the document that supports them. This reference gives no general figures because no general figure would be true for the whole catalogue.",
      },
      boundary: {
        label: "Scope",
        title: "What this reference does not include",
        body: "There are no preparation procedures, amounts, calculations or instructions for use. That is not an omission: the catalogue is sold for research work, and a site that publishes how to employ a material has said what use it expects.",
      },
      materials: {
        label: "Catalogue",
        title: "Laboratory materials",
        body: "What the catalogue sells as laboratory material, with its presentations.",
      },
      faq: {
        label: "Questions",
        title: "Questions about handling",
      },
      related: {
        label: "Related",
        title: "Keep reading",
        terms: "Terms",
      },
    },

    start: {
      label: "Start here",
      qualifier: "Walkthrough",
      title: "Start here",
      lede: "Five steps from not knowing what a peptide is to reading a scientific record and weighing its documentation. A few minutes, no jargon.",
      progress: "Walkthrough steps",
      what: {
        index: "01",
        label: "What this is",
        title: "An archive of research compounds",
        body: "NEOGEN sells compounds for laboratory work, and this archive explains what each one is according to the published literature. Most are peptides: short chains of amino acids whose sequence defines which molecule they are.",
        condition:
          "The whole catalogue is sold under one condition: research use only. No page in this archive describes how to employ a compound or what it would do in a person.",
        peptides: "What a peptide is",
        research: "What “research use” means",
      },
      map: {
        index: "02",
        label: "Organisation",
        title: "How it is organised",
        body: "One compound is enough to begin: search for it, or explore by area; open its quick view and go on to its scientific record. Behind that are five levels, from the general to the specific, and each leads to the next.",
        levels: {
          areas: { title: "Areas", body: "The catalogue's sections by field of study." },
          lines: {
            title: "Research lines",
            body: "Receptors, pathways and processes the literature studies.",
          },
          compounds: {
            title: "Compounds",
            body: "The whole catalogue, with identity and presentations.",
          },
          records: {
            title: "Scientific records",
            body: "What the sources report, statement by statement.",
          },
          references: { title: "References", body: "The published sources, with a DOI or PMID." },
        },
      },
      anatomy: {
        index: "03",
        label: "Reading",
        title: "How to read a record",
        body: "A real excerpt from the record for {name}. Each part does a job.",
        figure: "Excerpt from the record for {name}, annotated",
        notes: {
          section: {
            title: "Section",
            body: "Mechanism, published research, technical notes: the record separates how the compound's action is described from what has been measured.",
          },
          statement: {
            title: "Sourced statement",
            body: "It says what the source reports, in its terms: the model, the figure and the limit. Never what a compound would do for the reader.",
          },
          marker: {
            title: "Citation marker",
            body: "The number points to the record's reference list. Each reference opens at its original source.",
          },
          model: {
            title: "The model matters",
            body: "In vitro, in mice or in a phase 2 trial: the same result weighs differently depending on where it was obtained. The glossary explains each term.",
          },
        },
        open: "Open the full record",
      },
      evidence: {
        index: "04",
        label: "Documentation",
        title: "How to weigh documentation",
        body: "An analytical document answers three questions, and belongs to the most specific thing it examines: a presentation or a lot, never the compound in the abstract.",
        questions: [
          "Which sample was analysed, and which lot does it come from?",
          "By which method: HPLC for purity, mass spectrometry for identity?",
          "Who signs it, and can the report be verified?",
        ],
        note: "How to read a certificate of analysis",
      },
      next: {
        index: "05",
        label: "Next",
        title: "Where to go now",
        compendium: { title: "Look up a compound", body: "All compounds, with quick view." },
        lines: {
          title: "Explore by what is studied",
          body: "The research lines and their compounds.",
        },
        glossary: {
          title: "Check a word",
          body: "The glossary, with the records that use each term.",
        },
        handling: {
          title: "Laboratory handling",
          body: "Stability and storage of lyophilised materials.",
        },
      },
    },
  },

  cart: {
    title: "Bag",
    heading: "Your bag",
    items: { one: "{n} item", many: "{n} items" },
    empty: "Your bag is empty.",
    emptyNote:
      "Purchasing is not enabled yet. The catalogue can be browsed in full; ordering opens once regulatory review is complete.",
    /* Used when purchasing IS enabled — see the bag page for why the
       regulatory note must not render then. */
    emptyNoteEnabled: "Add compounds from the catalogue to see them here.",
    browse: "View catalog",
    summary: {
      title: "Summary",
      shipping: "Shipping",
      total: "Total",
    },
    checkout: "Continue to payment",
    /* Shown while the server reprices the bag and opens the checkout draft. */
    checkoutBusy: "Preparing your order…",
    checkoutPending: "Purchasing opens once the regulatory review is complete.",
  },

  /**
   * POLICY DOCUMENTS. Titles and chrome only — see the Spanish source.
   */
  policies: {
    index: "01",
    label: "Documents",
    qualifier: "Policies",
    approvedLabel: "In effect since",
    /* Shown only outside Production, while the text is under review. */
    draft: {
      label: "Draft under review",
      note: "This text is not published in Production until it is approved. Any facts in brackets are still missing.",
      blank: "[Missing: {fact}]",
      facts: {
        sellerAddress: "the seller's address",
        returnsTerms:
          "the cancellation and returns rule: whether an order can be cancelled before dispatch, what can be returned, within how long, and who pays the return shipping",
        venue: "the city and state of the courts",
      },
    },
    description: "{title} — NEOGEN.",
    titles: {
      terms: "Terms & Conditions",
      privacy: "Privacy Notice",
      shipping: "Shipping",
      returns: "Returns & Refunds",
      quality: "Quality & Documentation",
      "research-use": "Research Use",
      "medical-disclaimer": "Medical Disclaimer",
    },
  },
  /** QUALITY — see the Spanish source for the content rules. */
  quality: {
    record: {
      panelLabel: "Quality status",
      coverageLabel: "Coverage",
      coverage: "{n} of {total} presentations with public documentation",
      emptyTitle: "Certificates and validation, on request after purchase.",
      emptyBody:
        "NEOGEN's certificates and validation documentation are available on request after purchase. They are not published on the site, so no seal or purity figure appears here in their place.",
      tableCaption: "Published documentation by presentation",
      columns: {
        presentation: "Presentation",
        state: "Status",
        type: "Type",
        issuer: "Issuer",
        lot: "Lot",
        date: "Date",
        document: "Document",
      },
      noRecord: "No public document",
      compoundLevel: "Compound",
      states: {
        "documentation-available": "Technical documentation",
        "coa-available": "Certificate of analysis",
        "lot-coa": "Lot certificate",
        "third-party-tested": "Independent analysis",
        "janoshik-verified": "Verifiable Janoshik report",
      },
      types: {
        "technical-document": "Technical document",
        "supplier-documentation": "Supplier documentation",
        coa: "Certificate of analysis",
        "lot-coa": "Lot certificate of analysis",
        "third-party-analysis": "Third-party analysis",
        "handling-storage": "Storage and handling",
        "analytical-report": "Analytical report",
      },
      issuerRoles: {
        "independent-laboratory": "Independent laboratory",
        manufacturer: "Manufacturer",
        supplier: "Supplier",
        neogen: "NEOGEN",
      },
      reportId: "Report",
      view: "View document",
      external: "opens in a new tab",
      inHand: {
        label: "Presentation",
        choose: "Presentation to inspect",
        documents: "Public documents",
        /** With nothing published: the policy, not a zero. */
        onRequestLabel: "Certificates and validation",
        onRequest: "On request after purchase",
      },
      guides: {
        coa: "How to read a certificate of analysis",
        model: "How documentation is bound",
      },
      chain: {
        label: "How evidence resolves",
        steps: {
          product: {
            title: "Compound",
            rule: "Technical documentation only. No analysis is assigned to the whole compound.",
          },
          variant: {
            title: "Presentation",
            rule: "An analysis names the exact presentation it examined.",
          },
          lot: {
            title: "Lot",
            rule: "A lot certificate covers that lot and no other.",
          },
          document: {
            title: "Document",
            rule: "Every visible status comes from a document you can open.",
          },
        },
        resolved: "with a public document",
        unresolved: "no public document",
      },
    },
    explorer: {
      index: "01",
      label: "Research",
      qualifier: "Quality",
      title: "Quality documentation",
      lede: "Every public document in the catalogue, with the exact presentation and lot it examines.",
      devNotice: "Development view. This page is not published while no public document exists.",
      filters: {
        product: "Compound",
        presentation: "Presentation",
        lot: "Lot",
        type: "Type",
        issuer: "Issuer",
        all: "All",
      },
      results: "{n} documents",
      result: "{n} document",
      empty: "No document matches the filters.",
      caption: "Public documents",
      columns: {
        product: "Compound",
        presentation: "Presentation",
        lot: "Lot",
        type: "Type",
        issuer: "Issuer",
        date: "Date",
        document: "Document",
      },
      view: "View document",
      external: "opens in a new tab",
    },
  },

  citations: {
    label: "References",
    sourceTypes: {
      "journal-article": "Article",
      "review-article": "Review",
      "clinical-trial-registry": "Trial registry",
      preprint: "Preprint",
      book: "Book",
      "regulatory-document": "Regulatory document",
      dataset: "Dataset",
      other: "Source",
    },
    doi: "DOI",
    pmid: "PMID",
    open: "Open source",
    external: "opens in a new tab",
    etAl: "et al.",
  },

  checkout: {
    title: "Checkout",
    help: "Need help? Call us:",
    saving: "Saving…",
    optional: "optional",

    progress: {
      label: "Checkout steps",
      stepOf: "Step {n} of {total}",
      completed: "completed",
      edit: "Edit",
      steps: {
        details: "Your details",
        review: "Review",
        payment: "Payment",
        confirmation: "Confirmation",
      },
      parts: { contact: "Contact", shipping: "Address", delivery: "Delivery" },
      answers: { recipient: "Recipient", notes: "Instructions" },
    },

    steps: {
      contact: {
        note: "To send your receipt and arrange delivery. You do not need an account.",
        email: "Email",
        emailHint: "Your order receipt is sent here.",
        name: "Full name",
        phone: "Phone",
        phoneHint: "10 digits. The carrier may need to call you.",
      },

      shipping: {
        note: "We deliver anywhere in Mexico.",
        recipient: "Recipient",
        recipientHint: "Only if it is someone else.",
        street: "Street",
        numeroExterior: "Exterior no.",
        numeroInterior: "Interior no.",
        postalCode: "Postal code",
        postalPlace: "Postal code {cp} is in {place}.",
        postalUse: "Change to {place}",
        postalUnknown:
          "We could not find postal code {cp}. Check it; if it is right, write your municipality and neighbourhood.",
        postalFailed:
          "We could not look up the postal code. Write your municipality and neighbourhood.",
        coloniaChoose: "Choose your neighbourhood",
        coloniaOther: "Not on the list",
        coloniaBack: "Choose from the list",
        source:
          "Municipalities and neighbourhoods: data from {source}, adapted. Licence {license}.",
        colonia: "Neighbourhood (colonia)",
        city: "City or municipality",
        state: "State",
        statePlaceholder: "Select a state",
        country: "Country",
        notes: "Delivery instructions",
        notesHint: "Landmarks, hours, gate.",
      },

      delivery: {
        note: "Shipping is included in your order.",
        before: "Enter your postal code, state, city and neighbourhood to see delivery times.",
        later: "We confirm your shipping when you review the order.",
        options: {
          legend: "Delivery service",
          tiers: {
            standard: { title: "Standard shipping", detail: "NEOGEN covers the cost." },
            priority: {
              title: "Priority shipping",
              detail: "The fastest service for your address. You pay only the difference.",
            },
          },
          estimateDays: { one: "{n} business day", many: "{n} business days" },
          carrierDays: {
            one: "{n} day, carrier's estimate",
            many: "{n} days, carrier's estimate",
          },
          madeToOrderEstimate: "About {n} weeks",
          madeToOrder: {
            title: "Your order arrives in about {n} weeks",
            body: "It includes a made-to-order product. Once we receive it, we ship everything together.",
          },
          free: "Included",
          handlingPending: "Shipments do not include a cold chain.",
          none: "No service is available for this address.",
          /* Real carrier rates (D1, Skydropx). */
          quoted: {
            errorTitle: "We could not work out your shipping",
            errors: {
              invalid_address:
                "We did not recognise this address. Check the postal code, neighbourhood and city.",
              no_coverage: "No carrier serves this address at the moment.",
              timeout: "Checking took too long. Please try again in a moment.",
              provider_error: "We could not check shipping right now. Please try again.",
              rate_limited: "You checked many times in a row. Wait a few minutes and try again.",
            },
            retry: "Check again",
            editAddress: "Correct the address",
            unavailableTitle: "Your shipping changed",
            unavailable:
              "Priority shipping is no longer available for this order. It goes by standard shipping, included.",
            loading: {
              title: "Preparing your shipping…",
              note: "We are checking delivery times for your address.",
            },
          },
        },
        submit: "Review my order",
      },

      review: {
        prefilledTitle: "We used the details from your last order",
        prefilled: "Check that they are still right before continuing.",
        note: "Check your details and what you are ordering. Continuing registers your order at these amounts and takes you to payment.",
        submit: "Continue to payment",
        busy: "Registering your order…",
        acknowledgements: {
          title: "Declarations",
          read: "Read {title}",
          newTab: "(opens in a new tab)",
          declarations: {
            terms: "I am 18 or older, and I have read and accept NEOGEN's Terms & Conditions.",
            marketing:
              "I want to receive NEOGEN promotions and news by email and on my phone. It is optional and I can cancel it at any time.",
            "research-use":
              "I confirm that I am acquiring these materials for research use only, and that I will not direct them to consumption or to human or veterinary use.",
          },
        },
        blocked: {
          title: "A step is missing",
          notNow: "We cannot register your order yet",
          empty: "There are no items in the order.",
          contact_incomplete: "Contact details are incomplete.",
          shipping_incomplete: "The shipping address is incomplete.",
          delivery_missing: "A delivery service has not been chosen.",
          delivery_unquotable: "The delivery service is missing, so there is no total yet.",
          acknowledgements_missing: "Tick the declarations to continue.",
          already_placed: "This order has already been registered.",
          payment_unavailable: "Payment is not available right now. Your details are still saved.",
          rate_limited:
            "Too many orders were placed from this connection in a short time. Wait a few minutes and try again.",
          action: "Go to step",
        },
        /* The priority rate expired and was re-quoted. */
        shippingRepricedTitle: "The shipping cost changed",
        shippingRepriced:
          "The rate you chose expired and was checked again. Look at the total before continuing.",
      },

      payment: {
        note: "Enter your card details in Mercado Pago's secure fields. NEOGEN never receives or stores the number.",
        frozen:
          "This order is registered and can no longer be changed. To change something, start a new one from your bag.",
        slot: {
          states: {
            no_provider: {
              title: "Payment is not available right now",
              body: "Nothing can be charged at the moment. Your order stays registered and unpaid.",
              contactLabel: "For any question, call us:",
            },
            embedded: {
              title: "Credit or debit card",
              body: "The charge is exactly your order total.",
              mountLabel: "Mercado Pago secure fields",
            },
            redirect: {
              title: "Continue on the payment site",
              body: "We will take you to the payment site and you will return here afterwards.",
              action: "Go to the payment site",
            },
            instructions: {
              title: "Bank transfer",
              body: "Make the transfer with this reference. Your order waits until it is confirmed as received.",
              referenceLabel: "Reference",
              amountLabel: "Amount",
              expiresLabel: "Valid until",
            },
            processing: {
              title: "Payment in progress",
              body: "We are waiting for the answer. Nothing further is needed.",
            },
            failed: {
              title: "Payment did not complete",
              body: "Nothing was charged. You can try again.",
              reasons: {
                unavailable: "Payment is not available right now.",
                invalid_state: "This order no longer accepts a payment.",
                declined: "The payment was declined.",
                provider_error: "There was a temporary failure. You can try again.",
              },
            },
            approved: {
              title: "Payment approved",
              body: "Your payment is confirmed.",
            },
          },
        },
        card: {
          amountLabel: "Total to pay",
          orderLabel: "Order",
          provider: "Payment processed by Mercado Pago.",
          loading: "Loading Mercado Pago's secure fields…",
          loadErrorTitle: "The payment fields did not load",
          loadError: "Nothing was charged. Check your connection and load them again.",
          reload: "Load again",
          submitting: "Processing the payment. Do not close this page…",
          testMode:
            "Test mode: Mercado Pago is in its test environment and no real charge is made. Use Mercado Pago's test cards.",
          formSubmit: "Pay",
          errors: {
            unavailable: "Payment is not available right now. Nothing was charged.",
            not_found: "We could not find this order in this browser.",
            invalid_state: "This order no longer accepts a new payment. Showing its current state…",
            provider_error:
              "We could not complete the operation with Mercado Pago. Nothing was charged; you can try again.",
            invalid_request: "The payment details arrived incomplete. Please enter them again.",
            rate_limited:
              "Too many payment attempts in a short time. Nothing was charged; wait a few minutes and try again.",
          },
        },
        retry: {
          title: "Payment did not complete",
          note: "Your order is still registered and your bag is unchanged.",
        },
        declines: {
          insufficient_funds: "The card has insufficient funds. Try another card.",
          card_data: "Check the card details (number, expiry date or security code) and try again.",
          call_for_authorize:
            "Your bank needs to authorise this payment. Contact them and try again, or use another card.",
          card_disabled: "The card is disabled. Use another card or contact your bank.",
          high_risk: "The payment was declined by a security review. Try another card.",
          issuer_rejected:
            "The issuing bank declined the payment. Try another card or contact your bank.",
          amount_limit: "The amount exceeds the card's limit. Try another card.",
          installments: "The card does not accept this payment option. Try another card.",
          attempts_exceeded:
            "The maximum number of attempts with this card was reached. Use another card.",
          expired: "The time to complete the payment ran out. You can try again.",
          cancelled: "The payment attempt was cancelled. You can try again.",
          unconfirmed:
            "We received no answer to the previous attempt and no payment is recorded. You can try again.",
          out_of_stock:
            "A product in your order just ran out and is now made to order: delivery takes about {n} weeks. Nothing was charged. If you agree, pay again.",
          generic: "The payment was declined. Try again or use another card.",
        },
        back: "Go to my bag",
      },
    },

    summary: {
      title: "Your order",
      items: { one: "{n} item", many: "{n} items" },
      subtotal: "Subtotal",
      shipping: "Shipping",
      shippingFree: "Included",
      total: "Total",
      estimate: "Estimated delivery",
      estimateDays: { one: "{n} business day", many: "{n} business days" },
      carrierDays: { one: "{n} day", many: "{n} days" },
      madeToOrderEstimate: "About {n} weeks",
      madeToOrder: "Made to order",
      note: "Prices in MXN, IVA included.",
      editBag: "Edit the bag",
    },

    adjustments: {
      title: "Changes to your order",
      note: "The total already includes these changes.",
      removedUnknown: "An item that is no longer in the catalogue was removed ({id}).",
      removedUnpriced: "{name} was removed: it has no confirmed price.",
      removedUnavailable: "{name} was removed: it is not available.",
      nowMadeToOrder:
        "{name} ran out and is now made to order: your order arrives in about {n} weeks.",
      nowInStock: "{name} is now in stock: you do not have to wait for it.",
      repriced: "{name} changed price: it was {was}, it is now {now}.",
      quantityClamped: "{name}: the quantity was adjusted from {from} to {to}.",
    },

    errors: {
      title: "Check these fields",
      required: "This is missing",
      email_invalid: "Check the email format",
      phone_invalid: "Enter 10 digits, or 12 with the 52 country code",
      postal_invalid: "A postal code has five digits",
      state_unknown: "Select a state from the list",
      too_long: "Too long",
      country_unsupported: "We only ship within Mexico",
    },

    unavailable: {
      title: "Purchasing is not enabled yet",
      body: "The catalogue can be browsed in full. Orders will be activated once regulatory review is complete.",
      catalogue: "View catalogue",
      bag: "View the bag",
    },
    expired: {
      title: "There is no order in progress",
      body: "Your bag is empty, or the checkout session ended. You can return to the catalogue and start again.",
      catalogue: "View catalogue",
      bag: "View the bag",
    },

    confirmation: {
      title: "Order registered",
      referenceLabel: "Order number",
      referenceNote: "Keep it. With this number and your email you can track your order.",
      placedLabel: "Registered on {date}",
      states: {
        created: {
          badge: "Awaiting payment",
          title: "Your order is registered. Payment is still due.",
          body: "Nothing has been charged yet. Complete the payment to confirm the order.",
        },
        pending_payment: {
          badge: "Awaiting",
          title: "Payment still needs to be completed",
          body: "Mercado Pago is waiting for an action to complete the payment. Your order stays registered in the meantime.",
        },
        payment_processing: {
          badge: "Processing",
          title: "We are confirming your payment",
          body: "Mercado Pago is resolving the transaction. This page updates itself; do not pay again.",
        },
        paid: {
          badge: "Paid",
          title: "Thank you. Your payment is confirmed.",
          body: "Your order is queued for preparation.",
        },
        payment_failed: {
          badge: "Declined",
          title: "Payment did not complete",
          body: "Nothing was charged. Your order is still registered and you can try the payment again.",
        },
        cancelled: {
          badge: "Cancelled",
          title: "Order cancelled",
          body: "This order was cancelled and nothing will be charged.",
        },
        refunded: {
          badge: "Refunded",
          title: "Order refunded",
          body: "The amount for this order was returned.",
        },
        disputed: {
          badge: "Disputed",
          title: "The payment for this order is disputed",
          body: "The cardholder disputed the charge with their bank. The order stays under review until the dispute is resolved.",
        },
      },
      nextSteps: {
        title: "What happens next",
        prepare: "We prepare your order.",
        prepareMadeToOrder:
          "We wait for the made-to-order product. When it arrives, we prepare everything together.",
        ship: "When it leaves, you will see the carrier and tracking number on your order's page.",
        arrive: "Estimated delivery: {estimate}.",
      },
      order: "What you ordered",
      contact: "Contact",
      shipping: "Delivery address",
      shippingUpgrade: "You paid only the difference for priority shipping.",
      acknowledgedLabel: "What you declared",
      acknowledgedOn: "Accepted on {date}",
      actions: {
        catalogue: "See more products",
        pay: "Complete the payment",
        retry: "Try the payment again",
      },
      watching: "Updating the payment state…",
      watchStopped: "The payment is still processing. Reload the page later to see its state.",
      notFound: {
        title: "We could not find that order",
        body: "The reference does not match an order from this browser. If you have it written down, keep it and get in touch by phone.",
        catalogue: "View catalogue",
        bag: "View the bag",
      },
    },

    /* --- order status: following an order after checkout ----------- */
    status: {
      title: "Order status",
      headline: {
        unpaid: "Your order is waiting for payment",
        confirmed: "Order confirmed",
        preparing: "We are preparing your order",
        ready: "Your order is ready to leave",
        in_transit: "Your order is on its way",
        exception: "There is a problem with the delivery",
        delivered: "Your order was delivered",
        returned: "The parcel came back to NEOGEN",
        review: "Your order is under review",
        disputed: "The payment for this order is disputed",
        cancelled: "Order cancelled",
        refunded: "Order refunded",
      },
      body: {
        unpaid: "Nothing has been charged yet. The order moves forward once payment is confirmed.",
        confirmed: "Your payment is confirmed. The order is queued for preparation.",
        preparing: "Your order is being prepared for shipping.",
        ready: "Your order is packed and waiting for the carrier.",
        in_transit: "The carrier has your order.",
        exception: "The carrier reported a problem. For any question, call us.",
        delivered: "The carrier reports your order as delivered.",
        returned: "The parcel came back to NEOGEN. For any question, call us.",
        review: "We are reviewing it before it continues. For any question, call us.",
        disputed:
          "The cardholder disputed the charge with their bank. The order is paused until the dispute is resolved.",
        cancelled: "This order was cancelled and will not ship.",
        refunded: "The refund for this order is confirmed.",
      },
      steps: {
        label: "Order progress",
        paid: "Payment confirmed",
        preparing: "Being prepared",
        shipped: "On its way",
        delivered: "Delivered",
        done: "Done",
        current: "Now",
        upcoming: "Upcoming",
      },
      madeToOrder: {
        tag: "Made to order",
        note: "It includes a made-to-order product: delivery takes about {n} weeks from your purchase.",
      },
      refund: {
        open: "The refund is recorded and not yet confirmed.",
        confirmed: "A refund of {amount} was confirmed.",
      },
      tracking: {
        title: "Tracking",
        carrier: "Carrier",
        number: "Tracking number",
        link: "Track with the carrier",
        newTab: "(opens in a new tab)",
        none: "The carrier and tracking number will appear here when your order leaves.",
      },
      /* What a carrier exception means for the customer (D1). */
      exceptionDetail: {
        delivery_attempt:
          "The carrier tried to deliver your order and could not. Check the tracking or call us to arrange delivery.",
        at_branch:
          "Your order is at a carrier branch, waiting for you to collect it. Check the tracking for the details.",
        returning: "Your order is on its way back to NEOGEN. Call us to sort it out.",
        carrier: "The carrier reported an issue with your shipment. Check the tracking or call us.",
      },
      destination: "Destination",
      items: "What you ordered",
      total: "Total",
      payment: "Payment",
      help: "Any question about your order? Call us:",
      pay: "Complete payment",
      notFound: {
        title: "We could not find that order",
        body: "The reference does not match an order from this browser, or the link is no longer valid. If you have the reference in writing, keep it and contact us by phone.",
        catalogue: "Browse the catalogue",
        track: "Track an order",
      },
      follow: "Follow my order",
    },
  },

  /**
   * BAG — the live bag surface.
   *
   * Shipping is included in every order and IVA in every price (owner,
   * 2026-12-30). Both are facts, not offers with a condition.
   */
  bagUi: {
    each: "each",
    remove: "Remove",
    removed: "You removed {name}.",
    undo: "Undo",
    giftRow: "Free bacteriostatic water",
    giftCount: "{n} free",
    decrease: "Decrease quantity",
    increase: "Increase quantity",
    shippingFree: "Included",
    totalsNote: "Prices in MXN, IVA included.",
    /** The summary that opens on adding, over any page. */
    added: "You added {name}, {presentation}.",
    addedMany: "You added {n} products.",
    close: "Close",
    keepShopping: "Keep shopping",
    fullBag: "Open the full bag",
    delivery: "Delivery",
    madeToOrder: {
      title: "About {weeks} weeks",
      body: "Includes a made-to-order product. Once we receive it, we ship everything together.",
    },
    /* What moved since it was added: said before continuing. */
    repriced: "{name}: the price changed from {was} to {now}.",
    gone: "{name} is no longer available and left your bag.",
    unchecked: "We could not check prices and times just now. They are reviewed when you continue.",
  },

  /** Commerce controls on a product page. */
  commerceUi: {
    add: "Add to bag",
    added: "Added",
    soldOut: "Sold out",
    unavailable: "Purchasing opens once the regulatory review is complete.",
    decrease: "Decrease quantity",
    increase: "Increase quantity",
  },

  /**
   * COMMERCE VOCABULARY.
   *
   * The three stock states, and nothing warmer. "In stock" is a claim about
   * our own supply, so it may only ever be rendered from a value an owner has
   * actually set — never as a default.
   */
  commerce: {
    availability: {
      "in-stock": "In stock",
      "made-to-order": "Made to order",
      unavailable: "Sold out",
    },
    madeToOrder: "Made to order: arrives in about {weeks} weeks",
  },

  /** The research-use condition — one wording for the whole site. See `es.ts`. */
  researchUse: {
    label: "Research use only",
    statement:
      "Materials intended for laboratory work. They are not medicines, supplements or cosmetics, and they are not sold for consumption or for human or veterinary use.",
    readMore: "What this means",
  },

  /**
   * WHAT COMES INCLUDED (owner, 2026-12-30): shipping, and a free vial of
   * bacteriostatic water. Said the same way across the shop. `{price}` comes
   * from the price list. Never says what the water is for or how to use it.
   */
  offer: {
    label: "Included with your purchase",
    strip: {
      shipping: "Shipping included anywhere in Mexico",
      shippingShort: "Shipping included",
      gift: "Free bacteriostatic water with every product",
      giftShort: "Free water",
    },
    band: {
      title: "Every purchase includes more",
      shipping: {
        figure: "$0",
        title: "Shipping included, always",
        body: "On every order, anywhere in Mexico, with no minimum. Need it sooner? Choose priority shipping at checkout and cover only the difference.",
        alt: "NEOGEN box beside a 10 mg vial of tirzepatide.",
      },
      gift: {
        title: "Free bacteriostatic water",
        body: "One 3 ml vial with every product you buy. It is added to your order automatically.",
        value: "On its own: {price}",
        free: "Free",
        alt: "NEOGEN vial of bacteriostatic water.",
      },
    },
    product: {
      gift: "Free 3 ml bacteriostatic water",
      giftNote: "One with every vial. {price} on its own.",
      shipping: "Shipping included anywhere in Mexico",
      shippingNote: "No minimum purchase.",
    },
    line: { tag: "Free gift", price: "Free", quantity: "Quantity" },
  },

  /** Shipping templates. Values are filled from `config/site` — see `es.ts`. */
  shipping: {
    label: "Shipping",
    national: "We ship anywhere in Mexico.",
    priority: "{zone}: estimated delivery in {days} business day.",
    standard: "Rest of the country: up to {days} business days.",
    madeToOrder: "Made-to-order products: about {weeks} weeks.",
    free: "Included in every order, with no minimum.",
    and: "and",
  },

  editorial: {
    eyebrow: "NEOGEN Research",
    title: "Short guides",
    lede: "Vocabulary, documentation and the handling of laboratory materials. What can be explained honestly, explained.",
    index: "All guides",
    topics: {
      vocabulary: "Vocabulary",
      documentation: "Documentation",
      handling: "Handling",
      "research-use": "Research use",
    },
    published: "Published",
    updated: "Updated",
    readNext: "Read next",
    backToIndex: "Back to notes",
    relatedProducts: "Related compounds",
    relatedAreas: "Related areas",
    readingNote: "A NEOGEN editorial note. It does not describe the use of any compound.",
  },

  faq: {
    eyebrow: "Help",
    title: "Frequently asked questions",
    lede: "What people ask before buying, answered with what we actually know.",
    all: "See all questions",
    topics: {
      peptides: "About peptides",
      "research-use": "Research use",
      documentation: "Documentation and quality",
      ordering: "Orders and payment",
      shipping: "Shipping",
      handling: "Handling and storage",
      contact: "Contact",
    },
    contactTitle: "Question not here?",
    contactBody: "The phone is the support channel operating today.",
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
    label: "Research areas",
    /** Eyebrow above the product name on a PDP. */
    productLabel: "Research area",
    all: "Full catalogue",
    countLabel: "Compounds",
    /** The area as a scope (areas identity pass, 2026-10-05). */
    scope: {
      products: "{n} compounds in the catalogue",
      research: "{n} compounds in the compendium",
      several: "{n} areas",
      toProducts: "The area's products",
      toResearch: "The area's research",
      productsOf: "{area} products",
    },
    /** Design preview — development only; see the Spanish source. */
    preview: {
      label: "Design preview · Sample data",
      body: "Context, research and documentation shown with sample data for design review. This page exists only in development and is never published.",
      back: "See the real page",
    },
    research: {
      title: "Connected research",
      lede: "The references cited by this area's compounds and its context.",
      references: "References",
      citingCompounds: "Citing compounds",
      hub: "NEOGEN Research index",
      /** The sources folded after the first ones. */
      more: "See the other {n} references",
    },
    related: {
      title: "Related areas",
      shared: "{n} shared",
    },
    /** Area page sections after the masthead — see the Spanish source. */
    page: {
      context: {
        title: "Area context",
        themes: "Research themes",
        pathways: "Pathways studied",
      },
      compounds: {
        title: "All compounds",
      },
      evidence: {
        title: "Documentation in this area",
        lede: "Each document covers only the presentation or lot it examines. A record never extends to the rest of the area.",
        records: "Public records",
        compounds: "Compounds with a record",
        presentations: "Presentations with a record",
        caption: "Public documentation records for this area's compounds",
        explorer: "Explore the documentation",
      },
      continue: {
        title: "Keep exploring",
        nextArea: "Next area",
        catalogue: "Catalogue",
        catalogueName: "All compounds",
        research: "Research",
        researchName: "NEOGEN Research",
        researchMeta: "Compound and area index",
        materials: "Consumables",
      },
    },
    areas: {
      metabolic: {
        short: "Metabolism",
        title: "Metabolic Research",
        body: "Compounds studied in the context of metabolic regulation.",
      },
      recovery: {
        short: "Recovery",
        title: "Recovery & Repair",
        body: "Compounds studied in the context of tissue repair.",
      },
      longevity: {
        short: "Longevity",
        title: "Longevity & Cellular",
        body: "Compounds studied in the context of cellular ageing.",
      },
      growth: {
        short: "Growth",
        title: "Growth & Performance",
        body: "Compounds studied in the context of growth pathways.",
      },
      skin: {
        short: "Skin",
        title: "Skin & Aesthetics",
        body: "Compounds studied in the context of the dermal matrix and pigment.",
      },
      neuro: {
        short: "Neuro",
        title: "Neuro & Sleep",
        body: "Compounds studied in the context of cognitive function and sleep.",
      },
      hormonal: {
        short: "Hormonal",
        title: "Hormonal & Reproductive",
        body: "Compounds studied in the context of hormonal regulation.",
      },
      materials: {
        short: "Materials",
        title: "Research Materials",
        body: "Solvents and consumables for laboratory preparation and handling.",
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
    compound: "Compound",
    peptide: "Peptide",
    protein: "Protein",
    "small-molecule": "Small molecule",
    "vitamin-cofactor": "Vitamin / cofactor",
    "amino-acid-derivative": "Amino acid derivative",
    blend: "Blend",
    solvent: "Solvent",
  },

  status: {
    /**
     * Neutral verification vocabulary.
     *
     * `pending` is the only honest state for a document that has not been
     * produced; `placeholder` marks a field whose value is not yet a business
     * fact. Neither may ever be paired with a positive assertion.
     */
    pending: "Pending verification",
    /** SYSTEM STATUS V1 technical convention: LABEL — PLACEHOLDER. */
    placeholder: "PLACEHOLDER",
  },

  track: {
    title: "Track my order",
    intro:
      "Enter your order number and the email you placed it with. You will see which step it is at and, once it ships, its carrier and tracking number.",
    notesLabel: "About tracking",
    where:
      "Your order number starts with NG- and appears on the confirmation. If you received an email about your order, its link opens the full order without typing anything.",
    privacy:
      "For your privacy, this shows only the status and tracking. The full address appears only from the link in your emails or in the browser where you placed the order.",
    help: "Can't find your order number? Call us:",
    form: {
      order: { label: "Order number", hint: "For example, NG-MV0I9PJD-FQD." },
      email: { label: "Email", hint: "The same one you used to place the order." },
      submit: "See status",
      pending: "Looking…",
      errors: {
        terms_required: "To see your order, first accept the Terms & Conditions.",
        invalid: "Check the order number (it starts with NG-) and the email.",
        no_match:
          "We could not find an order with that number and that email. Check both and try again.",
        rate_limited: "Too many attempts in a short time. Wait a few minutes and try again.",
      },
    },
  },

  footer: {
    tagline: "Research compounds. Built around evidence.",
    about: "Research compound laboratory. Documentation-first methodology.",
    contact: "Contact",
    serviceArea: "Service area",
    national: "Nationwide",
    columns: {
      products: "Products",
      research: "Research",
      help: "Help",
    },
    links: {
      compendium: "Compounds",
      lines: "Research lines",
      glossary: "Glossary",
      start: "Start here",
      handling: "Laboratory handling",
      allCompounds: "All compounds",
      documentation: "How quality is documented",
      peptides: "What is a peptide",
      notes: "Short guides",
      faq: "Frequently asked questions",
      track: "Track my order",
    },
  },

  error: {
    notFoundTitle: "Page not found",
    notFoundBody: "The page you are looking for does not exist or has moved.",
    genericTitle: "Something went wrong",
    genericBody: "An unexpected error occurred. Please try again.",
    retry: "Try again",
    backHome: "Back to home",
    loading: "Loading…",
  },
};

export default en;
