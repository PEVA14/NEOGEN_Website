import { OfferBand } from "@/components/commerce/Offer";

import { AreaShelf } from "@/components/catalog/Storefront";
import {
  GlowMoment,
  Hero,
  MaterialMoment,
  RetaExperience,
  type GlowMomentCopy,
  type HeroCopy,
  type MaterialMomentCopy,
  type RetaExperienceCopy,
} from "@/components/experience";
import {
  AreaExplorer,
  ClosingShelf,
  HomeGateway,
  Passage,
  ScienceBand,
  SectionSeam,
  WorldBand,
} from "@/components/home";
import type { GatewayData } from "@/components/home/HomeGateway";
import { HeroHandoff } from "@/components/home/HeroHandoff";
import { StageHost } from "@/components/experience/StageHost";
import type { Lettering } from "@/components/brand/BrandLetter";
import { ProductLine } from "@/components/home/ProductLine";
import { Explora } from "@/components/explora/Explora";
import { Polyptych } from "@/components/explora/Polyptych";
import { Quarry } from "@/components/explora/Quarry";
import { Windows } from "@/components/explora/Windows";
import { PageTransition } from "@/components/vial-transition/PageTransition";
import { routes } from "@/config/routes";
import { getWorld, type WorldId } from "@/config/worlds";
import { localeTags, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { productMedia } from "@/content/media";
import { homeData } from "@/server/home";

/**
 * HOME — the brand, then the store opening up beneath it.
 *
 *   Hero            Experience  the poster NEOGEN; on scroll it condenses into
 *                               the header's wordmark
 *   01 Explora      Quiet       the store's doors: blocks of stone; on a phone,
 *                               one vial cut into panels
 *   02 Insignia     Dark        the three worlds, each resolving into commerce
 *   03 Colección    Dark→paper  eight areas, each shown by its entry product
 *   RETA            Impact      the object, resolving into RETA
 *   04 Por área     Area wash   a category's atmosphere and four more products
 *   GLOW            Impact      light, resolving into GLOW
 *   05 Evidencia    Quiet       counted, sourced, brief
 *   GHK-Cu          Impact      material, resolving into GHK-Cu
 *   06 Catálogo     Quiet       the whole catalogue as a directory, by area
 *
 * brand → exploration → products → experience → discovery → trust → products.
 *
 * THE UI STAYS QUIET; THE PRODUCTS GET LOUD. Colour arrives in steps: the
 * neutral NEOGEN interface, then an area's own wash (never one beige for every
 * generic product), then a flagship world. RETA blue, GLOW amber and GHK-Cu
 * copper stay the strongest moments on the page.
 *
 * EVERYTHING IS READ FROM THE REGISTRIES (`server/home`): counts, prices,
 * presentations, the products on every shelf and the rule that picked them.
 * Media is what exists — the approved studio stills and, where none exists,
 * the drawn product object. No badge, review, discount, stock level or claim
 * appears anywhere. Atlas is V2 and is not linked.
 *
 * Two structural rules from the reference set still hold: only Quiet sections
 * are numbered, and no two Impact sections are adjacent.
 *
 * PASSAGES (owner, 2026-10-07). The sections after the hero are layers. How
 * each is left is chosen for rhythm — a full `travel` into the three worlds
 * and into GHK-Cu, a `dusk` behind RETA and before GLOW — and each flagship
 * ARRIVES in its own character: RETA calibrated (a measured hairline opens
 * across its edge), GLOW out of the dark into light, GHK-Cu with light
 * running across copper. See `Passage`.
 *
 * SEAMS (UX pass, 2026-10-07). Where a world gives way to paper — RETA,
 * GLOW and GHK-Cu each into the Quiet section after it — a `SectionSeam` lets
 * the world's ground reach into the arriving section and lift as the reader
 * scrolls it up: the impact releases into the quiet instead of being cut off.
 * The way INTO a world stays the clean edge with its accent rule (settled,
 * DEFERRED_POLISH): a paper veil over a dark world read as fog.
 */
/**
 * "Explora NEOGEN". The page's own is `elegida`: B, "Cantera", with A,
 * "Políptico", on a phone (owner, 31 December 2026; see `Explora`). The mosaic
 * it replaced and each direction alone stay as review pages only.
 */
export type ExploraDirection = "elegida" | "mosaico" | "a" | "b" | "c";

const REGISTER = {
  es: {
    name: "Registro",
    body: "Cada presentación, su concentración y su precio en una sola tabla.",
  },
  en: { name: "Register", body: "Every presentation, its strength and its price in one table." },
} as const;

export async function HomeView({
  locale,
  explora = "elegida",
  lettering = "tinta",
}: {
  locale: Locale;
  explora?: ExploraDirection;
  lettering?: Lettering;
}) {
  const dict = await getDictionary(locale);
  const home = dict.home;
  const from = dict.products.catalog.from;
  const path = (to: string) => localizePath(to, locale);

  const data = await homeData(locale);
  const areaLabel = (id: keyof typeof dict.discovery.areas) => dict.discovery.areas[id].short;

  const heroCopy: HeroCopy = { ...home.hero, ctaHref: path(routes.products) };

  /*
   * WHERE EACH EXPERIENCE MOMENT RESOLVES: the product itself — name, range,
   * price and one action into its page — read from the same registry data as
   * every shelf.
   */
  const commerceFor = (world: WorldId, cta: string) => {
    const p = data.flagships.find((item) => item.world === world);
    if (!p) return null;
    return { name: p.name, range: p.range, price: p.price, priceFrom: from, href: p.href, cta };
  };
  const retaCommerce = commerceFor("reta", home.reta.cta);
  const glowProduct = commerceFor("glow", home.glow.cta);
  const ghkProduct = commerceFor("ghk-cu", home.ghkcu.cta);

  /*
   * RETA's facts: labelled, plain, and read from the registry — its area, its
   * pack, every presentation with its own price.
   */
  const reta = data.flagships.find((item) => item.world === "reta");
  const facts = home.reta.facts;
  const retaArea = reta?.primaryArea ? dict.discovery.areas[reta.primaryArea].short : null;
  const retaCopy: RetaExperienceCopy = {
    eyebrow: home.reta.eyebrow,
    title: home.reta.title,
    subtitle: reta?.name ?? home.reta.subtitle,
    lede: home.reta.lede,
    facts: [
      [
        {
          label: facts.what.label,
          title: facts.what.title,
          body: (reta?.pack ? facts.what.body : facts.what.bodyNoPack)
            .replace("{area}", retaArea ?? "")
            .replace("{pack}", String(reta?.pack ?? "")),
        },
        { label: facts.packaging.label, title: facts.packaging.title, body: facts.packaging.body },
      ],
      [
        {
          label: facts.presentations.label,
          title: facts.presentations.title.replace("{n}", String(reta?.ladder.length ?? 0)),
          ladder: reta?.ladder ?? [],
        },
        {
          label: facts.documentation.label,
          title: facts.documentation.title,
          body: facts.documentation.body,
        },
      ],
    ],
    commerce: retaCommerce ?? undefined,
    vialAlt: home.reta.vialAlt,
    loadingLabel: home.reta.loadingLabel,
    staticLabel: home.reta.staticLabel,
  };

  /*
   * GLOW, set out as what it is: a blend. Parts, milligrams and shares from its
   * printed composition; each part linked to the product that sells it alone.
   */
  const glow = data.flagships.find((item) => item.world === "glow");
  const glowCopy: GlowMomentCopy | null =
    glow && glowProduct
      ? (() => {
          const parts = glow.components ?? [];
          const total = parts.reduce((sum, part) => sum + part.mg, 0);
          const single = glow.ladder.length === 1 ? glow.ladder[0].label : null;
          /* Whole percentages that always total 100 (largest remainder). */
          const exact = parts.map((part) => (total > 0 ? (part.mg / total) * 100 : 0));
          const shares = exact.map(Math.floor);
          exact
            .map((value, i) => ({ i, rest: value - Math.floor(value) }))
            .sort((x, y) => y.rest - x.rest)
            .slice(0, 100 - shares.reduce((sum, v) => sum + v, 0))
            .forEach(({ i }) => (shares[i] += 1));
          return {
            /* The live object for the section's stage; null keeps the drawn
               plate, which is also the fallback while the GLB loads. */
            model: productMedia("glow").model,
            eyebrow: home.glow.eyebrow,
            title: home.glow.title,
            name: glow.name,
            lede: home.glow.lede
              .replace("{n}", String(parts.length))
              .replace("{total}", String(total)),
            blend:
              parts.length > 1
                ? {
                    label: home.glow.blend.label,
                    parts: parts.map((part, i) => {
                      const percent = total > 0 ? shares[i] : 0;
                      return {
                        name: part.product?.name ?? part.name,
                        amount: `${part.mg} mg`,
                        share: home.glow.blend.share.replace("{pct}", String(percent)),
                        percent,
                        alone: part.product
                          ? {
                              label: home.glow.blend.alone,
                              href: part.product.href,
                              price: part.product.price,
                              from,
                            }
                          : undefined,
                      };
                    }),
                  }
                : undefined,
            presentation: {
              label: home.glow.presentation.label,
              items: [
                ...(single && glow.pack
                  ? [
                      home.glow.presentation.pack
                        .replace("{strength}", single)
                        .replace("{n}", String(glow.pack)),
                    ]
                  : []),
                ...(glow.perVial
                  ? [home.glow.presentation.perVial.replace("{price}", glow.perVial)]
                  : []),
              ],
            },
            product: glowProduct,
          };
        })()
      : null;

  /*
   * GHK-Cu, as its record: the presentations drawn to scale, the areas it is
   * filed under, the blends that contain it and its sourced profile.
   */
  const ghk = data.flagships.find((item) => item.world === "ghk-cu");
  const strata = home.ghkcu.strata;
  const heaviest = Math.max(1, ...(ghk?.ladder.map((step) => step.mg ?? 0) ?? []));
  const listFormat = new Intl.ListFormat(localeTags[locale], { type: "conjunction" });
  const ghkCopy: MaterialMomentCopy | null =
    ghk && ghkProduct
      ? {
          model: productMedia("ghk-cu").model,
          eyebrow: home.ghkcu.eyebrow,
          title: home.ghkcu.title,
          name: ghk.name,
          lede: home.ghkcu.lede
            .replace("{n}", String(ghk.ladder.length))
            .replace("{list}", listFormat.format(ghk.ladder.map((step) => step.label))),
          presentations: {
            label: strata.presentations.label,
            steps: ghk.ladder.map((step) => ({
              label: step.label,
              weight: step.mg ? Math.round((step.mg / heaviest) * 100) : 100,
              pack: step.vials
                ? strata.presentations.pack.replace("{n}", String(step.vials))
                : null,
              price: step.price,
              perVial: step.perVial
                ? strata.presentations.perVial.replace("{price}", step.perVial)
                : null,
            })),
          },
          areas:
            ghk.areas.length > 0
              ? {
                  label: strata.areas.label,
                  items: ghk.areas.map((area) => ({
                    id: area.id,
                    name: areaLabel(area.id),
                    href: area.href,
                  })),
                }
              : undefined,
          usedIn:
            ghk.usedIn.length > 0
              ? {
                  label: strata.usedIn.label,
                  items: ghk.usedIn.map((blend) => ({
                    name: blend.name,
                    href: blend.href,
                    body: strata.usedIn.body
                      .replace("{mg}", String(blend.mg))
                      .replace("{total}", String(blend.total)),
                  })),
                }
              : undefined,
          research:
            ghk.hasProfile && ghk.references > 0
              ? {
                  label: strata.research.label,
                  body: strata.research.body.replace("{n}", String(ghk.references)),
                  action: strata.research.action,
                  href: `${ghk.href}#overview-title`,
                }
              : undefined,
          product: ghkProduct,
        }
      : null;

  const catalogPath = path(routes.products);
  const gateway: GatewayData = {
    counts: data.counts,
    lowestPrice: data.lowestPrice,
    areas: data.areas.map((area) => ({
      id: area.id,
      label: areaLabel(area.id),
      count: area.count,
      href: area.href,
    })),
    worlds: data.flagships.map((f) => ({
      world: f.world,
      label: getWorld(f.world).label,
      name: f.name,
      href: f.href,
      price: f.price,
    })),
    /* Real searches: each area's entry compound, straight to its results. */
    suggestions: [
      ...new Set(
        data.areas.flatMap((area) => (area.entry && !area.entry.world ? [area.entry.name] : [])),
      ),
    ]
      .slice(0, 6)
      .map((name) => ({
        label: name,
        href: `${catalogPath}?q=${encodeURIComponent(name)}`,
      })),
    strengths: data.strengths.map((label) => ({
      label,
      href: `${catalogPath}?q=${encodeURIComponent(label)}`,
    })),
    recentReferences: data.recentReferences,
    links: {
      catalog: catalogPath,
      areas: "#coleccion",
      research: data.links.research,
      explorer: data.links.explorer,
    },
  };

  return (
    <PageTransition>
      {/* The one 3D canvas the hero, RETA, GLOW and GHK-Cu stages share — it
          travels to whichever is on screen (see `StageHost`). */}
      <StageHost />
      <Hero copy={heroCopy} lettering={lettering} />
      {/* The poster's letters travel down and stand behind the six vials. */}
      <HeroHandoff />

      {/* Into the worlds: the one full travel at the top of the page. */}
      <Passage leave="travel">
        <ProductLine
          lettering={lettering}
          items={data.line.map((item) => ({
            ...item,
            pack: dict.products.card.pack.replace("{n}", "1"),
          }))}
          copy={{
            ...home.line,
            action: home.line.action.replace("{n}", String(data.counts.products)),
          }}
          href={catalogPath}
        />
        {explora === "elegida" ? <Explora copy={home.gateway} data={gateway} /> : null}
        {explora === "a" ? <Polyptych copy={home.gateway} data={gateway} /> : null}
        {explora === "b" ? <Quarry copy={home.gateway} data={gateway} /> : null}
        {explora === "c" ? (
          <Windows copy={home.gateway} data={gateway} register={REGISTER[locale]} />
        ) : null}
        {explora === "mosaico" ? <HomeGateway copy={home.gateway} data={gateway} /> : null}
        {/* What every purchase includes: said once, large, before the shelves. */}
        <OfferBand copy={dict.offer} giftPrice={data.giftPrice} />
      </Passage>

      {/* Into RETA: the store dusks behind it, and RETA arrives calibrated. */}
      <Passage leave="dusk">
        <WorldBand
          copy={{
            index: home.worlds.index,
            label: home.worlds.label,
            title: home.worlds.title,
            lede: home.worlds.lede,
            action: home.worlds.action,
            actionHref: catalogPath,
            from,
          }}
          panels={data.flagships.map((f) => ({
            world: f.world,
            brand: getWorld(f.world).label,
            worldLabel: home.products.worldLabels[f.world],
            tagline: home.worlds.taglines[f.world],
            name: f.name,
            href: f.href,
            range: f.range,
            price: f.price,
            scene: f.scene,
            image: f.image,
          }))}
        />

        <AreaShelf
          id="coleccion"
          allHref={catalogPath}
          areas={data.areas.map((area) => ({
            id: area.id,
            href: area.href,
            label: areaLabel(area.id),
            count: area.count,
          }))}
          copy={{
            index: home.collection.index,
            label: home.collection.label,
            title: home.collection.title
              .replace("{n}", String(data.counts.products))
              .replace("{areas}", String(data.counts.areas)),
            count: home.collection.count,
            all: home.collection.action,
          }}
        />
      </Passage>

      {/* Impact — the object, resolving into RETA. */}
      <Passage arrive="reta">
        <RetaExperience copy={retaCopy} />
      </Passage>

      <SectionSeam world="reta" ground="var(--world-void)" />
      {/* Into GLOW: the explorer dims, and GLOW comes up out of the dark. */}
      <Passage leave="dusk">
        <AreaExplorer
          locale={locale}
          copy={{ ...home.explorer, cta: home.products.cta }}
          areas={data.areas.map((area) => ({
            id: area.id,
            short: areaLabel(area.id),
            title: dict.discovery.areas[area.id].title,
            body: dict.discovery.areas[area.id].body,
            href: area.href,
            count: area.count,
            price: area.entry?.price ?? null,
            products: area.shelf.map((p) => ({
              slug: p.slug,
              name: p.name,
              href: p.href,
              world: p.world,
              range: p.range,
              presentations: p.presentations,
              price: p.price,
            })),
          }))}
        />
      </Passage>

      {/* Impact — light, resolving into GLOW. */}
      <Passage arrive="glow">
        {glowProduct && glowCopy ? <GlowMoment copy={glowCopy} /> : null}
      </Passage>

      <SectionSeam world="glow" ground="var(--world-void)" />
      {/* Into GHK-Cu: Evidencia sinks away under the copper plate. */}
      <Passage leave="travel">
        <ScienceBand
          index={home.science.index}
          label={home.science.label}
          title={home.science.title}
          lede={home.science.lede}
          stats={[
            { value: data.counts.profiles, label: home.science.profiles },
            { value: data.counts.references, label: home.science.references },
            { value: data.counts.areas, label: home.science.areas },
          ]}
          structure={{
            labels: {
              profiles: home.science.profiles,
              references: home.science.references,
              areas: home.science.areas,
            },
            profiles: data.evidence.profiles,
            references: data.evidence.references,
            areas: data.evidence.areaIds.map((id) => ({
              id,
              label: dict.discovery.areas[id].short,
            })),
            copy: home.science.structure,
          }}
          actions={[
            { href: data.links.research, label: home.science.action },
            ...(data.links.references
              ? [{ href: data.links.references, label: home.science.referencesAction }]
              : []),
          ]}
        />
      </Passage>

      {/* Impact — material, resolving into GHK-Cu. */}
      <Passage arrive="ghk-cu">{ghkCopy ? <MaterialMoment copy={ghkCopy} /> : null}</Passage>

      <SectionSeam world="ghk-cu" ground="var(--world-void)" />
      <Passage>
        <ClosingShelf
          copy={home.closing}
          areas={data.directory.map((area) => ({
            id: area.areaId,
            name: areaLabel(area.areaId),
            href: area.href,
            items: area.items,
          }))}
          counts={data.counts}
          href={catalogPath}
        />
      </Passage>
    </PageTransition>
  );
}
