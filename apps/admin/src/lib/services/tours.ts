import { ID, Query } from 'appwrite';
import { databases, DATABASE_ID, COLLECTIONS, storage, BUCKETS } from '../appwrite';
import type { Tour, ApiResponse, PaginatedResponse } from '../tour-types';
import { uniqueSlug } from '../utils/slug';

export class ToursService {
  private static instance: ToursService;
  private collectionId = COLLECTIONS.TOURS;

  private constructor() {}

  public static getInstance(): ToursService {
    if (!ToursService.instance) {
      ToursService.instance = new ToursService();
    }
    return ToursService.instance;
  }

  // Create a new tour
  async create(tour: Omit<Tour, '$id'>): Promise<ApiResponse<Tour>> {
    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        this.collectionId,
        ID.unique(),
        {
          id: await uniqueSlug(this.collectionId, tour.title),
          title: tour.title,
          description: tour.description,
          image: tour.image,
          badge: tour.badge,
          price: tour.price,
          duration: tour.duration,
          maxGroupSize: tour.maxGroupSize,
          highlights: tour.highlights,
          rating: tour.rating,
          reviewCount: tour.reviewCount,
          destinations: tour.destinations,
          tourType: tour.tourType,
          difficulty: tour.difficulty,
          included: tour.included,
          excluded: tour.excluded,
          itinerary: tour.itinerary,
          availableDates: tour.availableDates,
          maxSpots: tour.maxSpots,
          currentSpots: tour.currentSpots
        }
      );

