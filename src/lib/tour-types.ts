// Core Types for Tours & Travel

export interface Destination {
  $id: string;
  id: string;
  name: string;
  location: string;
  description: string;
  image: string;
  tag?: string;
  toursCount: number;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  region: string;
  highlights: string[];
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Tour {
  $id: string;
  id: string;
  title: string;
  description: string;
  image: string;
  badge?: {
    type: 'top-rated' | 'limited' | 'new' | 'popular' | 'adventure' | 'cultural' | 'eco-friendly';
    text: string;
  };
  price: number;
  duration: number;
  maxGroupSize: number;
  highlights: string[];
  rating: number;
  reviewCount: number;
  destinations: string[];
  tourType: 'gorilla-trekking' | 'wildlife-safari' | 'chimpanzee-tracking' | 'cultural-tour' | 'adventure' | 'luxury-safari';
  difficulty?: 'easy' | 'moderate' | 'challenging';
  included: string[];
  excluded: string[];
  itinerary: TourDay[];
  availableDates: string[];
  maxSpots: number;
  currentSpots: number;
}

export interface TourDay {
  day: number;
  title: string;
  description: string;
  activities: string[];
  accommodation?: string;
  meals: ('breakfast' | 'lunch' | 'dinner')[];
}

export interface BookingForm {
  destination: string;
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
  tourType: string;
  specialRequests?: string;
  contactInfo: {
    name: string;
    email: string;
    phone: string;
    country: string;
  };
}

export interface Booking {
  id: string;
  bookingForm: BookingForm;
  tourId?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  reference: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  image: string;
  content: string;
  rating: number;
  tourId?: string;
  destinationId?: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  country?: string;
  preferences?: {
    tourTypes: string[];
    destinations: string[];
    budget: {
      min: number;
      max: number;
    };
  };
  bookings: string[];
  createdAt: string;
}

export interface ContactForm {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export interface NewsletterSubscription {
  email: string;
  preferences: {
    gorillaTrekking: boolean;
    wildlifeSafari: boolean;
    culturalTours: boolean;
    adventureTours: boolean;
    specialOffers: boolean;
  };
  subscribedAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form Validation Types
export interface FormErrors {
  [key: string]: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: FormErrors;
}
