import { notFound } from "next/navigation";

import { CatalogBrowser } from "@/components/catalog";
import {
  AreaContext,
  AreaEvidence,
  AreaOpening,
  AreaResearch,
  AreaSection,
  ContinueDoors,
  Plate,
  PreviewBanner,
  RelatedAreas,
  type AreaEvidenceRow,
  type ContinueDestination,
} from "@/components/discovery";
import { Container } from "@/components/primitives";
import { TextLink } from "@/components/ui";
import { PageTransition } from "@/components/vial-transition/PageTransition";
import { routes } from "@/config/routes";
import { publicAreaOverview } from "@/content/areas";
import { hasRecord } from "@/content/compendium";
import { areaResearch } from "@/content/research";
import { frontFile } from "@/content/media/presentationStills";
import { formatStrength, publishedProducts, type Product } from "@/data/catalog";
import { formatPrice, getPrices } from "@/data/commerce";
import { areaBySlug, productsInArea, publicAreas } from "@/data/discovery";
import { continuePlan, entryOrder, relatedAreas } from "@/domain/discovery";
import { evidenceCoverage, publicEvidenceIndex } from "@/domain/quality";
import { localeTags, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizePath } from "@/i18n/routing";
import { catalogCopy, catalogEntries } from "@/server/catalog";
import { count } from "@/server/knowledge";

import type { AreaPreviewSources } from "@/content/preview/areaPreview";

/**
 * WHERE AN AREA PAGE'S DATA COMES FROM.
 *
 * `undefined` everywhere is the live page: real registries, real resolvers.
 * The development-only design preview passes sample sources through the SAME
 * functions (`content/preview/areaPreview`), so what it shows is exactly what
 * the live page will render once real sources and documents are approved.
 */
export interface AreaSources {
  areaOverviews: AreaPreviewSources["areaOverviews"];
  research: AreaPreviewSources["research"];
  quality: AreaPreviewSources["quality"];
}

/** How many of the area's vials its opening stands up; narrower screens show fewer. */
const STANDING = 5;

/**
 * THE AREA PAGE — rendered by the live route and by the design preview.
 *
 * One renderer, so the preview can never drift from the page it previews.
 */
