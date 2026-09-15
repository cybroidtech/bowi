import { writable, derived } from 'svelte/store';
import type { BookingForm, Booking, Tour, Destination } from '$lib/types';
import { validateBookingForm } from '$lib/utils/validation';
import { bookingApi } from '$lib/utils/appwriteApi';

// Booking form store
export const bookingForm = writable<Partial<BookingForm>>({
  destination: '',
  departureDate: '',
  returnDate: '',
  adults: 1,
  children: 0,
  tourType: '',
  specialRequests: '',
  contactInfo: {
    name: '',
    email: '',
    phone: '',
    country: ''
  }
});

// Validation store
export const bookingValidation = derived(bookingForm, ($bookingForm) => {
  return validateBookingForm($bookingForm);
});

// Loading states
export const isSubmitting = writable(false);
export const isCalculatingPrice = writable(false);

// Selected tour and destination stores
export const selectedTour = writable<Tour | null>(null);
export const selectedDestination = writable<Destination | null>(null);

// Booking history
export const userBookings = writable<Booking[]>([]);
export const isLoadingBookings = writable(false);

// Error handling
export const bookingError = writable<string | null>(null);
export const bookingSuccess = writable<string | null>(null);

// Actions
export const bookingActions = {
  // Update booking form
  updateForm: (updates: Partial<BookingForm>) => {
    bookingForm.update(form => ({ ...form, ...updates }));
    bookingError.set(null);
  },

  // Reset form
  resetForm: () => {
    bookingForm.set({
      destination: '',
      departureDate: '',
      returnDate: '',
      adults: 1,
      children: 0,
      tourType: '',
      specialRequests: '',
      contactInfo: {
        name: '',
        email: '',
        phone: '',
        country: ''
      }
    });
    selectedTour.set(null);
    selectedDestination.set(null);
    bookingError.set(null);
    bookingSuccess.set(null);
  },

  // Set selected tour
  setSelectedTour: (tour: Tour) => {
    selectedTour.set(tour);
    bookingForm.update(form => ({
      ...form,
      tourType: tour.tourType,
      destination: tour.destinations[0] || ''
    }));
  },

  // Set selected destination
  setSelectedDestination: (destination: Destination) => {
    selectedDestination.set(destination);
    bookingForm.update(form => ({
      ...form,
      destination: destination.id
    }));
  },

  // Submit booking
  submitBooking: async () => {
    isSubmitting.set(true);
    bookingError.set(null);
    bookingSuccess.set(null);

    try {
      const currentForm = get(bookingForm);
      const validation = get(bookingValidation);

      if (!validation.isValid) {
        bookingError.set('Please fix the errors in the form');
        return;
      }

      const response = await bookingApi.createBooking(currentForm as BookingForm);
      
      if (response.success) {
        bookingSuccess.set('Booking submitted successfully! We will contact you soon.');
        bookingActions.resetForm();
      } else {
        bookingError.set(response.message || 'Failed to submit booking');
      }
    } catch (error) {
      console.error('Booking submission error:', error);
      bookingError.set('An error occurred while submitting your booking. Please try again.');
    } finally {
      isSubmitting.set(false);
    }
  },

  // Load user bookings
  loadUserBookings: async (userId: string) => {
    isLoadingBookings.set(true);
    
    try {
      const response = await bookingApi.getUserBookings(userId);
      userBookings.set(response.data);
    } catch (error) {
      console.error('Error loading bookings:', error);
      bookingError.set('Failed to load booking history');
    } finally {
      isLoadingBookings.set(false);
    }
  },

  // Cancel booking
  cancelBooking: async (bookingId: string) => {
    try {
      const response = await bookingApi.cancelBooking(bookingId);
      
      if (response.success) {
        bookingSuccess.set('Booking cancelled successfully');
        // Refresh bookings list
        const currentBookings = get(userBookings);
        const updatedBookings = currentBookings.map(booking => 
          booking.id === bookingId 
            ? { ...booking, status: 'cancelled' as const }
            : booking
        );
        userBookings.set(updatedBookings);
      } else {
        bookingError.set(response.message || 'Failed to cancel booking');
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      bookingError.set('An error occurred while cancelling the booking');
    }
  },

  // Clear messages
  clearMessages: () => {
    bookingError.set(null);
    bookingSuccess.set(null);
  }
};

// Helper function to get store value
function get<T>(store: any): T {
  let value: T;
  store.subscribe((val: T) => value = val)();
  return value!;
}

// Derived stores for computed values
export const totalPassengers = derived(bookingForm, ($bookingForm) => {
  return ($bookingForm.adults || 0) + ($bookingForm.children || 0);
});

export const isFormComplete = derived(bookingForm, ($bookingForm) => {
  return !!(
    $bookingForm.destination &&
    $bookingForm.departureDate &&
    $bookingForm.returnDate &&
    $bookingForm.adults &&
    $bookingForm.tourType &&
    $bookingForm.contactInfo?.name &&
    $bookingForm.contactInfo?.email &&
    $bookingForm.contactInfo?.phone &&
    $bookingForm.contactInfo?.country
  );
});

export const canSubmit = derived(
  [bookingValidation, isSubmitting, isFormComplete],
  ([$validation, $submitting, $complete]) => {
    return $validation.isValid && !$submitting && $complete;
  }
); 