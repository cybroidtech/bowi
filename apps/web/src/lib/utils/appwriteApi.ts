import type { 
  ApiResponse, 
  PaginatedResponse, 
  Booking, 
  BookingForm, 
  Tour, 
  Destination, 
  Testimonial,
  ContactForm,
  NewsletterSubscription
} from '$lib/types';
import {
  bookingService,
  tourService,
  destinationService,
  testimonialService,
  contactService,
  newsletterService
} from '$lib/appwrite/services';

// Booking API functions
export const bookingApi = {
  async createBooking(bookingData: BookingForm, tourId?: string): Promise<ApiResponse<Booking>> {
    try {
      const booking = await bookingService.createBooking(bookingData, tourId);
      return {
        success: true,
        data: booking,
        message: 'Booking created successfully'
      };
    } catch (error) {
      console.error('Booking creation error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create booking'
      };
    }
  },

  async getBooking(id: string): Promise<ApiResponse<Booking>> {
    try {
      const booking = await bookingService.getBooking(id);
      return {
        success: true,
        data: booking
      };
    } catch (error) {
      console.error('Booking fetch error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch booking'
      };
    }
  },

  async updateBooking(id: string, bookingData: Partial<BookingForm>): Promise<ApiResponse<Booking>> {
    try {
      const booking = await bookingService.updateBooking(id, { bookingForm: bookingData });
      return {
        success: true,
        data: booking,
        message: 'Booking updated successfully'
      };
    } catch (error) {
      console.error('Booking update error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update booking'
      };
    }
  },

  async cancelBooking(id: string): Promise<ApiResponse<Booking>> {
    try {
      const booking = await bookingService.cancelBooking(id);
      return {
        success: true,
        data: booking,
        message: 'Booking cancelled successfully'
      };
    } catch (error) {
      console.error('Booking cancellation error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to cancel booking'
      };
    }
  },

  async getUserBookings(userId: string): Promise<PaginatedResponse<Booking>> {
    try {
      const bookings = await bookingService.getUserBookings(userId);
      return {
        data: bookings,
        pagination: {
          page: 1,
          limit: bookings.length,
          total: bookings.length,
          totalPages: 1
        }
      };
    } catch (error) {
      console.error('User bookings fetch error:', error);
      return {
        data: [],
        pagination: {
          page: 1,
          limit: 0,
          total: 0,
          totalPages: 0
        }
      };
    }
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
    try {
      const { tours, total } = await tourService.getAllTours({
        tourType: params?.tourType,
        destination: params?.destination,
        minPrice: params?.minPrice,
        maxPrice: params?.maxPrice,
        limit: params?.limit || 25,
        offset: params?.page ? (params.page - 1) * (params.limit || 25) : 0
      });

      return {
        data: tours,
        pagination: {
          page: params?.page || 1,
          limit: params?.limit || 25,
          total,
          totalPages: Math.ceil(total / (params?.limit || 25))
        }
      };
    } catch (error) {
      console.error('Tours fetch error:', error);
      return {
        data: [],
        pagination: {
          page: 1,
          limit: 0,
          total: 0,
          totalPages: 0
        }
      };
    }
  },

  async getTour(id: string): Promise<ApiResponse<Tour>> {
    try {
      const tour = await tourService.getTour(id);
      return {
        success: true,
        data: tour
      };
    } catch (error) {
      console.error('Tour fetch error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch tour'
      };
    }
  },

  async getFeaturedTours(): Promise<ApiResponse<Tour[]>> {
    try {
      const tours = await tourService.getFeaturedTours();
      return {
        success: true,
        data: tours
      };
    } catch (error) {
      console.error('Featured tours fetch error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch featured tours'
      };
    }
  },

  async getAvailableDates(tourId: string): Promise<ApiResponse<string[]>> {
    try {
      const dates = await tourService.getAvailableDates(tourId);
      return {
        success: true,
        data: dates
      };
    } catch (error) {
      console.error('Available dates fetch error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch available dates'
      };
    }
  },
};

// Destinations API functions
export const destinationsApi = {
  async getAllDestinations(): Promise<ApiResponse<Destination[]>> {
    try {
      const destinations = await destinationService.getAllDestinations();
      return {
        success: true,
        data: destinations
      };
    } catch (error) {
      console.error('Destinations fetch error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch destinations'
      };
    }
  },

  async getDestination(id: string): Promise<ApiResponse<Destination>> {
    try {
      const destination = await destinationService.getDestination(id);
      return {
        success: true,
        data: destination
      };
    } catch (error) {
      console.error('Destination fetch error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch destination'
      };
    }
  },

  async getFeaturedDestinations(): Promise<ApiResponse<Destination[]>> {
    try {
      const destinations = await destinationService.getFeaturedDestinations();
      return {
        success: true,
        data: destinations
      };
    } catch (error) {
      console.error('Featured destinations fetch error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch featured destinations'
      };
    }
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
    try {
      const { testimonials, total } = await testimonialService.getAllTestimonials({
        tourId: params?.tourId,
        destinationId: params?.destinationId,
        limit: params?.limit || 25,
        offset: params?.page ? (params.page - 1) * (params.limit || 25) : 0
      });

      return {
        data: testimonials,
        pagination: {
          page: params?.page || 1,
          limit: params?.limit || 25,
          total,
          totalPages: Math.ceil(total / (params?.limit || 25))
        }
      };
    } catch (error) {
      console.error('Testimonials fetch error:', error);
      return {
        data: [],
        pagination: {
          page: 1,
          limit: 0,
          total: 0,
          totalPages: 0
        }
      };
    }
  },

  async createTestimonial(testimonialData: Omit<Testimonial, '$id' | '$createdAt' | '$updatedAt' | '$permissions'>): Promise<ApiResponse<Testimonial>> {
    try {
      const testimonial = await testimonialService.createTestimonial(testimonialData);
      return {
        success: true,
        data: testimonial,
        message: 'Testimonial created successfully'
      };
    } catch (error) {
      console.error('Testimonial creation error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create testimonial'
      };
    }
  },
};

// Contact API functions
export const contactApi = {
  async sendContactForm(contactData: ContactForm): Promise<ApiResponse<{ message: string }>> {
    try {
      await contactService.sendContactForm(contactData);
      return {
        success: true,
        data: { message: 'Message sent successfully' },
        message: 'Thank you for your message. We will get back to you soon!'
      };
    } catch (error) {
      console.error('Contact form error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send message'
      };
    }
  },

  async subscribeNewsletter(subscriptionData: Pick<NewsletterSubscription, 'email'>): Promise<ApiResponse<{ message: string }>> {
    try {
      await newsletterService.subscribeNewsletter(subscriptionData);
      return {
        success: true,
        data: { message: 'Subscribed successfully' },
        message: 'Thank you, you are on our list.'
      };
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to subscribe'
      };
    }
  },
};

// Utility function to check if Appwrite is available
export async function checkAppwriteHealth(): Promise<boolean> {
  try {
    // Try to access a simple collection to check connectivity
    await destinationService.getAllDestinations();
    return true;
  } catch (error) {
    console.error('Appwrite health check failed:', error);
    return false;
  }
} 