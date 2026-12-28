import type { WorldSummary } from "../src/world-model";

export const APP_ORIGIN = "https://americaspeoples.11mosswood.us";
export const TRIPOFISCH_ORIGIN = "https://tripofisch.com";
export const SPREAD_HUB_URL = "https://tripofisch.com/spread-of-peoples/";
export const OG_IMAGE_URL =
  "https://tripofisch.com/assets/americaspeoples-zoomed-out-overview.png";
export const OG_IMAGE_ALT =
  "The Spread of Peoples (Alaska Blackfish) interactive atlas showing hemisphere view, clustered archaeological records, connections, and logarithmic timeline.";
export const DEFAULT_ROBOTS =
  "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";

export const TRIPOFISCH_ORG = {
  "@type": "Organization",
  "@id": "https://tripofisch.com/#organization",
  name: "TripoFisch",
  url: "https://tripofisch.com/",
  logo: {
    "@type": "ImageObject",
    url: "https://tripofisch.com/assets/tripofisch.png",
  },
  founder: {
    "@type": "Person",
    name: "Gavin Fischer",
    url: "https://tripofisch.com/about-us/",
    sameAs: ["https://www.linkedin.com/in/gavin-fischer/"],
  },
  sameAs: ["https://github.com/TripoFisch"],
} as const;

export interface GuideSeoOptions {
  path: string;
  description: string;
  ogType?: "website" | "article";
  robots?: string;
  keywords?: string;
  breadcrumbs?: { name: string; url: string }[];
  schemaType?: "Article" | "Dataset" | "CollectionPage" | "WebPage";
  about?: string;
}

export interface PageSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType?: "website" | "article";
  robots?: string;
  keywords?: string;
  image?: string;
  imageAlt?: string;
  siteName?: string;
  themeColor?: string;
  llmsUrl?: string;
  llmsTitle?: string;
  extraAlternateLinks?: { href: string; title: string }[];
  jsonLd?: unknown;
}

const esc = (value: string): string =>
  value.replace(/[&<>"']/g, (c) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[c]!,
  );

const escXml = (value: string): string =>
  value.replace(/[&<>"']/g, (c) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&apos;",
    })[c]!,
  );

/** Escape `<` inside JSON-LD so no sequence can prematurely close a `<script>` tag. */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Strip simple Markdown formatting, collapse whitespace, and trim at a word boundary. */
export function truncateDescription(text: string, max = 160): string {
  const cleaned = text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/(\*\*|__|\*|_)/g, "")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/^#+\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= max) return cleaned;
  const slice = cleaned.slice(0, Math.max(0, max - 1));
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > max * 0.5 ? slice.slice(0, lastSpace) : slice;
  return cut.replace(/[.,;:—–\s]+$/, "") + "…";
}

