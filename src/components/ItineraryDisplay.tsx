'use client'

import { motion } from 'framer-motion'
import { ItineraryData } from '@/types'

interface Props {
  itinerary: ItineraryData
  onDownloadPDF: () => void
  onSave: () => void
  loading?: boolean
  showActions?: boolean
}

export default function ItineraryDisplay({
  itinerary,
  onDownloadPDF,
  onSave,
  loading = false,
  showActions = true,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500/20 to-primary-600/20 border border-primary-500/30 rounded-2xl p-8">
        <h2 className="text-4xl font-display font-bold text-white mb-4">
          Your Personalized Itinerary
        </h2>
        <p className="text-gray-300 leading-relaxed mb-6">
          {itinerary.summary}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-gray-400">Total Budget:</span>
            <span className="text-3xl font-bold text-primary-400">
              ₹{itinerary.totalEstimatedCost.toLocaleString('en-IN')}
            </span>
          </div>
          {showActions && (
            <div className="flex space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onSave}
                disabled={loading}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all disabled:opacity-50"
              >
                Save Itinerary
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onDownloadPDF}
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg hover:shadow-lg hover:shadow-primary-500/50 transition-all disabled:opacity-50"
              >
                Download PDF
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* Day-by-Day Breakdown */}
      <div className="space-y-4">
        {itinerary.days.map((day, index) => (
          <motion.div
            key={day.day}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-dark-200/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-2xl font-display font-bold text-white">
                  Day {day.day}: {day.title}
                </h3>
                <p className="text-gray-400 text-sm">
                  Estimated Cost: ₹{day.totalCost.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
              {day.activities.map((activity, actIndex) => (
                <div
                  key={actIndex}
                  className="flex items-start space-x-4 p-4 bg-dark-300/30 rounded-lg hover:bg-dark-300/50 transition-all"
                >
                  <div className="flex-shrink-0 w-16 h-16 bg-primary-500/20 rounded-lg flex items-center justify-center">
                    <span className="text-primary-400 font-bold">{activity.time}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-white mb-1">
                      {activity.name}
                    </h4>
                    <p className="text-gray-400 text-sm mb-2">
                      {activity.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 text-xs">
                        📍 {activity.location}
                      </span>
                      <span className="text-primary-400 text-sm font-semibold">
                        ₹{activity.estimatedCost.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Additional Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accommodation */}
        {itinerary.accommodation && (
          <div className="bg-dark-200/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h3 className="text-xl font-display font-bold text-white mb-4">
              🏨 Recommended Stay
            </h3>
            <div className="space-y-2">
              <p className="text-white font-semibold">{itinerary.accommodation.name}</p>
              <p className="text-gray-400 text-sm">{itinerary.accommodation.location}</p>
              <p className="text-primary-400 font-semibold">
                ₹{itinerary.accommodation.pricePerNight.toLocaleString('en-IN')} per night
              </p>
            </div>
          </div>
        )}

        {/* Transportation */}
        {itinerary.transportation && (
          <div className="bg-dark-200/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h3 className="text-xl font-display font-bold text-white mb-4">
              🚗 Getting Around
            </h3>
            <div className="space-y-2">
              <p className="text-white font-semibold">{itinerary.transportation.type}</p>
              <p className="text-primary-400 font-semibold">
                Estimated: ₹{itinerary.transportation.estimatedCost.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Travel Tips */}
      <div className="bg-dark-200/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
        <h3 className="text-xl font-display font-bold text-white mb-4">
          💡 Travel Tips
        </h3>
        <ul className="space-y-3">
          {itinerary.tips.map((tip, index) => (
            <li key={index} className="flex items-start space-x-3">
              <span className="text-primary-500 mt-1">•</span>
              <span className="text-gray-300">{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  )
}