      return {
        success: true,
        data: {
          $id: response.$id,
          id: response.id,
          title: response.title,
          description: response.description,
          image: response.image,
          badge: response.badge,
          price: response.price,
          duration: response.duration,
          maxGroupSize: response.maxGroupSize,
          highlights: response.highlights,
          rating: response.rating,
          reviewCount: response.reviewCount,
          destinations: response.destinations,
          tourType: response.tourType,
          difficulty: response.difficulty,
          included: response.included,
          excluded: response.excluded,
          itinerary: response.itinerary,
          availableDates: response.availableDates,
          maxSpots: response.maxSpots,
          currentSpots: response.currentSpots
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create tour'
      };
    }
  }

  // Get all tours with pagination
  async getAll(page: number = 1, limit: number = 10): Promise<ApiResponse<PaginatedResponse<Tour>>> {
    try {
      const offset = (page - 1) * limit;
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.limit(limit), Query.offset(offset), Query.orderDesc('$createdAt')]
      );

      const tours: Tour[] = response.documents.map(doc => ({
        id: doc.id,
        $id: doc.$id,
        title: doc.title,
        description: doc.description,
        image: doc.image,
        badge: doc.badge,
        price: doc.price,
        duration: doc.duration,
        maxGroupSize: doc.maxGroupSize,
        highlights: doc.highlights,
        rating: doc.rating,
        reviewCount: doc.reviewCount,
        destinations: doc.destinations,
        tourType: doc.tourType,
        difficulty: doc.difficulty,
        included: doc.included,
        excluded: doc.excluded,
        itinerary: doc.itinerary,
        availableDates: doc.availableDates,
        maxSpots: doc.maxSpots,
        currentSpots: doc.currentSpots
      }));

      return {
        success: true,
        data: {
          data: tours,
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
        error: error instanceof Error ? error.message : 'Failed to fetch tours'
      };
    }
  }

  // Get a single tour by ID
  async getById(id: string): Promise<ApiResponse<Tour>> {
    try {
      const response = await databases.getDocument(DATABASE_ID, this.collectionId, id);

      return {
        success: true,
        data: {
          $id: response.$id,
          id: response.id,
          title: response.title,
          description: response.description,
          image: response.image,
          badge: response.badge,
          price: response.price,
          duration: response.duration,
          maxGroupSize: response.maxGroupSize,
          highlights: response.highlights,
          rating: response.rating,
          reviewCount: response.reviewCount,
          destinations: response.destinations,
          tourType: response.tourType,
          difficulty: response.difficulty,
          included: response.included,
          excluded: response.excluded,
          itinerary: response.itinerary,
          availableDates: response.availableDates,
          maxSpots: response.maxSpots,
          currentSpots: response.currentSpots
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch tour'
      };
    }
  }

  // Update a tour
  async update(id: string, updates: Partial<Omit<Tour, '$id'>>): Promise<ApiResponse<Tour>> {
    try {
      const response = await databases.updateDocument(
        DATABASE_ID,
        this.collectionId,
        id,
        updates
      );

      return {
        success: true,
        data: {
          $id: response.$id,
          id: response.id,
          title: response.title,
          description: response.description,
          image: response.image,
          badge: response.badge,
          price: response.price,
          duration: response.duration,
          maxGroupSize: response.maxGroupSize,
          highlights: response.highlights,
          rating: response.rating,
          reviewCount: response.reviewCount,
          destinations: response.destinations,
          tourType: response.tourType,
          difficulty: response.difficulty,
          included: response.included,
          excluded: response.excluded,
          itinerary: response.itinerary,
          availableDates: response.availableDates,
          maxSpots: response.maxSpots,
          currentSpots: response.currentSpots
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update tour'
      };
    }
  }

  // Delete a tour
  async delete(id: string): Promise<ApiResponse<void>> {
    try {
      await databases.deleteDocument(DATABASE_ID, this.collectionId, id);
      return {
        success: true,
        message: 'Tour deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete tour'
      };
    }
  }

  // Search tours
  async search(query: string, page: number = 1, limit: number = 10): Promise<ApiResponse<PaginatedResponse<Tour>>> {
    try {
      const offset = (page - 1) * limit;
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [
          Query.search('title', query),
          Query.limit(limit),
          Query.offset(offset),
          Query.orderDesc('$createdAt')
        ]
      );

      const tours: Tour[] = response.documents.map(doc => ({
        id: doc.id,
        $id: doc.$id,
        title: doc.title,
        description: doc.description,
        image: doc.image,
        badge: doc.badge,
        price: doc.price,
        duration: doc.duration,
        maxGroupSize: doc.maxGroupSize,
        highlights: doc.highlights,
        rating: doc.rating,
        reviewCount: doc.reviewCount,
        destinations: doc.destinations,
        tourType: doc.tourType,
        difficulty: doc.difficulty,
        included: doc.included,
        excluded: doc.excluded,
        itinerary: doc.itinerary,
        availableDates: doc.availableDates,
        maxSpots: doc.maxSpots,
        currentSpots: doc.currentSpots
      }));

      return {
        success: true,
        data: {
          data: tours,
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
        error: error instanceof Error ? error.message : 'Failed to search tours'
      };
    }
  }

  // Get tours by type
  async getByType(tourType: Tour['tourType']): Promise<ApiResponse<Tour[]>> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.equal('tourType', tourType), Query.orderDesc('$createdAt')]
      );

      const tours: Tour[] = response.documents.map(doc => ({
        id: doc.id,
        $id: doc.$id,
        title: doc.title,
        description: doc.description,
        image: doc.image,
        badge: doc.badge,
        price: doc.price,
        duration: doc.duration,
        maxGroupSize: doc.maxGroupSize,
        highlights: doc.highlights,
        rating: doc.rating,
        reviewCount: doc.reviewCount,
        destinations: doc.destinations,
        tourType: doc.tourType,
        difficulty: doc.difficulty,
        included: doc.included,
        excluded: doc.excluded,
        itinerary: doc.itinerary,
        availableDates: doc.availableDates,
        maxSpots: doc.maxSpots,
        currentSpots: doc.currentSpots
      }));

      return {
        success: true,
        data: tours
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch tours by type'
      };
    }
  }

  // Get tours by destination
  async getByDestination(destinationId: string): Promise<ApiResponse<Tour[]>> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.search('destinations', destinationId), Query.orderDesc('$createdAt')]
      );

      const tours: Tour[] = response.documents.map(doc => ({
        id: doc.id,
        $id: doc.$id,
        title: doc.title,
        description: doc.description,
        image: doc.image,
        badge: doc.badge,
        price: doc.price,
        duration: doc.duration,
        maxGroupSize: doc.maxGroupSize,
        highlights: doc.highlights,
        rating: doc.rating,
        reviewCount: doc.reviewCount,
        destinations: doc.destinations,
        tourType: doc.tourType,
        difficulty: doc.difficulty,
        included: doc.included,
        excluded: doc.excluded,
        itinerary: doc.itinerary,
        availableDates: doc.availableDates,
        maxSpots: doc.maxSpots,
        currentSpots: doc.currentSpots
      }));

      return {
        success: true,
        data: tours
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch tours by destination'
      };
    }
  }

  // Get available tours (with spots remaining)
  async getAvailable(): Promise<ApiResponse<Tour[]>> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.greaterThan('currentSpots', 0), Query.orderDesc('$createdAt')]
      );

      const tours: Tour[] = response.documents.map(doc => ({
        id: doc.id,
        $id: doc.$id,
        title: doc.title,
        description: doc.description,
        image: doc.image,
        badge: doc.badge,
        price: doc.price,
        duration: doc.duration,
        maxGroupSize: doc.maxGroupSize,
        highlights: doc.highlights,
        rating: doc.rating,
        reviewCount: doc.reviewCount,
        destinations: doc.destinations,
        tourType: doc.tourType,
        difficulty: doc.difficulty,
        included: doc.included,
        excluded: doc.excluded,
        itinerary: doc.itinerary,
        availableDates: doc.availableDates,
        maxSpots: doc.maxSpots,
        currentSpots: doc.currentSpots
      }));

      return {
        success: true,
        data: tours
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch available tours'
      };
    }
  }

  // Upload tour image
  async uploadImage(file: File): Promise<ApiResponse<string>> {
    try {
      const response = await storage.createFile(
        BUCKETS.TOUR_IMAGES,
        ID.unique(),
        file
      );

      const fileUrl = storage.getFileView(BUCKETS.TOUR_IMAGES, response.$id);
      return {
        success: true,
        data: fileUrl.href
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to upload image'
      };
    }
  }
}

export const toursService = ToursService.getInstance();
