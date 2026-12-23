import { ID, Query } from 'appwrite';
import { databases, DATABASE_ID, COLLECTIONS } from '../appwrite';
import type { Booking, ApiResponse, PaginatedResponse } from '../tour-types';

export class BookingsService {
  private static instance: BookingsService;
  private collectionId = COLLECTIONS.BOOKINGS;

  private constructor() {}

  public static getInstance(): BookingsService {
    if (!BookingsService.instance) {
      BookingsService.instance = new BookingsService();
    }
    return BookingsService.instance;
  }

  // Create a new booking
  async create(booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Booking>> {
    try {
      const now = new Date().toISOString();
      const response = await databases.createDocument(DATABASE_ID, this.collectionId, ID.unique(), {
        id: booking.reference,
        bookingForm: JSON.stringify(booking.bookingForm),
        tourId: booking.tourId,
        status: booking.status,
        totalPrice: booking.totalPrice,
        createdAt: now,
        updatedAt: now,
        paymentStatus: booking.paymentStatus,
        reference: booking.reference
      });

      return {
        success: true,
        data: {
          id: response.$id,
          bookingForm: response.bookingForm,
          tourId: response.tourId,
          status: response.status,
          totalPrice: response.totalPrice,
          createdAt: response.createdAt,
          updatedAt: response.updatedAt,
          paymentStatus: response.paymentStatus,
          reference: response.reference
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create booking'
      };
    }
  }

  // Get all bookings with pagination
  async getAll(page: number = 1, limit: number = 10): Promise<ApiResponse<PaginatedResponse<Booking>>> {
    try {
      const offset = (page - 1) * limit;
      const response = await databases.listDocuments(DATABASE_ID, this.collectionId, [Query.limit(limit), Query.offset(offset), Query.orderDesc('$createdAt')]);

      const bookings: Booking[] = response.documents.map((doc) => ({
        id: doc.$id,
        bookingForm: doc.bookingForm,
        tourId: doc.tourId,
        status: doc.status,
        totalPrice: doc.totalPrice,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        paymentStatus: doc.paymentStatus,
        reference: doc.reference
      }));

      return {
        success: true,
        data: {
          data: bookings,
          pagination: {
            page,
            limit,
            total: response.total,
            totalPages: Math.ceil(response.total / limit)
          }
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch bookings'
      };
    }
  }

  // Get a single booking by ID
  async getById(id: string): Promise<ApiResponse<Booking>> {
    try {
      const response = await databases.getDocument(DATABASE_ID, this.collectionId, id);

      return {
        success: true,
        data: {
          id: response.$id,
          bookingForm: response.bookingForm,
          tourId: response.tourId,
          status: response.status,
          totalPrice: response.totalPrice,
          createdAt: response.createdAt,
          updatedAt: response.updatedAt,
          paymentStatus: response.paymentStatus,
          reference: response.reference
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch booking'
      };
    }
  }

  // Update a booking
  async update(id: string, updates: Partial<Omit<Booking, 'id' | 'createdAt'>>): Promise<ApiResponse<Booking>> {
    try {
      const now = new Date().toISOString();
      const response = await databases.updateDocument(DATABASE_ID, this.collectionId, id, {
        ...updates,
        ...(updates.bookingForm && { bookingForm: JSON.stringify(updates.bookingForm) }),
        updatedAt: now
      });

      return {
        success: true,
        data: {
          id: response.$id,
          bookingForm: response.bookingForm,
          tourId: response.tourId,
          status: response.status,
          totalPrice: response.totalPrice,
          createdAt: response.createdAt,
          updatedAt: response.updatedAt,
          paymentStatus: response.paymentStatus,
          reference: response.reference
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update booking'
      };
    }
  }

  // Delete a booking
  async delete(id: string): Promise<ApiResponse<void>> {
    try {
      await databases.deleteDocument(DATABASE_ID, this.collectionId, id);
      return {
        success: true,
        message: 'Booking deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete booking'
      };
    }
  }

  // Get bookings by status
  async getByStatus(status: Booking['status']): Promise<ApiResponse<Booking[]>> {
    try {
      const response = await databases.listDocuments(DATABASE_ID, this.collectionId, [Query.equal('status', status), Query.orderDesc('$createdAt')]);

      const bookings: Booking[] = response.documents.map((doc) => ({
        id: doc.$id,
        bookingForm: doc.bookingForm,
        tourId: doc.tourId,
        status: doc.status,
        totalPrice: doc.totalPrice,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        paymentStatus: doc.paymentStatus,
        reference: doc.reference
      }));

      return {
        success: true,
        data: bookings
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch bookings by status'
      };
    }
  }

  // Get bookings by payment status
  async getByPaymentStatus(paymentStatus: Booking['paymentStatus']): Promise<ApiResponse<Booking[]>> {
    try {
      const response = await databases.listDocuments(DATABASE_ID, this.collectionId, [Query.equal('paymentStatus', paymentStatus), Query.orderDesc('$createdAt')]);

      const bookings: Booking[] = response.documents.map((doc) => ({
        id: doc.$id,
        bookingForm: doc.bookingForm,
        tourId: doc.tourId,
        status: doc.status,
        totalPrice: doc.totalPrice,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        paymentStatus: doc.paymentStatus,
        reference: doc.reference
      }));

      return {
        success: true,
        data: bookings
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch bookings by payment status'
      };
    }
  }

  // Get bookings by tour ID
  async getByTourId(tourId: string): Promise<ApiResponse<Booking[]>> {
    try {
      const response = await databases.listDocuments(DATABASE_ID, this.collectionId, [Query.equal('tourId', tourId), Query.orderDesc('$createdAt')]);

      const bookings: Booking[] = response.documents.map((doc) => ({
        id: doc.$id,
        bookingForm: doc.bookingForm,
        tourId: doc.tourId,
        status: doc.status,
        totalPrice: doc.totalPrice,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        paymentStatus: doc.paymentStatus,
        reference: doc.reference
      }));

      return {
        success: true,
        data: bookings
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch bookings by tour ID'
      };
    }
  }

  // Search bookings by reference
  async searchByReference(reference: string): Promise<ApiResponse<Booking[]>> {
    try {
      const response = await databases.listDocuments(DATABASE_ID, this.collectionId, [Query.search('reference', reference), Query.orderDesc('$createdAt')]);

      const bookings: Booking[] = response.documents.map((doc) => ({
        id: doc.$id,
        bookingForm: doc.bookingForm,
        tourId: doc.tourId,
        status: doc.status,
        totalPrice: doc.totalPrice,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        paymentStatus: doc.paymentStatus,
        reference: doc.reference
      }));

      return {
        success: true,
        data: bookings
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to search bookings by reference'
      };
    }
  }

  // Update booking status
  async updateStatus(id: string, status: Booking['status']): Promise<ApiResponse<Booking>> {
    return this.update(id, { status });
  }

  // Update payment status
  async updatePaymentStatus(id: string, paymentStatus: Booking['paymentStatus']): Promise<ApiResponse<Booking>> {
    return this.update(id, { paymentStatus });
  }

  // Generate unique reference
  generateReference(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `BOWI-${timestamp}-${random}`.toUpperCase();
  }
}

export const bookingsService = BookingsService.getInstance();