export async function renderAreaPage({
  locale,
  areaSlug,
  sources,
  preview = false,
}: {
  locale: Locale;
  areaSlug: string;
  sources?: AreaSources;
  preview?: boolean;
}) {
  const area = areaBySlug(areaSlug);
  if (!area) notFound();

  const items = productsInArea(area.id);
  if (items.length === 0) notFound();

  const dict = await getDictionary(locale);
  const copy = dict.discovery.areas[area.id];
  const page = dict.discovery.page;
  const tag = localeTags[locale];
  const path = (to: string) => localizePath(to, locale);

  const prices = await getPrices(items.flatMap((p) => p.variants.map((v) => v.id)));
  const cheapest = (product: Product) =>
    product.variants
      .map((v) => prices.get(v.id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .sort((a, b) => a.amount - b.amount)[0] ?? null;
  const presentationLabel = (product: Product, variantId: string | null) => {
    const variant = product.variants.find((v) => v.id === variantId);
    return variant
      ? `${formatStrength(variant.strength)}${variant.vials ? ` · ${dict.products.card.pack.replace("{n}", String(variant.vials))}` : ""}`
      : dict.quality.record.compoundLevel;
  };

  /* ---- the opening ------------------------------------------------------- */

  const lowest =
    items
      .map(cheapest)
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .sort((a, b) => a.amount - b.amount)[0] ?? null;
  const vials = entryOrder(items)
    .filter((product) => product.variants.length > 0)
    .slice(0, STANDING)
    .map((product) => ({
      slug: product.slug,
      name: product.name,
      href: path(routes.product(product.slug)),
      image: frontFile(product.slug, product.variants[0].id),
    }));

  /* ---- sourced sections: context, research, evidence -------------------- */

  const context = publicAreaOverview(
    area.id,
    locale,
    sources
      ? { overviews: sources.areaOverviews, references: sources.research.references }
      : undefined,
  );

  const research = areaResearch(area.id, sources?.research);
  const researchReferences = research.map((entryRow) => entryRow.reference);
  const citingSlugs = new Set(research.flatMap((entryRow) => entryRow.products));
  /*
   * These are the compounds whose own profiles cite the area's sources, so
   * this list is a research surface: it leads to the SCIENTIFIC RECORD where
   * one exists, and to the product page only for a compound that has none —
   * the same rule the compendium's index follows. It used to send every one of
   * them to the product page, which made the area's research section a route
   * into commerce and nowhere else.
   */
  const citingCompounds = items
    .filter((p) => citingSlugs.has(p.slug))
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      href: path(hasRecord(p.slug) ? routes.compound(p.slug) : routes.product(p.slug)),
    }));

  const evidenceRecords = publicEvidenceIndex(items, sources?.quality);
  const coverage = evidenceCoverage(evidenceRecords);
  const date = (iso: string | null) =>
    iso ? new Intl.DateTimeFormat(tag, { dateStyle: "medium" }).format(new Date(iso)) : "—";
  const evidenceRows: AreaEvidenceRow[] = evidenceRecords.map((record) => {
    const product = items.find((p) => p.slug === record.slug)!;
    return {
      documentId: record.documentId,
      product: product.name,
      productHref: `${path(routes.product(product.slug))}#calidad`,
      scope: presentationLabel(product, record.variantId),
      lot: record.lot?.id ?? null,
      type: record.type,
      issuer: record.issuer.name ?? dict.quality.record.issuerRoles[record.issuer.kind],
      reportId: record.reportId,
      date: date(record.issuedOn),
      href: record.href,
      external: record.external,
      states: record.states,
    };
  });

  /* ---- related and continue --------------------------------------------- */

  const related = relatedAreas(area.id);
  const plan = continuePlan(
    area.id,
    related.map((r) => r.area.id),
  );
  const areaCount = (id: typeof area.id) => productsInArea(id).length;
  const counts = dict.knowledge.counts;
  const countLabel = (n: number) => count(n, counts.compounds, counts.compound);

  const destinations: ContinueDestination[] = [
    ...(plan.nextArea
      ? [
          {
            key: "next",
            kind: page.continue.nextArea,
            name: dict.discovery.areas[plan.nextArea.id].short,
            meta: countLabel(areaCount(plan.nextArea.id)),
            href: path(routes.area(plan.nextArea.slug)),
            areaId: plan.nextArea.id,
          },
        ]
      : []),
    ...(plan.materials
      ? [
          {
            key: "materials",
            kind: page.continue.materials,
            name: dict.discovery.areas.materials.short,
            meta: countLabel(areaCount("materials")),
            href: path(routes.area(plan.materials.slug)),
            areaId: plan.materials.id,
          },
        ]
      : []),
    {
      key: "catalogue",
      kind: page.continue.catalogue,
      name: page.continue.catalogueName,
      meta: countLabel(publishedProducts.length),
      href: path(routes.products),
    },
    {
      key: "research",
      kind: page.continue.research,
      name: page.continue.researchName,
      meta: page.continue.researchMeta,
      href: path(routes.research),
    },
  ];

  const catalog = await catalogEntries(items, {
    locale,
    dict,
    primaryArea: area.id,
    registries: sources?.quality,
    overviews: sources?.research.overviews,
  });

  return (
    /* Its catalogue grid is a vial-transition origin, so the page gives way
       as the main catalogue does. */
    <PageTransition>
      {preview ? (
        <PreviewBanner
          label={dict.discovery.preview.label}
          body={dict.discovery.preview.body}
          back={dict.discovery.preview.back}
          backHref={path(routes.area(area.slug))}
        />
      ) : null}
      <AreaOpening
        areaId={area.id}
        tabsLabel={dict.discovery.label}
        tabs={publicAreas().map((other) => ({
          id: other.id,
          href: path(routes.area(other.slug)),
          label: dict.discovery.areas[other.id].short,
        }))}
        name={copy.short}
        framing={copy.title}
        body={copy.body}
        count={countLabel(items.length)}
        from={
          lowest ? { label: dict.products.catalog.from, price: formatPrice(lowest, tag) } : null
        }
        all={{ label: dict.discovery.all, href: path(routes.products) }}
        vials={vials}
        titleId="area-title"
      />

      {/*
       * EVERY COMPOUND, first: the catalogue's own shelf, scoped to the area.
       * Its area facet becomes "also in" — the other areas these compounds are
       * filed under — and any facet that cannot discriminate here is omitted by
       * the browser itself. Server-rendered in full; the browser only adds
       * controls. Its heading is for the outline, as in the catalogue.
       */}
      <section
        id="area-compounds"
        aria-labelledby="area-compounds-title"
        className="pt-(--space-md) pb-(--section-pad-record)"
      >
        <Container width="full">
          <h2 id="area-compounds-title" className="sr-only">
            {page.compounds.title}
          </h2>
          <CatalogBrowser
            cardHeadingLevel={3}
            products={catalog}
            copy={catalogCopy(dict)}
            localeTag={tag}
            areaFacet="alsoIn"
            variant="store"
            search={false}
            areaOrder={publicAreas()
              .filter((other) => other.id !== area.id)
              .map((other) => other.id)}
          />
        </Container>
      </section>

      {context ? (
        <AreaSection id="area-context" areaId={area.id} title={page.context.title}>
          <AreaContext
            overview={context}
            copy={{
              themes: page.context.themes,
              pathways: page.context.pathways,
              references: dict.discovery.research.references,
            }}
            citations={dict.citations}
          />
        </AreaSection>
      ) : null}

      {research.length > 0 ? (
        <AreaSection
          id="area-research"
          areaId={area.id}
          wash
          title={dict.discovery.research.title}
          detail={count(research.length, counts.references, counts.reference)}
          lede={dict.discovery.research.lede}
          action={
            <TextLink href={`${path(routes.compendium)}?area=${area.id}`}>
              {dict.discovery.research.hub}
            </TextLink>
          }
        >
          <AreaResearch
            references={researchReferences}
            compounds={citingCompounds}
            copy={{
              references: dict.discovery.research.references,
              citingCompounds: dict.discovery.research.citingCompounds,
              more: dict.discovery.research.more,
            }}
            citations={dict.citations}
          />
        </AreaSection>
      ) : null}

      {evidenceRecords.length > 0 ? (
        <AreaSection
          id="area-evidence"
          areaId={area.id}
          title={page.evidence.title}
          lede={page.evidence.lede}
        >
          <Plate>
            <AreaEvidence
              rows={evidenceRows}
              coverage={coverage}
              explorerHref={path(routes.qualityExplorer)}
              copy={{
                records: page.evidence.records,
                compounds: page.evidence.compounds,
                presentations: page.evidence.presentations,
                caption: page.evidence.caption,
                explorer: page.evidence.explorer,
                columns: dict.quality.record.columns,
                compound: dict.quality.explorer.columns.product,
                states: dict.quality.record.states,
                types: dict.quality.record.types,
                reportId: dict.quality.record.reportId,
                view: dict.quality.record.view,
                external: dict.quality.record.external,
              }}
            />
          </Plate>
        </AreaSection>
      ) : null}

      <AreaSection id="area-continue" areaId={area.id} title={page.continue.title}>
        {related.length > 0 ? (
          <RelatedAreas
            title={dict.discovery.related.title}
            entries={related.map(({ area: other, shared }) => ({
              id: other.id,
              href: path(routes.area(other.slug)),
              name: dict.discovery.areas[other.id].short,
              shared: dict.discovery.related.shared.replace("{n}", String(shared.length)),
              compounds: shared.map((subject) => {
                const product = items.find((p) => p.slug === subject.slug)!;
                return {
                  slug: product.slug,
                  name: product.name,
                  href: path(routes.product(product.slug)),
                };
              }),
            }))}
          />
        ) : null}
        <ContinueDoors destinations={destinations} />
      </AreaSection>
    </PageTransition>
  );
}
