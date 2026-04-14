import { NextRequest, NextResponse } from 'next/server'
import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer'
import { ItineraryData, ItineraryRequest } from '@/types'

const styles = StyleSheet.create({
  page: {
    padding: 40,
    backgroundColor: '#ffffff',
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#f39133',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 20,
  },
  summary: {
    fontSize: 12,
    color: '#333333',
    lineHeight: 1.6,
    marginBottom: 20,
  },
  budgetBox: {
    backgroundColor: '#fff5eb',
    padding: 15,
    borderRadius: 8,
    marginBottom: 30,
  },
  budgetText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f39133',
  },
  daySection: {
    marginBottom: 25,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },
  activityBox: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 6,
    marginBottom: 10,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  activityDetails: {
    fontSize: 10,
    color: '#666666',
    marginBottom: 2,
  },
  tipsSection: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  tipItem: {
    fontSize: 11,
    color: '#333333',
    marginBottom: 8,
    lineHeight: 1.5,
  },
})

interface PDFDocumentProps {
  itinerary: ItineraryData
  request: ItineraryRequest
}

const ItineraryPDF = ({ itinerary, request }: PDFDocumentProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Travel Itinerary</Text>
        <Text style={styles.subtitle}>
          {request.location} • {request.duration} Days • {request.purpose}
        </Text>
      </View>

      <Text style={styles.summary}>{itinerary.summary}</Text>

      <View style={styles.budgetBox}>
        <Text style={{ fontSize: 12, color: '#666666', marginBottom: 5 }}>
          Total Estimated Budget
        </Text>
        <Text style={styles.budgetText}>
          ₹{itinerary.totalEstimatedCost.toLocaleString('en-IN')}
        </Text>
      </View>

      {itinerary.days.map((day) => (
        <View key={day.day} style={styles.daySection}>
          <Text style={styles.dayTitle}>
            Day {day.day}: {day.title}
          </Text>
          {day.activities.map((activity, index) => (
            <View key={index} style={styles.activityBox}>
              <Text style={styles.activityTitle}>{activity.name}</Text>
              <Text style={styles.activityDetails}>⏰ {activity.time}</Text>
              <Text style={styles.activityDetails}>📍 {activity.location}</Text>
              <Text style={styles.activityDetails}>{activity.description}</Text>
              <Text style={styles.activityDetails}>
                💰 ₹{activity.estimatedCost.toLocaleString('en-IN')}
              </Text>
            </View>
          ))}
        </View>
      ))}

      {itinerary.accommodation && (
        <View style={styles.daySection}>
          <Text style={styles.dayTitle}>Recommended Accommodation</Text>
          <View style={styles.activityBox}>
            <Text style={styles.activityTitle}>{itinerary.accommodation.name}</Text>
            <Text style={styles.activityDetails}>{itinerary.accommodation.location}</Text>
            <Text style={styles.activityDetails}>
              ₹{itinerary.accommodation.pricePerNight.toLocaleString('en-IN')} per night
            </Text>
          </View>
        </View>
      )}

      <View style={styles.tipsSection}>
        <Text style={styles.dayTitle}>Travel Tips</Text>
        {itinerary.tips.map((tip, index) => (
          <Text key={index} style={styles.tipItem}>
            • {tip}
          </Text>
        ))}
      </View>
    </Page>
  </Document>
)

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { itinerary, request } = body

    if (!itinerary || !request) {
      return NextResponse.json(
        { error: 'Missing required data' },
        { status: 400 }
      )
    }

    const doc = <ItineraryPDF itinerary={itinerary} request={request} />
    const pdfBlob = await pdf(doc).toBlob()
    const buffer = await pdfBlob.arrayBuffer()

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="itinerary-${request.location.replace(/\s+/g, '-')}.pdf"`,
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
