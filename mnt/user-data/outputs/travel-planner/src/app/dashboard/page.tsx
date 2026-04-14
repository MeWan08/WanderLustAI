'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ItineraryData } from '@/types'

interface SavedItinerary {
  id: string
  location: string
  duration: number
  budget: number
  purpose: string
  companions: string
  itineraryData: ItineraryData
  createdAt: string
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [itineraries, setItineraries] = useState<SavedItinerary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    } else if (status === 'authenticated') {
      fetchItineraries()
    }
  }, [status, router])

  const fetchItineraries = async () => {
    try {
      const response = await fetch('/api/itineraries')
      const data = await response.json()
      setItineraries(data.itineraries)
    } catch (error) {
      console.error('Error fetching itineraries:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this itinerary?')) return

    try {
      const response = await fetch(`/api/itineraries?id=${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setItineraries(itineraries.filter(i => i.id !== id))
      }
    } catch (error) {
      console.error('Error deleting itinerary:', error)
      alert('Failed to delete itinerary')
    }
  }

  const handleDownloadPDF = async (itinerary: SavedItinerary) => {
    try {
      const response = await fetch('/api/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itinerary: itinerary.itineraryData,
          request: {
            location: itinerary.location,
            duration: itinerary.duration,
            budget: itinerary.budget,
            purpose: itinerary.purpose,
            companions: itinerary.companions,
          },
        }),
      })

      if (!response.ok) throw new Error('Failed to generate PDF')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `itinerary-${itinerary.location.replace(/\s+/g, '-')}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to download PDF')
    }
  }

  if (loading || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-dark-400 to-dark-300 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-5xl font-display font-bold bg-gradient-to-r from-primary-300 to-primary-500 bg-clip-text text-transparent mb-4">
            My Itineraries
          </h1>
          <p className="text-gray-400 text-lg">
            View and manage your saved travel plans
          </p>
        </motion.div>

        {itineraries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="text-6xl mb-6">✈️</div>
            <h2 className="text-2xl font-display font-bold text-white mb-4">
              No itineraries yet
            </h2>
            <p className="text-gray-400 mb-8">
              Create your first AI-powered travel plan to get started
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/')}
              className="px-8 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-primary-500/50 transition-all"
            >
              Create Itinerary
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {itineraries.map((itinerary, index) => (
              <motion.div
                key={itinerary.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-dark-200/50 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden hover:border-primary-500/50 transition-all"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-display font-bold text-white mb-2">
                        {itinerary.location}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {new Date(itinerary.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-6">
                    <div className="flex items-center text-sm text-gray-300">
                      <span className="mr-2">📅</span>
                      {itinerary.duration} days
                    </div>
                    <div className="flex items-center text-sm text-gray-300">
                      <span className="mr-2">💰</span>
                      ₹{itinerary.budget.toLocaleString('en-IN')}
                    </div>
                    <div className="flex items-center text-sm text-gray-300">
                      <span className="mr-2">🎯</span>
                      {itinerary.purpose}
                    </div>
                    <div className="flex items-center text-sm text-gray-300">
                      <span className="mr-2">👥</span>
                      {itinerary.companions}
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDownloadPDF(itinerary)}
                      className="flex-1 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm font-semibold transition-all"
                    >
                      Download PDF
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDelete(itinerary.id)}
                      className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-semibold transition-all"
                    >
                      Delete
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
