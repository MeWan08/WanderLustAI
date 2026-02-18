import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { pdf, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import { ItineraryData, ItineraryRequest } from '@/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const styles = StyleSheet.create({
  page: { padding: 24, fontSize: 11, fontFamily: 'Helvetica' },
  title: { fontSize: 20, marginBottom: 8 },
  subtitle: { fontSize: 12, marginBottom: 16, color: '#444' },
  section: { marginBottom: 12 },
  h2: { fontSize: 14, marginBottom: 6 },
  row: { marginBottom: 4 },
  small: { fontSize: 10, color: '#555' },
  dayCard: { border: '1px solid #ddd', padding: 10, borderRadius: 6, marginBottom: 10 },
  activity: { marginBottom: 6 },
  activityTitle: { fontSize: 11, fontWeight: 700 },
})

function ItineraryPdf({ itinerary, request }: { itinerary: ItineraryData; request: ItineraryRequest }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Wanderlust AI Itinerary</Text>
        <Text style={styles.subtitle}>
          {request.location} • {request.duration} days • Budget ₹{Number(request.budget).toLocaleString('en-IN')}
        </Text>

        <View style={styles.section}>
          <Text style={styles.h2}>Summary</Text>
          <Text>{itinerary.summary}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.h2}>Trip details</Text>
          <Text style={styles.row}>Purpose: {request.purpose}</Text>
          <Text style={styles.row}>Traveling with: {request.companions}</Text>
          <Text style={styles.row}>
            Total estimated cost: ₹{Number(itinerary.totalEstimatedCost).toLocaleString('en-IN')}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.h2}>Day-by-day plan</Text>
          {itinerary.days.map((day) => (
            <View key={day.day} style={styles.dayCard}>
              <Text style={styles.activityTitle}>
                Day {day.day}: {day.title}
              </Text>
              <Text style={styles.small}>
                Estimated day cost: ₹{Number(day.totalCost).toLocaleString('en-IN')}
              </Text>
              <View style={{ marginTop: 6 }}>
                {day.activities.map((a, idx) => (
                  <View key={idx} style={styles.activity}>
                    <Text style={styles.activityTitle}>
                      {a.time} — {a.name}
                    </Text>
                    <Text>{a.description}</Text>
                    <Text style={styles.small}>
                      Location: {a.location} • Cost: ₹{Number(a.estimatedCost).toLocaleString('en-IN')}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {itinerary.tips?.length ? (
          <View style={styles.section}>
            <Text style={styles.h2}>Travel tips</Text>
            {itinerary.tips.map((t, i) => (
              <Text key={i} style={styles.row}>
                • {t}
              </Text>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  )
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const itinerary: ItineraryData | undefined = body?.itinerary
    const request: ItineraryRequest | undefined = body?.request

    if (!itinerary || !request) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (!request.location || !request.duration || !request.budget || !request.purpose || !request.companions) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    const buffer = await pdf(<ItineraryPdf itinerary={itinerary} request={request} />).toBuffer()

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="itinerary-${String(request.location).replace(/\s+/g, '-')}.pdf"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    console.error('Error generating PDF:', error)
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    )
  }
}