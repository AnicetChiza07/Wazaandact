"use client";

import { useEffect, type ReactNode } from "react";
import { useEditor, EditorContent, type Content } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import {
    TextBIcon,
    TextItalicIcon,
    TextUnderlineIcon,
    TextStrikethroughIcon,
    ListBulletsIcon,
    ListNumbersIcon,
    TextAlignLeftIcon,
    TextAlignCenterIcon,
    TextAlignRightIcon,
    LinkIcon,
    ImageIcon,
    QuotesIcon,
    CodeIcon,
    ArrowsOutCardinalIcon,
} from "@phosphor-icons/react";

type ToolbarButton = {
    icon: ReactNode;
    label: string;
    action: () => void;
    active: boolean;
};

type ToolbarSeparator = { type: "separator" };

type ToolbarItem = ToolbarButton | ToolbarSeparator;

type Props = {
    content: Record<string, unknown> | null;
    onChange: (json: Record<string, unknown>) => void;
    placeholder?: string;
    disabled?: boolean;
};

type JsonNode = { type?: string; text?: string; content?: JsonNode[] };

// Récupère le vrai contenu des articles déjà abîmés
function repairContent(value: unknown): Content {
    let current: unknown = value;

    for (let i = 0; i < 100; i++) {
        if (typeof current === "string") {
            const text = current.trim();
            if (text.startsWith("{")) {
                try {
                    current = JSON.parse(text);
                    continue;
                } catch {
                    return text;
                }
            }
            if (text.startsWith("<") && typeof window !== "undefined") {
                const decoded = new DOMParser().parseFromString(text, "text/html").body.textContent?.trim() ?? "";
                if (decoded.startsWith('{"type":"doc"')) {
                    current = decoded;
                    continue;
                }
            }
            return text;
        }

        const nodes = (current as JsonNode | null | undefined)?.content;
        const inner = nodes?.length === 1 && nodes[0]?.content?.length === 1 ? nodes[0].content[0].text : undefined;
        if (typeof inner === "string" && (inner.startsWith("<") || inner.startsWith('{"type":"doc"'))) {
            current = inner;
            continue;
        }

        return (current ?? "") as Content;
    }

    return (current ?? "") as Content;
}

// Convertit le résultat en objet simple, accepté par les Server Actions
function toPlainJson(value: unknown): Record<string, unknown> {
    return JSON.parse(JSON.stringify(value));
}

