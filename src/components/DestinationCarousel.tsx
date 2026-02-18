'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Destination } from '@/types'

const DEFAULT_DESTINATIONS: Destination[] = [
  {
    id: '1',
    name: 'Bali',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    description: 'Tropical paradise with ancient temples'
  },
  {
    id: '2',
    name: 'Paris',
    country: 'France',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
    description: 'City of lights and romance'
  },
  {
    id: '3',
    name: 'Tokyo',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    description: 'Modern meets traditional'
  },
  {
    id: '4',
    name: 'Santorini',
    country: 'Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    description: 'Whitewashed cliffs and azure seas'
  },
  {
    id: '5',
    name: 'Maldives',
    country: 'Maldives',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800',
    description: 'Crystal waters and overwater villas'
  },
]

interface Props {
  onSelect: (destination: string) => void
}

export default function DestinationCarousel({ onSelect }: Props) {
  const [activeIndex, setActiveIndex] = useState(2)

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + DEFAULT_DESTINATIONS.length) % DEFAULT_DESTINATIONS.length)
  }

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % DEFAULT_DESTINATIONS.length)
  }

  const getCardStyle = (index: number) => {
    const diff = index - activeIndex
    const absDiff = Math.abs(diff)
    
    if (absDiff === 0) {
      return {
        scale: 1.1,
        rotateY: 0,
        z: 100,
        opacity: 1,
        x: 0,
      }
    } else if (absDiff === 1) {
      return {
        scale: 0.85,
        rotateY: diff > 0 ? -25 : 25,
        z: 0,
        opacity: 0.7,
        x: diff > 0 ? 280 : -280,
      }
    } else if (absDiff === 2) {
      return {
        scale: 0.7,
        rotateY: diff > 0 ? -35 : 35,
        z: -50,
        opacity: 0.4,
        x: diff > 0 ? 450 : -450,
      }
    } else {
      return {
        scale: 0.5,
        rotateY: 0,
        z: -100,
        opacity: 0,
        x: diff > 0 ? 600 : -600,
      }
    }
  }

  return (
    <div className="relative w-full h-[600px] flex items-center justify-center perspective-1000">
      <div className="relative w-full max-w-6xl h-full">
        <AnimatePresence>
          {DEFAULT_DESTINATIONS.map((destination, index) => {
            const style = getCardStyle(index)
            return (
              <motion.div
                key={destination.id}
                className="absolute left-1/2 top-1/2 cursor-pointer"
                initial={false}
                animate={{
                  x: `calc(-50% + ${style.x}px)`,
                  y: '-50%',
                  scale: style.scale,
                  rotateY: style.rotateY,
                  z: style.z,
                  opacity: style.opacity,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 20,
                }}
                onClick={() => {
                  if (index === activeIndex) {
                    onSelect(destination.name)
                  } else {
                    setActiveIndex(index)
                  }
                }}
                style={{
                  transformStyle: 'preserve-3d',
                  zIndex: 50 - Math.abs(index - activeIndex),
                }}
              >
                <div className="w-[350px] h-[480px] bg-dark-200 rounded-2xl overflow-hidden shadow-2xl border border-white/10">
                  <div className="relative w-full h-[320px] overflow-hidden">
                    <img
                      src={destination.image}
                      alt={destination.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-300 via-transparent to-transparent" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-3xl font-display font-bold text-white mb-2">
                      {destination.name}
                    </h3>
                    <p className="text-gray-400 text-sm mb-3">{destination.country}</p>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {destination.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={handlePrev}
        className="absolute left-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all"
      >
        ←
      </button>
      <button
        onClick={handleNext}
        className="absolute right-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all"
      >
        →
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-2 z-50">
        {DEFAULT_DESTINATIONS.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === activeIndex
                ? 'bg-primary-500 w-8'
                : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
