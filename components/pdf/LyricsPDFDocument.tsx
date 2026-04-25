import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    backgroundColor: '#FFFFFF',
  },
  header: {
    marginBottom: 24,
    borderBottom: '2 solid #0D9488',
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
    borderTop: '1 solid #E2E8F0',
    paddingTop: 8,
  },
})

interface LyricLine {
  timestamp: number
  time: string
  text: string
}

interface LyricsPDFDocumentProps {
  titre: string
  artiste: string
  lines: LyricLine[]
}

export default function LyricsPDFDocument({ titre, artiste, lines }: LyricsPDFDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.titre}>{titre}</Text>
          <Text style={styles.artiste}>{artiste}</Text>
          <Text style={styles.subtitle}>
            Paroles synchronisées • JoeLyrics Gospel Béninois
          </Text>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {lines.map((line, i) => {
            // Ligne vide
            if (!line.text.trim()) {
              return <View key={i} style={styles.emptyLine} />
            }

            return (
              <View key={i} style={styles.line}>
                {line.timestamp !== -1 && (
                  <Text style={styles.timestamp}>{line.time}</Text>
                )}
                <Text style={styles.text}>{line.text}</Text>
              </View>
            )
          })}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            Document généré par JoeLyrics • Au commencement était la Parole
          </Text>
        </View>
      </Page>
    </Document>
  )
}
