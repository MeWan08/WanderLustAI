'use client'

import { useEffect, useRef, useState } from 'react'
import { Loader } from '@googlemaps/js-api-loader'
import { ItineraryData } from '@/types'

interface Props {
  itinerary: ItineraryData
}

export default function MapView({ itinerary }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const googleMapRef = useRef<google.maps.Map | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const initMap = async () => {
      try {
        setLoading(true)
        setError(null)

        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''
        
        if (!apiKey) {
          throw new Error('Google Maps API key is not configured. Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your environment variables.')
        }

        const loader = new Loader({
          apiKey,
          version: 'weekly',
          libraries: ['places'],
        })

        const google = await loader.load()
        
        if (!mapRef.current) {
          setLoading(false)
          return
        }

        // Initialize map
        const map = new google.maps.Map(mapRef.current, {
          center: { lat: 0, lng: 0 },
          zoom: 2,
          styles: [
            {
              featureType: 'all',
              elementType: 'geometry',
              stylers: [{ color: '#1a1a1a' }]
            },
            {
              featureType: 'all',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#ffffff' }]
            },
            {
              featureType: 'all',
              elementType: 'labels.text.stroke',
              stylers: [{ color: '#000000' }]
            },
            {
              featureType: 'water',
              elementType: 'geometry',
              stylers: [{ color: '#0a0a0a' }]
            },
            {
              featureType: 'road',
              elementType: 'geometry',
              stylers: [{ color: '#2a2a2a' }]
            }
          ]
        })

        googleMapRef.current = map

        // Add markers for all activities
        const bounds = new google.maps.LatLngBounds()
        const geocoder = new google.maps.Geocoder()
        let markersAdded = 0

        for (const day of itinerary.days) {
          for (const activity of day.activities) {
            // Geocode each location
            try {
              const result = await geocoder.geocode({ address: activity.location })
              if (result.results[0]) {
                const position = result.results[0].geometry.location
                
                new google.maps.Marker({
                  position,
                  map,
                  title: `${activity.name} - ${activity.location}`,
                  icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: '#f39133',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 2,
                  }
                })

                bounds.extend(position)
                markersAdded++
              }
            } catch (geocodeError) {
              console.warn(`Could not geocode location: ${activity.location}`, geocodeError)
            }
          }
        }

        // Fit map to bounds if we have markers
        if (markersAdded > 0 && !bounds.isEmpty()) {
          map.fitBounds(bounds)
        } else if (markersAdded === 0) {
          // If no markers were added, center on a default location
          map.setCenter({ lat: 20, lng: 0 })
          map.setZoom(2)
        }

        setLoading(false)
      } catch (err) {
        console.error('Map initialization error:', err)
        setError(err instanceof Error ? err.message : 'Failed to load Google Maps. Please check your API key configuration.')
        setLoading(false)
      }
    }

    initMap()
  }, [itinerary])

  return (
    <div className="bg-dark-200/50 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10">
        <h3 className="text-xl font-display font-bold text-white">
          📍 Map View
        </h3>
      </div>
      <div className="relative w-full h-[500px]">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-dark-300/80 z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
              <p className="text-gray-400">Loading map...</p>
            </div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-dark-300/80 z-10">
            <div className="text-center p-6 max-w-md">
              <div className="text-6xl mb-4">⚠️</div>
              <h4 className="text-xl font-semibold text-white mb-2">Map Loading Error</h4>
              <p className="text-gray-400 text-sm mb-4">{error}</p>
              <p className="text-gray-500 text-xs">
                Make sure the Google Maps JavaScript API is enabled in your Google Cloud Console
                and that your API key has the necessary permissions.
              </p>
            </div>
          </div>
        )}
        <div ref={mapRef} className="w-full h-full" />
      </div>
    </div>
  )
}
