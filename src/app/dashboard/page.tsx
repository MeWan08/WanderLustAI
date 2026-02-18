'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

type SavedItinerary = {
  id: string
  location: string
  duration: number
  budget: number
  purpose: string
  companions: string
  createdAt: string
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [items, setItems] = useState<SavedItinerary[]>([])

  const currency = useMemo(
    () => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }),
    []
  )

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/login?callbackUrl=/dashboard')
      return
    }

    const run = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/itineraries', { method: 'GET' })
        if (res.status === 401) {
          router.push('/login?callbackUrl=/dashboard')
          return
        }
        const data = await res.json()
        if (!res.ok) throw new Error(data?.error || 'Failed to load itineraries')
        setItems(data.itineraries || [])
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load itineraries')
      } finally {
        setLoading(false)
      }
    }

    run()
  }, [session, status, router])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this itinerary?')) return
    try {
      const res = await fetch(`/api/itineraries/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || 'Failed to delete itinerary')
      }
      setItems((prev) => prev.filter((x) => x.id !== id))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete itinerary')
    }
  }

  return (
    <div className="min-h-screen">
      <div className="relative overflow-hidden bg-gradient-to-b from-dark-400 to-dark-300 pt-10 pb-10">
        <div className="absolute inset-0 bg-noise opacity-20" />
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between gap-6 flex-wrap">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white">
                My Itineraries
              </h1>
              <p className="text-gray-400 mt-2">
                Saved itineraries for {session?.user?.email}
              </p>
            </div>
            <Link
              href="/"
              className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all"
            >
              Create new itinerary
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {loading && (
          <div className="text-gray-400">Loading your saved itineraries…</div>
        )}

        {!loading && error && (
          <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="bg-dark-200/50 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
            <p className="text-gray-300 mb-4">No saved itineraries yet.</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg font-semibold"
            >
              Create your first itinerary
            </Link>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((it) => (
              <motion.div
                key={it.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-dark-200/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-display font-bold text-white">
                      {it.location}
                    </h3>
                    <p className="text-gray-400 text-sm mt-1">
                      {it.duration} days • {it.purpose} • {it.companions}
                    </p>
                    <p className="text-primary-400 font-semibold mt-3">
                      {currency.format(it.budget)}
                    </p>
                    <p className="text-gray-500 text-xs mt-2">
                      Saved {new Date(it.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Link
                    href={`/dashboard/${it.id}`}
                    className="flex-1 text-center px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => handleDelete(it.id)}
                    className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-200 rounded-lg transition-all"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
