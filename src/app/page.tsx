'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import DestinationCarousel from '@/components/DestinationCarousel'
import ItineraryForm from '@/components/ItineraryForm'
import ItineraryDisplay from '@/components/ItineraryDisplay'
import MapView from '@/components/MapView'
import { ItineraryData, ItineraryRequest } from '@/types'

export default function HomePage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [itinerary, setItinerary] = useState<ItineraryData | null>(null)
  const [currentRequest, setCurrentRequest] = useState<ItineraryRequest | null>(null)

  const handleDestinationSelect = (destination: string) => {
    setSelectedDestination(destination)
  }

  const handleGenerateItinerary = async (request: ItineraryRequest) => {
    if (!session) {
      router.push('/login')
      return
    }

    setLoading(true)
    setCurrentRequest(request)

    try {
      const response = await fetch('/api/generate-itinerary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error('Failed to generate itinerary')
      }

      const data = await response.json()
      setItinerary(data.itinerary)
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to generate itinerary. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPDF = async () => {
    if (!itinerary || !currentRequest) return

    try {
      const response = await fetch('/api/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itinerary,
          request: currentRequest,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate PDF')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `itinerary-${currentRequest.location.replace(/\s+/g, '-')}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to download PDF. Please try again.')
    }
  }

  const handleSaveItinerary = async () => {
    if (!itinerary || !currentRequest) return

    try {
      const response = await fetch('/api/itineraries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...currentRequest,
          itineraryData: itinerary,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save itinerary')
      }

      alert('Itinerary saved successfully!')
      router.push('/dashboard')
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to save itinerary. Please try again.')
    }
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-dark-400 to-dark-300 pt-12 pb-24">
        <div className="absolute inset-0 bg-noise opacity-20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h1 className="text-6xl md:text-7xl font-display font-bold bg-gradient-to-r from-primary-300 via-primary-400 to-primary-500 bg-clip-text text-transparent mb-6">
              Plan Your Dream Journey
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              AI-powered travel itineraries tailored to your preferences, budget, and style
            </p>
          </motion.div>

          {!selectedDestination && !itinerary && (
            <div className="mb-12">
              <DestinationCarousel onSelect={handleDestinationSelect} />
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {selectedDestination && !itinerary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-2xl mx-auto"
          >
            <ItineraryForm
              initialLocation={selectedDestination}
              onSubmit={handleGenerateItinerary}
              loading={loading}
            />
          </motion.div>
        )}

        {itinerary && currentRequest && (
          <div className="space-y-8">
            <ItineraryDisplay
              itinerary={itinerary}
              onDownloadPDF={handleDownloadPDF}
              onSave={handleSaveItinerary}
            />
            <MapView itinerary={itinerary} />
            
            <div className="flex justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setItinerary(null)
                  setSelectedDestination(null)
                  setCurrentRequest(null)
                }}
                className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all"
              >
                Create Another Itinerary
              </motion.button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-dark-400 border-t border-white/10 py-12 mt-24">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-400">
            © 2024 Wanderlust AI. Powered by Claude AI & Next.js
          </p>
        </div>
      </footer>
    </div>
  )
}
