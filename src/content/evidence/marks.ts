import type { EvidenceMark } from "./types";

/**
 * WHO EACH STATEMENT WAS SEEN IN, keyed by statement id.
 *
 * Read from the approved statements and nothing else. Each mark keeps the
 * exact words of its statement that say so, in both languages, and the checks
 * refuse a quote that is not in the statement, a number the statement does not
 * give, and a public statement with no entry. `{}` is an answer: the text
 * names no model, and the page says that.
 *
 * `people` is how many took part; a review's own count is never drawn as one
 * study. `limit` marks a statement that says how far the evidence goes.
 */
export const EVIDENCE_MARKS: Readonly<Record<string, EvidenceMark>> = {
  "semaglutide-mechanism-molecule": {
    seenIn: [
      {
        model: "lab",
        quote: {
          es: "su afinidad por el receptor de GLP-1 es de 0.38 nM",
          en: "its GLP-1 receptor affinity is 0.38 nM",
        },
      },
    ],
  },
  "semaglutide-mechanism-pk": {
    seenIn: [{ model: "animal", quote: { es: "En minicerdos", en: "In mini-pigs" } }],
  },
  "semaglutide-research-step-1": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "Ensayo de fase 3 (STEP 1) en 1,961 adultos con sobrepeso u obesidad",
          en: "Phase 3 trial (STEP 1) in 1,961 adults with overweight or obesity",
        },
      },
    ],
    people: 1961,
    phase: 3,
  },
  "semaglutide-research-surpass-2": {
    seenIn: [
      { model: "human", quote: { es: "SURPASS-2, 1,879 personas", en: "SURPASS-2, 1,879 people" } },
    ],
    people: 1879,
  },
  "semaglutide-research-adverse-events": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "4.5 % suspendió por eventos gastrointestinales, frente a 0.8 % con placebo",
          en: "4.5% discontinued because of gastrointestinal events, versus 0.8% with placebo",
        },
      },
    ],
  },
  "tirzepatide-mechanism-receptors": {
    seenIn: [
      {
        model: "lab",
        quote: {
          es: "In vitro activó la señalización de ambos receptores",
          en: "In vitro it activated signalling at both receptors",
        },
      },
    ],
  },
  "tirzepatide-mechanism-mice": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "En ratones produjo secreción de insulina dependiente de glucosa",
          en: "In mice it produced glucose-dependent insulin secretion",
        },
      },
    ],
  },
  "tirzepatide-research-surmount-1": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "Ensayo de fase 3 (SURMOUNT-1) en 2,539 adultos con obesidad",
          en: "Phase 3 trial (SURMOUNT-1) in 2,539 adults with obesity",
        },
      },
    ],
    people: 2539,
    phase: 3,
  },
  "tirzepatide-research-surpass-2": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "Ensayo de fase 3 abierto (SURPASS-2) en 1,879 personas con diabetes tipo 2",
          en: "Open-label phase 3 trial (SURPASS-2) in 1,879 people with type 2 diabetes",
        },
      },
    ],
    people: 1879,
    phase: 3,
  },
  "tirzepatide-research-adverse-events": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "concentrados en el periodo inicial de los ensayos",
          en: "concentrated in the early part of the trials",
        },
      },
    ],
  },
  "reta-mechanism-receptors": {
    seenIn: [
      {
        model: "lab",
        quote: {
          es: "In vitro, su actividad es equilibrada en los receptores de glucagón y GLP-1",
          en: "In vitro, its activity is balanced at the glucagon and GLP-1 receptors",
        },
      },
    ],
  },
  "reta-mechanism-energy": {
    seenIn: [{ model: "animal", quote: { es: "En ratones con obesidad", en: "In obese mice" } }],
  },
  "reta-research-obesity-phase2": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "Ensayo de fase 2 en 338 adultos con obesidad",
          en: "Phase 2 trial in 338 adults with obesity",
        },
      },
    ],
    people: 338,
    phase: 2,
  },
  "reta-research-t2d-phase2": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "Ensayo de fase 2 en 281 adultos con diabetes tipo 2",
          en: "Phase 2 trial in 281 adults with type 2 diabetes",
        },
      },
    ],
    people: 281,
    phase: 2,
  },
  "reta-research-adverse-events": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "El ensayo de obesidad también registró un aumento del ritmo cardiaco",
          en: "The obesity trial also recorded increases in heart rate",
        },
      },
    ],
  },
  "cagrilintide-mechanism-amylin": {},
  "cagrilintide-research-phase2": {
    seenIn: [
      {
        model: "human",
        quote: { es: "906 adultos sin diabetes", en: "906 adults without diabetes" },
      },
    ],
    people: 906,
    phase: 2,
  },
  "cagrilintide-research-adverse-events": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "Los eventos gastrointestinales fueron más frecuentes que con placebo",
          en: "Gastrointestinal events were more common than with placebo",
        },
      },
    ],
  },
  "survodutide-mechanism-dual": {},
  "survodutide-mechanism-preclinical": {
    seenIn: [
      {
        model: "animal",
        quote: { es: "En ratones redujo el peso corporal", en: "In mice it reduced body weight" },
      },
    ],
  },
  "survodutide-research-mash": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "293 adultos con esteatohepatitis metabólica (MASH) confirmada por biopsia",
          en: "293 adults with biopsy-confirmed metabolic dysfunction-associated steatohepatitis (MASH)",
        },
      },
    ],
    people: 293,
    phase: 2,
  },
  "mazdutide-mechanism-dual": {},
  "mazdutide-research-glory-2": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "461 adultos chinos con obesidad moderada a grave",
          en: "461 Chinese adults with moderate to severe obesity",
        },
      },
    ],
    people: 461,
  },
  "mazdutide-research-t2d": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "Ensayo de fase 3 en 320 adultos chinos con diabetes tipo 2",
          en: "Phase 3 trial in 320 Chinese adults with type 2 diabetes",
        },
      },
    ],
    people: 320,
    phase: 3,
  },
  "mazdutide-research-adverse-events": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "2.9 % suspendió el tratamiento por eventos adversos, frente a 0 % con placebo",
          en: "2.9% discontinued because of adverse events, versus 0% with placebo",
        },
      },
    ],
  },
  "bpc157-mechanism-pathways": { review: true },
  "bpc157-mechanism-metabolism": {},
  "bpc157-research-systematic-review": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "En modelos preclínicos mejoró resultados funcionales, estructurales y biomecánicos en lesiones de músculo, tendón, ligamento y hueso",
          en: "In preclinical models it improved functional, structural and biomechanical outcomes in muscle, tendon, ligament and bone injuries",
        },
      },
      {
        model: "human",
        quote: {
          es: "35 fueron preclínicos y uno clínico",
          en: "35 were preclinical and one clinical",
        },
        mention: true,
      },
    ],
    review: true,
  },
  "bpc157-research-safety-status": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "Los estudios preclínicos de seguridad no mostraron efectos adversos en varios sistemas de órganos",
          en: "Preclinical safety studies showed no adverse effects across several organ systems",
        },
      },
    ],
    review: true,
  },
  "bpc157-research-achilles": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "en ratas con reparación del tendón de Aquiles",
          en: "In an exploratory rat study of Achilles tendon repair",
        },
      },
    ],
  },
  "bpc157-research-evidence-limit": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "el 67 % de las publicaciones usó modelos animales",
          en: "67% of publications used animal models",
        },
        mention: true,
      },
      {
        model: "human",
        quote: {
          es: "los estudios en humanos son pocos y en su mayoría sin controles robustos",
          en: "human studies are few and mostly lack robust controls",
        },
        mention: true,
      },
    ],
    review: true,
  },
  "tb500-mechanism-identity": {},
  "tb500-mechanism-actin": {},
  "tb500-research-wound-model": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "En un modelo de herida de espesor total en rata",
          en: "In a rat full-thickness wound model",
        },
      },
    ],
  },
  "tb500-research-achilles": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "en ratas con reparación del tendón de Aquiles",
          en: "In an exploratory rat study of Achilles tendon repair",
        },
      },
    ],
  },
  "tb500-research-tissues": { review: true },
  "tb500-research-evidence-limit": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "el 67 % de las publicaciones usó modelos animales",
          en: "67% of publications used animal models",
        },
        mention: true,
      },
      {
        model: "human",
        quote: {
          es: "los estudios en humanos son pocos y en su mayoría sin controles robustos",
          en: "human studies are few and mostly lack robust controls",
        },
        mention: true,
      },
    ],
    review: true,
  },
  "bpc-5mg-tb-5mg-mechanism-components": { review: true },
  "bpc-5mg-tb-5mg-research-combination": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "en ratas con reparación del tendón de Aquiles",
          en: "in rats with Achilles tendon repair",
        },
      },
    ],
  },
  "bpc-5mg-tb-5mg-research-evidence-limit": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "el 67 % de las publicaciones usó modelos animales",
          en: "67% of publications used animal models",
        },
        mention: true,
      },
      {
        model: "human",
        quote: {
          es: "los estudios en humanos son pocos y en su mayoría sin controles robustos",
          en: "human studies are few and mostly lack robust controls",
        },
        mention: true,
      },
    ],
    review: true,
  },
  "bpc-10mg-tb-10mg-mechanism-components": { review: true },
  "bpc-10mg-tb-10mg-research-combination": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "en ratas con reparación del tendón de Aquiles",
          en: "in rats with Achilles tendon repair",
        },
      },
    ],
  },
  "bpc-10mg-tb-10mg-research-evidence-limit": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "el 67 % de las publicaciones usó modelos animales",
          en: "67% of publications used animal models",
        },
        mention: true,
      },
      {
        model: "human",
        quote: {
          es: "los estudios en humanos son pocos y en su mayoría sin controles robustos",
          en: "human studies are few and mostly lack robust controls",
        },
        mention: true,
      },
    ],
    review: true,
  },
  "melanotan-1-mechanism-msh-analogue": {},
  "melanotan-1-research-epp": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "Dos ensayos multicéntricos, aleatorizados, doble ciego y controlados con placebo",
          en: "Two multicentre, randomised, double-blind, placebo-controlled trials",
        },
      },
    ],
  },
  "melanotan-2-mechanism-mc1r": {},
  "melanotan-2-research-case-report": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "un reporte de caso con seguimiento de tres meses de una persona",
          en: "a case report with three-month follow-up of a person",
        },
      },
    ],
    people: 1,
  },
  "mgf-mechanism-isoform": {},
  "mgf-research-cartilage": { review: true },
  "mgf-research-limits": { review: true },
  "peg-mgf-mechanism-pegylated": { review: true },
  "peg-mgf-research-limits": { review: true },
  "hcg-mechanism-gonadotropin": { review: true },
  "hcg-research-systematic-review": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "evaluó su eficacia y seguridad en infertilidad masculina",
          en: "assessed its efficacy and safety in male infertility",
        },
      },
    ],
    review: true,
  },
  "hgh-fragment-mechanism-domain": {},
  "hgh-fragment-mechanism-lipolysis": {
    seenIn: [{ model: "animal", quote: { es: "En modelos animales", en: "In animal models" } }],
  },
  "glow-mechanism-components": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "estudiado en modelos preclínicos de lesión musculoesquelética",
          en: "studied in preclinical models of musculoskeletal injury",
        },
      },
    ],
  },
  "glow-research-combination": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "en ratas con reparación del tendón de Aquiles",
          en: "An exploratory rat study of Achilles tendon repair",
        },
      },
    ],
  },
  "glow-research-evidence-limit": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "el 67 % de las publicaciones usó modelos animales",
          en: "67% of publications used animal models",
        },
        mention: true,
      },
      {
        model: "human",
        quote: {
          es: "los estudios en humanos son pocos y en su mayoría sin controles robustos",
          en: "human studies are few and mostly lack robust controls",
        },
        mention: true,
      },
    ],
    review: true,
  },
  "klow-mechanism-components": {
    seenIn: [
      { model: "lab", quote: { es: "en modelos celulares", en: "in cell and murine models" } },
      {
        model: "animal",
        quote: { es: "en modelos celulares y murinos", en: "in cell and murine models" },
      },
    ],
  },
  "klow-research-combination": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "en ratas con reparación del tendón de Aquiles",
          en: "in rats with Achilles tendon repair",
        },
      },
    ],
  },
  "klow-research-evidence-limit": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "el 67 % de las publicaciones usó modelos animales",
          en: "67% of publications used animal models",
        },
        mention: true,
      },
      {
        model: "human",
        quote: {
          es: "los estudios en humanos son pocos y en su mayoría sin controles robustos",
          en: "human studies are few and mostly lack robust controls",
        },
        mention: true,
      },
    ],
    review: true,
  },
  "tesamorelin-mechanism-ghrh": {},
  "tesamorelin-research-visceral": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "412 personas con VIH y acumulación de grasa abdominal",
          en: "412 people with HIV and abdominal fat accumulation",
        },
      },
    ],
    people: 412,
  },
  "ipamorelin-mechanism-pentapeptide": {
    seenIn: [
      {
        model: "lab",
        quote: {
          es: "In vitro liberó hormona de crecimiento de células hipofisarias de rata",
          en: "In vitro it released growth hormone from rat pituitary cells",
        },
      },
    ],
  },
  "ipamorelin-research-limits": { review: true },
  "sermorelin-mechanism-ghrh": { review: true },
  "sermorelin-research-limits": { review: true },
  "thymalin-mechanism-dipeptides": {},
  "thymalin-research-mechanism-study": {
    seenIn: [
      {
        model: "lab",
        quote: {
          es: "El estudio citado es de modelado molecular y expresión génica",
          en: "The study cited is molecular modelling and gene expression work",
        },
      },
    ],
  },
  "cjc-1295-dac-mechanism-albumin": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "estimulan la producción de hormona de crecimiento durante más de seis días en humanos",
          en: "stimulate growth hormone production for more than six days in humans",
        },
      },
    ],
  },
  "cjc-1295-dac-research-healthy-adults": {
    seenIn: [
      {
        model: "human",
        quote: { es: "en adultos sanos de 21 a 61 años", en: "in healthy adults aged 21 to 61" },
      },
    ],
  },
  "cjc-1295-dac-research-limits": { review: true },
  "cjc-1295-nodac-mechanism-ghrh": { review: true },
  "cjc-1295-nodac-research-limits": { review: true },
  "cjc-ipa-mechanism-two-routes": {},
  "cjc-ipa-research-limits": { review: true },
  "dermorphin-mechanism-mu-opioid": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "en un modelo de apnea inducida por fentanilo en ratas",
          en: "in a model of fentanyl-induced apnoea in rats",
        },
      },
    ],
  },
  "dermorphin-research-apnoea-model": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "en ratas, una cantidad alta de fentanilo desencadena una apnea sostenida",
          en: "in rats, a high amount of fentanyl triggers a sustained apnoea",
        },
      },
    ],
  },
  "aod9604-mechanism-identity": {},
  "aod9604-mechanism-beta3": {
    seenIn: [{ model: "animal", quote: { es: "En ratones obesos", en: "In obese mice" } }],
  },
  "aod9604-research-zucker": {
    seenIn: [
      { model: "animal", quote: { es: "En ratas Zucker obesas", en: "In obese Zucker rats" } },
    ],
  },
  "epithalon-mechanism-telomere": { review: true },
  "epithalon-research-review-limits": {
    review: true,
  },
  "ghrp-2-mechanism-secretagogue": {},
  "ghrp-2-research-clinical-test": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "antes y después de una gastrectomía en manga en pacientes con obesidad",
          en: "before and after sleeve gastrectomy in patients with obesity",
        },
      },
    ],
  },
  "ghrp-2-research-limits": { review: true },
  "ghrp-6-mechanism-hexapeptide": {
    seenIn: [
      {
        model: "lab",
        quote: {
          es: "se comparó la potencia de la ipamorelina in vitro",
          en: "ipamorelin's in vitro potency was compared",
        },
      },
    ],
  },
  "ghrp-6-research-infarct": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "En un modelo de infarto de miocardio sin reperfusión en ratas",
          en: "In a non-reperfusion myocardial infarction model in rats",
        },
      },
    ],
  },
  "ghrp-6-research-limits": { review: true },
  "hexarelin-mechanism-secretagogue": { review: true },
  "hexarelin-research-limits": { review: true },
  "ghk-cu-mechanism-identity": {},
  "ghk-cu-mechanism-matrix": {},
  "ghk-cu-mechanism-genes": {
    seenIn: [
      {
        model: "lab",
        quote: { es: "Según datos de expresión génica", en: "Gene-expression data" },
      },
    ],
  },
  "ghk-cu-research-tissue": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "con cicatrización sistémica descrita en ratas, ratones y cerdos",
          en: "with systemic wound healing described in rats, mice and pigs",
        },
      },
    ],
  },
  "ghk-cu-research-topical": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "En productos cosméticos tópicos se ha estudiado en firmeza, elasticidad y densidad de la piel",
          en: "In topical cosmetic products it has been studied for skin firmness, elasticity and density",
        },
      },
    ],
  },
  "ghk-cu-research-evidence-limit": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "el 67 % de las publicaciones usó modelos animales",
          en: "67% of publications used animal models",
        },
        mention: true,
      },
      {
        model: "human",
        quote: {
          es: "los estudios en humanos son pocos y en su mayoría sin controles robustos",
          en: "human studies are few and mostly lack robust controls",
        },
        mention: true,
      },
    ],
    review: true,
  },
  "ahk-cu-mechanism-tripeptide-copper": {},
  "ahk-cu-research-hair-follicle": {
    seenIn: [
      {
        model: "lab",
        quote: {
          es: "En folículos pilosos humanos ex vivo",
          en: "In human hair follicles ex vivo",
        },
      },
    ],
  },
  "igf-1lr3-mechanism-analogue": { review: true },
  "igf-1lr3-research-cachexia-model": {
    seenIn: [
      { model: "lab", quote: { es: "en células musculares C2C12", en: "in C2C12 muscle cells" } },
      { model: "animal", quote: { es: "en un modelo murino", en: "in a murine model" } },
    ],
  },
  "igf-1lr3-research-limits": { review: true },
  "kisspeptin-10-mechanism-gnrh": {},
  "kisspeptin-10-research-men": {
    seenIn: [{ model: "human", quote: { es: "En hombres sanos", en: "In healthy men" } }],
  },
  "nad-mechanism-coenzyme": {},
  "nad-research-ageing": { review: true },
  "mots-c-mechanism-mitochondrial": {},
  "mots-c-research-metabolic": {},
  "thymosin-alpha-1-mechanism-identity": { review: true },
  "thymosin-alpha-1-research-etass": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "361 pacientes con sepsis grave en seis hospitales",
          en: "361 patients with severe sepsis across six hospitals",
        },
      },
    ],
    people: 361,
  },
  "thymosin-alpha-1-research-safety": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "En ese ensayo no se registró ningún evento adverso grave relacionado con el fármaco",
          en: "In that trial no serious drug-related adverse event was recorded",
        },
      },
    ],
  },
  "pt141-mechanism-melanocortin": {},
  "pt141-research-reconnect": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "en mujeres premenopáusicas con trastorno del deseo sexual hipoactivo",
          en: "in premenopausal women with hypoactive sexual desire disorder",
        },
      },
    ],
    phase: 3,
  },
  "5-amino-1mq-mechanism-nnmt": {},
  "5-amino-1mq-mechanism-selectivity": {
    seenIn: [
      { model: "lab", quote: { es: "En adipocitos cultivados", en: "In cultured adipocytes" } },
    ],
  },
  "5-amino-1mq-research-mice": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "En ratones con obesidad inducida por una dieta alta en grasa",
          en: "In mice with high-fat-diet-induced obesity",
        },
      },
    ],
  },
  "humanin-mechanism-mitochondrial": {},
  "humanin-research-rat-model": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "En ratas, el tratamiento con humanina",
          en: "In rats, treatment with humanin",
        },
      },
    ],
  },
  "cerebrolysin-mechanism-multimodal": {},
  "cerebrolysin-research-thrombectomy": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "pacientes seleccionados con trombectomía endovascular por ictus",
          en: "selected patients undergoing endovascular thrombectomy for stroke",
        },
      },
    ],
  },
  "gdf-8-mechanism-identity": {},
  "gdf-8-research-knockout": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "estableció su papel regulador de la masa muscular en el ratón",
          en: "established its role in regulating muscle mass in the mouse",
        },
      },
    ],
  },
  "melatonin-mechanism-hormone": {},
  "melatonin-research-circadian": {},
  "p021-mechanism-cntf-mimetic": {},
  "p021-research-cdkl5": {
    seenIn: [
      { model: "lab", quote: { es: "en modelos in vitro", en: "in in vitro and in vivo models" } },
      {
        model: "animal",
        quote: {
          es: "en modelos in vitro e in vivo del trastorno por deficiencia de CDKL5",
          en: "in in vitro and in vivo models of CDKL5 deficiency disorder",
        },
      },
    ],
  },
  "adipotide-mechanism-prohibitin": {},
  "adipotide-research-mice": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "En ratones, la inducción dirigida de apoptosis",
          en: "In mice, targeted induction of apoptosis",
        },
      },
    ],
  },
  "adipotide-research-monkeys": {
    seenIn: [
      {
        model: "animal",
        quote: { es: "En monos obesos del Viejo Mundo", en: "In obese Old World monkeys" },
      },
    ],
  },
  "ace-031-mechanism-actriib": {},
  "ace-031-research-marmoset": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "En el tití común, un primate no humano",
          en: "In the common marmoset, a non-human primate",
        },
      },
    ],
  },
  "selank-mechanism-tuftsin": {},
  "selank-research-rats": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "En ratas, en un modelo de abstinencia de morfina",
          en: "In rats, in a naloxone-precipitated morphine withdrawal model",
        },
      },
    ],
  },
  "semax-mechanism-acth-analogue": {
    seenIn: [
      { model: "lab", quote: { es: "en rebanadas de cerebro de rata", en: "in rat brain slices" } },
    ],
  },
  "semax-research-review": { review: true },
  "selank-semax-mechanism-components": {},
  "oxytocin-mechanism-receptor": { review: true },
  "oxytocin-research-literature": {
    seenIn: [
      {
        model: "animal",
        quote: { es: "en estudios animales", en: "across animal and human studies" },
      },
      {
        model: "human",
        quote: { es: "en estudios animales y humanos", en: "across animal and human studies" },
      },
    ],
    review: true,
  },
  "ss-31-mechanism-cardiolipin": {},
  "ss-31-research-bioenergetics": { review: true },
  "slu-pp-332-mechanism-err": {},
  "slu-pp-332-research-muscle": {
    seenIn: [
      {
        model: "lab",
        quote: {
          es: "En una línea celular de músculo esquelético",
          en: "In a skeletal muscle cell line",
        },
      },
      {
        model: "animal",
        quote: {
          es: "En ratones aumentó las fibras oxidativas de tipo IIa",
          en: "In mice it increased type IIa oxidative fibres",
        },
      },
    ],
  },
  "b12-mechanism-cofactor": {},
  "b12-research-deficiency": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "la deficiencia subclínica afecta entre 2.5 % y 26 % de la población general",
          en: "subclinical deficiency affects between 2.5% and 26% of the general population",
        },
      },
    ],
  },
  "l-carnitine-mechanism-transport": {},
  "l-carnitine-mechanism-deficiency": {},
  "l-carnitine-research-meta": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "nueve ensayos aleatorizados (911 participantes en total)",
          en: "nine randomised trials (911 participants in total)",
        },
      },
    ],
    people: 911,
    review: true,
  },
  "kpv-mechanism-pept1": {},
  "kpv-research-cells": {
    seenIn: [
      {
        model: "lab",
        quote: {
          es: "En células epiteliales intestinales humanas y linfocitos T",
          en: "In human intestinal epithelial cells and T cells",
        },
      },
    ],
  },
  "kpv-research-colitis": {
    seenIn: [
      {
        model: "animal",
        quote: {
          es: "Se estudió en dos modelos murinos de colitis",
          en: "It was studied in two murine colitis models",
        },
      },
    ],
  },
  "vip-mechanism-neuropeptide": {},
  "vip-research-sepsis-review": { review: true },
  "ara-290-mechanism-helix-b": {},
  "ara-290-research-preclinical": {
    seenIn: [
      { model: "lab", quote: { es: "neuroprotector in vitro", en: "neuroprotective in vitro" } },
      {
        model: "animal",
        quote: {
          es: "protector de tejidos in vivo en varios modelos",
          en: "tissue-protective in vivo across several models",
        },
      },
    ],
  },
  "ara-290-research-sarcoidosis": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "en pacientes con pérdida documentada de fibras nerviosas pequeñas asociada a sarcoidosis",
          en: "in patients with documented sarcoidosis-associated small nerve fibre loss",
        },
      },
    ],
  },
  "foxo4-mechanism-p53": {},
  "foxo4-research-senescence": {},
  "glutathione-mechanism-thiol": {},
  "glutathione-research-overview": { review: true },
  "ll-37-mechanism-identity": {},
  "ll-37-research-reepithelialisation": {
    seenIn: [
      {
        model: "human",
        quote: {
          es: "En piel humana, los niveles de hCAP18 aumentan al producirse una herida",
          en: "In human skin, hCAP18 levels rise when a wound occurs",
        },
      },
    ],
  },
  "dihexa-mechanism-angiotensin-iv": {},
  "dihexa-research-huntington-model": {
    seenIn: [
      { model: "animal", quote: { es: "Se estudió en ratas", en: "It was studied in rats" } },
    ],
  },
};
