// src/features/chat/components/MarkdownContent.tsx
// Declarative Markdown renderer for headings, lists, blockquotes, links, tables, and code blocks.

import React, { useMemo } from 'react';
import { View, Text, Linking, StyleSheet } from 'react-native';
import { parseMarkdownBlocks, type InlineSpan } from '../utils/markdownParser.utils';
import { CodeBlockCard } from './CodeBlockCard';
import { useThemedStyles } from '../../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface MarkdownContentProps {
  content: string;
  isUser?: boolean;
}

export const MarkdownContent = React.memo(function MarkdownContent({
  content,
  isUser = false,
}: MarkdownContentProps): React.JSX.Element {
  const styles = useThemedStyles(createStyles);
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  const renderSpans = (spans: InlineSpan[], extraStyle?: object) =>
    spans.map((span, idx) => {
      if (span.type === 'bold') {
        return <Text key={idx} style={[styles.bold, extraStyle]}>{span.value}</Text>;
      }
      if (span.type === 'italic') {
        return <Text key={idx} style={[styles.italic, extraStyle]}>{span.value}</Text>;
      }
      if (span.type === 'code') {
        return <Text key={idx} style={[styles.inlineCode, isUser && styles.inlineCodeUser]}>{span.value}</Text>;
      }
      if (span.type === 'link') {
        return (
          <Text
            key={idx}
            style={[styles.link, isUser && styles.linkUser]}
            onPress={() => void Linking.openURL(span.url)}
          >
            {span.label}
          </Text>
        );
      }
      return <Text key={idx} style={extraStyle}>{span.value}</Text>;
    });

  return (
    <View style={styles.root}>
      {blocks.map((block, idx) => {
        if (block.type === 'code') {
          return <CodeBlockCard key={idx} language={block.language} code={block.code} />;
        }
        if (block.type === 'heading') {
          const hStyle =
            block.level === 1 ? styles.h1 : block.level === 2 ? styles.h2 : styles.h3;
          return (
            <Text key={idx} style={[styles.baseText, isUser && styles.userText, hStyle]} selectable>
              {renderSpans(block.spans, hStyle)}
            </Text>
          );
        }
        if (block.type === 'hr') {
          return <View key={idx} style={styles.hr} />;
        }
        if (block.type === 'blockquote') {
          return (
            <View key={idx} style={styles.blockquote}>
              <Text style={[styles.baseText, styles.quoteText]} selectable>
                {renderSpans(block.spans)}
              </Text>
            </View>
          );
        }
        if (block.type === 'list') {
          return (
            <View key={idx} style={styles.list}>
              {block.items.map((item, itemIdx) => (
                <View key={itemIdx} style={styles.listRow}>
                  <Text style={[styles.baseText, isUser && styles.userText, styles.marker]}>
                    {item.marker}
                  </Text>
                  <Text style={[styles.baseText, isUser && styles.userText, styles.listText]} selectable>
                    {renderSpans(item.spans)}
                  </Text>
                </View>
              ))}
            </View>
          );
        }
        if (block.type === 'table') {
          return (
            <View key={idx} style={styles.table}>
              <View style={[styles.tableRow, styles.tableHeaderRow]}>
                {block.headers.map((cell, cIdx) => (
                  <Text key={cIdx} style={[styles.tableCell, styles.tableHeaderText]} selectable>
                    {renderSpans(cell)}
                  </Text>
                ))}
              </View>
              {block.rows.map((row, rIdx) => (
                <View key={rIdx} style={styles.tableRow}>
                  {row.map((cell, cIdx) => (
                    <Text key={cIdx} style={styles.tableCell} selectable>
                      {renderSpans(cell)}
                    </Text>
                  ))}
                </View>
              ))}
            </View>
          );
        }
        return (
          <Text key={idx} style={[styles.baseText, isUser && styles.userText]} selectable>
            {renderSpans(block.spans)}
          </Text>
        );
      })}
    </View>
  );
});

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    root: { gap: 6 },
    baseText: { fontSize: 15, lineHeight: 22, color: colors.TEXT_PRIMARY },
    userText: { color: colors.PRIMARY_TEXT },
    bold: { fontWeight: '700' },
    italic: { fontStyle: 'italic' },
    inlineCode: {
      fontFamily: 'monospace',
      fontSize: 13,
      backgroundColor: colors.SURFACE_ELEVATED,
      color: colors.PRIMARY,
    },
    inlineCodeUser: { backgroundColor: colors.PRIMARY, color: colors.PRIMARY_TEXT },
    link: { color: colors.PRIMARY, textDecorationLine: 'underline' },
    linkUser: { color: colors.PRIMARY_TEXT, textDecorationLine: 'underline' },
    h1: { fontSize: 20, fontWeight: '800', lineHeight: 26, marginTop: 2 },
    h2: { fontSize: 17, fontWeight: '700', lineHeight: 23, marginTop: 2 },
    h3: { fontSize: 15, fontWeight: '700', lineHeight: 21, marginTop: 2 },
    hr: { height: 1, backgroundColor: colors.BORDER_SUBTLE, marginVertical: SPACING.XS },
    blockquote: {
      borderLeftWidth: 3,
      borderLeftColor: colors.PRIMARY,
      paddingLeft: SPACING.SM,
      paddingVertical: 2,
    },
    quoteText: { color: colors.TEXT_SECONDARY },
    list: { gap: 4 },
    listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.XS },
    marker: { fontWeight: '700', minWidth: 16 },
    listText: { flex: 1 },
    table: {
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      borderRadius: RADII.SM,
      overflow: 'hidden',
    },
    tableRow: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: colors.BORDER_SUBTLE,
    },
    tableHeaderRow: { backgroundColor: colors.SURFACE_ELEVATED },
    tableCell: { flex: 1, padding: 6, fontSize: 12, color: colors.TEXT_PRIMARY },
    tableHeaderText: { fontWeight: '700' },
  });