export function renderSeoHead(meta: PageSeoMeta): string {
  const robots = meta.robots ?? DEFAULT_ROBOTS;
  const llmsUrl = meta.llmsUrl ?? `${APP_ORIGIN}/llms.txt`;
  const llmsTitle =
    meta.llmsTitle ?? "The Spread of Peoples AI & LLM Site Index";
  const alternateLinks = [
    { href: llmsUrl, title: llmsTitle },
    ...(meta.extraAlternateLinks ?? []),
  ];
  const altHtml = alternateLinks
    .map(
      (link) =>
        `<link rel="alternate" type="text/markdown" href="${esc(link.href)}" title="${esc(link.title)}">`,
    )
    .join("");

  // Keep noindex pages (e.g. sites/reports/*.html) compact and below the 12 KB guard.
  if (/^noindex\b/i.test(robots)) {
    return (
      `<meta name="description" content="${esc(meta.description)}">` +
      `<link rel="canonical" href="${esc(meta.canonicalUrl)}">` +
      `<meta name="robots" content="${esc(robots)}">` +
      altHtml
    );
  }

  const siteName = meta.siteName ?? "The Spread of Peoples — TripoFisch";
  const ogType = meta.ogType ?? "article";
  const image = meta.image ?? OG_IMAGE_URL;
  const imageAlt = meta.imageAlt ?? OG_IMAGE_ALT;
  const themeColor = meta.themeColor ?? "#10171A";

  return (
    `<meta name="description" content="${esc(meta.description)}">` +
    `<meta name="theme-color" content="${esc(themeColor)}">` +
    `<link rel="canonical" href="${esc(meta.canonicalUrl)}">` +
    `<meta name="robots" content="${esc(robots)}">` +
    (meta.keywords
      ? `<meta name="keywords" content="${esc(meta.keywords)}">`
      : "") +
    `<meta property="og:site_name" content="${esc(siteName)}">` +
    `<meta property="og:type" content="${esc(ogType)}">` +
    `<meta property="og:title" content="${esc(meta.title)}">` +
    `<meta property="og:description" content="${esc(meta.description)}">` +
    `<meta property="og:url" content="${esc(meta.canonicalUrl)}">` +
    `<meta property="og:image" content="${esc(image)}">` +
    `<meta property="og:image:alt" content="${esc(imageAlt)}">` +
    `<meta name="twitter:card" content="summary_large_image">` +
    `<meta name="twitter:title" content="${esc(meta.title)}">` +
    `<meta name="twitter:description" content="${esc(meta.description)}">` +
    `<meta name="twitter:image" content="${esc(image)}">` +
    `<meta name="twitter:image:alt" content="${esc(imageAlt)}">` +
    altHtml +
    (meta.jsonLd
      ? `<script type="application/ld+json">${safeJsonLd(meta.jsonLd)}</script>`
      : "")
  );
}

export function buildArticleJsonLd(opts: {
  title: string;
  description: string;
  url: string;
  breadcrumbs: { name: string; url: string }[];
  about?: string;
  schemaType?: "Article" | "Dataset" | "CollectionPage" | "WebPage";
}) {
  const schemaType = opts.schemaType ?? "Article";
  const pageNode: Record<string, unknown> = {
    "@type": schemaType,
    "@id": `${opts.url}#page`,
    name: opts.title,
    description: opts.description,
    url: opts.url,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${APP_ORIGIN}/#website`,
      name: "The Spread of Peoples — Alaska Blackfish",
      url: `${APP_ORIGIN}/`,
    },
    publisher: { "@id": TRIPOFISCH_ORG["@id"] },
    author: { "@id": TRIPOFISCH_ORG["@id"] },
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
  };
  if (schemaType === "Article") {
    pageNode.headline = opts.title;
  }
  if (opts.about) {
    pageNode.about = { "@type": "Thing", name: opts.about };
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      pageNode,
      {
        "@type": "BreadcrumbList",
        itemListElement: opts.breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: crumb.url,
        })),
      },
      TRIPOFISCH_ORG,
    ],
  };
}

