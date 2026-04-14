import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateItinerary } from '@/lib/groq'
import { ItineraryRequest } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body: ItineraryRequest = await req.json()

    // Validate required input
    if (!body.location || !body.duration || !body.budget || !body.purpose || !body.companions) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Defaults for new optional fields
    if (!body.groupSize) body.groupSize = 1
    if (!body.tripType) body.tripType = body.companions || 'Solo'
    if (!body.cityPreference) body.cityPreference = ''

    // Generate itinerary using Groq
    const itinerary = await generateItinerary(body)

    return NextResponse.json({ itinerary })
  } catch (error) {
    console.error('Error generating itinerary:', error)
    return NextResponse.json(
      { error: 'Failed to generate itinerary' },
      { status: 500 }
    )
  }
}