export function RichTextEditor({ content, onChange, placeholder = "Commencez à écrire...", disabled }: Props) {
    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
            }),
            Underline,
            Link.configure({
                openOnClick: false,
                HTMLAttributes: { class: "text-primary underline" },
            }),
            Image.configure({
                HTMLAttributes: { class: "max-w-full rounded-lg" },
            }),
            Placeholder.configure({ placeholder }),
            TextAlign.configure({ types: ["heading", "paragraph"] }),
        ],
        content: repairContent(content),
        onCreate: ({ editor }) => {
            if (content) onChange(toPlainJson(editor.getJSON()));
        },
        onUpdate: ({ editor }) => {
            onChange(toPlainJson(editor.getJSON()));
        },
        editorProps: {
            attributes: {
                class: "prose prose-sm max-w-none focus:outline-none min-h-[200px] px-4 py-3 text-ink",
            },
        },
        editable: !disabled,
    });

    useEffect(() => {
        if (!editor || (!content && editor.isEmpty)) return;
        if (JSON.stringify(editor.getJSON()) !== JSON.stringify(content)) {
            editor.commands.setContent(repairContent(content), { emitUpdate: false });
        }
    }, [content, editor]);

    useEffect(() => {
        if (!editor) return;
        editor.setEditable(!disabled);
    }, [disabled, editor]);

    if (!editor) return null;

    const addLink = () => {
        const url = window.prompt("URL du lien :");
        if (url) {
            editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
        }
    };

    const addImage = () => {
        const url = window.prompt("URL de l'image :");
        if (url) {
            editor.chain().focus().setImage({ src: url }).run();
        }
    };

    const buttons: ToolbarItem[] = [
        { icon: <TextBIcon size={16} weight="regular" />, label: "Gras", action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive("bold") },
        { icon: <TextItalicIcon size={16} weight="regular" />, label: "Italique", action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive("italic") },
        { icon: <TextUnderlineIcon size={16} weight="regular" />, label: "Souligné", action: () => editor.chain().focus().toggleUnderline().run(), active: editor.isActive("underline") },
        { icon: <TextStrikethroughIcon size={16} weight="regular" />, label: "Barré", action: () => editor.chain().focus().toggleStrike().run(), active: editor.isActive("strike") },
        { type: "separator" },
        { icon: <span className="text-xs font-bold">H2</span>, label: "Titre 2", action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive("heading", { level: 2 }) },
        { icon: <span className="text-xs font-bold">H3</span>, label: "Titre 3", action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive("heading", { level: 3 }) },
        { type: "separator" },
        { icon: <ListBulletsIcon size={16} weight="regular" />, label: "Liste à puces", action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive("bulletList") },
        { icon: <ListNumbersIcon size={16} weight="regular" />, label: "Liste numérotée", action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive("orderedList") },
        { icon: <QuotesIcon size={16} weight="regular" />, label: "Citation", action: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive("blockquote") },
        { icon: <CodeIcon size={16} weight="regular" />, label: "Code", action: () => editor.chain().focus().toggleCodeBlock().run(), active: editor.isActive("codeBlock") },
        { type: "separator" },
        { icon: <TextAlignLeftIcon size={16} weight="regular" />, label: "Aligner à gauche", action: () => editor.chain().focus().setTextAlign("left").run(), active: editor.isActive({ textAlign: "left" }) },
        { icon: <TextAlignCenterIcon size={16} weight="regular" />, label: "Centrer", action: () => editor.chain().focus().setTextAlign("center").run(), active: editor.isActive({ textAlign: "center" }) },
        { icon: <TextAlignRightIcon size={16} weight="regular" />, label: "Aligner à droite", action: () => editor.chain().focus().setTextAlign("right").run(), active: editor.isActive({ textAlign: "right" }) },
        { type: "separator" },
        { icon: <LinkIcon size={16} weight="regular" />, label: "Lien", action: addLink, active: editor.isActive("link") },
        { icon: <ImageIcon size={16} weight="regular" />, label: "Image", action: addImage, active: false },
        { type: "separator" },
        { icon: <ArrowsOutCardinalIcon size={16} weight="regular" />, label: "Réinitialiser", action: () => editor.chain().focus().clearNodes().unsetAllMarks().run(), active: false },
    ];

    return (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            {/* Barre d'outils */}
            <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50/60 p-2">
                {buttons.map((btn, i) => {
                    if ("type" in btn) {
                        return <div key={i} className="mx-1 h-5 w-px bg-slate-200" />;
                    }
                    return (
                        <button
                            key={i}
                            type="button"
                            onClick={btn.action}
                            aria-label={btn.label}
                            title={btn.label}
                            disabled={disabled}
                            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                btn.active
                                    ? "bg-primary text-ink"
                                    : "text-slate-600 hover:bg-slate-100 hover:text-ink"
                            }`}
                        >
                            {btn.icon}
                        </button>
                    );
                })}
            </div>

            {/* Zone d'édition */}
            <EditorContent editor={editor} />

            {/* Styles pour le contenu édité */}
            <style jsx global>{`
                .prose h2 { font-size: 1.5rem; font-weight: 700; margin-top: 1rem; margin-bottom: 0.5rem; }
                .prose h3 { font-size: 1.25rem; font-weight: 600; margin-top: 0.75rem; margin-bottom: 0.5rem; }
                .prose p { margin-bottom: 0.75rem; line-height: 1.6; }
                .prose ul, .prose ol { margin-left: 1.5rem; margin-bottom: 0.75rem; }
                .prose ul { list-style-type: disc; }
                .prose ol { list-style-type: decimal; }
                .prose li { margin-bottom: 0.25rem; }
                .prose blockquote { border-left: 3px solid #d1d5db; padding-left: 1rem; font-style: italic; color: #6b7280; margin: 0.75rem 0; }
                .prose pre { background: #1e293b; color: #e2e8f0; padding: 0.75rem 1rem; border-radius: 0.5rem; overflow-x: auto; margin: 0.75rem 0; }
                .prose code { background: #f1f5f9; padding: 0.125rem 0.375rem; border-radius: 0.25rem; font-size: 0.875em; }
                .prose pre code { background: transparent; padding: 0; }
                .prose a { color: #0891b2; text-decoration: underline; }
                .prose img { max-width: 100%; border-radius: 0.5rem; margin: 0.75rem 0; }
                .prose p.is-editor-empty:first-child::before { content: attr(data-placeholder); float: left; color: #94a3b8; pointer-events: none; height: 0; }
            `}</style>
        </div>
    );
}