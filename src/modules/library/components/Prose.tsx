import { Fragment, useMemo } from "react";
import { Image } from "expo-image";
import { Linking, ScrollView, Text, View } from "react-native";

import { highlight, languageLabel } from "../highlight";
import { parseInline, parseMarkdown, type Block, type Inline } from "../markdown";
import { ROOM } from "../room";

/**
 * Markdown, set as prose.
 *
 * The parser is the web build's, character for character — same file, copied
 * across — and only the renderer is different, because a `<p>` and a `<Text>`
 * are the same idea expressed to two different engines. Sharing the parse is
 * what stops the two readers disagreeing about what a nested list is.
 *
 * The measure is deliberately narrow and the leading deliberately loose: this
 * is the one screen in the application somebody reads for twenty minutes rather
 * than scans for five seconds, and the typography is the whole feature.
 */

/** The six kinds `highlight` reports, in the room's own ink. */
const TOKEN_COLOURS: Record<string, string> = {
  keyword: "#c9a0dc",
  string: "#9ccfa0",
  comment: "#6f6a5f",
  number: "#e0a97a",
  punctuation: "#9a9284",
  plain: "#ece5d6",
};

/** One run of inline markup — emphasis, code, a link — inside a paragraph. */
function InlineRun({ nodes, size, colour }: { nodes: Inline[]; size: number; colour: string }) {
  return (
    <>
      {nodes.map((node, i) => {
        switch (node.type) {
          case "text":
            return <Fragment key={i}>{node.value}</Fragment>;
          case "code":
            return (
              <Text
                key={i}
                style={{
                  fontFamily: "monospace",
                  fontSize: size - 1,
                  color: ROOM.accent,
                  backgroundColor: ROOM.accentSubtle,
                }}
              >
                {` ${node.value} `}
              </Text>
            );
          case "strong":
            return (
              <Text key={i} style={{ fontWeight: "700", color: ROOM.textPrimary }}>
                <InlineRun nodes={node.children} size={size} colour={colour} />
              </Text>
            );
          case "em":
            return (
              <Text key={i} style={{ fontStyle: "italic" }}>
                <InlineRun nodes={node.children} size={size} colour={colour} />
              </Text>
            );
          case "del":
            return (
              <Text key={i} style={{ textDecorationLine: "line-through", color: ROOM.textMuted }}>
                <InlineRun nodes={node.children} size={size} colour={colour} />
              </Text>
            );
          case "link":
            return (
              <Text
                key={i}
                accessibilityRole="link"
                onPress={() => Linking.openURL(node.href).catch(() => undefined)}
                style={{ color: ROOM.accent, textDecorationLine: "underline" }}
              >
                <InlineRun nodes={node.children} size={size} colour={ROOM.accent} />
              </Text>
            );
          case "image":
            /* An image inside a run of text has no width to lay out against, so
               it is announced rather than drawn. A picture that matters is a
               block of its own, and the parser already reports it as one. */
            return (
              <Text key={i} style={{ color: ROOM.textMuted, fontStyle: "italic" }}>
                {node.alt || "image"}
              </Text>
            );
          default:
            return null;
        }
      })}
    </>
  );
}

const HEADING_SIZE: Record<number, number> = { 1: 26, 2: 22, 3: 19, 4: 17, 5: 16, 6: 15 };

