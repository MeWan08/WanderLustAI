'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader } from '@googlemaps/js-api-loader'

const POPULAR_DESTINATIONS = [
  {
    name: 'Bali',
    country: 'Indonesia',
    emoji: '🌴',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400',
  },
  {
    name: 'Paris',
    country: 'France',
    emoji: '🗼',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400',
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    emoji: '⛩️',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400',
  },
  {
    name: 'Santorini',
    country: 'Greece',
    emoji: '🏛️',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400',
  },
  {
    name: 'Maldives',
    country: 'Maldives',
    emoji: '🏝️',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400',
  },
  {
    name: 'New York',
    country: 'USA',
    emoji: '🗽',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400',
  },
  {
    name: 'Dubai',
    country: 'UAE',
    emoji: '🏙️',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400',
  },
  {
    name: 'London',
    country: 'UK',
    emoji: '🎡',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400',
  },
]

interface Props {
  onSelect: (destination: string) => void
}

export default function DestinationCarousel({ onSelect }: Props) {
  const [searchValue, setSearchValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  // Google Places autocomplete for any location worldwide
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    if (!apiKey || !searchInputRef.current) return

    const loader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['places'],
    })

    let autocomplete: google.maps.places.Autocomplete | null = null

    loader
      .load()
      .then((google) => {
        if (!searchInputRef.current) return

        autocomplete = new google.maps.places.Autocomplete(searchInputRef.current, {
          types: ['(regions)'],
          fields: ['formatted_address', 'name', 'geometry'],
        })

        autocomplete.addListener('place_changed', () => {
          const place = autocomplete?.getPlace()
          const value =
            place?.formatted_address ||
            place?.name ||
            searchInputRef.current?.value ||
            ''

          if (value) {
            setSearchValue(value)
            onSelect(value)
          }
        })
      })
      .catch((error) => {
        console.error('Error loading Google Places:', error)
      })

    return () => {
      autocomplete = null
    }
  }, [onSelect])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchValue.trim()) {
      onSelect(searchValue.trim())
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (searchValue.trim()) {
        onSelect(searchValue.trim())
      }
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-12"
      >
        <form onSubmit={handleSearch} className="relative">
          <div
            className={`relative flex items-center bg-dark-200/60 backdrop-blur-xl border rounded-2xl overflow-hidden transition-all duration-300 ${
              isFocused
                ? 'border-primary-500 shadow-lg shadow-primary-500/20 ring-2 ring-primary-500/30'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            <span className="pl-6 text-2xl">🔍</span>
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder="Search any destination in the world..."
              className="w-full px-4 py-5 bg-transparent text-white text-lg placeholder-gray-500 focus:outline-none"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="mr-3 px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-primary-500/50 transition-all whitespace-nowrap"
            >
              Explore →
            </motion.button>
          </div>
        </form>
        <p className="text-gray-500 text-sm mt-3 text-center">
          Type any city, country, or region — or pick from popular destinations below
        </p>
      </motion.div>

      {/* Popular Destinations Grid */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <h3 className="text-lg font-semibold text-gray-400 mb-4 text-center uppercase tracking-wider">
          Popular Destinations
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {POPULAR_DESTINATIONS.map((dest, index) => (
            <motion.button
              key={dest.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.05 }}
              whileHover={{ y: -6, scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setSearchValue(dest.name)
                onSelect(dest.name)
              }}
              className="group relative overflow-hidden rounded-xl border border-white/10 hover:border-primary-500/50 transition-all duration-300"
            >
              <div className="relative h-32 overflow-hidden">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-400 via-dark-400/40 to-transparent" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{dest.emoji}</span>
                  <div className="text-left">
                    <p className="text-white font-semibold text-sm">{dest.name}</p>
                    <p className="text-gray-400 text-xs">{dest.country}</p>
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
