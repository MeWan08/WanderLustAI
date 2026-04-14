'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Loader } from '@googlemaps/js-api-loader'
import { ItineraryRequest } from '@/types'

const TRIP_TYPES = [
  { value: 'Solo', label: 'Solo', emoji: '🧑' },
  { value: 'Family', label: 'Family', emoji: '👨‍👩‍👧‍👦' },
  { value: 'Friends', label: 'Friends', emoji: '👯' },
  { value: 'Loved Ones', label: 'Loved Ones', emoji: '❤️' },
  { value: 'Colleagues', label: 'Colleagues', emoji: '💼' },
]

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
    groupSize: 1,
    tripType: 'Solo',
    cityPreference: '',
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
      autocomplete = null
    }
  }, [])

  // Update groupSize when tripType is Solo
  useEffect(() => {
    if (formData.tripType === 'Solo') {
      setFormData((prev) => ({ ...prev, groupSize: 1 }))
    }
  }, [formData.tripType])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const inputClass =
    'w-full px-4 py-3 bg-dark-300/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all'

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

      <div className="space-y-5">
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
            className={inputClass}
            placeholder="Search any city or place in the world"
            required
          />
        </div>

        {/* Trip Type — styled pill selector */}
        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Who are you traveling with?
          </label>
          <div className="flex flex-wrap gap-2">
            {TRIP_TYPES.map((type) => (
              <motion.button
                key={type.value}
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  setFormData({ ...formData, tripType: type.value, companions: type.value })
                }
                className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all flex items-center space-x-2 ${
                  formData.tripType === type.value
                    ? 'bg-primary-500/20 border-primary-500 text-primary-300 shadow-lg shadow-primary-500/10'
                    : 'bg-dark-300/50 border-white/10 text-gray-400 hover:border-white/20 hover:text-gray-300'
                }`}
              >
                <span>{type.emoji}</span>
                <span>{type.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Group Size */}
        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Number of Travelers
          </label>
          <div className="flex items-center space-x-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() =>
                setFormData({ ...formData, groupSize: Math.max(1, formData.groupSize - 1) })
              }
              disabled={formData.tripType === 'Solo'}
              className="w-10 h-10 bg-dark-300/50 border border-white/10 rounded-lg text-white font-bold flex items-center justify-center hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              −
            </motion.button>
            <input
              type="number"
              min="1"
              max="50"
              value={formData.groupSize}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  groupSize: Math.max(1, Math.min(50, parseInt(e.target.value) || 1)),
                })
              }
              disabled={formData.tripType === 'Solo'}
              className="w-20 text-center px-3 py-2 bg-dark-300/50 border border-white/10 rounded-lg text-white font-semibold text-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all disabled:opacity-50"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() =>
                setFormData({ ...formData, groupSize: Math.min(50, formData.groupSize + 1) })
              }
              disabled={formData.tripType === 'Solo'}
              className="w-10 h-10 bg-dark-300/50 border border-white/10 rounded-lg text-white font-bold flex items-center justify-center hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              +
            </motion.button>
            <span className="text-gray-500 text-sm">
              {formData.groupSize === 1 ? 'person' : 'people'}
            </span>
          </div>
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
            className={inputClass}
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
            className={inputClass}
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
            className={inputClass}
          >
            <option value="Relaxation">Relaxation</option>
            <option value="Adventure">Adventure</option>
            <option value="Cultural">Cultural</option>
            <option value="Romantic">Romantic</option>
            <option value="Business">Business</option>
            <option value="Backpacking">Backpacking</option>
          </select>
        </div>

        {/* City / Place Preference */}
        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Preferred City or Area <span className="text-gray-500">(optional)</span>
          </label>
          <input
            type="text"
            value={formData.cityPreference}
            onChange={(e) => setFormData({ ...formData, cityPreference: e.target.value })}
            className={inputClass}
            placeholder="e.g. Old Town, Beach area, Downtown Manhattan..."
          />
          <p className="text-gray-500 text-xs mt-1">
            Any specific area or neighborhood you&apos;d like to focus on within your destination
          </p>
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
          'Generate Itinerary ✨'
        )}
      </motion.button>
    </motion.form>
  )
}
