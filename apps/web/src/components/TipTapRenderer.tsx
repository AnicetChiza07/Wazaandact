import { Fragment, type JSX } from "react";

/* ------------------------------------------------------------------ */
/* Types publics (réutilisables dans les pages serveur)                */
/* ------------------------------------------------------------------ */

export type TipTapMark = {
    type: string;
    attrs?: Record<string, unknown>;
};

export type TipTapNode = {
    type: string;
    content?: TipTapNode[];
    text?: string;
    attrs?: Record<string, unknown>;
    marks?: TipTapMark[];
};

export type TipTapDoc = {
    type: "doc";
    content?: TipTapNode[];
};

/* ------------------------------------------------------------------ */
/* Sécurité : on n'autorise que les protocoles sûrs                    */
/* ------------------------------------------------------------------ */

function safeUrl(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;
    const url = value.trim();
    if (!url) return undefined;

    // Liens internes / ancres / chemins relatifs
    if (url.startsWith("/") || url.startsWith("#")) return url;

    try {
        const parsed = new URL(url);
        if (["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) {
            return url;
        }
    } catch {
        // URL invalide → on ignore
    }
    return undefined;
}

function safeString(value: unknown): string {
    return typeof value === "string" ? value : "";
}

/* ------------------------------------------------------------------ */
/* Rendu récursif d'un nœud TipTap                                     */
/* ------------------------------------------------------------------ */

function renderChildren(node: TipTapNode, key: string) {
    return node.content?.map((child, i) => renderNode(child, `${key}-${i}`));
}

function renderNode(node: TipTapNode, key: string): JSX.Element | null {
    /* ---------- Texte + marks (gras, italique, lien…) ---------- */
    if (node.type === "text") {
        let content: JSX.Element | string = node.text ?? "";

        for (const mark of node.marks ?? []) {
            switch (mark.type) {
                case "bold":
                    content = <strong className="font-semibold text-ink">{content}</strong>;
                    break;
                case "italic":
                    content = <em>{content}</em>;
                    break;
                case "underline":
                    content = <u>{content}</u>;
                    break;
                case "strike":
                    content = <s>{content}</s>;
                    break;
                case "code":
                    content = (
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
                            {content}
                        </code>
                    );
                    break;
                case "link": {
                    const href = safeUrl(mark.attrs?.href);
                    content = href ? (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="font-medium text-ink underline decoration-primary decoration-2 underline-offset-2 transition-colors hover:text-primary"
                        >
                            {content}
                        </a>
                    ) : (
                        content
                    );
                    break;
                }
                default:
                    break;
            }
        }

        return <Fragment key={key}>{content}</Fragment>;
    }

    /* ---------- Paragraphe ---------- */
    if (node.type === "paragraph") {
        const children = renderChildren(node, key);
        // Paragraphe vide → on garde un espace vertical, pas un <p> vide
        if (!node.content?.length) return null;
        return <p key={key}>{children}</p>;
    }

    /* ---------- Saut de ligne ---------- */
    if (node.type === "hardBreak") {
        return <br key={key} />;
    }

    /* ---------- Titres ---------- */
    if (node.type === "heading") {
        const rawLevel = Number(node.attrs?.level ?? 2);
        const level = Math.min(Math.max(rawLevel, 1), 6);
        const Tag = `h${level}` as keyof JSX.IntrinsicElements;

        const classes: Record<number, string> = {
            1: "mt-10 mb-5 font-display text-[clamp(26px,3vw,34px)] font-semibold leading-tight text-ink",
            2: "mt-10 mb-4 font-display text-[clamp(23px,2.6vw,30px)] font-semibold leading-tight text-ink",
            3: "mt-8 mb-3 font-display text-[clamp(20px,2.2vw,25px)] font-semibold leading-snug text-ink",
            4: "mt-6 mb-3 font-display text-[20px] font-semibold leading-snug text-ink",
            5: "mt-6 mb-2 font-display text-[18px] font-semibold text-ink",
            6: "mt-5 mb-2 font-display text-[16px] font-semibold uppercase tracking-wide text-ink",
        };

        return (
            <Tag key={key} className={classes[level]}>
                {renderChildren(node, key)}
            </Tag>
        );
    }

    /* ---------- Listes ---------- */
    if (node.type === "bulletList") {
        return (
            <ul key={key} className="my-5 list-disc space-y-2 pl-6 marker:text-primary">
                {renderChildren(node, key)}
            </ul>
        );
    }

    if (node.type === "orderedList") {
        const start = Number(node.attrs?.start ?? 1);
        return (
            <ol
                key={key}
                start={Number.isFinite(start) ? start : 1}
                className="my-5 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-primary"
            >
                {renderChildren(node, key)}
            </ol>
        );
    }

    if (node.type === "listItem") {
        return <li key={key} className="pl-1">{renderChildren(node, key)}</li>;
    }

    /* ---------- Citation ---------- */
    if (node.type === "blockquote") {
        return (
            <blockquote
                key={key}
                className="my-7 rounded-r-[16px] border-l-4 border-primary bg-slate-50 py-4 pl-5 pr-4 text-[17px] italic leading-relaxed text-ink"
            >
                {renderChildren(node, key)}
            </blockquote>
        );
    }

    /* ---------- Image ---------- */
    if (node.type === "image") {
        const src = safeUrl(node.attrs?.src);
        if (!src) return null;

        const alt = safeString(node.attrs?.alt);
        const caption = safeString(node.attrs?.title) || safeString(node.attrs?.caption);

        return (
            <figure key={key} className="my-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full rounded-[20px] border border-slate-200"
                />
                {caption && (
                    <figcaption className="mt-3 text-center text-[13px] text-slate-500">
                        {caption}
                    </figcaption>
                )}
            </figure>
        );
    }

    /* ---------- Bloc de code ---------- */
    if (node.type === "codeBlock") {
        return (
            <pre
                key={key}
                className="my-7 overflow-x-auto rounded-[16px] bg-ink p-4 text-[13px] leading-relaxed text-white"
            >
                <code>{node.content?.map((child) => child.text ?? "").join("")}</code>
            </pre>
        );
    }

    /* ---------- Séparateur ---------- */
    if (node.type === "horizontalRule") {
        return <hr key={key} className="my-10 border-slate-200" />;
    }

    /* ---------- Nœud inconnu : on rend ses enfants ---------- */
    if (node.content?.length) {
        return <Fragment key={key}>{renderChildren(node, key)}</Fragment>;
    }

    return null;
}

/* ------------------------------------------------------------------ */
/* Composant public                                                    */
/* ------------------------------------------------------------------ */

type Props = {
    doc: TipTapDoc | null | undefined;
    className?: string;
};

export default function TipTapRenderer({ doc, className }: Props) {
    if (!doc?.content?.length) return null;

    return (
        <div
            className={
                className ??
                "text-[16px] leading-[1.85] text-slate-600 [&>p]:mb-5 [&>p:last-child]:mb-0"
            }
        >
            {doc.content.map((node, i) => renderNode(node, `node-${i}`))}
        </div>
    );
}