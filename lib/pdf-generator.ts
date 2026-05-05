/**
 * Générateur de PDF isolé pour les paroles
 * Utilise @react-pdf/renderer de manière isolée pour éviter les conflits React
 */

import { LyricLine } from './lyrics-parser'

export async function generateLyricsPDF(
  titre: string,
  artiste: string,
  lines: LyricLine[]
): Promise<Buffer> {
  // Import dynamique pour isoler @react-pdf/renderer
  const React = await import('react')
  const { Document, Page, Text, View, StyleSheet, Font, renderToBuffer } = await import('@react-pdf/renderer')

  // Styles pour le PDF
  const styles = StyleSheet.create({
    page: {
      padding: 40,
      fontSize: 12,
      fontFamily: 'Helvetica',
      backgroundColor: '#ffffff',
    },
    header: {
      marginBottom: 30,
      borderBottom: '2 solid #40E0D0',
      paddingBottom: 15,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#0D9488',
      marginBottom: 8,
    },
    artist: {
      fontSize: 16,
      color: '#666666',
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 10,
      color: '#999999',
    },
    lyricsContainer: {
      marginTop: 20,
    },
    line: {
      fontSize: 14,
      lineHeight: 1.8,
      color: '#333333',
      marginBottom: 4,
    },
    emptyLine: {
      height: 12,
    },
    timestamp: {
      fontSize: 10,
      color: '#999999',
      marginRight: 8,
    },
    footer: {
      position: 'absolute',
      bottom: 30,
      left: 40,
      right: 40,
      fontSize: 10,
      color: '#999999',
      textAlign: 'center',
      borderTop: '1 solid #E5E5E5',
      paddingTop: 10,
    },
    pageNumber: {
      fontSize: 10,
      color: '#999999',
    },
  })

  // Créer le document PDF
  const LyricsPDFDocument = () => (
    React.createElement(Document, null,
      React.createElement(Page, { size: 'A4', style: styles.page },
        // Header
        React.createElement(View, { style: styles.header },
          React.createElement(Text, { style: styles.title }, titre),
          React.createElement(Text, { style: styles.artist }, artiste),
          React.createElement(Text, { style: styles.subtitle }, 'Paroles synchronisées • JoeLyrics Gospel Béninois')
        ),
        
        // Lyrics
        React.createElement(View, { style: styles.lyricsContainer },
          ...lines.map((line, index) => {
            if (!line.text || line.text.trim() === '') {
              return React.createElement(View, { key: index, style: styles.emptyLine })
            }
            
            return React.createElement(View, { 
              key: index, 
              style: { flexDirection: 'row', marginBottom: 4 } 
            },
              line.time && React.createElement(Text, { style: styles.timestamp }, `[${line.time}]`),
              React.createElement(Text, { style: styles.line }, line.text)
            )
          })
        ),
        
        // Footer avec numéro de page
        React.createElement(Text, {
          style: styles.footer,
          render: ({ pageNumber, totalPages }: any) => 
            `Page ${pageNumber} / ${totalPages} • Téléchargé depuis JoeLyrics.bj`,
          fixed: true
        })
      )
    )
  )

  try {
    // Générer le PDF en Buffer
    const pdfBuffer = await renderToBuffer(React.createElement(LyricsPDFDocument))
    return pdfBuffer
  } catch (error) {
    console.error('Erreur renderToBuffer:', error)
    throw new Error(`Échec de la génération PDF: ${error instanceof Error ? error.message : 'Erreur inconnue'}`)
  }
}
