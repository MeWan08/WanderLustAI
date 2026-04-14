import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function getUserId(session: any): string | null {
  return session?.user?.id ?? null
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    const userId = getUserId(session)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const itineraries = await prisma.itinerary.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        location: true,
        duration: true,
        budget: true,
        purpose: true,
        companions: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ itineraries })
  } catch (error) {
    console.error('Error fetching itineraries:', error)
    return NextResponse.json({ error: 'Failed to fetch itineraries' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = getUserId(session)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { location, duration, budget, purpose, companions, itineraryData } = body ?? {}

    if (!location || !duration || !budget || !purpose || !companions || !itineraryData) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const created = await prisma.itinerary.create({
      data: {
        userId,
        location: String(location),
        duration: Number(duration),
        budget: Number(budget),
        purpose: String(purpose),
        companions: String(companions),
        itineraryData: JSON.stringify(itineraryData),
      },
      select: { id: true },
    })

    return NextResponse.json({ id: created.id })
  } catch (error) {
    console.error('Error saving itinerary:', error)
    return NextResponse.json({ error: 'Failed to save itinerary' }, { status: 500 })
  }
}