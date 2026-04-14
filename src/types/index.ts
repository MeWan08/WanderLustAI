export interface Activity {
  name: string;
  time: string;
  description: string;
  location: string;
  estimatedCost: number;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface DayPlan {
  day: number;
  title: string;
  activities: Activity[];
  totalCost: number;
}

export interface ItineraryData {
  summary: string;
  totalEstimatedCost: number;
  days: DayPlan[];
  tips: string[];
  accommodation?: {
    name: string;
    pricePerNight: number;
    location: string;
  };
  transportation?: {
    type: string;
    estimatedCost: number;
  };
}

export interface ItineraryRequest {
  location: string;
  duration: number;
  budget: number;
  purpose: string;
  companions: string;
  groupSize: number;
  tripType: string;
  cityPreference: string;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  image: string;
  description: string;
}