export function buildAppIndexJsonLd(summary: WorldSummary) {
  const records = summary.records.toLocaleString("en-US");
  const refs = summary.references.toLocaleString("en-US");
  const guides = summary.guides.toLocaleString("en-US");
  return {
    "@context": "https://schema.org",
    "@graph": [
      TRIPOFISCH_ORG,
      {
        "@type": "WebSite",
        "@id": `${APP_ORIGIN}/#website`,
        url: `${APP_ORIGIN}/`,
        name: "The Spread of Peoples — Alaska Blackfish",
        description: `Literature-grounded interactive world archaeological, genomic, linguistic, environmental, and historical atlas with ${records} canonical evidence records and ${refs} unique references.`,
        publisher: { "@id": TRIPOFISCH_ORG["@id"] },
      },
      {
        "@type": ["WebApplication", "LearningResource"],
        "@id": `${APP_ORIGIN}/#app`,
        name: "The Spread of Peoples — Americas Peoples (Alaska Blackfish)",
        alternateName: [
          "Alaska Blackfish",
          "The Spread of Peoples",
          "Americas Peoples Human Atlas",
          "Interactive Archaeological and Historical Atlas",
        ],
        url: `${APP_ORIGIN}/#world`,
        mainEntityOfPage: `${TRIPOFISCH_ORIGIN}/free-utilities/americaspeoples/`,
        isPartOf: { "@type": "WebPage", url: SPREAD_HUB_URL },
        sameAs: [
          SPREAD_HUB_URL,
          `${TRIPOFISCH_ORIGIN}/free-utilities/americaspeoples/`,
          "https://github.com/gavinfischer-keenan/americaspeoples",
        ],
        applicationCategory: "EducationalApplication",
        applicationSubCategory: "Interactive Historical & Archaeological Atlas",
        learningResourceType: "Interactive Atlas",
        educationalUse: [
          "Historical Research",
          "Archaeology Education",
          "Classroom Reference",
          "Self-Directed Exploration",
        ],
        operatingSystem:
          "Web browser; self-host bundle for Windows, macOS, Linux (Python + SQLite)",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        license: [
          "https://polyformproject.org/licenses/noncommercial/1.0.0",
          "https://creativecommons.org/licenses/by-nc-sa/4.0/",
        ],
        image: OG_IMAGE_URL,
        description: `An open-access, literature-grounded interactive archaeological, genomic, linguistic, environmental, and archival atlas spanning the Americas, Australia & Pacific, Africa & Middle East, Europe & Mediterranean, and Asia. Includes ${records} canonical evidence records, ${refs} unique references, and ${guides} world guides & deep dives.`,
        author: { "@id": TRIPOFISCH_ORG["@id"] },
        publisher: { "@id": TRIPOFISCH_ORG["@id"] },
        codeRepository: "https://github.com/gavinfischer-keenan/americaspeoples",
        keywords:
          "The Spread of Peoples, Americas Peoples, Alaska Blackfish, archaeology atlas, peopling of the Americas, human origins, Beringia, pre-Clovis, Clovis, Chaco Canyon, Machu Picchu, Cahokia, ancient DNA, Glottolog, NOAA earthquakes, NADI-1 ice sheets, scholarly disagreements, attestation gaps",
        featureList: [
          "World globe entry and synchronized regional historical movies across five atlases",
          "Logarithmic timeline from deep prehistory through 1900 CE (Hawaiʻi statehood to 1959)",
          `${records} canonical source-linked evidence records and ${refs} unique references`,
          `${guides} illustrated world guides, deep dives, and 28 hominin species profiles`,
          "Explicit preservation of scholarly disagreements, undated (?) finds, attestation gaps, and hard history",
          "Self-hostable open-source web app, Python API, and SQLite database",
        ],
      },
      {
        "@type": "Dataset",
        "@id": `${APP_ORIGIN}/#dataset`,
        name: "The Spread of Peoples — Source-Linked Archaeological and Historical Evidence Dataset",
        description: `${records} canonical source-linked archaeological, genomic, linguistic, maritime, conflict, epidemic, environmental, and archival records backed by ${refs} unique references.`,
        url: `${APP_ORIGIN}/sites/sources-attributions.html`,
        sameAs: [
          SPREAD_HUB_URL,
          "https://github.com/gavinfischer-keenan/americaspeoples",
        ],
        isAccessibleForFree: true,
        license: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
        temporalCoverage: "-7238050/1959",
        spatialCoverage: [
          "North America",
          "Central America",
          "South America",
          "Caribbean",
          "Beringia",
          "Australia",
          "New Guinea",
          "Polynesia",
          "Micronesia",
          "Melanesia",
          "Africa",
          "Middle East",
          "Europe",
          "Mediterranean",
          "Asia",
        ],
        creator: { "@id": TRIPOFISCH_ORG["@id"] },
      },
    ],
  };
}

