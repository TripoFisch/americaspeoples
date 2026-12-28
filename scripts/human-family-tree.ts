import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { geoMercator, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { esc } from "../src/dom";
import { mapViewerStart } from "../src/guide-map-viewer";
import type { WorldData, WorldEvidence, WorldSource, WorldTaxon } from "../src/world-model";
import type { WorldGuide } from "../src/world-guide-model";
import { APP_ORIGIN, truncateDescription, type GuideSeoOptions } from "./seo";

export interface SpeciesMediaAsset {
  taxonId: string;
  file: string;
  width: number;
  height: number;
  sha256: string;
  title: string;
  alt: string;
  caption: string;
  credit: string;
  sourceUrl: string;
  imageUrl: string;
  license: string;
  licenseUrl: string;
}

export interface SpeciesEvolutionMeta {
  id: string;
  shortName: string;
  group: "miocene" | "australopith" | "paranthropus" | "early-homo" | "late-homo";
  row: number;
  startMa: number;
  endMa: number;
  branchFromMa: number;
  parentRow: number | null;
  branchBasis: "genetic" | "fossil" | "uncertain";
  region: string;
  timeRangeLabel: string;
  divergenceBasis: string;
  divergencePlace: string;
  knowledgeGaps: string;
  relatedIds: string[];
  relatedGuideIds?: string[];
}

export const SPECIES_META: readonly SpeciesEvolutionMeta[] = [
  {
    id: "graecopithecus-freybergi",
    shortName: "Graecopithecus",
    group: "miocene",
    row: 0,
    startMa: 7.24,
    endMa: 7.18,
    branchFromMa: 7.45,
    parentRow: null,
    branchBasis: "uncertain",
    region: "Eastern Mediterranean (Greece & Bulgaria)",
    timeRangeLabel: "~7.24 – 7.18 million years ago",
    divergenceBasis: "Fragmentary jaw & tooth morphology only (no DNA)",
    divergencePlace: "Debated — Eastern Mediterranean vs. African ape-human stem",
    knowledgeGaps:
      "Known from only a single lower jaw and one isolated premolar; many paleoanthropologists consider it a Miocene ape rather than a true hominin. No limb bones, skull, or DNA exist.",
    relatedIds: ["sahelanthropus-tchadensis", "orrorin-tugenensis"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "sahelanthropus-tchadensis",
    shortName: "Sahelanthropus",
    group: "miocene",
    row: 1,
    startMa: 7.0,
    endMa: 6.8,
    branchFromMa: 7.2,
    parentRow: 2,
    branchBasis: "uncertain",
    region: "Central Africa (Toros-Menalla, Chad)",
    timeRangeLabel: "~7.0 – 6.8 million years ago",
    divergenceBasis: "Cranium & disputed limb anatomy near the chimp–human genetic split (~7–6 Ma)",
    divergencePlace: "Central Africa (Chad Basin), though Pan–Homo split geography remains unknown",
    knowledgeGaps:
      "Debate continues over whether the femur shows habitual bipedalism or quadrupedal climbing, and whether Toumaï lies on the human stem, the chimp stem, or just before their split.",
    relatedIds: ["graecopithecus-freybergi", "orrorin-tugenensis", "ardipithecus-kadabba"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "orrorin-tugenensis",
    shortName: "Orrorin tugenensis",
    group: "miocene",
    row: 2,
    startMa: 6.2,
    endMa: 5.8,
    branchFromMa: 6.6,
    parentRow: 4,
    branchBasis: "uncertain",
    region: "East Africa (Tugen Hills, Kenya)",
    timeRangeLabel: "~6.2 – 5.8 million years ago",
    divergenceBasis: "Femur & dental anatomy (no cranium, no DNA)",
    divergencePlace: "East Africa (Kenyan Rift), but wider African distribution is unsampled",
    knowledgeGaps:
      "Only ~20 fossil fragments exist and no skull has been found, leaving its brain size, face shape, and exact link to Ardipithecus and Australopithecus unresolved.",
    relatedIds: ["sahelanthropus-tchadensis", "ardipithecus-kadabba", "ardipithecus-ramidus"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "ardipithecus-kadabba",
    shortName: "Ar. kadabba",
    group: "miocene",
    row: 3,
    startMa: 5.8,
    endMa: 5.2,
    branchFromMa: 6.0,
    parentRow: 4,
    branchBasis: "fossil",
    region: "East Africa (Middle Awash, Ethiopia)",
    timeRangeLabel: "~5.8 – 5.2 million years ago",
    divergenceBasis: "Teeth & toe-bone morphology (no DNA)",
    divergencePlace: "East Africa (Afar Rift), though contemporary Central & West Africa are unrecorded",
    knowledgeGaps:
      "Fragmentary fossils from a single rift valley; specialists debate whether it is an earlier chronospecies of Ardipithecus ramidus or a distinct lineage.",
    relatedIds: ["orrorin-tugenensis", "ardipithecus-ramidus"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "ardipithecus-ramidus",
    shortName: "Ar. ramidus",
    group: "miocene",
    row: 4,
    startMa: 4.5,
    endMa: 4.3,
    branchFromMa: 5.2,
    parentRow: 5,
    branchBasis: "fossil",
    region: "East Africa (Aramis & Gona, Ethiopia)",
    timeRangeLabel: "~4.5 – 4.3 million years ago",
    divergenceBasis: "Partial skeleton ('Ardi') anatomy; no DNA survives at this age",
    divergencePlace: "East African woodland corridor (Ethiopia)",
    knowledgeGaps:
      "Shows a surprising mix of grasping tree-climbing feet and upright walking; whether it directly gave rise to Australopithecus anamensis across the brief 4.3–4.2 Ma gap remains debated.",
    relatedIds: ["ardipithecus-kadabba", "australopithecus-anamensis"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "australopithecus-anamensis",
    shortName: "Au. anamensis",
    group: "australopith",
    row: 5,
    startMa: 4.2,
    endMa: 3.8,
    branchFromMa: 4.4,
    parentRow: 6,
    branchBasis: "fossil",
    region: "East Africa (Kenya & Ethiopia)",
    timeRangeLabel: "~4.2 – 3.8 million years ago",
    divergenceBasis: "Dental, jaw & 3.8 Ma MRD cranium anatomy (no DNA)",
    divergencePlace: "East Africa (Turkana & Afar basins)",
    knowledgeGaps:
      "Long viewed as the direct ancestor of Au. afarensis, but the 3.8 Ma MRD skull shows overlap in time with early Au. afarensis—pointing to branching rather than a simple straight line.",
    relatedIds: ["ardipithecus-ramidus", "australopithecus-afarensis"],
    relatedGuideIds: ["world-australopithecus-fossils", "world-pre-1ma-world"],
  },
  {
    id: "australopithecus-afarensis",
    shortName: "Au. afarensis",
    group: "australopith",
    row: 6,
    startMa: 3.9,
    endMa: 2.95,
    branchFromMa: 4.0,
    parentRow: 5,
    branchBasis: "fossil",
    region: "East Africa (Ethiopia, Kenya, Tanzania)",
    timeRangeLabel: "~3.9 – 2.95 million years ago",
    divergenceBasis: "Hundreds of fossils ('Lucy', Dikika, Laetoli footprints); no DNA",
    divergencePlace: "East Africa",
    knowledgeGaps:
      "One of the best-known early hominins, yet scientists still disagree on whether it was the direct ancestor of early Homo, Paranthropus, or both—and whether it overlapped with distinct contemporaneous species.",
    relatedIds: ["australopithecus-anamensis", "australopithecus-africanus", "australopithecus-deyiremeda", "paranthropus-aethiopicus", "homo-habilis"],
    relatedGuideIds: ["world-lucy", "world-australopithecus-fossils"],
  },
  {
    id: "australopithecus-bahrelghazali",
    shortName: "Au. bahrelghazali",
    group: "australopith",
    row: 7,
    startMa: 3.6,
    endMa: 3.3,
    branchFromMa: 3.8,
    parentRow: 6,
    branchBasis: "uncertain",
    region: "Central Africa (Koro Toro, Chad)",
    timeRangeLabel: "~3.6 – 3.3 million years ago",
    divergenceBasis: "Single partial mandible ('Abel'); no DNA",
    divergencePlace: "Central Africa — 2,500 km west of the East African Rift",
    knowledgeGaps:
      "Proves early hominins lived far outside the East African Rift, highlighting a massive continental sampling gap across Central and West Africa. Many researchers treat it as a western variant of Au. afarensis.",
    relatedIds: ["australopithecus-afarensis"],
    relatedGuideIds: ["world-australopithecus-fossils"],
  },
  {
    id: "kenyanthropus-platyops",
    shortName: "Kenyanthropus",
    group: "australopith",
    row: 8,
    startMa: 3.5,
    endMa: 3.3,
    branchFromMa: 3.85,
    parentRow: 6,
    branchBasis: "uncertain",
    region: "East Africa (Lomekwi, West Turkana, Kenya)",
    timeRangeLabel: "~3.5 – 3.3 million years ago",
    divergenceBasis: "Distorted cranium KNM-WT 40000 (no DNA)",
    divergencePlace: "West Turkana, Kenya",
    knowledgeGaps:
      "The holotype cranium is heavily cracked and expanded by mineral matrix; specialists debate whether its flat face marks a separate genus (possibly linked to H. rudolfensis or 3.3 Ma Lomekwi tools) or a deformed Au. afarensis.",
    relatedIds: ["australopithecus-afarensis", "homo-rudolfensis"],
    relatedGuideIds: ["world-lomekwi", "world-australopithecus-fossils"],
  },
  {
    id: "australopithecus-deyiremeda",
    shortName: "Au. deyiremeda",
    group: "australopith",
    row: 9,
    startMa: 3.5,
    endMa: 3.3,
    branchFromMa: 3.75,
    parentRow: 6,
    branchBasis: "uncertain",
    region: "East Africa (Woranso-Mille, Ethiopia)",
    timeRangeLabel: "~3.5 – 3.3 million years ago",
    divergenceBasis: "Upper/lower jaws & climbing foot (BRT-VP-2/73); no DNA",
    divergencePlace: "Afar region, Ethiopia",
    knowledgeGaps:
      "Lived right alongside Au. afarensis in the Afar Basin, demonstrating mid-Pliocene diversity, but its small sample leaves its ancestry and descendants unknown.",
    relatedIds: ["australopithecus-afarensis", "australopithecus-anamensis"],
    relatedGuideIds: ["world-australopithecus-fossils"],
  },
  {
    id: "australopithecus-africanus",
    shortName: "Au. africanus",
    group: "australopith",
    row: 10,
    startMa: 3.4,
    endMa: 2.05,
    branchFromMa: 3.6,
    parentRow: 6,
    branchBasis: "fossil",
    region: "Southern Africa (Sterkfontein, Taung, Makapansgat)",
    timeRangeLabel: "~3.4 – 2.1 million years ago",
    divergenceBasis: "Rich cave fossil record (Taung Child, Mrs. Ples); no DNA",
    divergencePlace: "Southern Africa (descended from an earlier East or pan-African australopith)",
    knowledgeGaps:
      "Dolomite cave deposits are notoriously hard to date cleanly, and paleontologists still debate whether Au. africanus was a direct ancestor of early Homo, Au. sediba, or a southern side-branch.",
    relatedIds: ["australopithecus-afarensis", "australopithecus-prometheus", "australopithecus-sediba", "paranthropus-robustus"],
    relatedGuideIds: ["world-australopithecus-fossils"],
  },
  {
    id: "australopithecus-prometheus",
    shortName: "Au. prometheus*",
    group: "australopith",
    row: 11,
    startMa: 3.67,
    endMa: 2.1,
    branchFromMa: 3.7,
    parentRow: 10,
    branchBasis: "uncertain",
    region: "Southern Africa (Sterkfontein 'Little Foot')",
    timeRangeLabel: "~3.67 – 2.1 million years ago (debated)",
    divergenceBasis: "Near-complete skeleton StW 573 ('Little Foot') anatomy & disputed cave dates",
    divergencePlace: "Sterkfontein, South Africa",
    knowledgeGaps:
      "Both the species split from Au. africanus and the 3.67 Ma cosmogenic age of Little Foot remain actively contested, with alternative estimates closer to ~2.8–2.2 Ma.",
    relatedIds: ["australopithecus-africanus"],
    relatedGuideIds: ["world-australopithecus-fossils"],
  },
  {
    id: "australopithecus-garhi",
    shortName: "Au. garhi",
    group: "australopith",
    row: 12,
    startMa: 2.5,
    endMa: 2.45,
    branchFromMa: 2.9,
    parentRow: 6,
    branchBasis: "uncertain",
    region: "East Africa (Bouri, Ethiopia)",
    timeRangeLabel: "~2.5 million years ago",
    divergenceBasis: "Single partial cranium (BOU-VP-12/130) & nearby cut-marked bones",
    divergencePlace: "Middle Awash, Ethiopia",
    knowledgeGaps:
      "Lives right in the critical 2.8–2.4 Ma window when genus Homo first appears, yet is known from only one fragmentary skull—leaving its link to early Homo and stone-tool butchery uncertain.",
    relatedIds: ["australopithecus-afarensis", "homo-habilis"],
    relatedGuideIds: ["world-australopithecus-fossils", "world-earliest-activity"],
  },
  {
    id: "australopithecus-sediba",
    shortName: "Au. sediba",
    group: "australopith",
    row: 13,
    startMa: 1.98,
    endMa: 1.97,
    branchFromMa: 2.35,
    parentRow: 10,
    branchBasis: "fossil",
    region: "Southern Africa (Malapa, South Africa)",
    timeRangeLabel: "~1.98 million years ago",
    divergenceBasis: "Two remarkably complete skeletons (MH1 & MH2); no DNA",
    divergencePlace: "South Africa (likely descended from Au. africanus)",
    knowledgeGaps:
      "Combines Homo-like hands and pelvis with a tiny australopith brain, but its 1.98 Ma date is younger than the earliest Homo jaw (~2.8 Ma Ledi-Geraru), making it more likely a late-surviving cousin of the ancestor of Homo.",
    relatedIds: ["australopithecus-africanus", "homo-habilis", "homo-erectus"],
    relatedGuideIds: ["world-australopithecus-fossils"],
  },
  {
    id: "paranthropus-aethiopicus",
    shortName: "P. aethiopicus",
    group: "paranthropus",
    row: 14,
    startMa: 2.7,
    endMa: 2.3,
    branchFromMa: 2.95,
    parentRow: 6,
    branchBasis: "fossil",
    region: "East Africa (Turkana & Omo, Kenya/Ethiopia)",
    timeRangeLabel: "~2.7 – 2.3 million years ago",
    divergenceBasis: "'Black Skull' (KNM-WT 17000) & jaw anatomy (no DNA)",
    divergencePlace: "East Africa",
    knowledgeGaps:
      "Anchors the origin of the heavy-jawed Paranthropus side-branch, but few postcranial bones are known and whether South African P. robustus evolved from it or independently remains debated.",
    relatedIds: ["australopithecus-afarensis", "paranthropus-boisei", "paranthropus-robustus"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "paranthropus-boisei",
    shortName: "P. boisei",
    group: "paranthropus",
    row: 15,
    startMa: 2.3,
    endMa: 1.34,
    branchFromMa: 2.4,
    parentRow: 14,
    branchBasis: "fossil",
    region: "East Africa (Olduvai, Turkana, Konso)",
    timeRangeLabel: "~2.3 – 1.3 million years ago",
    divergenceBasis: "Skulls (OH 5 'Zinj') & teeth; no ancient DNA",
    divergencePlace: "East Africa",
    knowledgeGaps:
      "Coexisted with early Homo and Homo erectus for over a million years; why this specialized sedge-and-grass eater went extinct around ~1.3 Ma is still uncertain.",
    relatedIds: ["paranthropus-aethiopicus", "paranthropus-robustus"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "paranthropus-robustus",
    shortName: "P. robustus",
    group: "paranthropus",
    row: 16,
    startMa: 2.0,
    endMa: 1.0,
    branchFromMa: 2.35,
    parentRow: 14,
    branchBasis: "fossil",
    region: "Southern Africa (Swartkrans, Kromdraai, Drimolen)",
    timeRangeLabel: "~2.0 – 1.0 million years ago",
    divergenceBasis: "Fossil skulls & ancient enamel proteins (~2 Ma, Swartkrans)",
    divergencePlace: "Southern Africa (whether split from East African Paranthropus or local Au. africanus is debated)",
    knowledgeGaps:
      "Pioneering enamel proteomics has recovered tiny protein fragments confirming male/female variation, but full genomes do not survive—leaving its exact tie to P. boisei vs. Au. africanus open.",
    relatedIds: ["paranthropus-aethiopicus", "paranthropus-boisei", "australopithecus-africanus"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "homo-habilis",
    shortName: "Homo habilis",
    group: "early-homo",
    row: 17,
    startMa: 2.4,
    endMa: 1.5,
    branchFromMa: 2.8,
    parentRow: 6,
    branchBasis: "uncertain",
    region: "East & Southern Africa",
    timeRangeLabel: "~2.4 – 1.5 million years ago",
    divergenceBasis: "Fossil crania (OH 7, KNM-ER 1813) & limb bones; no DNA",
    divergencePlace: "Africa (earliest Homo jaw at Ledi-Geraru, Ethiopia, ~2.8 Ma)",
    knowledgeGaps:
      "The 3.0–2.0 Ma transition from Australopithecus to Homo is one of the biggest gaps in human evolution: fossils are scarce, and H. habilis overlapped in time with both H. rudolfensis and H. erectus.",
    relatedIds: ["australopithecus-afarensis", "australopithecus-garhi", "homo-rudolfensis", "homo-erectus"],
    relatedGuideIds: ["world-pre-1ma-world", "world-earliest-activity"],
  },
  {
    id: "homo-rudolfensis",
    shortName: "Homo rudolfensis",
    group: "early-homo",
    row: 18,
    startMa: 2.4,
    endMa: 1.8,
    branchFromMa: 2.75,
    parentRow: 17,
    branchBasis: "uncertain",
    region: "East Africa (Koobi Fora, Kenya & Uraha, Malawi)",
    timeRangeLabel: "~2.4 – 1.8 million years ago",
    divergenceBasis: "Cranium KNM-ER 1470 & flat-faced jaws (no limb skeleton clearly linked, no DNA)",
    divergencePlace: "East Africa",
    knowledgeGaps:
      "No body skeleton is definitively linked to KNM-ER 1470; researchers debate whether it is a distinct early Homo species, a large male morph of H. habilis, or descended from Kenyanthropus.",
    relatedIds: ["homo-habilis", "kenyanthropus-platyops", "homo-erectus"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "homo-floresiensis",
    shortName: "H. floresiensis",
    group: "early-homo",
    row: 19,
    startMa: 0.7,
    endMa: 0.05,
    branchFromMa: 1.75,
    parentRow: 17,
    branchBasis: "uncertain",
    region: "Flores, Indonesia (Liang Bua & Mata Menge)",
    timeRangeLabel: "~700,000 – 50,000 years ago",
    divergenceBasis: "Skeletal anatomy only (tropical heat destroyed DNA)",
    divergencePlace: "Island Southeast Asia (arrived on Flores by >1.0 Ma stone tools; exact ancestor unknown)",
    knowledgeGaps:
      "Major evolutionary mystery: did 'the Hobbit' dwarf down from an early Asian Homo erectus, or from an even more archaic pre-erectus African hominin (~1.8–2.0 Ma) never yet found in mainland Asia?",
    relatedIds: ["homo-habilis", "homo-erectus", "homo-luzonensis"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "homo-luzonensis",
    shortName: "H. luzonensis",
    group: "early-homo",
    row: 20,
    startMa: 0.067,
    endMa: 0.05,
    branchFromMa: 1.2,
    parentRow: 22,
    branchBasis: "uncertain",
    region: "Luzon, Philippines (Callao Cave)",
    timeRangeLabel: "~67,000 – 50,000 years ago (butchery on Luzon by ~709 ka)",
    divergenceBasis: "Teeth & curved finger/toe bones only (no skull, no DNA)",
    divergencePlace: "Island Southeast Asia — deep evolutionary root unknown",
    knowledgeGaps:
      "Known from only 13 bones and teeth of at least three individuals; with no cranium or DNA, we do not know whether it evolved from island-isolated H. erectus, Denisovans, or an older lineage.",
    relatedIds: ["homo-floresiensis", "homo-erectus", "denisovans"],
  },
  {
    id: "homo-naledi",
    shortName: "Homo naledi",
    group: "early-homo",
    row: 21,
    startMa: 0.335,
    endMa: 0.236,
    branchFromMa: 1.85,
    parentRow: 17,
    branchBasis: "uncertain",
    region: "Southern Africa (Rising Star Cave, South Africa)",
    timeRangeLabel: "~335,000 – 236,000 years ago",
    divergenceBasis: "1,500+ fossils showing archaic + modern mosaic anatomy (no DNA recovered)",
    divergencePlace: "Africa — exact branching time unknown (likely deep Early Pleistocene split)",
    knowledgeGaps:
      "Despite 1,500+ bones, its small brain (~500 cc) paired with a very young date (~300 ka, overlapping early Homo sapiens!) is baffling. No DNA has survived, and claims of deliberate burial or rock engravings remain hotly contested.",
    relatedIds: ["homo-habilis", "homo-erectus", "homo-sapiens"],
  },
  {
    id: "homo-erectus",
    shortName: "Homo erectus",
    group: "early-homo",
    row: 22,
    startMa: 2.04,
    endMa: 0.11,
    branchFromMa: 2.25,
    parentRow: 17,
    branchBasis: "fossil",
    region: "Africa, Caucasus (Dmanisi), West/East Asia & Java",
    timeRangeLabel: "~2.04 million – 108,000 years ago",
    divergenceBasis: "Rich fossil record across three continents (no ancient DNA)",
    divergencePlace: "Africa (earliest fossils ~2.04 Ma at Drimolen & Turkana), dispersing into Eurasia by ~1.85 Ma",
    knowledgeGaps:
      "Spanned nearly 2 million years; whether African 'H. ergaster' and Asian H. erectus are one species, and which regional population gave rise to later Middle Pleistocene humans, remain open questions.",
    relatedIds: ["homo-habilis", "homo-antecessor", "homo-heidelbergensis", "homo-floresiensis"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "homo-antecessor",
    shortName: "H. antecessor",
    group: "late-homo",
    row: 23,
    startMa: 0.95,
    endMa: 0.77,
    branchFromMa: 1.15,
    parentRow: 22,
    branchBasis: "fossil",
    region: "Western Europe (Gran Dolina, Atapuerca, Spain)",
    timeRangeLabel: "~950,000 – 770,000 years ago",
    divergenceBasis: "Fossil anatomy + 800 ka enamel proteomics (confirms close sister lineage to sapiens/Neanderthal/Denisovan stem)",
    divergencePlace: "Western Europe / Mediterranean corridor (root population likely SW Asian or African)",
    knowledgeGaps:
      "Enamel proteins place H. antecessor as a close sister branch to the last common ancestor of modern humans, Neanderthals, and Denisovans—not necessarily the direct ancestor itself. Few sites exist outside Atapuerca.",
    relatedIds: ["homo-erectus", "homo-heidelbergensis", "homo-neanderthalensis", "homo-sapiens"],
    relatedGuideIds: ["world-pre-1ma-world"],
  },
  {
    id: "homo-heidelbergensis",
    shortName: "H. heidelbergensis",
    group: "late-homo",
    row: 24,
    startMa: 0.65,
    endMa: 0.25,
    branchFromMa: 0.85,
    parentRow: 22,
    branchBasis: "uncertain",
    region: "Europe, Africa & possibly Asia (Mauer, Kabwe, Bodo)",
    timeRangeLabel: "~650,000 – 250,000 years ago",
    divergenceBasis: "Fossil anatomy; nuclear DNA from Sima de los Huesos (~430 ka) showed those fossils were already early Neanderthals",
    divergencePlace: "Africa & Eurasia ('Muddle in the Middle' — taxonomy actively being revised)",
    knowledgeGaps:
      "The biggest naming & ancestry knot of the Middle Pleistocene (800–300 ka): many fossils once lumped here now sort into early Neanderthals (Europe), African 'H. bodoensis', or East Asian Denisovan-like lineages.",
    relatedIds: ["homo-erectus", "homo-antecessor", "homo-neanderthalensis", "denisovans", "homo-sapiens"],
  },
  {
    id: "homo-neanderthalensis",
    shortName: "Neanderthals",
    group: "late-homo",
    row: 25,
    startMa: 0.43,
    endMa: 0.04,
    branchFromMa: 0.6,
    parentRow: 27,
    branchBasis: "genetic",
    region: "Europe, Near East & Central Asia to the Altai",
    timeRangeLabel: "~430,000 – 40,000 years ago",
    divergenceBasis: "Ancient DNA (nuclear & mitochondrial genomes) + 150+ fossil localities",
    divergencePlace: "Split from modern-human stem ~765–550 ka (likely Africa/SW Asia), then split from Denisovans ~470–380 ka in Eurasia",
    knowledgeGaps:
      "Well-sampled in Western Europe and the Altai, but sparse in Eastern Europe and Central Asia; the exact causes of their disappearance (~40 ka)—climate swings, small population size, and absorption into Homo sapiens—remain actively studied.",
    relatedIds: ["denisovans", "homo-sapiens", "homo-heidelbergensis"],
    relatedGuideIds: ["world-neanderthal-fossils", "world-archaic-interbreeding-introgression"],
  },
  {
    id: "denisovans",
    shortName: "Denisovans",
    group: "late-homo",
    row: 26,
    startMa: 0.3,
    endMa: 0.03,
    branchFromMa: 0.43,
    parentRow: 25,
    branchBasis: "genetic",
    region: "Siberia (Altai), Tibet, East & Southeast Asia",
    timeRangeLabel: "~300,000 – 30,000 years ago (DNA & newly linked skulls/jaws)",
    divergenceBasis: "Ancient DNA (Denisova Cave, Baishiya) & proteomics (Harbin 'Dragon Man', Penghu, Xiahe)",
    divergencePlace: "Eurasia — sister branch to Neanderthals (~470–380 ka genetic split)",
    knowledgeGaps:
      "A giant fossil-to-genome puzzle still coming into focus: DNA reveals multiple deeply diverged Denisovan populations across Asia and Island SE Asia (contributing up to ~3–5% ancestry in Oceania), yet only a handful of physical fossils are securely matched to them.",
    relatedIds: ["homo-neanderthalensis", "homo-sapiens", "homo-heidelbergensis"],
    relatedGuideIds: ["world-archaic-interbreeding-introgression", "world-neanderthal-fossils"],
  },
  {
    id: "homo-sapiens",
    shortName: "Homo sapiens",
    group: "late-homo",
    row: 27,
    startMa: 0.315,
    endMa: 0.0,
    branchFromMa: 0.72,
    parentRow: 24,
    branchBasis: "genetic",
    region: "Pan-African origin (~315+ ka) → Worldwide",
    timeRangeLabel: "~315,000 years ago – Present",
    divergenceBasis: "Genomics (modern & ancient DNA) + fossils (Jebel Irhoud, Omo, Herto, Skhul/Qafzeh)",
    divergencePlace: "Multi-regional / structured populations across Africa (North, East & Southern Africa), followed by major Out-of-Africa dispersals (~70–50 ka) and earlier pulses",
    knowledgeGaps:
      "Rather than a single 'Garden of Eden' point, genetics and fossils point to weakly structured African populations exchanging genes for hundreds of thousands of years—including contributions from unsampled African 'ghost' lineages whose fossils have not yet been identified.",
    relatedIds: ["homo-neanderthalensis", "denisovans", "homo-heidelbergensis", "homo-naledi"],
    relatedGuideIds: ["world-global-genetic-drift-divergence", "world-archaic-interbreeding-introgression"],
  },
];

const STATUS_STYLE: Record<WorldTaxon["status"], { label: string; color: string; bg: string }> = {
  "living-lineage": { label: "Living lineage", color: "#244D26", bg: "#DCEBDD" },
  "proposed-ancestor": { label: "Proposed ancestor", color: "#1E5B68", bg: "#DDF0F3" },
  "related-lineage": { label: "Related side-branch", color: "#9A3C12", bg: "#FCE9E0" },
  uncertain: { label: "Uncertain / debated", color: "#525D64", bg: "#E3E8EB" },
};

const GROUP_LABELS: Record<SpeciesEvolutionMeta["group"], { title: string; span: string }> = {
  miocene: { title: "Late Miocene & Early Pliocene Candidates", span: "~7.2 – 4.3 Ma" },
  australopith: { title: "Australopithecus & Kenyanthropus", span: "~4.2 – 1.97 Ma" },
  paranthropus: { title: "Paranthropus (Robust Side-Branch)", span: "~2.7 – 1.0 Ma" },
  "early-homo": { title: "Early Homo, Dispersals & Island / Cave Enigmas", span: "~2.4 Ma – 50 ka" },
  "late-homo": { title: "Middle/Late Pleistocene & Living Humans", span: "~950 ka – Present" },
};

/** Piecewise non-linear time scale (Ma -> SVG x coordinate) so both deep time (7.5–2.5 Ma)
 *  and the dense last million years remain crisp and readable without overlapping labels. */
function xOfMa(ma: number): number {
  const clamped = Math.max(0, Math.min(7.5, ma));
  const stops: [number, number][] = [
    [7.5, 48],
    [4.5, 228],
    [2.5, 420],
    [1.0, 620],
    [0.3, 795],
    [0.0, 965],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [m1, x1] = stops[i];
    const [m2, x2] = stops[i + 1];
    if (clamped <= m1 && clamped >= m2) {
      const t = (m1 - clamped) / (m1 - m2);
      return x1 + t * (x2 - x1);
    }
  }
  return 965;
}

export function renderHumanFamilyOverview(): string {
  const groups = [
    { label: "Early hominin candidates", groups: ["miocene"], color: "#885818" },
    { label: "Australopithecus", groups: ["australopith"], color: "#287a7e" },
    { label: "Paranthropus", groups: ["paranthropus"], color: "#9d4c44" },
    { label: "Homo", groups: ["early-homo", "late-homo"], color: "#356743" },
  ];
  const limit = 8;
  const rows = groups.map(({ label, groups, color }) => {
    const species = SPECIES_META.filter(entry => groups.includes(entry.group));
    const start = Math.max(...species.map(entry => entry.startMa));
    const end = Math.min(...species.map(entry => entry.endMa));
    const endLabel = end === 0 ? "present" : end.toFixed(1);
    const range = `${start.toFixed(1)}–${endLabel}`;
    return `<li><strong>${label}</strong><span>${range}</span><div class="family-overview-track" aria-hidden="true"><i style="--offset:${(limit-start)/limit*100}%;--range:${(start-end)/limit*100}%;--tone:${color}"></i></div></li>`;
  }).join("");
  return `<figure class="family-overview"><figcaption><h2>When human relatives lived</h2><p>Approximate date ranges for the groups in this guide, in millions of years ago.</p></figcaption><ol>${rows}</ol><div class="family-overview-axis" aria-hidden="true"><span>8 million years ago</span><span>4 million</span><span>Today</span></div><p>Overlapping bars show groups that lived at the same time.</p><a href="#family-tree">Explore the branching tree ↓</a></figure>`;
}

export const humanFamilyOverviewCSS = `.family-overview{margin:0;padding:1.2rem 1.4rem;border:1px solid #aebeb5;border-radius:10px;background:#f2f6f3}.family-overview h2{margin:0}.family-overview p{margin:.5rem 0 .9rem}.family-overview ol{list-style:none;margin:0;padding:0}.family-overview li{display:grid;grid-template-columns:1fr auto;gap:.2rem .6rem;margin:.7rem 0}.family-overview-track{grid-column:1/-1;position:relative;height:.7rem;background:#dde5e1;border-radius:.35rem}.family-overview-track i{position:absolute;left:var(--offset);width:var(--range);height:100%;background:var(--tone);border-radius:.35rem}.family-overview-axis{display:flex;justify-content:space-between;font-size:.82rem;color:#344b42}`;

export function renderHumanFamilyTreeSection(
  world: WorldData,
  speciesMedia: Map<string, SpeciesMediaAsset>,
): string {
  const taxaMap = new Map(world.taxa.map((t) => [t.id, t]));
  const evidenceCounts = new Map<string, number>();
  for (const e of world.evidence) {
    for (const tid of e.taxonIds) {
      evidenceCounts.set(tid, (evidenceCounts.get(tid) ?? 0) + 1);
    }
  }

  const topPad = 56;
  const rowH = 31;
  const svgW = 1220;
  const svgH = topPad + SPECIES_META.length * rowH + 54;
  const yOfRow = (row: number) => topPad + row * rowH + 15;

  const ticks: [number, string][] = [
    [7.0, "7 Ma"],
    [5.0, "5 Ma"],
    [3.5, "3.5 Ma"],
    [2.5, "2.5 Ma"],
    [1.5, "1.5 Ma"],
    [1.0, "1 Ma"],
    [0.5, "500 ka"],
    [0.2, "200 ka"],
    [0.1, "100 ka"],
    [0.0, "Today"],
  ];

  const gridLines = ticks
    .map(([ma, label]) => {
      const x = xOfMa(ma).toFixed(1);
      return `<line x1="${x}" y1="36" x2="${x}" y2="${svgH - 28}" stroke="#354047" stroke-width="${ma === 0 ? 1.4 : 0.7}" stroke-dasharray="${ma === 0 ? "" : "3 4"}"/><text x="${x}" y="24" text-anchor="middle" fill="#B4BEC4" font-size="11.5" font-weight="600">${label}</text>`;
    })
    .join("");

  // Subtle horizontal era/group bands to visually separate the 5 major evolutionary clusters
  const groupBands: [number, number, string][] = [
    [0, 4, "MIOCENE–PLIOCENE CANDIDATES"],
    [5, 13, "AUSTRALOPITHECUS"],
    [14, 16, "PARANTHROPUS"],
    [17, 22, "EARLY HOMO & ENIGMAS"],
    [23, 27, "ARCHAIC & MODERN HUMANS"],
  ];
  const bandsSVG = groupBands
    .map(([r1, r2, label], idx) => {
      const y1 = topPad + r1 * rowH - 2;
      const h = (r2 - r1 + 1) * rowH + 2;
      return `<rect x="8" y="${y1}" width="${svgW - 16}" height="${h}" rx="5" fill="${idx % 2 === 0 ? "#182329" : "#141E23"}" opacity="0.72"/><text x="16" y="${y1 + 13}" fill="#6E828C" font-size="9" font-weight="700" letter-spacing="0.09em">${label}</text>`;
    })
    .join("");

  // Connecting evolutionary branches (solid = supported, dashed = unresolved gap)
  const branchesSVG = SPECIES_META.map((s) => {
    const y = yOfRow(s.row);
    const xStart = xOfMa(s.startMa);
    const xBranch = xOfMa(s.branchFromMa);
    const stroke =
      s.branchBasis === "genetic"
        ? "#72B273"
        : s.branchBasis === "fossil"
          ? "#84BEC4"
          : "#8E99A0";
    const dash = s.branchBasis === "uncertain" ? ' stroke-dasharray="4 4"' : "";
    if (s.parentRow === null) {
      return `<path d="M${xBranch.toFixed(1)},${y} L${xStart.toFixed(1)},${y}" fill="none" stroke="${stroke}" stroke-width="1.8"${dash}/>`;
    }
    const py = yOfRow(s.parentRow);
    const midX = (xBranch + xStart) / 2;
    const gapMark =
      s.branchBasis === "uncertain"
        ? `<circle cx="${midX.toFixed(1)}" cy="${((py + y) / 2).toFixed(1)}" r="6.5" fill="#10171A" stroke="#FA742A" stroke-width="1.2"/><text x="${midX.toFixed(1)}" y="${((py + y) / 2 + 3.5).toFixed(1)}" text-anchor="middle" fill="#FA742A" font-size="9.5" font-weight="700">?</text>`
        : "";
    return `<path d="M${xBranch.toFixed(1)},${py} C${midX.toFixed(1)},${py} ${xBranch.toFixed(1)},${y} ${xStart.toFixed(1)},${y}" fill="none" stroke="${stroke}" stroke-width="${s.branchBasis === "genetic" ? 2.4 : 1.8}"${dash}/>${gapMark}`;
  }).join("");

  // Key genetic divergence & interbreeding callouts (right side of tree)
  const yNeand = yOfRow(25);
  const yDenis = yOfRow(26);
  const ySapiens = yOfRow(27);
  const xAdmix = xOfMa(0.055);
  const xGhost = xOfMa(0.18);
  const admixtureSVG = `
    <g class="tree-admixture" aria-label="Documented ancient DNA interbreeding and African ghost ancestry">
      <path d="M${xAdmix.toFixed(1)},${yNeand} C${(xAdmix + 30).toFixed(1)},${(yNeand + ySapiens) / 2} ${(xAdmix + 30).toFixed(1)},${(yNeand + ySapiens) / 2} ${xAdmix.toFixed(1)},${ySapiens}" fill="none" stroke="#FA742A" stroke-width="2" stroke-dasharray="3 3"/>
      <path d="M${(xAdmix - 14).toFixed(1)},${yDenis} C${(xAdmix + 12).toFixed(1)},${(yDenis + ySapiens) / 2} ${(xAdmix + 12).toFixed(1)},${(yDenis + ySapiens) / 2} ${(xAdmix - 14).toFixed(1)},${ySapiens}" fill="none" stroke="#FA742A" stroke-width="2" stroke-dasharray="3 3"/>
      <path d="M${(xAdmix - 26).toFixed(1)},${yNeand} C${(xAdmix - 42).toFixed(1)},${(yNeand + yDenis) / 2} ${(xAdmix - 42).toFixed(1)},${(yNeand + yDenis) / 2} ${(xAdmix - 26).toFixed(1)},${yDenis}" fill="none" stroke="#FA742A" stroke-width="1.8" stroke-dasharray="3 3"/>
      <path d="M${xGhost.toFixed(1)},${ySapiens + 24} Q${(xGhost + 26).toFixed(1)},${ySapiens + 12} ${(xGhost + 46).toFixed(1)},${ySapiens + 2}" fill="none" stroke="#B4BEC4" stroke-width="1.5" stroke-dasharray="3 3"/>
      <text x="${(xGhost - 4).toFixed(1)}" y="${ySapiens + 34}" fill="#B4BEC4" font-size="10" font-style="italic">? Unsampled African "ghost" ancestry (inferred from DNA)</text>
    </g>`;

  // Key genetic divergence node markers
  const nodesSVG = [
    { ma: 7.0, row: 1.5, label: "Chimp–Human split (~7–6 Ma, genetics)" },
    { ma: 0.65, row: 25.8, label: "Modern / Archaic split (~765–550 ka, DNA)" },
    { ma: 0.43, row: 25.5, label: "Neanderthal–Denisovan split (~470–380 ka)" },
  ]
    .map((n) => {
      const x = xOfMa(n.ma);
      const y = topPad + n.row * rowH + 15;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="#FA742A" stroke="#10171A" stroke-width="1.4"/>`;
    })
    .join("");

  // Species bars + clickable endpoint pills
  const speciesSVG = SPECIES_META.map((s) => {
    const taxon = taxaMap.get(s.id);
    const status = taxon?.status ?? "uncertain";
    const y = yOfRow(s.row);
    const x1 = xOfMa(s.startMa);
    const x2 = Math.max(x1 + 10, xOfMa(s.endMa));
    const barColor =
      status === "living-lineage"
        ? "#569E56"
        : status === "proposed-ancestor"
          ? "#53A8B6"
          : status === "related-lineage"
            ? "#E2763F"
            : "#8E99A0";
    const count = evidenceCounts.get(s.id) ?? 0;
    const pillW = Math.max(122, Math.min(182, s.shortName.length * 7.2 + 26));
    const pillX = Math.min(svgW - pillW - 10, x2 + 8);
    const titleTip = `${taxon?.name ?? s.shortName} · ${s.timeRangeLabel} · ${s.region} (${count} mapped records)`;
    return `<a href="species/${esc(s.id)}.html" class="tree-species-node" aria-label="${esc(titleTip)}">
      <line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" stroke="${barColor}" stroke-width="6.5" stroke-linecap="round"/>
      <circle cx="${x2.toFixed(1)}" cy="${y}" r="4" fill="#F2F6F8" stroke="${barColor}" stroke-width="2"/>
      <g transform="translate(${pillX.toFixed(1)},${(y - 11).toFixed(1)})">
        <rect width="${pillW.toFixed(1)}" height="22" rx="5" fill="#F2F6F8" stroke="${barColor}" stroke-width="1.4"/>
        <text x="8" y="14.5" fill="#10171A" font-size="11.5" font-weight="700">${esc(s.shortName)}</text>
        <text x="${(pillW - 8).toFixed(1)}" y="14.5" text-anchor="end" fill="#244D26" font-size="11" font-weight="700">→</text>
      </g>
    </a>`;
  }).join("");

  // Directory grouped by evolutionary stage
  const groupsOrder: SpeciesEvolutionMeta["group"][] = [
    "miocene",
    "australopith",
    "paranthropus",
    "early-homo",
    "late-homo",
  ];
  const directoryHTML = groupsOrder
    .map((gKey) => {
      const gInfo = GROUP_LABELS[gKey];
      const items = SPECIES_META.filter((s) => s.group === gKey);
      const cards = items
        .map((s) => {
          const taxon = taxaMap.get(s.id);
          const st = STATUS_STYLE[taxon?.status ?? "uncertain"];
          const count = evidenceCounts.get(s.id) ?? 0;
          const photo = speciesMedia.get(s.id);
          return `<a class="species-dir-card" href="species/${esc(s.id)}.html">
            <div class="species-dir-top">
              ${photo ? `<img src="species/media/${esc(photo.file)}" alt="${esc(photo.alt)}" width="54" height="54">` : `<span class="species-dir-placeholder" aria-hidden="true">◈</span>`}
              <div class="species-dir-meta">
                <span class="species-pill" style="background:${st.bg};color:${st.color}">${esc(st.label)}</span>
                <h4>${esc(taxon?.name ?? s.shortName)}</h4>
                <small>${esc(s.timeRangeLabel)}</small>
              </div>
            </div>
            <p class="species-dir-region">${esc(s.region)}</p>
            <span class="species-dir-foot">${count.toLocaleString("en-US")} mapped ${count === 1 ? "record" : "records"} · Open species page →</span>
          </a>`;
        })
        .join("");
      return `<div class="species-dir-group"><div class="species-dir-group-head"><h3>${esc(gInfo.title)}</h3><span>${esc(gInfo.span)}</span></div><div class="species-dir-grid">${cards}</div></div>`;
    })
    .join("");

  return `<section id="family-tree" class="family-tree-section">
    <div class="family-tree-head">
      <div>
        <span class="eyebrow">EVOLUTIONARY TREE, TIMING &amp; KNOWLEDGE GAPS</span>
        <h2>The Branching Human Family Tree</h2>
        <p>Follow human evolution from ~7.2 million years ago to the present. Solid lines show well-supported relationships (fossil anatomy or ancient DNA); <strong>dashed lines with <code>?</code> mark unresolved ancestry and major fossil gaps</strong>; orange arcs on the right mark DNA-verified interbreeding. <strong>Click any species name to open its dedicated page, specimen photo, distribution map, and evidence.</strong></p>
      </div>
    </div>
    <div class="tree-legend" role="list" aria-label="Tree key">
      <span role="listitem"><i class="lg-bar" style="background:#569E56"></i>Living lineage</span>
      <span role="listitem"><i class="lg-bar" style="background:#53A8B6"></i>Proposed ancestor</span>
      <span role="listitem"><i class="lg-bar" style="background:#E2763F"></i>Related side-branch</span>
      <span role="listitem"><i class="lg-bar" style="background:#8E99A0"></i>Uncertain / debated</span>
      <span role="listitem"><i class="lg-line lg-dna"></i>DNA-resolved split</span>
      <span role="listitem"><i class="lg-line lg-gap"></i>Unresolved branch / gap (<code>?</code>)</span>
      <span role="listitem"><i class="lg-line lg-admix"></i>Ancient DNA interbreeding</span>
    </div>
    <div class="family-tree-scroll" tabindex="0" role="region" aria-label="Scrollable branching human family tree diagram">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" class="family-tree-svg" role="group" aria-label="Time-scaled branching tree of 28 hominin species linking to individual species pages">
        <rect width="${svgW}" height="${svgH}" rx="10" fill="#10171A"/>
        ${gridLines}
        ${bandsSVG}
        ${branchesSVG}
        ${admixtureSVG}
        ${nodesSVG}
        ${speciesSVG}
        <text x="16" y="${svgH - 10}" fill="#8E99A0" font-size="10.5">* Debated species name (often folded into Au. africanus). Time axis is piecewise scaled so both deep time (7–2.5 Ma) and the last million years stay legible.</text>
      </svg>
    </div>

    <div class="tree-gaps-grid" aria-label="Major evolutionary splits and knowledge gaps">
      <article class="tree-gap-card">
        <span class="tree-gap-tag">~7–6 Ma · Genetics + sparse fossils</span>
        <h3>1. Chimp–Human Split</h3>
        <p><strong>How we know:</strong> Molecular clocks from living great-ape genomes place the human–chimpanzee divergence roughly 7–6 million years ago.</p>
        <p><strong>Where &amp; what's missing:</strong> Central &amp; East Africa have produced <em>Sahelanthropus</em> and <em>Orrorin</em>, while <em>Graecopithecus</em> raises an Eastern Mediterranean debate. Acidic rainforest soils preserve almost no early chimpanzee ancestors.</p>
      </article>
      <article class="tree-gap-card">
        <span class="tree-gap-tag">~3.0–2.0 Ma · Fossil gap</span>
        <h3>2. Origin of Genus <em>Homo</em></h3>
        <p><strong>How we know:</strong> Earliest <em>Homo</em> jaw (~2.8 Ma, Ledi-Geraru) and stone tools (~3.3–2.6 Ma), with no surviving ancient DNA.</p>
        <p><strong>Where &amp; what's missing:</strong> Africa — but the exact australopith ancestor of <em>Homo</em> is unknown (<em>Au. afarensis</em>, <em>Au. garhi</em>, <em>Au. africanus</em>, or an unsampled population). Central and West Africa remain almost completely unsampled.</p>
      </article>
      <article class="tree-gap-card">
        <span class="tree-gap-tag">~1.8–0.2 Ma · Island &amp; cave enigmas</span>
        <h3>3. Unresolved Deep Branches</h3>
        <p><strong>How we know:</strong> Skeletal mosaics from Rising Star Cave (<em>H. naledi</em>), Flores (<em>H. floresiensis</em>), and Luzon (<em>H. luzonensis</em>) — no DNA survives in warm caves/tropics.</p>
        <p><strong>Where &amp; what's missing:</strong> We still do not know when or from which ancestor these lineages split off—showing that ancient small-brained cousins survived alongside early <em>Homo sapiens</em>.</p>
      </article>
      <article class="tree-gap-card">
        <span class="tree-gap-tag">~765–40 ka · Ancient DNA revolution</span>
        <h3>4. Modern Humans, Neanderthals &amp; Denisovans</h3>
        <p><strong>How we know:</strong> Ancient nuclear DNA reaches ~430 ka (Sima de los Huesos), revealing a ~765–550 ka split between modern humans and archaic Eurasians, a ~470–380 ka Neanderthal–Denisovan split, and later interbreeding.</p>
        <p><strong>Where &amp; what's missing:</strong> The Middle Pleistocene ancestor ("Muddle in the Middle", 800–300 ka) is unresolved, few Denisovan skeletons are matched to their genomes, and African "ghost" lineages remain known only from DNA shadows.</p>
      </article>
    </div>

    <div class="species-directory" id="species-directory">
      <div class="species-dir-intro">
        <h3>Explore All ${SPECIES_META.length} Named Hominin Species &amp; Lineages</h3>
        <p>Every species page includes a verified open-licensed fossil photograph (where legally available), evolutionary links, knowledge gaps, a locality map, and direct links to its finds on the interactive atlas.</p>
      </div>
      ${directoryHTML}
    </div>
  </section>`;
}

export async function loadSpeciesMedia(rootDir = "."): Promise<Map<string, SpeciesMediaAsset>> {
  const manifestPath = join(rootDir, "data", "species-media.json");
  const raw = JSON.parse(await readFile(manifestPath, "utf8")) as {
    schemaVersion: number;
    assets: SpeciesMediaAsset[];
  };
  const outDir = join(rootDir, "sites", "species", "media");
  await mkdir(outDir, { recursive: true });
  const map = new Map<string, SpeciesMediaAsset>();
  for (const asset of raw.assets) {
    const srcPath = join(rootDir, "data", "species-media", asset.file);
    const bytes = await readFile(srcPath);
    const actual = createHash("sha256").update(bytes).digest("hex");
    if (actual !== asset.sha256) {
      throw new Error(`Species media SHA-256 mismatch for ${asset.file}`);
    }
    await writeFile(join(outDir, asset.file), bytes);
    map.set(asset.taxonId, asset);
  }
  return map;
}

function renderSpeciesMap(
  speciesName: string,
  items: WorldEvidence[],
  land: GeoPermissibleObjects,
): string {
  if (!items.length) return "";
  const lons = items.map((e) => e.coordinates[0]);
  const lats = items.map((e) => e.coordinates[1]);
  let minLon = Math.min(...lons);
  let maxLon = Math.max(...lons);
  let minLat = Math.min(...lats);
  let maxLat = Math.max(...lats);
  const lonPad = Math.max(12, (maxLon - minLon) * 0.22);
  const latPad = Math.max(9, (maxLat - minLat) * 0.26);
  minLon = Math.max(-175, minLon - lonPad);
  maxLon = Math.min(178, maxLon + lonPad);
  minLat = Math.max(-58, minLat - latPad);
  maxLat = Math.min(72, maxLat + latPad);
  const width = 1000;
  const height = 480;
  const projection = geoMercator().fitExtent(
    [
      [34, 30],
      [width - 34, height - 30],
    ],
    {
      type: "Feature",
      geometry: {
        type: "MultiPoint",
        coordinates: [
          [minLon, minLat],
          [maxLon, maxLat],
        ],
      },
      properties: {},
    } as any,
  );
  const path = geoPath(projection);
  const pins = items.map((e) => projection(e.coordinates) ?? [width / 2, height / 2]);
  const labels: [number, number][] = [];
  for (const [i, [x, y]] of pins.entries()) {
    const available = (lx: number, ly: number) =>
      labels.every(([a, b]) => Math.hypot(a - lx, b - ly) >= 25) &&
      pins.every(([a, b], j) => j === i || Math.hypot(a - lx, b - ly) >= 14);
    let pos: [number, number] | undefined;
    for (let step = 0; step < 300 && !pos; step++) {
      const r = step ? 20 + 6 * Math.sqrt(step) : 0;
      const ang = step * 2.4;
      const lx = Math.max(16, Math.min(width - 16, x + r * Math.cos(ang)));
      const ly = Math.max(22, Math.min(height - 22, y + r * Math.sin(ang)));
      if (available(lx, ly)) pos = [lx, ly];
    }
    labels.push(pos ?? [Math.max(16, Math.min(width - 16, x)), Math.max(22, Math.min(height - 22, y))]);
  }
  const leaders = pins
    .map(
      ([x, y], i) =>
        `<path d="M${x.toFixed(1)},${y.toFixed(1)}L${labels[i][0].toFixed(1)},${labels[i][1].toFixed(1)}" stroke="#173f4c" stroke-width="1.2"/>`,
    )
    .join("");
  const dots =
    leaders +
    items
      .map((e, i) => {
        const [x, y] = pins[i];
        const [lx, ly] = labels[i];
        return `<a href="#evidence-${esc(e.id)}" aria-label="${i + 1}. ${esc(e.title)}: ${esc(e.dateLabel)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#173f4c"/><circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="11" fill="#183f4c" stroke="#ffe0a0" stroke-width="1.8"/><text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11" font-family="system-ui">${i + 1}</text></a>`;
      })
      .join("");

  return `<figure class="world-map species-map">${mapViewerStart(speciesName)}<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Mapped fossil and genetic localities for ${esc(speciesName)}. Click any numbered dot for details and a direct link to the interactive atlas."><rect width="${width}" height="${height}" fill="#d8e7e9"/><path d="${path(land) ?? ""}" fill="#cfd9c2" stroke="#50757b" stroke-width="0.9"/>${dots}<text x="16" y="26" fill="#173c49" font-size="14" font-weight="700">N ↑</text></svg></div></div><figcaption>Mapped localities for <em>${esc(speciesName)}</em> (${items.length} shown). Click any numbered dot to open its quick-info card and jump directly to that find on the interactive world atlas.</figcaption></figure>`;
}

export async function buildSpeciesPages(
  shell: (title: string, body: string, up?: string, css?: string, activeNav?: string, seo?: GuideSeoOptions) => string,
  world: WorldData,
  guides: WorldGuide[],
  land: GeoPermissibleObjects,
  speciesMedia: Map<string, SpeciesMediaAsset>,
  sharedGuideCSS = "",
): Promise<void> {
  await mkdir("sites/species", { recursive: true });
  const taxaMap = new Map(world.taxa.map((t) => [t.id, t]));
  const metaMap = new Map(SPECIES_META.map((m) => [m.id, m]));
  const sourcesMap = new Map(world.sources.map((s) => [s.id, s]));
  const guidesMap = new Map(guides.map((g) => [g.id, g]));

  for (const meta of SPECIES_META) {
    const taxon = taxaMap.get(meta.id);
    if (!taxon) continue;
    const st = STATUS_STYLE[taxon.status];
    const allEvidence = world.evidence
      .filter((e) => e.taxonIds.includes(meta.id))
      .sort((a, b) => a.start - b.start);

    // For Homo sapiens (1,578 records through 1900), showcase early evolutionary & ancient DNA anchors on the species page
    // and link to the interactive atlas for the complete global timeline.
    const isSapiens = meta.id === "homo-sapiens";
    const shownEvidence = isSapiens
      ? allEvidence
          .filter((e) => e.start <= -15000 || e.kind === "fossil" || e.kind === "genetics")
          .slice(0, 48)
      : allEvidence.slice(0, 60);

    const waves = world.waves
      .filter((w) => w.taxonIds.includes(meta.id))
      .sort((a, b) => a.start - b.start)
      .slice(0, 12);

    const usedSourceIds = new Set<string>([
      ...taxon.sourceIds,
      ...shownEvidence.flatMap((e) => e.sourceIds),
      ...waves.flatMap((w) => w.sourceIds),
    ]);
    const pageSources = [...usedSourceIds]
      .map((id) => sourcesMap.get(id))
      .filter((s): s is WorldSource => Boolean(s));
    const sourceIndex = new Map(pageSources.map((s, idx) => [s.id, idx + 1]));
    const citeLinks = (ids: string[]) =>
      `<span class="world-citations">${ids
        .map((id) => {
          const idx = sourceIndex.get(id);
          const s = sourcesMap.get(id);
          return idx && s ? `<a href="${esc(s.url)}">[${idx}]</a>` : "";
        })
        .filter(Boolean)
        .join(" ")}</span>`;

    const photo = speciesMedia.get(meta.id);
    const photoHTML = photo
      ? `<figure class="species-photo"><img src="media/${esc(photo.file)}" alt="${esc(photo.alt)}" width="${photo.width}" height="${photo.height}"><figcaption><strong>${esc(photo.caption)}</strong><br>Credit: ${esc(photo.credit)} · <a href="${esc(photo.licenseUrl)}" target="_blank" rel="noopener">${esc(photo.license)}</a> · <a href="${esc(photo.sourceUrl)}" target="_blank" rel="noopener">Original file ↗</a></figcaption></figure>`
      : `<div class="species-photo species-photo-missing"><span class="eyebrow">Specimen photography</span><h3>No open-licensed specimen photo archived yet</h3><p>Fossils of <em>${esc(taxon.name)}</em> are rare or held under museum/journal reproduction restrictions. We only host verified Public Domain or Creative Commons photographs—follow the primary source links below to view published specimen figures.</p></div>`;

    const relatedSpeciesHTML = meta.relatedIds
      .map((rid) => {
        const rm = metaMap.get(rid);
        const rt = taxaMap.get(rid);
        if (!rm || !rt) return "";
        return `<a class="species-rel-pill" href="${esc(rid)}.html">${esc(rt.name)} →</a>`;
      })
      .filter(Boolean)
      .join("");

    const relatedGuidesHTML = (meta.relatedGuideIds ?? [])
      .map((gid) => guidesMap.get(gid))
      .filter((g): g is WorldGuide => Boolean(g))
      .map((g) => `<li><a href="../${esc(g.id)}.html">${esc(g.title)}</a> — ${esc(g.description)}</li>`)
      .join("");

    const evidenceItemsHTML = shownEvidence
      .map(
        (e) => `<li id="evidence-${esc(e.id)}">
          <h3>${esc(e.title)}</h3>
          <p class="find-date">${esc(e.dateLabel)} · <span>${esc(e.kind)}</span></p>
          <p>${esc(e.summary)} ${citeLinks(e.sourceIds)}</p>
          <p class="species-ev-meta"><strong>Dating basis:</strong> ${esc(e.dateBasis)}<br><strong>Limits:</strong> ${esc(e.limits)}</p>
          <small class="find-coord">${e.coordinates[1].toFixed(2)}°, ${e.coordinates[0].toFixed(2)}°</small>
          <p><a class="popup-deep-link" href="../../#origins?site=${encodeURIComponent(e.id)}">View this find on the interactive map ↗</a></p>
        </li>`,
      )
      .join("");

    const evidenceListSection =
      shownEvidence.length > 8
        ? `<details class="map-findings-drawer"><summary>All ${shownEvidence.length} mapped finds${allEvidence.length > shownEvidence.length ? ` (key anchors of ${allEvidence.length.toLocaleString("en-US")} total)` : ""} · click any dot on the map above, or expand list</summary><ol class="world-findings">${evidenceItemsHTML}</ol></details>`
        : `<ol class="world-findings">${evidenceItemsHTML}</ol>`;

    const wavesHTML = waves.length
      ? `<section id="dispersals"><h2>Connected Dispersal &amp; Admixture Models</h2><div class="species-waves">${waves
          .map(
            (w) => `<article class="site-card"><h3>${esc(w.title)}</h3><p class="find-date">${esc(w.dateLabel)} · ${esc(w.kind)}</p><p>${esc(w.summary)} ${citeLinks(w.sourceIds)}</p><p class="species-ev-meta"><strong>Limits:</strong> ${esc(w.limits)}</p><p><a href="../../#origins?site=${encodeURIComponent(w.id)}">Inspect model on interactive map ↗</a></p></article>`,
          )
          .join("")}</div></section>`
      : "";

    const body = `<p class="guide-crumb"><a href="../../#dives">Deep dives</a> / <a href="../world-human-family.html#family-tree">The branching human family</a> / <span>${esc(taxon.name)}</span></p>
      <div class="eyebrow">HUMAN FAMILY SPECIES PROFILE · ${esc(GROUP_LABELS[meta.group].title.toUpperCase())}</div>
      <h1>${esc(taxon.name)}</h1>
      <div class="species-hero-badges">
        <span class="species-pill" style="background:${st.bg};color:${st.color}">${esc(st.label)}</span>
        <span class="species-stat-chip">${esc(meta.timeRangeLabel)}</span>
        <span class="species-stat-chip">${esc(meta.region)}</span>
        <span class="species-stat-chip">${allEvidence.length.toLocaleString("en-US")} mapped ${allEvidence.length === 1 ? "record" : "records"}</span>
      </div>
      <div class="species-top-actions">
        <a class="world-study-play" href="../../#origins?taxon=${encodeURIComponent(meta.id)}">View ${esc(meta.shortName)} on the interactive map →</a>
        <a class="crosslink-btn" href="../world-human-family.html#family-tree">← Back to the branching tree</a>
      </div>

      <section class="species-overview-grid">
        ${photoHTML}
        <div class="species-profile-card">
          <h2>Evolutionary Profile &amp; Knowledge Gaps</h2>
          <p class="species-meaning">${esc(taxon.meaning)}</p>
          ${taxon.note ? `<p class="species-note">${esc(taxon.note)}</p>` : ""}
          <dl class="species-facts">
            <div><dt>How divergence is known</dt><dd>${esc(meta.divergenceBasis)}</dd></div>
            <div><dt>Where it lived / branched</dt><dd>${esc(meta.divergencePlace)}</dd></div>
            <div><dt>What we still don't know (gaps)</dt><dd>${esc(meta.knowledgeGaps)}</dd></div>
          </dl>
          ${relatedSpeciesHTML ? `<div class="species-related"><strong>Connected branches on the tree:</strong><div class="species-rel-list">${relatedSpeciesHTML}</div></div>` : ""}
        </div>
      </section>

      <section id="species-map">
        <h2>Where ${esc(taxon.name)} Was Found</h2>
        <p>${isSapiens ? `Showing ${shownEvidence.length} foundational fossil, early dispersal, and ancient DNA anchors below. <a href="../../#origins?taxon=homo-sapiens">Open all ${allEvidence.length.toLocaleString("en-US")} mapped Homo sapiens records on the interactive atlas →</a>` : `Click any numbered dot on the map for quick details and a direct link to that locality on the interactive world atlas.`}</p>
        ${renderSpeciesMap(taxon.name, shownEvidence, land)}
        ${evidenceListSection}
      </section>

      ${wavesHTML}
      ${relatedGuidesHTML ? `<section><h2>Deeper Reading &amp; Illustrated Guides</h2><ul>${relatedGuidesHTML}<li><a href="../world-human-family.html">The branching human family</a> — Full evolutionary overview, ancient DNA discussion, and family tree.</li></ul></section>` : `<section><h2>Continue Exploring</h2><ul><li><a href="../world-human-family.html#family-tree">Return to the Branching Human Family Tree</a></li><li><a href="../../#origins?taxon=${encodeURIComponent(meta.id)}">Explore ${esc(taxon.name)} on the playable origins map</a></li></ul></section>`}
      <section id="sources"><h2>Primary Sources</h2><ol>${pageSources.map((s, i) => `<li id="source-${i + 1}"><a href="${esc(s.url)}">${esc(s.title)}</a>${s.locator ? ` — ${esc(s.locator)}` : ""}</li>`).join("")}</ol></section>`;

    await writeFile(
      `sites/species/${meta.id}.html`,
      shell(
        `${taxon.name} · Human Family Tree`,
        body,
        "../../",
        sharedGuideCSS + humanFamilyTreeCSS,
        "#dives",
        {
          path: `sites/species/${meta.id}.html`,
          description: truncateDescription(
            `${taxon.name} (${meta.timeRangeLabel}, ${meta.region}): ${taxon.meaning}`,
          ),
          ogType: "article",
          about: meta.region,
          breadcrumbs: [
            { name: "The Spread of Peoples", url: `${APP_ORIGIN}/` },
            {
              name: "The branching human family",
              url: `${APP_ORIGIN}/sites/world-human-family.html`,
            },
            {
              name: taxon.name,
              url: `${APP_ORIGIN}/sites/species/${meta.id}.html`,
            },
          ],
        },
      ),
    );
  }
}

export const humanFamilyTreeCSS = `
.family-tree-section{margin:1.5rem 0 2.2rem;padding:1.25rem 1.4rem;background:#E3E8EB;border:1px solid #8E99A0;border-top:4px solid #3B783D;border-radius:10px}
.family-tree-head h2{margin:.2rem 0 .45rem}
.family-tree-head p{margin:0 0 .9rem;max-width:85ch;color:#27353D;font-size:.96rem}
.tree-legend{display:flex;flex-wrap:wrap;gap:8px 16px;margin:0 0 .85rem;padding:8px 12px;background:#F2F6F8;border:1px solid #B4BEC4;border-radius:7px;font-size:12.5px;color:#10171A}
.tree-legend span{display:inline-flex;align-items:center;gap:6px;font-weight:600}
.lg-bar{display:inline-block;width:16px;height:6px;border-radius:3px}
.lg-line{display:inline-block;width:18px;height:0;border-top:2.5px solid #72B273}
.lg-gap{border-top-style:dashed;border-top-color:#8E99A0}
.lg-admix{border-top-style:dashed;border-top-color:#FA742A}
.family-tree-scroll{overflow-x:auto;border-radius:10px;border:1px solid #525D64;background:#10171A}
.family-tree-svg{display:block;width:100%;min-width:980px;height:auto;font-family:system-ui,sans-serif}
.tree-species-node{text-decoration:none;cursor:pointer}
.tree-species-node:hover rect,.tree-species-node:focus rect{fill:#DCEBDD;stroke-width:2.2}
.tree-gaps-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:1.15rem 0 1.4rem}
.tree-gap-card{background:#F2F6F8;border:1px solid #B4BEC4;border-left:4px solid #D4501E;border-radius:7px;padding:12px 14px}
.tree-gap-tag{display:block;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#A63108;margin-bottom:4px}
.tree-gap-card h3{margin:0 0 6px;font-size:15.5px;color:#10171A}
.tree-gap-card p{margin:0 0 6px;font-size:12.8px;line-height:1.48;color:#27353D}
.tree-gap-card p:last-child{margin-bottom:0}
.species-directory{margin-top:1.2rem;padding-top:1rem;border-top:1px solid #B4BEC4}
.species-dir-intro h3{margin:0 0 4px;font-size:1.25rem}
.species-dir-intro p{margin:0 0 1rem;font-size:.92rem;color:#3E4C54}
.species-dir-group{margin-bottom:1.1rem}
.species-dir-group-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;border-bottom:1px solid #B4BEC4;padding-bottom:4px;margin-bottom:9px}
.species-dir-group-head h3{margin:0;font-size:1.05rem;font-family:Georgia,serif}
.species-dir-group-head span{font-size:12px;font-weight:700;color:#244D26}
.species-dir-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.species-dir-card{display:flex;flex-direction:column;gap:6px;padding:10px 11px;background:#F2F6F8;border:1px solid #B4BEC4;border-radius:8px;text-decoration:none;color:#10171A}
.species-dir-card:hover{background:#DCEBDD;border-color:#244D26}
.species-dir-top{display:flex;gap:10px;align-items:flex-start}
.species-dir-top img{width:54px;height:54px;object-fit:cover;border-radius:6px;flex:0 0 54px;border:1px solid #8E99A0;background:#10171A}
.species-dir-placeholder{width:54px;height:54px;flex:0 0 54px;border-radius:6px;background:#E3E8EB;border:1px solid #B4BEC4;display:inline-flex;align-items:center;justify-content:center;color:#525D64;font-size:20px}
.species-dir-meta{min-width:0;flex:1}
.species-dir-meta h4{margin:3px 0 2px;font-size:14px;line-height:1.22;color:#10171A}
.species-dir-meta small{display:block;font-size:11.5px;color:#525D64;line-height:1.3}
.species-dir-region{margin:0;font-size:11.8px;line-height:1.38;color:#3E4C54}
.species-dir-foot{margin-top:auto;font-size:11.5px;font-weight:700;color:#244D26}
.species-pill{display:inline-block;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;letter-spacing:.03em}
.species-hero-badges{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:.4rem 0 .9rem}
.species-stat-chip{display:inline-block;padding:3px 9px;border-radius:999px;background:#F2F6F8;border:1px solid #B4BEC4;font-size:12.5px;font-weight:600;color:#10171A}
.species-top-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 1.4rem}
.species-overview-grid{display:grid;grid-template-columns:minmax(260px,360px) minmax(0,1fr);gap:18px;align-items:start;margin:1rem 0 1.8rem}
.species-photo{margin:0;background:#F2F6F8;border:1px solid #B4BEC4;border-radius:10px;overflow:hidden}
.species-photo img{display:block;width:100%;height:auto;max-height:380px;object-fit:contain;background:#10171A}
.species-photo figcaption{padding:10px 12px;font-size:12px;line-height:1.45;color:#3E4C54;border-top:1px solid #CFD6DA}
.species-photo-missing{padding:18px;background:#E3E8EB}
.species-photo-missing h3{margin:.35rem 0 .5rem;font-size:1.05rem}
.species-photo-missing p{margin:0;font-size:.9rem;color:#3E4C54}
.species-profile-card{background:#F2F6F8;border:1px solid #B4BEC4;border-top:4px solid #3B783D;border-radius:10px;padding:16px 18px;min-width:0;overflow-wrap:anywhere}
.species-profile-card h2{margin:0 0 .55rem;font-size:1.35rem}
.species-meaning{font-size:1rem;font-weight:500;margin:0 0 .55rem;color:#10171A}
.species-note{font-size:.92rem;color:#3E4C54;margin:0 0 .85rem}
.species-facts{margin:0;display:grid;gap:10px}
.species-facts div{padding:9px 11px;background:#E3E8EB;border-radius:6px;border:1px solid #CFD6DA;min-width:0}
.species-facts dt{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#244D26;margin-bottom:3px}
.species-facts dd{margin:0;font-size:13.5px;line-height:1.48;color:#10171A;overflow-wrap:anywhere}
.species-related{margin-top:12px;padding-top:10px;border-top:1px solid #CFD6DA;font-size:13px}
.species-rel-list{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.species-rel-pill{display:inline-flex;align-items:center;padding:5px 10px;border-radius:6px;background:#DCEBDD;border:1px solid #72B273;color:#10171A;font-size:12.5px;font-weight:700;text-decoration:none}
.species-rel-pill:hover{background:#569E56}
.species-ev-meta{font-size:.86rem;color:#3E4C54;overflow-wrap:anywhere}
.species-waves{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:12px}
#sources li{overflow-wrap:anywhere}
@media(max-width:1100px){.tree-gaps-grid,.species-dir-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:820px){.species-overview-grid{grid-template-columns:1fr}}
@media(max-width:600px){.tree-gaps-grid,.species-dir-grid{grid-template-columns:1fr}.family-tree-section{padding:1rem}.world-findings{padding-left:1.25rem;gap:.75rem}}
`;
