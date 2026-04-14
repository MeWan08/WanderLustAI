import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET - Fetch all itineraries for the logged-in user
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const itineraries = await prisma.itinerary.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ itineraries })
  } catch (error) {
    console.error('Error fetching itineraries:', error)
    return NextResponse.json(
      { error: 'Failed to fetch itineraries' },
      { status: 500 }
    )
  }
}

// POST - Save a new itinerary
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { location, duration, budget, purpose, companions, itineraryData } = body

    if (!location || !duration || !budget || !purpose || !companions || !itineraryData) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const itinerary = await prisma.itinerary.create({
      data: {
        userId: session.user.id,
        location,
        duration,
        budget,
        purpose,
        companions,
        itineraryData
      }
    })

    return NextResponse.json({ itinerary })
  } catch (error) {
    console.error('Error saving itinerary:', error)
    return NextResponse.json(
      { error: 'Failed to save itinerary' },
      { status: 500 }
    )
  }
}

// DELETE - Delete an itinerary
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Missing itinerary ID' },
        { status: 400 }
      )
    }

    // Verify ownership
    const itinerary = await prisma.itinerary.findUnique({
      where: { id }
    })

    if (!itinerary || itinerary.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Itinerary not found' },
        { status: 404 }
      )
    }

    await prisma.itinerary.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting itinerary:', error)
    return NextResponse.json(
      { error: 'Failed to delete itinerary' },
      { status: 500 }
    )
  }
}
