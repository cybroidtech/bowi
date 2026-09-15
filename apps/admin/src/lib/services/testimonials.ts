import { ID, Query } from 'appwrite';
import { databases, DATABASE_ID, COLLECTIONS, storage, BUCKETS } from '../appwrite';
import type { Testimonial, ApiResponse, PaginatedResponse } from '../tour-types';

export class TestimonialsService {
  private static instance: TestimonialsService;
  private collectionId = COLLECTIONS.TESTIMONIALS;

  private constructor() {}

  public static getInstance(): TestimonialsService {
    if (!TestimonialsService.instance) {
      TestimonialsService.instance = new TestimonialsService();
    }
    return TestimonialsService.instance;
  }

  // Create a new testimonial
  async create(testimonial: Omit<Testimonial, 'id' | 'createdAt'>): Promise<ApiResponse<Testimonial>> {
    try {
      const now = new Date().toISOString();
      const response = await databases.createDocument(
        DATABASE_ID,
        this.collectionId,
        ID.unique(),
        {
          name: testimonial.name,
          role: testimonial.role,
          image: testimonial.image,
          content: testimonial.content,
          rating: testimonial.rating,
          tourId: testimonial.tourId,
          destinationId: testimonial.destinationId,
          createdAt: now
        }
      );

      return {
        success: true,
        data: {
          id: response.$id,
          name: response.name,
          role: response.role,
          image: response.image,
          content: response.content,
          rating: response.rating,
          tourId: response.tourId,
          destinationId: response.destinationId,
          createdAt: response.createdAt
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create testimonial'
      };
    }
  }

  // Get all testimonials with pagination
  async getAll(page: number = 1, limit: number = 10): Promise<ApiResponse<PaginatedResponse<Testimonial>>> {
    try {
      const offset = (page - 1) * limit;
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.limit(limit), Query.offset(offset), Query.orderDesc('$createdAt')]
      );

      const testimonials: Testimonial[] = response.documents.map(doc => ({
        id: doc.$id,
        name: doc.name,
        role: doc.role,
        image: doc.image,
        content: doc.content,
        rating: doc.rating,
        tourId: doc.tourId,
        destinationId: doc.destinationId,
        createdAt: doc.createdAt
      }));

      return {
        success: true,
        data: {
          data: testimonials,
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
        error: error instanceof Error ? error.message : 'Failed to fetch testimonials'
      };
    }
  }

  // Get a single testimonial by ID
  async getById(id: string): Promise<ApiResponse<Testimonial>> {
    try {
      const response = await databases.getDocument(DATABASE_ID, this.collectionId, id);

      return {
        success: true,
        data: {
          id: response.$id,
          name: response.name,
          role: response.role,
          image: response.image,
          content: response.content,
          rating: response.rating,
          tourId: response.tourId,
          destinationId: response.destinationId,
          createdAt: response.createdAt
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch testimonial'
      };
    }
  }

  // Update a testimonial
  async update(id: string, updates: Partial<Omit<Testimonial, 'id' | 'createdAt'>>): Promise<ApiResponse<Testimonial>> {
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
          id: response.$id,
          name: response.name,
          role: response.role,
          image: response.image,
          content: response.content,
          rating: response.rating,
          tourId: response.tourId,
          destinationId: response.destinationId,
          createdAt: response.createdAt
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update testimonial'
      };
    }
  }

  // Delete a testimonial
  async delete(id: string): Promise<ApiResponse<void>> {
    try {
      await databases.deleteDocument(DATABASE_ID, this.collectionId, id);
      return {
        success: true,
        message: 'Testimonial deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete testimonial'
      };
    }
  }

  // Get testimonials by tour ID
  async getByTourId(tourId: string): Promise<ApiResponse<Testimonial[]>> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.equal('tourId', tourId), Query.orderDesc('$createdAt')]
      );

      const testimonials: Testimonial[] = response.documents.map(doc => ({
        id: doc.$id,
        name: doc.name,
        role: doc.role,
        image: doc.image,
        content: doc.content,
        rating: doc.rating,
        tourId: doc.tourId,
        destinationId: doc.destinationId,
        createdAt: doc.createdAt
      }));

      return {
        success: true,
        data: testimonials
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch testimonials by tour ID'
      };
    }
  }

  // Get testimonials by destination ID
  async getByDestinationId(destinationId: string): Promise<ApiResponse<Testimonial[]>> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.equal('destinationId', destinationId), Query.orderDesc('$createdAt')]
      );

      const testimonials: Testimonial[] = response.documents.map(doc => ({
        id: doc.$id,
        name: doc.name,
        role: doc.role,
        image: doc.image,
        content: doc.content,
        rating: doc.rating,
        tourId: doc.tourId,
        destinationId: doc.destinationId,
        createdAt: doc.createdAt
      }));

      return {
        success: true,
        data: testimonials
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch testimonials by destination ID'
      };
    }
  }

  // Get testimonials by rating
  async getByRating(rating: number): Promise<ApiResponse<Testimonial[]>> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.equal('rating', rating), Query.orderDesc('$createdAt')]
      );

      const testimonials: Testimonial[] = response.documents.map(doc => ({
        id: doc.$id,
        name: doc.name,
        role: doc.role,
        image: doc.image,
        content: doc.content,
        rating: doc.rating,
        tourId: doc.tourId,
        destinationId: doc.destinationId,
        createdAt: doc.createdAt
      }));

      return {
        success: true,
        data: testimonials
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch testimonials by rating'
      };
    }
  }

  // Get top rated testimonials (rating >= 4)
  async getTopRated(): Promise<ApiResponse<Testimonial[]>> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.greaterThanEqual('rating', 4), Query.orderDesc('rating'), Query.orderDesc('$createdAt')]
      );

      const testimonials: Testimonial[] = response.documents.map(doc => ({
        id: doc.$id,
        name: doc.name,
        role: doc.role,
        image: doc.image,
        content: doc.content,
        rating: doc.rating,
        tourId: doc.tourId,
        destinationId: doc.destinationId,
        createdAt: doc.createdAt
      }));

      return {
        success: true,
        data: testimonials
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch top rated testimonials'
      };
    }
  }

  // Search testimonials
  async search(query: string, page: number = 1, limit: number = 10): Promise<ApiResponse<PaginatedResponse<Testimonial>>> {
    try {
      const offset = (page - 1) * limit;
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [
          Query.search('content', query),
          Query.limit(limit),
          Query.offset(offset),
          Query.orderDesc('$createdAt')
        ]
      );

      const testimonials: Testimonial[] = response.documents.map(doc => ({
        id: doc.$id,
        name: doc.name,
        role: doc.role,
        image: doc.image,
        content: doc.content,
        rating: doc.rating,
        tourId: doc.tourId,
        destinationId: doc.destinationId,
        createdAt: doc.createdAt
      }));

      return {
        success: true,
        data: {
          data: testimonials,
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
        error: error instanceof Error ? error.message : 'Failed to search testimonials'
      };
    }
  }

  // Upload testimonial image
  async uploadImage(file: File): Promise<ApiResponse<string>> {
    try {
      const response = await storage.createFile(
        BUCKETS.TESTIMONIAL_IMAGES,
        ID.unique(),
        file
      );

      const fileUrl = storage.getFileView(BUCKETS.TESTIMONIAL_IMAGES, response.$id);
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

export const testimonialsService = TestimonialsService.getInstance();
