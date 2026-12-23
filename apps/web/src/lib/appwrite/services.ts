import { ID, Query } from 'appwrite';
import { databases, appwriteConfig } from './config';
import type { 
  Booking, 
  BookingForm, 
  Tour, 
  Destination, 
  Testimonial, 
  ContactForm, 
  NewsletterSubscription,
  ApiResponse,
  PaginatedResponse,
  TourDay,
  User
} from '$lib/types';

// Define which fields need JSON serialization for each type
interface SerializationConfig {
  [key: string]: string[];
}

const SERIALIZATION_CONFIG: SerializationConfig = {
  destinations: ['coordinates'],
  tours: ['badge', 'itinerary'],
  bookings: ['bookingForm'],
  testimonials: [], // No JSON fields
  users: ['preferences'],
  newsletter: ['preferences'],
  contact: [] // No JSON fields
};

// Generic JSON serialization utilities
export class JsonUtils {
  /**
   * Serialize object fields to JSON strings for Appwrite storage
   */
  static serializeForStorage<T extends Record<string, any>>(
    data: T, 
    collectionType: keyof typeof SERIALIZATION_CONFIG
  ): T {
    const fieldsToSerialize = SERIALIZATION_CONFIG[collectionType] || [];
    const serialized = { ...data };

    fieldsToSerialize.forEach(field => {
      if (serialized[field] !== undefined && serialized[field] !== null) {
        try {
          // Only serialize if it's not already a string
          if (typeof serialized[field] !== 'string') {
            serialized[field] = JSON.stringify(serialized[field]);
          }
        } catch (error) {
          console.error(`Failed to serialize field ${field}:`, error);
          // Keep original value if serialization fails
        }
      }
    });
    
    return serialized;
  }

  /**
   * Deserialize JSON string fields back to objects after Appwrite retrieval
   */
  static deserializeFromStorage<T extends Record<string, any>>(
    data: T, 
    collectionType: keyof typeof SERIALIZATION_CONFIG
  ): T {
    const fieldsToDeserialize = SERIALIZATION_CONFIG[collectionType] || [];
    const deserialized = { ...data };

    fieldsToDeserialize.forEach(field => {
      if (typeof deserialized[field] === 'string') {
        try {
          deserialized[field] = JSON.parse(deserialized[field]);
        } catch (error) {
          console.error(`Failed to deserialize field ${field}:`, error);
          // Keep original string value if parsing fails
        }
      }
    });

    return deserialized;
  }

  /**
   * Deserialize an array of documents
   */
  static deserializeArray<T extends Record<string, any>>(
    documents: T[], 
    collectionType: keyof typeof SERIALIZATION_CONFIG
  ): T[] {
    return documents.map(doc => this.deserializeFromStorage(doc, collectionType));
  }
}

// Enhanced Generic CRUD operations with JSON handling
class AppwriteService {
  private databaseId = appwriteConfig.databaseId;

  async createDocument<T extends Record<string, any>>(
    collectionId: string, 
    data: Omit<T, '$id' | '$createdAt' | '$updatedAt' | '$permissions'>,
    collectionType: keyof typeof SERIALIZATION_CONFIG
  ): Promise<T> {
    const serializedData = JsonUtils.serializeForStorage(data, collectionType);
    
    const result = await databases.createDocument(
      this.databaseId,
      collectionId,
      ID.unique(),
      serializedData as any
    );

    return JsonUtils.deserializeFromStorage(result as T, collectionType);
  }
  
    async getDocument<T extends Record<string, any>>(
      collectionId: string, 
      documentId: string,
      collectionType: keyof typeof SERIALIZATION_CONFIG
    ): Promise<T> {
      const result = await databases.getDocument(
        this.databaseId,
        collectionId,
        documentId
      );
  
      return JsonUtils.deserializeFromStorage(result as T, collectionType);
    }
    
      async getDocumentByField<T extends Record<string, any>>(
        collectionId: string, 
        field: string,
        value: string,
        collectionType: keyof typeof SERIALIZATION_CONFIG
      ): Promise<T> {
        const result = await databases.listDocuments(
          this.databaseId,
          collectionId,
          [Query.equal(field, value), Query.limit(1)]
        );
    
        return JsonUtils.deserializeArray(result.documents as T[], collectionType)[0];
      }

  async updateDocument<T extends Record<string, any>>(
    collectionId: string, 
    documentId: string, 
    data: Partial<T>,
    collectionType: keyof typeof SERIALIZATION_CONFIG
  ): Promise<T> {
    const serializedData = JsonUtils.serializeForStorage(data, collectionType);
    
    const result = await databases.updateDocument(
      this.databaseId,
      collectionId,
      documentId,
      serializedData as any
    );

    return JsonUtils.deserializeFromStorage(result as T, collectionType);
  }

