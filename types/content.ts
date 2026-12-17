/**
 * Contenido editorial por bloques.
 *
 * En WordPress cada pagina (Junio = portada, Julio...) tiene un campo ACF de
 * tipo "Flexible Content" llamado `secciones`. Cada fila es un bloque y su
 * layout (`acf_fc_layout`) coincide con `type` de aqui abajo. El normalizador
 * de lib/content.ts convierte imagenes ACF ({url, alt}) en {src, alt}.
 *
 * Los campos de texto marcados como "Html" admiten <b>, <i>, <br/>,
 * <span class="red"> y <span class="muted">.
 */

type Html = string;

export interface Img {
  src: string;
  alt: string;
}

export interface Cta {
  label: string;
  href: string;
}

export interface SectionHead {
  kicker?: string | null;
  title: Html;
  lead?: Html | null;
}

export interface KeyValue {
  value: string;
  label: string;
}

export interface HeroBlock {
  type: "hero";
  anniversary?: string;
  dates: Html;
  subtitle?: string;
  claim?: Html | null;
  badge?: { tag: string; text: string; href: string } | null;
  cta?: Cta | null;
  poster: string;
  video?: { sm: string; lg: string } | null;
  youtubeId?: string | null;
}

export interface StatsBlock extends SectionHead {
  type: "stats";
  variant: "card" | "band";
  image?: string;
  items: { value: number | string; prefix?: string | null; label: string }[];
  cta?: Cta | null;
  link?: Cta | null;
}

export interface GalleryBlock {
  type: "gallery";
  title: Html;
  kicker?: string | null;
  aftermoviesLabel?: string | null;
  aftermovies: { year: string; label: string; youtubeId: string }[];
  images: Img[];
}

export interface Category {
  age: string;
  name: string;
  years: string;
  female?: boolean;
}

export interface DateCard {
  when: string;
  who: string;
  groups: { title: string; items: Category[] }[];
  cta?: Cta | null;
  note?: Html | null;
}

export interface TournamentBlock extends SectionHead {
  type: "tournament";
  keys: KeyValue[];
  dates: DateCard[];
  dossierLabel?: string | null;
}

export type StructureCard =
  | { kind: "ticket"; tag: string; big: string; title: string; text: string; stub: string; number: string }
  | { kind: "postal"; image: Img; greet: string; place: string; big: string; title: string; text: string }
  | {
      kind: "calendar";
      month: string;
      year: string;
      big: string;
      title: string;
      text: string;
      weekdays: string[];
      days: ({ d: number; on: boolean; local: boolean; weekend: boolean } | null)[];
      legend: string[];
    }
  | { kind: "photo"; image: Img; kicker: string; big: string; title: string; text: string }
  | {
      kind: "pass";
      tag: string;
      pre: string;
      big: string;
      rowLabel?: string | null;
      rowValue?: string | null;
      text: string;
      stamp?: string | null;
    };

export interface StructureBlock {
  type: "structure";
  kicker: string;
  title: Html;
  cards: StructureCard[];
}

export interface FormatBlock extends SectionHead {
  type: "format";
  keys: KeyValue[];
  images: Img[];
}

export interface TimelineBlock {
  type: "timeline";
  title: Html;
  backgrounds: string[];
  steps: {
    day: string;
    title: string;
    text?: string | null;
    icon?: "trofeo" | "v" | null;
    cta?: Cta | null;
    dossier?: boolean;
  }[];
}

export interface PhotoBlock extends SectionHead {
  type: "photo";
  id?: string | null;
  center?: boolean;
  background: string;
  chips?: string[];
  showV?: boolean;
}

export interface VisitBlock extends SectionHead {
  type: "visit";
  family?: { title: string; text: string } | null;
  images: Img[];
  note?: string;
}

export interface ClubBlock extends SectionHead {
  type: "club";
  items: { title: string; text: string }[];
  image: Img;
  player: string;
  seal: Img;
}

export interface DistancesBlock extends SectionHead {
  type: "distances";
  image: Img;
  label: string;
  items: { value: string; unit?: string | null; title: string; text: string }[];
}

export interface AppBlock extends SectionHead {
  type: "app";
  items: string[];
  appStore?: string | null;
  googlePlay?: string | null;
  screens: Img[];
  /** Foto de fondo (ruta o nombre corto de /nueva/assets/img/photos). */
  background?: string | null;
}

export interface VideoBlock extends SectionHead {
  type: "video";
  youtubeId: string;
  poster: Img;
  cta?: Cta | null;
  dossier?: boolean;
}

export interface QuoteRequestBlock extends SectionHead {
  type: "quoteRequest";
  steps: { title: string; text: string }[];
  pills: string[];
}

export interface FaqBlock extends SectionHead {
  type: "faq";
  items: { question: string; answer: Html }[];
  cta?: Cta | null;
  dossier?: boolean;
}

export type Block =
  | HeroBlock
  | StatsBlock
  | GalleryBlock
  | TournamentBlock
  | StructureBlock
  | FormatBlock
  | TimelineBlock
  | PhotoBlock
  | VisitBlock
  | ClubBlock
  | DistancesBlock
  | AppBlock
  | VideoBlock
  | QuoteRequestBlock
  | FaqBlock;

export type PageSlug = "home" | "julio";

export interface WpPage {
  id: number;
  slug: string;
  title: string;
  content: string;
  modified?: string;
}

/** Ajustes globales (pagina de opciones ACF en WordPress). */
export interface SiteSettings {
  phones: { who: string; tel: string }[];
  email: string;
  instagram?: string;
  appStore?: string;
  googlePlay?: string;
  dossiers: Record<string, string>;
}
