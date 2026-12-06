"use client";

import "katex/dist/katex.min.css";

import { cn } from "@/lib/utils";
import type { ElementType, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkBreaks from "remark-breaks";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { visit } from "unist-util-visit";

type MdastNode = {
  type: string;
  name?: string;
  value?: string;
  attributes?: Record<string, string | null | undefined>;
  children?: MdastNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
  };
};

function remarkLematricExtensions() {
  return (tree: MdastNode) => {
    // 1. Handle directives: :::passage{numbered} and :::analogy / :analogy[...]
    visit(tree, (node: MdastNode) => {
      if (node.type === "containerDirective" && node.name === "passage") {
        const isNumbered =
          node.attributes !== undefined && "numbered" in node.attributes;

        node.data = node.data ?? {};
        node.data.hName = "div";
        node.data.hProperties = {
          className: "lematric-passage space-y-3",
          "data-numbered": isNumbered ? "true" : "false",
        };

        if (isNumbered && Array.isArray(node.children)) {
          let paragraphIndex = 0;
          for (const child of node.children) {
            if (child.type === "paragraph") {
              paragraphIndex += 1;
              const badgeNode: MdastNode = {
                type: "lematricParagraphNumber",
                data: {
                  hName: "span",
                  hProperties: {
                    className:
                      "mr-2 inline-flex min-w-5 items-center justify-center rounded bg-quiet-mist px-1.5 py-0.5 font-heading text-xs font-bold text-soft-moss select-none align-baseline",
                    "aria-label": `Paragraph ${paragraphIndex}`,
                  },
                },
                children: [{ type: "text", value: String(paragraphIndex) }],
              };
              child.children = [badgeNode, ...(child.children ?? [])];
            }
          }
        }
      }

      if (
        (node.type === "containerDirective" || node.type === "textDirective") &&
        node.name === "analogy"
      ) {
        node.data = node.data ?? {};
        node.data.hName = node.type === "textDirective" ? "span" : "div";
        node.data.hProperties = {
          className:
            node.type === "textDirective"
              ? "lematric-analogy-inline font-semibold tracking-wide text-exam-ink"
              : "lematric-analogy my-3 rounded-lg border border-divider bg-quiet-mist/60 px-4 py-3 font-heading text-base font-bold tracking-wide text-exam-ink",
        };
      }
    });

    // 2. Handle ++underline++ and inline blanks (_____) in text nodes
    visit(tree, "text", (node: MdastNode, index, parent: MdastNode | undefined) => {
      if (!parent || typeof index !== "number" || typeof node.value !== "string") {
        return;
      }
      if (
        parent.type === "code" ||
        parent.type === "inlineCode" ||
        parent.type === "math" ||
        parent.type === "inlineMath"
      ) {
        return;
      }

      const value = node.value;
      if (!value.includes("++") && !/_{3,}/.test(value)) {
        return;
      }

      const tokenRegex = /(\+\+([^+\n]+?)\+\+|(?<=^|[\s(])_{3,}(?=$|[\s.,;:?!)]))/g;
      const parts: MdastNode[] = [];
      let lastIndex = 0;

      for (const match of value.matchAll(tokenRegex)) {
        const matchStart = match.index ?? 0;
        const fullMatch = match[0];

        if (matchStart > lastIndex) {
          parts.push({
            type: "text",
            value: value.slice(lastIndex, matchStart),
          });
        }

        if (fullMatch.startsWith("++") && fullMatch.endsWith("++")) {
          parts.push({
            type: "lematricUnderline",
            data: {
              hName: "u",
              hProperties: {
                className:
                  "underline decoration-exam-ink decoration-2 underline-offset-4",
              },
            },
            children: [{ type: "text", value: match[2] }],
          });
        } else {
          parts.push({
            type: "lematricBlank",
            data: {
              hName: "span",
              hProperties: {
                className:
                  "mx-1 inline-block min-w-12 border-b-2 border-exam-ink align-baseline",
                role: "img",
                "aria-label": "blank",
              },
            },
            children: [{ type: "text", value: "\u00A0" }],
          });
        }

        lastIndex = matchStart + fullMatch.length;
      }

      if (parts.length === 0) return;

      if (lastIndex < value.length) {
        parts.push({ type: "text", value: value.slice(lastIndex) });
      }

      parent.children?.splice(index, 1, ...parts);
      return index + parts.length;
    });
  };
}

type RichContentProps = {
  content: string;
  variant?: "default" | "choice" | "compact";
  className?: string;
};

export function RichContent({
  content,
  variant = "default",
  className,
}: RichContentProps) {
  if (!content.trim()) return null;

  const isChoice = variant === "choice";
  const isCompact = variant === "compact";

  const Paragraph: ElementType = ({
    children,
    ...props
  }: {
    children?: ReactNode;
  }) => {
    if (isChoice) {
      return (
        <span className="inline" {...props}>
          {children}
        </span>
      );
    }

    return (
      <p
        className={cn(
          isCompact ? "text-sm leading-relaxed" : "text-base leading-relaxed",
        )}
        {...props}
      >
        {children}
      </p>
    );
  };

  return (
    <div
      className={cn(
        "lematric-rich-content text-exam-ink",
        isChoice
          ? "inline-flex flex-wrap items-baseline gap-1 text-base leading-snug"
          : isCompact
            ? "space-y-2 text-sm leading-relaxed"
            : "space-y-3 text-base leading-relaxed",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[
          remarkGfm,
          remarkMath,
          remarkDirective,
          remarkBreaks,
          remarkLematricExtensions,
        ]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: Paragraph,
          strong: ({ children, ...props }) => (
            <strong className="font-semibold text-exam-ink" {...props}>
              {children}
            </strong>
          ),
          em: ({ children, ...props }) => (
            <em className="italic" {...props}>
              {children}
            </em>
          ),
          ul: ({ children, ...props }) => (
            <ul
              className="my-2 list-disc space-y-1.5 pl-5 text-base leading-relaxed"
              {...props}
            >
              {children}
            </ul>
          ),
          ol: ({ children, ...props }) => (
            <ol
              className="my-2 list-decimal space-y-1.5 pl-5 text-base leading-relaxed"
              {...props}
            >
              {children}
            </ol>
          ),
          li: ({ children, ...props }) => (
            <li className="pl-1" {...props}>
              {children}
            </li>
          ),
          blockquote: ({ children, ...props }) => (
            <blockquote
              className="my-3 border-l-2 border-soft-moss bg-quiet-mist/50 py-2 pl-4 pr-3 text-muted-text"
              {...props}
            >
              {children}
            </blockquote>
          ),
          table: ({ children, ...props }) => (
            <div className="my-3 w-full overflow-x-auto rounded-lg border border-divider bg-study-paper">
              <table
                className="w-full min-w-[22rem] border-collapse text-left text-sm"
                {...props}
              >
                {children}
              </table>
            </div>
          ),
          thead: ({ children, ...props }) => (
            <thead className="bg-quiet-mist text-exam-ink" {...props}>
              {children}
            </thead>
          ),
          th: ({ children, ...props }) => (
            <th
              className="border-b border-divider px-3 py-2 font-semibold"
              {...props}
            >
              {children}
            </th>
          ),
          td: ({ children, ...props }) => (
            <td className="border-b border-divider/70 px-3 py-2" {...props}>
              {children}
            </td>
          ),
          code: ({ children, className: codeClass, ...props }) => (
            <code
              className={cn(
                "rounded bg-quiet-mist px-1.5 py-0.5 font-mono text-[0.9em] text-exam-ink",
                codeClass,
              )}
              {...props}
            >
              {children}
            </code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
