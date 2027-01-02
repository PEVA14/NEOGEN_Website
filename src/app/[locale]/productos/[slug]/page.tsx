import { notFound } from "next/navigation";

import { SectionHeader } from "@/components/layout";
import { Container, Section } from "@/components/primitives";
import { TrackOnce } from "@/analytics/TrackOnce";
import { AddToBag, ResearchUseNotice } from "@/components/commerce";
import {
  CommercePanel,
  MediaStrip,
  ladderStep,
  ProductStage,
  WorldMaterial,
} from "@/components/product";
import { QualityRecord } from "@/components/quality";
import { PageTransition } from "@/components/vial-transition/PageTransition";
import { benchFor } from "@/components/spec-ribbon/benches";
import { RibbonBench } from "@/components/spec-ribbon/RibbonBench";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { getWorld } from "@/config/worlds";
import { labelFor } from "@/components/experience/studio/labelText";
import type { GalleryMedia } from "@/components/product/gallery/ProductGallery";
import {
  CLOSURE_FILE,
  frontFile,
  angleFile,
  inRenderedVial,
  shipsAsPowder,
  isPhotographed,
  labelFile,
} from "@/content/media/presentationStills";
import { comesWithGift } from "@/domain/gift";
import { fulfilmentFacts, priorityZone, supports } from "@/domain/fulfilment";
import { SHELF_GROUND } from "@/content/media/catalogueStills";
import { standInFile } from "@/content/media/standIns";
import { commerceStill, galleryImages, productMedia, resolveStageStill } from "@/content/media";
import { ProductLead } from "@/components/product/ProductLead";
import { ProductBench, type BenchSpecimen } from "@/components/product/bench/ProductBench";
import { AssurancePlates } from "@/components/product/AssurancePlates";
import { MoreInArea } from "@/components/product/MoreInArea";
import { ScienceSummary } from "@/components/product/ScienceSummary";
import { blendConstituents } from "@/components/product/glow/composition";
import { GlowConstituents } from "@/components/product/glow/GlowConstituents";
import { GlowComposition } from "@/components/product/glow/GlowComposition";
import { specimenFor } from "@/components/vial-transition/specimens";
import { hasRecord } from "@/content/compendium";
import { publicSimpleEffects } from "@/content/effects";
import { publicOverview, shopStudiedFor } from "@/content/overview";
import { resolveEvidence } from "@/domain/quality";
import {
  formatStrength,
  getProduct,
  presentationRange,
  isPublishable,
  products,
  publishedProducts,
} from "@/data/catalog";
import { formatPrice, getPrices } from "@/data/commerce";
import { productsInArea, publicAreasFor } from "@/data/discovery";
import { isLocale, localeTags } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { alternates } from "@/lib/alternates";
import { bagEnabled } from "@/payments";
import { availabilityFor } from "@/server/availability";
import { cardDetailsCopy, catalogCopy, catalogEntries } from "@/server/catalog";
import { fillTemplate, presentationSummary, socialMetadata } from "@/lib/meta";
import { fill } from "@/server/knowledge";

import type { Metadata } from "next";

/**
 * PRODUCT DETAIL — every product in the catalogue.
 *
 * TWO TEMPLATES, ONE PAGE.
 * -----------------------
 * The three flagships open in `ProductStage`: their own Experience world, a
 * live 3D viewer, commerce inside the environment. Every other product opens
 * on `ProductBench`: the same information architecture, the product standing
 * in its studio in the bright field — set down when it arrives, responsive at
 * rest, quiet after (owner, 2026-10-02: "every product is alive; flagships are
 * simply allowed to become cinematic"). A world costs a GLB, an art direction
 * and a WebGL context; the bench costs images and CSS.
 *
 * Below the opening both are identical — specifications, documentation,
 * research, related compounds — because that spine is the product record, and
 * it should not depend on whether a compound happens to be a flagship.
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};

  const product = getProduct(slug);
  if (!product) return {};

  const dict = await getDictionary(locale);
  /*
   * A description built from this product's own record. Without it every
   * product page inherited the site-wide line, so 83 URLs per locale shared one
   * search-result snippet.
   */
  const description = fillTemplate(dict.meta.descriptions.product, {
    name: product.name,
    classification: dict.products.catalog.categoryLabels[product.category],
    presentations: presentationSummary(product.variants.map((v) => formatStrength(v.strength))),
  });

  /*
   * THE SOCIAL CARD USES A PHOTOGRAPH OR THE BRAND CARD — never the diagram.
   *
   * Where a product has real primary media, that becomes its share image: one
   * asset, registered once, reaching the card, the page and the link preview.
   * Where it does not, `socialMetadata` falls back to the locale's generated
   * brand card.
   *
   * The DIAGRAM is deliberately not a candidate. On the page it sits in a
   * framed plate that reads as a technical drawing; in a link preview it would
   * arrive with no frame and no context, where it reads as a photograph of a
   * product we have not photographed.
   */
  return {
    title: product.name,
    description,
    ...socialMetadata({
      locale,
      path: routes.product(product.slug),
      title: product.name,
      description,
      image: productMedia(product.slug, locale).primary,
    }),
    alternates: alternates(locale, routes.product(product.slug)),
  };
}

