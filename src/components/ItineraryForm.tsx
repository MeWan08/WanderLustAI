'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Loader } from '@googlemaps/js-api-loader'
import { ItineraryRequest } from '@/types'

interface Props {
  initialLocation?: string
  onSubmit: (request: ItineraryRequest) => void
  loading: boolean
}

export default function ItineraryForm({ initialLocation = '', onSubmit, loading }: Props) {
  const [formData, setFormData] = useState<ItineraryRequest>({
    location: initialLocation,
    duration: 5,
    budget: 50000,
    purpose: 'Relaxation',
    companions: 'Solo',
  })
  const locationInputRef = useRef<HTMLInputElement | null>(null)

  // Enable Google Places autocomplete so the user can search
  // for any destination in the world in the location input.
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    if (!apiKey || !locationInputRef.current) return

    const loader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['places'],
    })

    let autocomplete: google.maps.places.Autocomplete | null = null

    loader
      .load()
      .then((google) => {
        if (!locationInputRef.current) return

        autocomplete = new google.maps.places.Autocomplete(locationInputRef.current, {
          types: ['geocode'],
          fields: ['formatted_address', 'name', 'geometry'],
        })

        autocomplete.addListener('place_changed', () => {
          const place = autocomplete?.getPlace()
          const value =
            place?.formatted_address ||
            place?.name ||
            locationInputRef.current?.value ||
            ''

          if (value) {
            setFormData((prev) => ({
              ...prev,
              location: value,
            }))
          }
        })
      })
      .catch((error) => {
        console.error('Error loading Google Places Autocomplete:', error)
      })

    return () => {
      // No explicit cleanup API for Autocomplete instance;
      // removing listeners by setting it to null so it can be GC'ed.
      autocomplete = null
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="bg-dark-200/50 backdrop-blur-xl border border-white/10 rounded-2xl p-8 space-y-6"
    >
      <h2 className="text-3xl font-display font-bold text-white mb-6">
        Plan Your Journey
      </h2>

      <div className="space-y-4">
        {/* Location */}
        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Destination
          </label>
          <input
            ref={locationInputRef}
            type="text"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            className="w-full px-4 py-3 bg-dark-300/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            placeholder="Search any city or place in the world"
            required
          />
        </div>

        {/* Duration */}
        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Duration (days)
          </label>
          <input
            type="number"
            min="1"
            max="30"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
            className="w-full px-4 py-3 bg-dark-300/50 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            required
          />
        </div>

        {/* Budget */}
        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Budget (INR)
          </label>
          <input
            type="number"
            min="1000"
            step="1000"
            value={formData.budget}
            onChange={(e) => setFormData({ ...formData, budget: parseInt(e.target.value) })}
            className="w-full px-4 py-3 bg-dark-300/50 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            required
          />
          <p className="text-gray-500 text-xs mt-1">
            ₹{formData.budget.toLocaleString('en-IN')}
          </p>
        </div>

        {/* Purpose */}
        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Trip Purpose
          </label>
          <select
            value={formData.purpose}
            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            className="w-full px-4 py-3 bg-dark-300/50 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          >
            <option value="Relaxation">Relaxation</option>
            <option value="Adventure">Adventure</option>
            <option value="Cultural">Cultural</option>
            <option value="Romantic">Romantic</option>
            <option value="Business">Business</option>
            <option value="Backpacking">Backpacking</option>
          </select>
        </div>

        {/* Companions */}
        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Traveling With
          </label>
          <select
            value={formData.companions}
            onChange={(e) => setFormData({ ...formData, companions: e.target.value })}
            className="w-full px-4 py-3 bg-dark-300/50 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          >
            <option value="Solo">Solo</option>
            <option value="Partner">Partner</option>
            <option value="Family">Family</option>
            <option value="Friends">Friends</option>
            <option value="Group">Group</option>
          </select>
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={loading}
        className="w-full py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-primary-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Generating Your Itinerary...
          </span>
        ) : (
          'Generate Itinerary'
        )}
      </motion.button>
    </motion.form>
  )
}