function BlockView({ block, size }: { block: Block; size: number }) {
  switch (block.type) {
    case "heading":
      return (
        <Text
          accessibilityRole="header"
          style={{
            fontSize: HEADING_SIZE[block.level] ?? 16,
            fontWeight: "700",
            color: ROOM.textPrimary,
            marginTop: block.level <= 2 ? 26 : 18,
            marginBottom: 6,
            letterSpacing: block.level === 1 ? -0.3 : 0,
          }}
        >
          {block.text}
        </Text>
      );

    case "paragraph":
      return (
        <Text
          style={{
            fontSize: size,
            lineHeight: size * 1.72,
            color: ROOM.textSecondary,
            marginBottom: 14,
          }}
        >
          <InlineRun nodes={parseInline(block.text)} size={size} colour={ROOM.textSecondary} />
        </Text>
      );

    case "quote":
      return (
        <View
          style={{
            borderLeftWidth: 3,
            borderLeftColor: ROOM.accent,
            paddingLeft: 14,
            paddingVertical: 2,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: size,
              lineHeight: size * 1.66,
              fontStyle: "italic",
              color: ROOM.textPrimary,
            }}
          >
            <InlineRun nodes={parseInline(block.text)} size={size} colour={ROOM.textPrimary} />
          </Text>
        </View>
      );

    case "list":
      return (
        <View style={{ gap: 6, marginBottom: 16, paddingLeft: 4 }}>
          {block.items.map((item, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 10 }}>
              <Text style={{ fontSize: size, lineHeight: size * 1.7, color: ROOM.accent }}>
                {block.ordered ? `${i + 1}.` : "·"}
              </Text>
              <Text
                style={{
                  flex: 1,
                  fontSize: size,
                  lineHeight: size * 1.7,
                  color: ROOM.textSecondary,
                }}
              >
                <InlineRun nodes={parseInline(item)} size={size} colour={ROOM.textSecondary} />
              </Text>
            </View>
          ))}
        </View>
      );

    case "code":
      return <CodeBlock lang={block.lang} code={block.code} />;

    case "table":
      return <TableBlock head={block.head} rows={block.rows} />;

    case "image":
      return (
        <View style={{ marginBottom: 18, gap: 6 }}>
          <Image
            source={{ uri: block.src }}
            accessibilityLabel={block.alt}
            style={{ width: "100%", aspectRatio: 16 / 9, borderRadius: 12 }}
            contentFit="cover"
            transition={200}
          />
          {block.caption ? (
            <Text style={{ fontSize: 12, color: ROOM.textMuted, fontStyle: "italic" }}>
              {block.caption}
            </Text>
          ) : null}
        </View>
      );

    case "rule":
      return (
        <View
          style={{
            height: 1,
            marginVertical: 22,
            backgroundColor: ROOM.borderStrong,
          }}
        />
      );

    default:
      return null;
  }
}

/**
 * A fenced snippet.
 *
 * Horizontally scrollable rather than wrapped: code that wraps is code you have
 * to reassemble in your head, and on a phone the alternative to a scroll bar is
 * a line break in the middle of an identifier.
 */
function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const tokens = useMemo(() => highlight(code, lang), [code, lang]);
  const label = languageLabel(lang);

  return (
    <View
      style={{
        marginBottom: 18,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: ROOM.border,
        backgroundColor: ROOM.background,
        overflow: "hidden",
      }}
    >
      {label ? (
        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderBottomWidth: 1,
            borderBottomColor: ROOM.border,
          }}
        >
          <Text
            style={{
              fontSize: 10,
              letterSpacing: 1.2,
              textTransform: "uppercase",
              color: ROOM.textMuted,
            }}
          >
            {label}
          </Text>
        </View>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Text style={{ fontFamily: "monospace", fontSize: 12.5, lineHeight: 20, padding: 12 }}>
          {tokens.map((token, i) => (
            <Text key={i} style={{ color: TOKEN_COLOURS[token.kind] ?? TOKEN_COLOURS.plain }}>
              {token.value}
            </Text>
          ))}
        </Text>
      </ScrollView>
    </View>
  );
}

function TableBlock({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginBottom: 18 }}
    >
      <View style={{ borderWidth: 1, borderColor: ROOM.border, borderRadius: 10, overflow: "hidden" }}>
        <View style={{ flexDirection: "row", backgroundColor: ROOM.surfaceElevated }}>
          {head.map((cell, i) => (
            <Text
              key={i}
              style={{
                width: 150,
                padding: 10,
                fontSize: 12,
                fontWeight: "700",
                color: ROOM.textPrimary,
              }}
            >
              {cell}
            </Text>
          ))}
        </View>
        {rows.map((row, r) => (
          <View
            key={r}
            style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: ROOM.border }}
          >
            {row.map((cell, i) => (
              <Text
                key={i}
                style={{ width: 150, padding: 10, fontSize: 12, color: ROOM.textSecondary }}
              >
                {cell}
              </Text>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export function Prose({ source, size = 16 }: { source: string; size?: number }) {
  const blocks = useMemo(() => parseMarkdown(source), [source]);

  if (blocks.length === 0) {
    return (
      <Text style={{ fontSize: 14, fontStyle: "italic", color: ROOM.textMuted }}>
        This one has not been written yet.
      </Text>
    );
  }

  return (
    <View>
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} size={size} />
      ))}
    </View>
  );
}
