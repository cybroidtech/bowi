import { ID, Query } from 'appwrite';
import { databases, DATABASE_ID, COLLECTIONS, storage, BUCKETS } from '../appwrite';
import type { Destination, ApiResponse, PaginatedResponse } from '../tour-types';
import { uniqueSlug } from '../utils/slug';

export class DestinationsService {
  private static instance: DestinationsService;
  private collectionId = COLLECTIONS.DESTINATIONS;

  private constructor() {}

  public static getInstance(): DestinationsService {
    if (!DestinationsService.instance) {
      DestinationsService.instance = new DestinationsService();
    }
    return DestinationsService.instance;
  }

  // Create a new destination
  async create(destination: Omit<Destination, '$id'>): Promise<ApiResponse<Destination>> {
    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        this.collectionId,
        ID.unique(),
        {
          id: await uniqueSlug(this.collectionId, destination.name),
          country: (destination as any).country,
          attractions: (destination as any).attractions,
          travelTips: (destination as any).travelTips,
          createdAt: (destination as any).createdAt,
          name: destination.name,
          location: destination.location,
          description: destination.description,
          image: destination.image,
          tag: destination.tag,
          toursCount: destination.toursCount,
          rating: destination.rating,
          reviewCount: destination.reviewCount,
          startingPrice: destination.startingPrice,
          region: destination.region,
          highlights: destination.highlights,
          coordinates: destination.coordinates
        }
      );

      return {
        success: true,
        data: {
          id: response.id,
          $id: response.$id,
          name: response.name,
          location: response.location,
          description: response.description,
          image: response.image,
          tag: response.tag,
          toursCount: response.toursCount,
          rating: response.rating,
          reviewCount: response.reviewCount,
          startingPrice: response.startingPrice,
          region: response.region,
          highlights: response.highlights,
          coordinates: response.coordinates
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create destination'
      };
    }
  }

  // Get all destinations with pagination
  async getAll(page: number = 1, limit: number = 10): Promise<ApiResponse<PaginatedResponse<Destination>>> {
    try {
      const offset = (page - 1) * limit;
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.limit(limit), Query.offset(offset), Query.orderDesc('$createdAt')]
      );

      const destinations: Destination[] = response.documents.map(doc => ({
        id: doc.id,
        $id: doc.$id,
        name: doc.name,
        location: doc.location,
        description: doc.description,
        image: doc.image,
        tag: doc.tag,
        toursCount: doc.toursCount,
        rating: doc.rating,
        reviewCount: doc.reviewCount,
        startingPrice: doc.startingPrice,
        region: doc.region,
        highlights: doc.highlights,
        coordinates: doc.coordinates
      }));

      return {
        success: true,
        data: {
          data: destinations,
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
        error: error instanceof Error ? error.message : 'Failed to fetch destinations'
      };
    }
  }

  // Get a single destination by ID
  async getById(id: string): Promise<ApiResponse<Destination>> {
    try {
      const response = await databases.getDocument(DATABASE_ID, this.collectionId, id);

      return {
        success: true,
        data: {
          id: response.id,
          $id: response.$id,
          name: response.name,
          location: response.location,
          description: response.description,
          image: response.image,
          tag: response.tag,
          toursCount: response.toursCount,
          rating: response.rating,
          reviewCount: response.reviewCount,
          startingPrice: response.startingPrice,
          region: response.region,
          highlights: response.highlights,
          coordinates: response.coordinates
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch destination'
      };
    }
  }

  // TODO: Fix the updates to use the right $id
  // Update a destination
  async update(id: string, updates: Partial<Omit<Destination, '$id'>>): Promise<ApiResponse<Destination>> {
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
          id: response.id,
          $id: response.$id,
          name: response.name,
          location: response.location,
          description: response.description,
          image: response.image,
          tag: response.tag,
          toursCount: response.toursCount,
          rating: response.rating,
          reviewCount: response.reviewCount,
          startingPrice: response.startingPrice,
          region: response.region,
          highlights: response.highlights,
          coordinates: response.coordinates
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update destination'
      };
    }
  }

  // Delete a destination
  async delete(id: string): Promise<ApiResponse<void>> {
    try {
      await databases.deleteDocument(DATABASE_ID, this.collectionId, id);
      return {
        success: true,
        message: 'Destination deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete destination'
      };
    }
  }

  // Search destinations
  async search(query: string, page: number = 1, limit: number = 10): Promise<ApiResponse<PaginatedResponse<Destination>>> {
    try {
      const offset = (page - 1) * limit;
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [
          Query.search('name', query),
          Query.limit(limit),
          Query.offset(offset),
          Query.orderDesc('$createdAt')
        ]
      );

      const destinations: Destination[] = response.documents.map(doc => ({
        id: doc.id,
        $id: doc.$id,
        name: doc.name,
        location: doc.location,
        description: doc.description,
        image: doc.image,
        tag: doc.tag,
        toursCount: doc.toursCount,
        rating: doc.rating,
        reviewCount: doc.reviewCount,
        startingPrice: doc.startingPrice,
        region: doc.region,
        highlights: doc.highlights,
        coordinates: doc.coordinates
      }));

      return {
        success: true,
        data: {
          data: destinations,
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
        error: error instanceof Error ? error.message : 'Failed to search destinations'
      };
    }
  }

  // Get destinations by region
  async getByRegion(region: string): Promise<ApiResponse<Destination[]>> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.equal('region', region), Query.orderDesc('$createdAt')]
      );

      const destinations: Destination[] = response.documents.map(doc => ({
        id: doc.id,
        $id: doc.$id,
        name: doc.name,
        location: doc.location,
        description: doc.description,
        image: doc.image,
        tag: doc.tag,
        toursCount: doc.toursCount,
        rating: doc.rating,
        reviewCount: doc.reviewCount,
        startingPrice: doc.startingPrice,
        region: doc.region,
        highlights: doc.highlights,
        coordinates: doc.coordinates
      }));

      return {
        success: true,
        data: destinations
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch destinations by region'
      };
    }
  }

  // Upload destination image
  async uploadImage(file: File): Promise<ApiResponse<string>> {
    try {
      const response = await storage.createFile(
        BUCKETS.DESTINATION_IMAGES,
        ID.unique(),
        file
      );

      const fileUrl = storage.getFileView(BUCKETS.DESTINATION_IMAGES, response.$id);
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

export const destinationsService = DestinationsService.getInstance();
