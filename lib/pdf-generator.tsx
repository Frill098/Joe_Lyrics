// Isolated PDF generator to avoid React conflicts
import type { LyricLine } from './lyrics-parser'

export async function generateLyricsPDF(
  titre: string,
  artiste: string,
  lines: LyricLine[]
): Promise<Buffer> {
  // Import React PDF modules - use their internal React, not Next.js React
  const ReactPDF = await import('@react-pdf/renderer')
  
  // Import React from @react-pdf/renderer's dependencies to avoid version conflicts
  const React = ReactPDF.default?.React || (await import('react'))
  
  const { Document, Page, Text, View, StyleSheet } = ReactPDF

  // Define styles
  const styles = StyleSheet.create({
    page: {
      padding: 40,
      fontFamily: 'Helvetica',
      backgroundColor: '#FFFFFF',
    },
    header: {
      marginBottom: 24,
      borderBottomWidth: 2,
      borderBottomColor: '#0D9488',
      borderBottomStyle: 'solid',
      paddingBottom: 12,
    },
    titre: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#1E293B',
      marginBottom: 4,
    },
    artiste: {
      fontSize: 14,
      color: '#475569',
      marginTop: 4,
    },
    subtitle: {
      fontSize: 10,
      color: '#94A3B8',
      marginTop: 8,
    },
    content: {
      marginTop: 16,
    },
    line: {
      flexDirection: 'row',
      marginBottom: 8,
      alignItems: 'flex-start',
    },
    timestamp: {
      fontSize: 10,
      color: '#0D9488',
      width: 60,
      fontWeight: 'bold',
    },
    text: {
      fontSize: 12,
      color: '#1E293B',
      flex: 1,
      lineHeight: 1.6,
    },
    emptyLine: {
      height: 8,
    },
    footer: {
      position: 'absolute',
      bottom: 30,
      left: 40,
      right: 40,
      textAlign: 'center',
      fontSize: 8,
      color: '#94A3B8',
      borderTopWidth: 1,
      borderTopColor: '#E2E8F0',
      borderTopStyle: 'solid',
      paddingTop: 8,
    },
  })

  // Build content lines
  const contentLines = lines.map((line, i) => {
    // Ligne vide
    if (!line.text.trim()) {
      return React.createElement(View, { key: `line-${i}`, style: styles.emptyLine })
    }

    const children = []
    if (line.timestamp !== -1) {
      children.push(
        React.createElement(Text, { key: `time-${i}`, style: styles.timestamp }, line.time)
      )
    }
    children.push(
      React.createElement(Text, { key: `text-${i}`, style: styles.text }, line.text)
    )

    return React.createElement(
      View,
      { key: `line-${i}`, style: styles.line },
      ...children
    )
  })

  // Create PDF document using React.createElement
  const MyDocument = React.createElement(
    Document,
    {},
    React.createElement(
      Page,
      { size: 'A4', style: styles.page },
      // Header
      React.createElement(
        View,
        { style: styles.header },
        React.createElement(Text, { style: styles.titre }, titre),
        React.createElement(Text, { style: styles.artiste }, artiste),
        React.createElement(
          Text,
          { style: styles.subtitle },
          'Paroles synchronisées • JoeLyrics Gospel Béninois'
        )
      ),
      // Content
      React.createElement(
        View,
        { style: styles.content },
        ...contentLines
      ),
      // Footer
      React.createElement(
        View,
        { style: styles.footer },
        React.createElement(
          Text,
          {},
          'Document généré par JoeLyrics • Au commencement était la Parole'
        )
      )
    )
  )

  // Render to buffer
  const pdfBuffer = await ReactPDF.renderToBuffer(MyDocument)
  return pdfBuffer
}
