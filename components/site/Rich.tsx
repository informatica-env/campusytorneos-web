import parse, { domToReact, Element, type DOMNode, type HTMLReactParserOptions } from "html-react-parser";
import Link from "next/link";
import type { AppLocale } from "@/lib/locale";
import { href } from "@/lib/links";

/**
 * Pinta HTML de WordPress con lista blanca de etiquetas.
 *  - inline:   textos cortos de bloques (b, i, br, span.red/.muted, small)
 *  - content:  paginas completas (legales)
 * Cualquier otra etiqueta se desenvuelve (se queda su texto) y se descartan
 * atributos salvo href (y class red/muted en inline).
 */

const INLINE = new Set(["b", "strong", "i", "em", "br", "span", "small"]);
const CONTENT = new Set([
  ...INLINE,
  "p", "h2", "h3", "h4", "h5", "ul", "ol", "li", "a", "table", "thead", "tbody", "tr", "td", "th", "blockquote", "hr",
]);

function options(allowed: Set<string>, locale?: AppLocale): HTMLReactParserOptions {
  const opts: HTMLReactParserOptions = {
    replace(node) {
      if (!(node instanceof Element)) return;
      const children = domToReact(node.children as DOMNode[], opts);
      const tag = node.name;
      if (tag === "h1") return <h2>{children}</h2>;
      if (!allowed.has(tag)) return <>{children}</>;
      if (tag === "span") {
        const cls = node.attribs.class;
        return cls === "red" || cls === "muted" ? <span className={cls}>{children}</span> : <>{children}</>;
      }
      if (tag === "a") {
        const raw = node.attribs.href ?? "";
        if (!/^(https?:|mailto:|tel:|\/|#)/.test(raw)) return <>{children}</>;
        if (raw.startsWith("/") && locale) return <Link href={href(locale, raw)}>{children}</Link>;
        return (
          <a href={raw} target={raw.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
            {children}
          </a>
        );
      }
      const Tag = tag as keyof React.JSX.IntrinsicElements;
      if (tag === "br" || tag === "hr") return <Tag />;
      return <Tag>{children}</Tag>;
    },
  };
  return opts;
}

export function Rich({ html, className }: { html?: string | null; className?: string }) {
  if (!html) return null;
  const nodes = parse(html, options(INLINE));
  return className ? <span className={className}>{nodes}</span> : <>{nodes}</>;
}

export function WpContent({ html, locale, className }: { html: string; locale: AppLocale; className?: string }) {
  return <div className={className ?? "wp-content"}>{parse(html, options(CONTENT, locale))}</div>;
}
