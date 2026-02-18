'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import ItineraryDisplay from '@/components/ItineraryDisplay'
import MapView from '@/components/MapView'
import { ItineraryData } from '@/types'

type ItineraryRecord = {
  id: string
  location: string
  duration: number
  budget: number
  purpose: string
  companions: string
  itineraryData: ItineraryData
  createdAt: string
}

export default function ItineraryDetailsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [record, setRecord] = useState<ItineraryRecord | null>(null)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push(`/login?callbackUrl=/dashboard/${encodeURIComponent(String(id || ''))}`)
      return
    }
    if (!id) return

    const run = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/itineraries/${id}`)
        if (res.status === 401) {
          router.push(`/login?callbackUrl=/dashboard/${encodeURIComponent(String(id))}`)
          return
        }
        const data = await res.json()
        if (!res.ok) throw new Error(data?.error || 'Failed to load itinerary')
        setRecord(data.itinerary)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load itinerary')
      } finally {
        setLoading(false)
      }
    }

    run()
  }, [id, session, status, router])

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Saved Itinerary</h1>
          {record && (
            <p className="text-gray-400 mt-1">
              {record.location} • saved {new Date(record.createdAt).toLocaleString()}
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <Link
            href="/dashboard"
            className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all"
          >
            ← Back
          </Link>
          <Link
            href="/"
            className="px-5 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg font-semibold"
          >
            Create new
          </Link>
        </div>
      </div>

      {loading && <div className="text-gray-400">Loading itinerary…</div>}
      {!loading && error && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200">
          {error}
        </div>
      )}

      {!loading && !error && record && (
        <div className="space-y-8">
          <ItineraryDisplay
            itinerary={record.itineraryData}
            showActions={false}
            onSave={() => {}}
            onDownloadPDF={() => {}}
          />
          <MapView itinerary={record.itineraryData} />
        </div>
      )}
    </div>
  )
}