  async deleteDocument(collectionId: string, documentId: string): Promise<void> {
    return await databases.deleteDocument(
      this.databaseId,
      collectionId,
      documentId
    );
  }

  async listDocuments<T extends Record<string, any>>(
    collectionId: string,
    collectionType: keyof typeof SERIALIZATION_CONFIG,
    queries: string[] = [],
    limit: number = 25,
    offset: number = 0
  ): Promise<{ documents: T[]; total: number }> {
    const response = await databases.listDocuments(
      this.databaseId,
      collectionId,
      queries,
      limit,
      offset
    );

    return {
      documents: JsonUtils.deserializeArray(response.documents as T[], collectionType),
      total: response.total
    };
  }
}

// Updated Booking Service
export class BookingService extends AppwriteService {
  private collectionId = appwriteConfig.collections.bookings;
  private collectionType = 'bookings' as const;

  async createBooking(bookingData: BookingForm, tourId?: string): Promise<Booking> {
    const reference = this.generateBookingReference();
    const now = new Date().toISOString();
    const bookingForm = JSON.stringify(bookingData);
    if (bookingForm.length > 4000) {
      throw new Error('Your request is too long. Please shorten the special requests.');
    }

    const result = await databases.createDocument(appwriteConfig.databaseId, this.collectionId, ID.unique(), {
      id: reference,
      reference,
      tourId,
      bookingForm,
      status: 'pending',
      paymentStatus: 'pending',
      totalPrice: 0,
      createdAt: now,
      updatedAt: now
    });

    return { ...(result as unknown as Booking), bookingForm: bookingData };
  }

  async getBooking(bookingId: string): Promise<Booking> {
    return await this.getDocument<Booking>(this.collectionId, bookingId, this.collectionType);
  }

  async updateBooking(bookingId: string, updates: Partial<Booking>): Promise<Booking> {
    return await this.updateDocument<Booking>(this.collectionId, bookingId, {
      ...updates,
      updatedAt: new Date().toISOString()
    }, this.collectionType);
  }

  async cancelBooking(bookingId: string): Promise<Booking> {
    return await this.updateDocument<Booking>(this.collectionId, bookingId, {
      status: 'cancelled',
      updatedAt: new Date().toISOString()
    }, this.collectionType);
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    const { documents } = await this.listDocuments<Booking>(
      this.collectionId,
      this.collectionType,
      [Query.equal('userId', userId)]
    );
    return documents;
  }

  private generateBookingReference(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `BOWI-${timestamp}-${random}`.toUpperCase();
  }
}

// Updated Tour Service
export class TourService extends AppwriteService {
  private collectionId = appwriteConfig.collections.tours;
  private collectionType = 'tours' as const;

  async getAllTours(params?: {
    tourType?: string;
    destination?: string;
    minPrice?: number;
    maxPrice?: number;
    limit?: number;
    offset?: number;
  }): Promise<{ tours: Tour[]; total: number }> {
    const queries: string[] = [];
    
    if (params?.tourType) {
      queries.push(Query.equal('tourType', params.tourType));
    }
    
    if (params?.destination) {
      queries.push(Query.equal('destinations', params.destination));
    }
    
    if (params?.minPrice) {
      queries.push(Query.greaterThanEqual('price', params.minPrice));
    }
    
    if (params?.maxPrice) {
      queries.push(Query.lessThanEqual('price', params.maxPrice));
    }

    const {documents, total} = await this.listDocuments<Tour>(
      this.collectionId,
      this.collectionType,
      queries,
      params?.limit || 25,
      params?.offset || 0
    );
    return {tours: documents, total}
  }

  async getTour(tourId: string): Promise<Tour> {
    return await this.getDocumentByField<Tour>(this.collectionId, 'id', tourId, this.collectionType);
  }

  async getFeaturedTours(): Promise<Tour[]> {
    const { documents } = await this.listDocuments<Tour>(
      this.collectionId,
      this.collectionType,
      [],
      6
    );
    return documents;
  }

  async getAvailableDates(tourId: string): Promise<string[]> {
    const tour = await this.getTour(tourId);
    return tour.availableDates || [];
  }

  async createTour(tourData: Omit<Tour, '$id' | '$createdAt' | '$updatedAt' | '$permissions'>): Promise<Tour> {
    return await this.createDocument<Tour>(this.collectionId, tourData, this.collectionType);
  }

  async updateTour(tourId: string, updates: Partial<Tour>): Promise<Tour> {
    return await this.updateDocument<Tour>(this.collectionId, tourId, updates, this.collectionType);
  }
}

