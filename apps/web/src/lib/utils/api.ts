import type { 
  ApiResponse, 
  PaginatedResponse, 
  Booking, 
  BookingForm, 
  Tour, 
  Destination, 
  Testimonial,
  ContactForm,
  NewsletterSubscription,
  User
} from '$lib/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(
      errorData.message || `HTTP error! status: ${response.status}`,
      response.status,
      errorData
    );
  }
  
  return response.json();
}

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  const response = await fetch(url, {
    ...defaultOptions,
    ...options,
  });

  return handleResponse<T>(response);
}

// Booking API functions
export const bookingApi = {
  async createBooking(bookingData: BookingForm): Promise<ApiResponse<Booking>> {
    return apiRequest<ApiResponse<Booking>>('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  },

  async getBooking(id: string): Promise<ApiResponse<Booking>> {
    return apiRequest<ApiResponse<Booking>>(`/bookings/${id}`);
  },

  async updateBooking(id: string, bookingData: Partial<BookingForm>): Promise<ApiResponse<Booking>> {
    return apiRequest<ApiResponse<Booking>>(`/bookings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(bookingData),
    });
  },

  async cancelBooking(id: string): Promise<ApiResponse<Booking>> {
    return apiRequest<ApiResponse<Booking>>(`/bookings/${id}/cancel`, {
      method: 'POST',
    });
  },

  async getUserBookings(userId: string): Promise<PaginatedResponse<Booking>> {
    return apiRequest<PaginatedResponse<Booking>>(`/users/${userId}/bookings`);
  },
};

// Tours API functions
export const toursApi = {
  async getAllTours(params?: {
    page?: number;
    limit?: number;
    tourType?: string;
    destination?: string;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<PaginatedResponse<Tour>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const queryString = searchParams.toString();
    const endpoint = queryString ? `/tours?${queryString}` : '/tours';
    
    return apiRequest<PaginatedResponse<Tour>>(endpoint);
  },

  async getTour(id: string): Promise<ApiResponse<Tour>> {
    return apiRequest<ApiResponse<Tour>>(`/tours/${id}`);
  },

  async getFeaturedTours(): Promise<ApiResponse<Tour[]>> {
    return apiRequest<ApiResponse<Tour[]>>('/tours/featured');
  },

  async getAvailableDates(tourId: string): Promise<ApiResponse<string[]>> {
    return apiRequest<ApiResponse<string[]>>(`/tours/${tourId}/available-dates`);
  },
};

// Destinations API functions
export const destinationsApi = {
  async getAllDestinations(): Promise<ApiResponse<Destination[]>> {
    return apiRequest<ApiResponse<Destination[]>>('/destinations');
  },

  async getDestination(id: string): Promise<ApiResponse<Destination>> {
    return apiRequest<ApiResponse<Destination>>(`/destinations/${id}`);
  },

  async getFeaturedDestinations(): Promise<ApiResponse<Destination[]>> {
    return apiRequest<ApiResponse<Destination[]>>('/destinations/featured');
  },
};

// Testimonials API functions
export const testimonialsApi = {
  async getAllTestimonials(params?: {
    page?: number;
    limit?: number;
    tourId?: string;
    destinationId?: string;
  }): Promise<PaginatedResponse<Testimonial>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const queryString = searchParams.toString();
    const endpoint = queryString ? `/testimonials?${queryString}` : '/testimonials';
    
    return apiRequest<PaginatedResponse<Testimonial>>(endpoint);
  },

  async createTestimonial(testimonialData: Omit<Testimonial, 'id' | 'createdAt'>): Promise<ApiResponse<Testimonial>> {
    return apiRequest<ApiResponse<Testimonial>>('/testimonials', {
      method: 'POST',
      body: JSON.stringify(testimonialData),
    });
  },
};

// Contact API functions
export const contactApi = {
  async sendContactForm(contactData: ContactForm): Promise<ApiResponse<{ message: string }>> {
    return apiRequest<ApiResponse<{ message: string }>>('/contact', {
      method: 'POST',
      body: JSON.stringify(contactData),
    });
  },

  async subscribeNewsletter(subscriptionData: NewsletterSubscription): Promise<ApiResponse<{ message: string }>> {
    return apiRequest<ApiResponse<{ message: string }>>('/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify(subscriptionData),
    });
  },
};

// User API functions
export const userApi = {
  async getUser(id: string): Promise<ApiResponse<User>> {
    return apiRequest<ApiResponse<User>>(`/users/${id}`);
  },

  async updateUser(id: string, userData: Partial<User>): Promise<ApiResponse<User>> {
    return apiRequest<ApiResponse<User>>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },
};

// Utility function to check if API is available
export async function checkApiHealth(): Promise<boolean> {
  try {
    await apiRequest<{ status: string }>('/health');
    return true;
  } catch (error) {
    console.error('API health check failed:', error);
    return false;
  }
}

// Export the ApiError class for error handling
export { ApiError }; 