/*
 * Every publishable product, in both locales. `dynamicParams = false` makes an
 * unknown slug a REAL 404 — `notFound()` from a dynamically rendered segment
 * answers HTTP 200, which search engines index as a valid page.
 */
export const dynamicParams = false;

/*
 * Re-rendered at most every 5 minutes, so "Sobre pedido" follows the stock
 * counts without a rebuild (B4). Checkout reads live stock regardless, so a
 * page a few minutes old is corrected before anyone pays.
 */
export const revalidate = 300;

export async function generateStaticParams() {
  return publishedProducts.map((product) => ({ slug: product.slug }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const product = getProduct(slug);
  if (!product || !isPublishable(product)) notFound();

  const dict = await getDictionary(locale);
  const pdp = dict.pdp;
  const path = (to: string) => localizePath(to, locale);

  /* Only the three flagships have an Experience world. Whether one also has a
     3D viewer is a MEDIA question, not a world question: GLOW and GHK-Cu have
     worlds and no model, and open in their environment with the static plate. */
  const world = product.world ? getWorld(product.world) : null;
  const media = productMedia(product.slug, locale);
  /* Approved areas — 83 of 85 products have at least one. */
  const areas = publicAreasFor(product.slug);
  const gallery = galleryImages(media);
  /* Trust and understanding, resolved on the server. */
  const evidence = resolveEvidence(product);
  /* As the bench's rail and the price line print a presentation. */
  const presentationLabels = product.variants.map((v) => ({
    variantId: v.id,
    label: `${formatStrength(v.strength)}${
      v.vials ? ` · ${dict.products.card.pack.replace("{n}", String(v.vials))}` : ""
    }`,
    strength: formatStrength(v.strength),
  }));
  const overview = publicOverview(product.slug, locale);
  const variantIds = product.variants.map((v) => v.id);
  const commerce = await getPrices(variantIds);
  /* What the free water costs on its own, from the same price list. */
  const waterPrice = (await getPrices([siteConfig.gift.variantId])).get(siteConfig.gift.variantId);
  const giftPrice = waterPrice ? formatPrice(waterPrice, localeTags[locale]) : null;
  /*
   * EACH PRESENTATION'S OWN PICTURES (`content/media/presentationStills`). A
   * product sold in one presentation, and no flagship, is already cut out with
   * that strength on its label: the catalogue's own still.
   */
  const cut = specimenFor(product.slug);
  const ownFront = product.variants.length === 1 && !world ? cut?.specimen : null;
  const gift = comesWithGift(product.slug) ? siteConfig.gift : null;
  const giftImage = frontFile(siteConfig.gift.slug, siteConfig.gift.variantId);
  const frontOf = (variantId: string) =>
    isPhotographed(variantId)
      ? frontFile(product.slug, variantId)
      : (ownFront ?? frontFile(product.slug, variantId));
  const galleryMedia: GalleryMedia = {
    name: product.name,
    presentations: product.variants.map((v) => ({
      id: v.id,
      strength: formatStrength(v.strength),
      front: frontOf(v.id),
      label: labelFile(product.slug, v.id),
      angle: angleFile(product.slug, v.id),
      standIn: standInFile(product.slug, v.id),
      sameVial: inRenderedVial(v.strength),
      powder: shipsAsPowder(product),
    })),
    ground: SHELF_GROUND,
    closure: CLOSURE_FILE,
    gift: gift
      ? {
          image: giftImage,
          name: gift.name[locale],
          presentation: gift.presentation,
          tag: pdp.commerce.gift,
        }
      : null,
  };
  const fulfilment = fulfilmentFacts();
  const availability = await availabilityFor(variantIds);
  /*
   * WHAT TO LOOK AT NEXT. What relates two products here is the catalogue area,
   * so the shelf is the area's own list, A to Z, from the one after this
   * product and round to the top: an order, never a recommendation, and every
   * product is some page's neighbour. A flagship shows its two siblings. The 2
   * of 85 with no approved area show their supplier category.
   */
  const homeArea = areas[0] ?? null;
  const areaPool = [
    ...(homeArea
      ? productsInArea(homeArea.id)
      : products.filter((p) => p.category === product.category)),
  ]
    .filter(isPublishable)
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  const at = areaPool.findIndex((p) => p.slug === product.slug);
  const neighbours = product.world
    ? publishedProducts.filter((p) => p.world && p.slug !== product.slug)
    : [...areaPool.slice(at + 1), ...areaPool.slice(0, Math.max(at, 0))].slice(0, 4);
  const more = await catalogEntries(neighbours, {
    locale,
    dict,
    primaryArea: product.world ? undefined : homeArea?.id,
  });

  /*
   * GLOW: its composition, read into parts its light can separate into — each
   * linked to the product of that name, in proportion only when the parts add
   * up to the strength it is sold at (`glow/composition.ts`).
   */
  const soleStrength =
    product.variants.length === 1 && product.variants[0].strength.kind === "solid"
      ? product.variants[0].strength.mg
      : null;
  const constituents =
    world?.formation === "illumination"
      ? blendConstituents(product.composition, publishedProducts)
      : null;
  /* The live vial's own first frame, as the composition moment's still. */
  const glowStage = constituents ? specimenFor(product.slug)?.stage : null;
  const glowStill = glowStage
    ? { src: glowStage.src, width: glowStage.pixels.width, height: glowStage.pixels.height }
    : null;

  /* Where this product is filed: Productos, then its area. */
  const trail = [
    { label: pdp.commerce.trail, href: path(routes.products) },
    ...areas.slice(0, 1).map((area) => ({
      label: dict.discovery.areas[area.id].short,
      href: path(routes.area(area.slug)),
    })),
  ];
  const madeToOrder = fill(dict.commerce.madeToOrder, { weeks: fulfilment.madeToOrderWeeks });

  /* One column opens with these lines, before the gallery. */
  const lead = (
    <ProductLead
      name={product.name}
      trail={trail}
      trailLabel={pdp.commerce.trailLabel}
      presentations={product.variants.map((v) => {
        const price = commerce.get(v.id);
        const stock = availability.get(v.id);
        return {
          id: v.id,
          strength: formatStrength(v.strength),
          pack: v.vials ? dict.products.card.pack.replace("{n}", String(v.vials)) : null,
          price: price ? formatPrice(price, localeTags[locale]) : pdp.commerce.noPrice,
          priced: Boolean(price),
          availability: stock
            ? stock === "made-to-order"
              ? madeToOrder
              : dict.commerce.availability[stock]
            : null,
        };
      })}
      copy={{
        choose: pdp.commerce.variantLabel,
        currency: pdp.commerce.currencyTax,
        condition: dict.researchUse.label,
      }}
    />
  );

  const commercePanel = (
    <CommercePanel
      /* "What is this?" in plain words, before any science (`StudiedFor`). The
         Resumen científico below stays the evidence; this is orientation. */
      orientation={shopStudiedFor(product.slug, locale)?.text ?? null}
      /* Owner-authored Simple Effects — renders only when approved. */
      effects={publicSimpleEffects(product.slug, locale)}
      descriptor={
        constituents
          ? (className) => (
              <GlowConstituents
                parts={constituents}
                className={className}
                hrefFor={Object.fromEntries(
                  constituents
                    .filter((part) => part.slug)
                    .map((part) => [part.slug, path(routes.product(part.slug as string))]),
                )}
                linkLabel={pdp.shop.view}
              />
            )
          : undefined
      }
      world={product.world}
      /* Not for a flagship: its world is its identity. */
      area={
        !product.world && areas[0]
          ? {
              id: areas[0].id,
              label: dict.discovery.areas[areas[0].id].title,
              href: path(routes.area(areas[0].slug)),
            }
          : undefined
      }
      /* The world's character label, for the three flagships; the trail names
         every other product's area. */
      worldLabel={product.world ? dict.home.products.worldLabels[product.world] : ""}
      trailLabel={pdp.commerce.trailLabel}
      trail={trail}
      copy={{
        name: product.name,
        subtitle: product.subtitle,
        /* Composition where the source states one; otherwise nothing. The old
           copy described the glass vial, which is packaging, not product. */
        descriptor: product.composition,
        documentation: pdp.commerce.documentation,
        documentationHref: "#calidad",
      }}
      conditions={
        <ResearchUseNotice
          variant="panel"
          copy={dict.researchUse}
          href={path(routes.article("uso-exclusivo-en-investigacion"))}
        />
      }
    >
      <TrackOnce event={{ name: "product_viewed", product: product.slug, sku: null }} />
      <AddToBag
        slug={product.slug}
        name={product.name}
        variants={product.variants.map((v) => ({
          variantId: v.id,
          presentation: formatStrength(v.strength),
          image: frontOf(v.id),
          pack: v.vials ? dict.products.card.pack.replace("{n}", String(v.vials)) : null,
          price: commerce.get(v.id) ?? null,
          availability: availability.get(v.id) ?? null,
        }))}
        copy={{
          variantLabel: pdp.commerce.variantLabel,
          quantityLabel: pdp.commerce.quantityLabel,
          priceLabel: pdp.commerce.priceLabel,
          totalLabel: pdp.commerce.totalLabel,
          perVial: pdp.commerce.perVial,
          tax: pdp.commerce.tax,
          noPrice: pdp.commerce.noPrice,
          add: dict.commerceUi.add,
          added: dict.commerceUi.added,
          soldOut: dict.commerceUi.soldOut,
          unavailable: dict.commerceUi.unavailable,
          decrease: dict.commerceUi.decrease,
          increase: dict.commerceUi.increase,
          availability: dict.commerce.availability,
          madeToOrder,
        }}
        /* The BAG gate, not the payment gate: adding to a bag needs prices
           and a business decision, not a processor. Decided on the server so
           it is never re-derived in the browser. */
        enabled={bagEnabled()}
        localeTag={localeTags[locale]}
        gift={
          gift
            ? {
                image: giftImage,
                name: gift.name[locale],
                presentation: gift.presentation,
                price: giftPrice,
              }
            : null
        }
        contents={{
          title: dict.offer.label,
          vial: pdp.commerce.vial,
          vials: pdp.commerce.vials,
          gift: pdp.commerce.gift,
          giftValue: pdp.commerce.giftValue,
          shipping: dict.offer.product.shipping,
          estimate: supports("next-day-priority")
            ? fill(pdp.commerce.estimate, {
                zone: priorityZone(dict.shipping.and),
                priority: fulfilment.priorityDays,
                national: fulfilment.nationalDays,
              })
            : null,
          shippingLink: { label: pdp.commerce.shippingLink, href: "#envio" },
        }}
      />
    </CommercePanel>
  );

  /* The bench: the split render the card travels from, or the drawing. */
  const bench: BenchSpecimen | null = world
    ? null
    : cut
      ? {
          kind: "render",
          specimen: cut,
          alt: commerceStill(product.slug, locale)?.alt ?? product.name,
        }
      : { kind: "drawn", name: product.name, annotation: presentationRange(product) };

  return (
    <PageTransition>
      {/* 01 — THE PRODUCT. Flagship environment, the bench, or the quiet plate. */}
      {world ? (
        <Section
          mode="impact"
          surface="dark"
          padded={false}
          aria-label={product.name}
          className="overflow-x-clip"
        >
          <ProductStage
            lead={lead}
            world={world.id}
            /* Assets come from the media layer, keyed by this product's slug —
               the same lookup the card and the social card make. */
            modelPath={media.model}
            environment={world.environment}
            poster={resolveStageStill(media)}
            material={<WorldMaterial world={world.id} />}
            frameMarks={
              media.model ? <WorldMaterial world={world.id} interior={false} /> : undefined
            }
            /* The world's own name ("RETA", "GLOW", "GHK-Cu"), not the
               catalogue's fuller one (owner: no "Peptide" or "Research"
               across the field). */
            wordmark={world.label}
            posterAlt={product.name}
            /* The split studio still stands in here, and receives the card's
               specimen (the vial transition). */
            slug={product.slug}
            /* RETA's frame follows the vial as it turns (and a finger turns
               it). It prints no reading: the label itself is legible, and the
               name and its condition of use stand in the panel beside it. */
            inspection={[]}
            loadingLabel={dict.home.reta.loadingLabel}
            staticLabel={dict.home.reta.staticLabel}
            gallery={galleryMedia}
            galleryCopy={pdp.gallery}
            printed={labelFor(product.slug, product.name, "")}
          >
            {commercePanel}
          </ProductStage>
        </Section>
      ) : bench ? (
        /* The bench: the product standing in its studio, alive in the
           bright field (`components/product/bench`). */
        <Section mode="quiet" padded={false} aria-label={product.name}>
          <ProductBench
            lead={lead}
            slug={product.slug}
            areaId={areas[0]?.id ?? null}
            specimen={bench}
            gallery={galleryMedia}
            galleryCopy={pdp.gallery}
          >
            {commercePanel}
          </ProductBench>
        </Section>
      ) : null}

      {/* Supplementary photography, when it exists. Nothing today. */}
      {gallery.length > 0 ? (
        <Section mode="quiet" aria-label={pdp.inspectionLabel}>
          <Container width="full">
            <MediaStrip images={gallery} labels={pdp.media} />
          </Container>
        </Section>
      ) : null}

      {/*
       * SPECIFICATIONS — every presentation with its contents and price, then
       * the facts true of all of them. The rows only a verified source could
       * fill — purity, storage, molecular mass — are not rendered at all
       * rather than shown empty.
       *
       * "Clasificación de catálogo", not "Categoría": the value is where the
       * compound is filed, and several compounds filed under Péptidos are not
       * peptides.
       */}
      <Section
        mode="quiet"
        padded={false}
        aria-labelledby="spec-title"
        className="bg-(--surface-raised) py-(--space-xl)"
      >
        <Container width="full">
          <RibbonBench
            bench={benchFor(product.slug)}
            title={pdp.specifications.title}
            titleId="spec-title"
            name={product.name}
            alias={product.subtitle}
            steps={product.variants.map((v) => {
              const price = commerce.get(v.id);
              const stock = availability.get(v.id);
              const { value, unit } = ladderStep(v.strength, v.vials);
              return {
                id: v.id,
                strength: formatStrength(v.strength),
                value,
                unit,
                price: price ? formatPrice(price, localeTags[locale]) : null,
                contents: fill(
                  gift ? pdp.specifications.contentsGift : pdp.specifications.contents,
                  {
                    n: v.vials ?? 1,
                    gift: gift?.name[locale].toLowerCase() ?? "",
                    size: gift?.presentation ?? "",
                  },
                ),
                availability: stock ? dict.commerce.availability[stock] : null,
              };
            })}
            rows={[
              ...(product.composition
                ? [{ key: pdp.specifications.composition, value: product.composition }]
                : []),
              {
                key: pdp.specifications.classification,
                value: dict.products.catalog.categoryLabels[product.category],
              },
              /* Described where it is known: the 3 ml vial (`inRenderedVial`). */
              ...(product.variants.every((v) => inRenderedVial(v.strength))
                ? [{ key: pdp.specifications.packaging, value: pdp.specifications.packagingValue }]
                : []),
            ]}
            notice={dict.researchUse.label}
            containerNote={
              product.variants.every((v) => inRenderedVial(v.strength))
                ? null
                : pdp.gallery.otherContainer
            }
            copy={{
              caption: fill(pdp.specifications.table.caption, { name: product.name }),
              contents: pdp.specifications.table.contents,
              priceNote: pdp.specifications.priceNote,
              noPrice: pdp.specifications.table.noPrice,
            }}
          />
        </Container>
      </Section>

      {/* GLOW's composition, separated by its light (`product/glow`): the one
          flagship moment below the opening that says something about the product. */}
      {world && constituents && glowStill ? (
        <Section
          mode="impact"
          world={world.id}
          atmosphere
          padded={false}
          aria-labelledby="interlude-title"
        >
          <GlowComposition
            titleId="interlude-title"
            eyebrow={product.name}
            title={pdp.shop.composition}
            vial={{ ...glowStill, alt: product.name }}
            parts={constituents.map((part) => {
              return {
                ...part,
                // The composition's own spelling, as the line under the name.
                label: part.name,
                product: part.slug ? path(routes.product(part.slug)) : null,
                record: part.slug && hasRecord(part.slug) ? path(routes.compound(part.slug)) : null,
              };
            })}
            productLabel={pdp.shop.view}
            recordLabel={pdp.research.record}
            totalLabel={`${product.name} · ${soleStrength} mg`}
          />
        </Section>
      ) : null}

      {/* THE SCIENCE — only where approved, sourced content exists, never a
          heading over a placeholder. */}
      {overview ? (
        <ScienceSummary
          slug={product.slug}
          area={areas[0]?.id ?? null}
          locale={locale}
          dict={dict}
          overview={overview}
        />
      ) : null}

      {/* QUALITY AND SHIPPING — `#calidad` and `#envio`, where the commerce
          panel's links land. A product with public documents shows its ledger;
          one without states the policy once, on its photograph. */}
      {evidence.hasEvidence ? (
        <Section mode="quiet" rhythm="record" aria-labelledby="quality-title" id="calidad">
          <Container width="full">
            <SectionHeader scale="record" title={pdp.quality.title} id="quality-title" />
            <QualityRecord
              presentations={presentationLabels}
              evidence={evidence}
              copy={dict.quality.record}
              localeTag={localeTags[locale]}
            />
          </Container>
        </Section>
      ) : null}
      <Section as="div" mode="quiet" rhythm="record">
        <Container width="full">
          <AssurancePlates
            quality={
              evidence.hasEvidence
                ? null
                : {
                    title: pdp.quality.title,
                    statement: dict.quality.record.emptyTitle,
                    body: dict.quality.record.emptyBody,
                    alt: pdp.quality.alt,
                    guides: [
                      {
                        label: dict.quality.record.guides.coa,
                        href: path(routes.article("como-leer-un-certificado-de-analisis")),
                      },
                      {
                        label: dict.quality.record.guides.model,
                        href: `${path(routes.research)}#calidad`,
                      },
                    ],
                  }
            }
            shipping={{
              copy: pdp.shipping,
              and: dict.shipping.and,
              figure: dict.offer.band.shipping.figure,
              alt: dict.offer.band.shipping.alt,
            }}
            /* With purchasing off there is no order to track (as the footer). */
            trackHref={bagEnabled() ? path(routes.orderLookup) : null}
          />
        </Container>
      </Section>

      {/* KEEP LOOKING — the next four in its area, or a flagship's siblings. */}
      {more.length > 0 ? (
        <Section
          mode="quiet"
          padded={false}
          aria-labelledby="related-title"
          className="pb-(--section-pad-record)"
        >
          <Container width="full">
            <MoreInArea
              title={
                product.world
                  ? pdp.shop.title
                  : homeArea
                    ? fill(pdp.related.title, { area: dict.discovery.areas[homeArea.id].short })
                    : pdp.related.noArea
              }
              lede={product.world ? pdp.shop.lede : pdp.related.lede}
              products={more}
              areaLabels={catalogCopy(dict).areaLabels}
              tile={
                homeArea
                  ? {
                      id: homeArea.id,
                      href: path(routes.area(homeArea.slug)),
                      count: areaPool.length,
                      label: fill(pdp.related.all, { n: areaPool.length }),
                    }
                  : null
              }
              action={{ label: pdp.related.action, href: path(routes.products) }}
              locale={locale}
              from={dict.products.catalog.from}
              details={cardDetailsCopy(dict)}
            />
          </Container>
        </Section>
      ) : null}
    </PageTransition>
  );
}
