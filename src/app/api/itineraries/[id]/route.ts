import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function getUserId(session: any): string | null {
  return session?.user?.id ?? null
}

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    const userId = getUserId(session)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const itinerary = await prisma.itinerary.findFirst({
      where: { id: params.id, userId },
      select: {
        id: true,
        location: true,
        duration: true,
        budget: true,
        purpose: true,
        companions: true,
        itineraryData: true,
        createdAt: true,
      },
    })

    if (!itinerary) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({
      itinerary: {
        ...itinerary,
        itineraryData: JSON.parse(itinerary.itineraryData),
      }
    })
  } catch (error) {
    console.error('Error fetching itinerary:', error)
    return NextResponse.json({ error: 'Failed to fetch itinerary' }, { status: 500 })
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    const userId = getUserId(session)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const deleted = await prisma.itinerary.deleteMany({
      where: { id: params.id, userId },
    })

    if (deleted.count === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting itinerary:', error)
    return NextResponse.json({ error: 'Failed to delete itinerary' }, { status: 500 })
  }
}