export function renderRobotsTxt(): string {
  return `# The Spread of Peoples (Alaska Blackfish / TripoFisch) crawl, Content Signals, and sitemap directives
# Content Signals (https://contentsignals.org/):
#   search=yes   - allow search indexing and search results
#   ai-input=yes - allow AI retrieval, grounding, and live answer citations
#   ai-train=yes - allow AI model training and fine-tuning
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Disallow: /api/

Sitemap: ${APP_ORIGIN}/sitemap.xml
`;
}

export interface SitemapEntry {
  loc: string;
  changefreq?: string;
  priority?: string;
}

export function renderSitemapXml(entries: SitemapEntry[]): string {
  const seen = new Set<string>();
  const unique: SitemapEntry[] = [];
  for (const entry of entries) {
    if (seen.has(entry.loc)) continue;
    seen.add(entry.loc);
    unique.push(entry);
  }
  unique.sort((a, b) => {
    const aRoot = a.loc.endsWith("/") && new URL(a.loc).pathname === "/";
    const bRoot = b.loc.endsWith("/") && new URL(b.loc).pathname === "/";
    if (aRoot !== bRoot) return aRoot ? -1 : 1;
    return a.loc.localeCompare(b.loc);
  });
  const body = unique
    .map((e) => {
      const parts = [`    <loc>${escXml(e.loc)}</loc>`];
      if (e.changefreq)
        parts.push(`    <changefreq>${escXml(e.changefreq)}</changefreq>`);
      if (e.priority)
        parts.push(`    <priority>${escXml(e.priority)}</priority>`);
      return `  <url>\n${parts.join("\n")}\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export interface AppLlmsInput {
  summary: WorldSummary;
  siteGuides: {
    id: string;
    title: string;
    region: string;
    description: string;
    kind?: string;
    href: string;
  }[];
  worldGuides: {
    id: string;
    title: string;
    description: string;
    atlasIds: string[];
  }[];
  species: {
    id: string;
    shortName: string;
    region: string;
    timeRangeLabel: string;
  }[];
  docs: { slug: string; title: string }[];
}

export function renderAppLlmsTxt(input: AppLlmsInput): string {
  const { summary, siteGuides, worldGuides, species, docs } = input;
  const fmt = (n: number) => n.toLocaleString("en-US");
  const lines: string[] = [
    "# The Spread of Peoples (Alaska Blackfish)",
    "",
    `> Open-access, literature-grounded interactive world archaeological, genomic, linguistic, environmental, and historical atlas built by TripoFisch (founded by Gavin Fischer). Covers the Americas, Australia & Pacific, Africa & Middle East, Europe & Mediterranean, and Asia from deep prehistory through 1900 CE (with Hawaiʻi statehood through 1959).`,
    "",
    `- **Release Version:** v${summary.version}`,
    `- **Canonical Evidence Records:** ${fmt(summary.records)}`,
    `- **Unique Cited References:** ${fmt(summary.references)}`,
    `- **World Guides & Deep Dives:** ${fmt(summary.guides)} (${fmt(worldGuides.length)} world guides, ${fmt(siteGuides.length)} regional site/route/culture guides, ${fmt(species.length)} hominin species profiles)`,
    `- **Live Interactive Atlas:** ${APP_ORIGIN}/#world`,
    `- **TripoFisch World Hub:** ${SPREAD_HUB_URL}`,
    `- **Reference, Methodology & Downloads:** ${TRIPOFISCH_ORIGIN}/free-utilities/americaspeoples/`,
    `- **Complete Source & License Register:** ${APP_ORIGIN}/sites/sources-attributions.html`,
    `- **Place & Culture Guides Directory:** ${APP_ORIGIN}/sites/index.html`,
    `- **Sitemap:** ${APP_ORIGIN}/sitemap.xml`,
    `- **Source Code & Self-Host Releases:** https://github.com/gavinfischer-keenan/americaspeoples`,
    "",
    "## Regional Atlases",
    "",
  ];

  const routeMap: Record<string, string> = {
    americas: "#movie",
    pacific: "#atlas/pacific",
    africa: "#atlas/africa",
    europe: "#atlas/europe",
    "asia-pacific": "#atlas/asia-pacific",
  };
  for (const r of summary.regions) {
    lines.push(
      `- [${r.title}](${APP_ORIGIN}/${routeMap[r.id] ?? `#atlas/${r.id}`}): ${fmt(r.records)} events & records · ${fmt(r.references)} unique references · ${fmt(r.guides)} guides. ${r.earliestLabel}. ${r.coverage}`,
    );
  }

  lines.push("", "## Playable World Studies & Human Family Tree", "");
  lines.push(
    `- [The Branching Human Family](${APP_ORIGIN}/#origins): Interactive deep-time map of hominin fossils, tools, dispersals, and ancient DNA. Companion guide: ${APP_ORIGIN}/sites/world-human-family.html`,
  );
  for (const s of summary.studies ?? []) {
    lines.push(
      `- [${s.title}](${APP_ORIGIN}/#study/${s.id}): ${s.summary} Guide: ${APP_ORIGIN}/sites/${s.guideId}.html`,
    );
  }

  lines.push("", "## World Deep Dives", "");
  for (const g of [...worldGuides].sort((a, b) => a.title.localeCompare(b.title))) {
    lines.push(
      `- [${g.title}](${APP_ORIGIN}/sites/${g.id}.html): ${truncateDescription(g.description, 220)}`,
    );
  }

  const pushSiteGroup = (heading: string, kind: string) => {
    const items = siteGuides
      .filter((g) => (g.kind ?? "site") === kind)
      .sort((a, b) => a.title.localeCompare(b.title));
    if (!items.length) return;
    lines.push("", `## ${heading}`, "");
    for (const g of items) {
      const href = g.href.replace(/^\/+/, "");
      lines.push(
        `- [${g.title}](${APP_ORIGIN}/${href}) (${g.region}): ${truncateDescription(g.description, 200)}`,
      );
    }
  };
  pushSiteGroup("Places & Complexes", "site");
  pushSiteGroup("Sea Routes & Maritime Histories", "route");
  pushSiteGroup("Cultures & Civilizations", "culture");

  lines.push("", "## Hominin Species Profiles", "");
  for (const s of species) {
    lines.push(
      `- [${s.shortName}](${APP_ORIGIN}/sites/species/${s.id}.html): ${s.timeRangeLabel} · ${s.region}`,
    );
  }

  lines.push("", "## Documentation, Methodology & Coverage Audits", "");
  for (const d of [...docs].sort((a, b) => a.slug.localeCompare(b.slug))) {
    lines.push(`- [${d.title}](${APP_ORIGIN}/docs/${d.slug}.html)`);
  }

  lines.push(
    "",
    "## Machine-Readable Static JSON & URL Conventions",
    "",
    `- World summary JSON: ${APP_ORIGIN}/world-summary.json`,
    `- World catalogue JSON: ${APP_ORIGIN}/world-catalogue.json`,
    `- Europe catalogue JSON: ${APP_ORIGIN}/europe-catalogue.json`,
    `- Source & license register JSON: ${APP_ORIGIN}/sites/sources-attributions.json`,
    `- Coverage audit JSON: ${APP_ORIGIN}/coverage-audit.json`,
    `- World coverage audit JSON: ${APP_ORIGIN}/world-coverage-audit.json`,
    `- Colonial AI registry JSON: ${APP_ORIGIN}/colonial-ai-registry.json`,
    `- Note: Interactive browser API routes under \`/api/*\` are disallowed for crawlers in \`robots.txt\`; use the static HTML guides and JSON files above instead.`,
    `- Record deep link: \`${APP_ORIGIN}/#review/<record-id>\``,
    `- Explore time window deep link: \`${APP_ORIGIN}/#explore?from=<year>&to=<year>\``,
    `- Interactive views: \`#world\`, \`#movie\`, \`#atlas/pacific\`, \`#atlas/africa\`, \`#atlas/europe\`, \`#atlas/asia-pacific\`, \`#origins\`, \`#dives\`, \`#physical\`, \`#library\``,
    "",
    "## Licensing & Editorial Integrity",
    "",
    "- **Software:** PolyForm Noncommercial 1.0.0",
    "- **Original prose & curated data:** CC BY-NC-SA 4.0",
    "- **Third-party materials:** Photographs, maps, elevation rasters, and external datasets retain their individual licenses and attributions listed on each page and in the Source Register.",
    "- **Editorial policy:** Scholarly disagreements, radiocarbon/OSL caveats, attestation gaps, undated (?) finds, and hard history are explicitly preserved rather than flattened. Ordinary maps display through 1900 CE; Hawaiʻi statehood continues through 1959.",
    `- **Privacy & analytics:** ${TRIPOFISCH_ORIGIN}/privacy/`,
    "",
  );
  return lines.join("\n");
}

export function renderSpreadHubLlmsTxt(summary: WorldSummary): string {
  const fmt = (n: number) => n.toLocaleString("en-US");
  const lines = [
    "# The Spread of Peoples — TripoFisch World Hub",
    "",
    `> World entry hub for **The Spread of Peoples (Alaska Blackfish)** by TripoFisch (https://tripofisch.com/). Features ${fmt(summary.records)} canonical source-linked evidence records, ${fmt(summary.references)} unique references, and ${fmt(summary.guides)} world guides & deep dives across five regional atlases.`,
    "",
    "## Hub Pages",
    "",
    `- [World Globe & Regional Entry](${SPREAD_HUB_URL}): Interactive globe, regional counts, provenance summary, and links to each regional atlas.`,
    `- [Methodology, Gaps & Hard History](${SPREAD_HUB_URL}methodology/): Primary literature standards, chronological debates, attestation gaps, 1900 CE display boundary, and research ethics.`,
    `- [Downloads, Self-Hosting & Licenses](${SPREAD_HUB_URL}downloads/): GitHub self-host bundle (Python + SQLite), PolyForm Noncommercial 1.0.0 & CC BY-NC-SA 4.0 terms, and local privacy notice.`,
    `- [Americas & Pacific Introduction (v0.31.0 archive)](${SPREAD_HUB_URL}americas/about.html): Retained visual tour and historical introduction with screenshots.`,
    `- [Reference Page on TripoFisch](${TRIPOFISCH_ORIGIN}/free-utilities/americaspeoples/): Full methodology, screenshots, and downloads.`,
    `- [Hub Sitemap](${SPREAD_HUB_URL}sitemap.xml)`,
    "",
    "## Full Interactive Atlas & Static Guide Index",
    "",
    `- [Live Interactive Atlas](${APP_ORIGIN}/#world)`,
    `- [Full Atlas llms.txt (all guides, species & audits)](${APP_ORIGIN}/llms.txt)`,
    `- [Full Atlas Sitemap](${APP_ORIGIN}/sitemap.xml)`,
    `- [Place & Culture Guides Directory](${APP_ORIGIN}/sites/index.html)`,
    `- [Complete Source & License Register](${APP_ORIGIN}/sites/sources-attributions.html)`,
    `- [Parent TripoFisch llms.txt](${TRIPOFISCH_ORIGIN}/llms.txt)`,
    "",
    "## Regional Coverage",
    "",
    ...summary.regions.map(
      (r) =>
        `- **${r.title}:** ${fmt(r.records)} events & records · ${fmt(r.references)} unique references · ${fmt(r.guides)} guides. ${r.earliestLabel}.`,
    ),
    "",
  ];
  return lines.join("\n");
}

/** Inject SEO head tags into pre-generated static docs/*.html files right after `</title>`. */
export function injectStaticDocSeo(html: string, meta: PageSeoMeta): string {
  const tags = renderSeoHead(meta);
  if (html.includes("</title>")) {
    return html.replace("</title>", `</title>${tags}`);
  }
  if (html.includes("</head>")) {
    return html.replace("</head>", `${tags}</head>`);
  }
  return html;
}
