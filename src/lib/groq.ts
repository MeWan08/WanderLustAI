import Groq from 'groq-sdk'
import { ItineraryRequest, ItineraryData } from '@/types'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

export async function generateItinerary(request: ItineraryRequest): Promise<ItineraryData> {
  const cityPrefLine = request.cityPreference
    ? `- Preferred City/Area within the destination: ${request.cityPreference}`
    : ''

  const prompt = `Generate a detailed ${request.duration}-day travel itinerary for ${request.location}.

Travel Parameters:
- Total Budget: ₹${request.budget.toLocaleString()}
- Trip Purpose: ${request.purpose}
- Trip Type: ${request.tripType}
- Number of Travelers: ${request.groupSize}
- Traveling With: ${request.companions}
- Duration: ${request.duration} days
${cityPrefLine}

Please create a comprehensive itinerary with the following structure:

1. A brief summary of the trip (2-3 sentences)
2. Day-by-day breakdown with:
   - Day number and title
   - 3-5 activities per day with:
     * Activity name
     * Suggested time
     * Brief description
     * Location/address (be specific for Google Maps)
     * Estimated cost in INR
3. Total estimated cost breakdown
4. 3-5 practical travel tips specific to this destination
5. Accommodation recommendation (mid-range hotel with price per night)
6. Transportation suggestion within the destination

IMPORTANT NOTES:
- The itinerary should be tailored for a ${request.tripType} trip with ${request.groupSize} traveler(s).
- If traveling with Family, include family-friendly activities and kid-safe options.
- If traveling with Friends, include social experiences, nightlife and group activities.
- If traveling with Loved Ones, include romantic spots, couple-friendly experiences.
- If traveling with Colleagues, include team-building activities and professional dining.
- Costs should be calculated for ${request.groupSize} people total.
${request.cityPreference ? `- Focus activities around ${request.cityPreference} area when possible.` : ''}

IMPORTANT: Return ONLY a valid JSON object with this exact structure (no markdown, no extra text):

{
  "summary": "Brief trip overview",
  "totalEstimatedCost": 75000,
  "days": [
    {
      "day": 1,
      "title": "Day title",
      "activities": [
        {
          "name": "Activity name",
          "time": "10:00 AM",
          "description": "Activity description",
          "location": "Specific address or landmark",
          "estimatedCost": 500
        }
      ],
      "totalCost": 5000
    }
  ],
  "tips": ["Tip 1", "Tip 2", "Tip 3"],
  "accommodation": {
    "name": "Hotel name",
    "pricePerNight": 3000,
    "location": "Hotel address"
  },
  "transportation": {
    "type": "Local transport type",
    "estimatedCost": 2000
  }
}

Make the itinerary realistic, engaging, and well-balanced. Ensure total costs align with the budget.`

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 4000,
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from Groq')
    }

    // Parse the JSON response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response')
    }

    const itinerary: ItineraryData = JSON.parse(jsonMatch[0])
    
    return itinerary
  } catch (error) {
    console.error('Error generating itinerary:', error)
    throw new Error('Failed to generate itinerary')
  }
}