// Updated Destination Service
export class DestinationService extends AppwriteService {
  private collectionId = appwriteConfig.collections.destinations;
  private collectionType = 'destinations' as const;

  async getAllDestinations(): Promise<Destination[]> {
    const { documents } = await this.listDocuments<Destination>(
      this.collectionId, 
      this.collectionType
    );
    return documents;
  }

  async getDestination(destinationId: string): Promise<Destination> {
    return await this.getDocumentByField<Destination>(this.collectionId, 'id', destinationId, this.collectionType);
  }

  async getFeaturedDestinations(): Promise<Destination[]> {
    const { documents } = await this.listDocuments<Destination>(
      this.collectionId,
      this.collectionType,
      [],
      6
    );
    return documents;
  }

  async createDestination(destinationData: Omit<Destination, '$id' | '$createdAt' | '$updatedAt' | '$permissions'>): Promise<Destination> {
    return await this.createDocument<Destination>(this.collectionId, destinationData, this.collectionType);
  }

  async updateDestination(destinationId: string, updates: Partial<Destination>): Promise<Destination> {
    return await this.updateDocument<Destination>(this.collectionId, destinationId, updates, this.collectionType);
  }
}

// Updated Testimonial Service
export class TestimonialService extends AppwriteService {
  private collectionId = appwriteConfig.collections.testimonials;
  private collectionType = 'testimonials' as const;

  async getAllTestimonials(params?: {
    tourId?: string;
    destinationId?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ testimonials: Testimonial[]; total: number }> {
    const queries: string[] = [];
    
    if (params?.tourId) {
      queries.push(Query.equal('tourId', params.tourId));
    }
    
    if (params?.destinationId) {
      queries.push(Query.equal('destinationId', params.destinationId));
    }

    const {documents, total} = await this.listDocuments<Testimonial>(
      this.collectionId,
      this.collectionType,
      queries,
      params?.limit || 25,
      params?.offset || 0
    );
    return {testimonials: documents, total}
  }

  async createTestimonial(testimonialData: Omit<Testimonial, '$id' | '$createdAt' | '$updatedAt' | '$permissions'>): Promise<Testimonial> {
    return await this.createDocument<Testimonial>(this.collectionId, testimonialData, this.collectionType);
  }
}

// Updated Contact Service
export class ContactService extends AppwriteService {
  private collectionId = appwriteConfig.collections.contact;
  private collectionType = 'contact' as const;

  async sendContactForm(contactData: ContactForm): Promise<void> {
    await this.createDocument(this.collectionId, {
      ...contactData,
      createdAt: new Date().toISOString(),
      status: 'new'
    }, this.collectionType);
  }
}

// Updated Newsletter Service
export class NewsletterService extends AppwriteService {
  private collectionId = appwriteConfig.collections.newsletter;
  private collectionType = 'newsletter' as const;

  // Visitors can create but not read subscriptions, so duplicates are caught by
  // the unique index on email (409) instead of a lookup.
  async subscribeNewsletter(subscriptionData: Pick<NewsletterSubscription, 'email'>): Promise<void> {
    try {
      await databases.createDocument(appwriteConfig.databaseId, this.collectionId, ID.unique(), {
        email: subscriptionData.email.trim().toLowerCase(),
        status: 'active',
        subscribedAt: new Date().toISOString()
      });
    } catch (error: any) {
      if (error?.code !== 409) throw error;
    }
  }

  async unsubscribeNewsletter(email: string): Promise<void> {
    const { documents } = await this.listDocuments(
      this.collectionId,
      this.collectionType,
      [Query.equal('email', email)]
    );

    if (documents.length > 0) {
      await this.updateDocument(
        this.collectionId,
        documents[0].$id,
        { status: 'unsubscribed' },
        this.collectionType
      );
    }
  }
}

// User Service
export class UserService extends AppwriteService {
  private collectionId = appwriteConfig.collections.users;
  private collectionType = 'users' as const;

  async createUser(userData: Omit<User, '$id' | '$createdAt' | '$updatedAt' | '$permissions'>): Promise<User> {
    return await this.createDocument<User>(this.collectionId, userData, this.collectionType);
  }

  async getUser(userId: string): Promise<User> {
    return await this.getDocument<User>(this.collectionId, userId, this.collectionType);
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    return await this.updateDocument<User>(this.collectionId, userId, updates, this.collectionType);
  }
}

// Initialize services
export const bookingService = new BookingService();
export const tourService = new TourService();
export const destinationService = new DestinationService();
export const testimonialService = new TestimonialService();
export const contactService = new ContactService();
export const newsletterService = new NewsletterService();
export const userService = new UserService();