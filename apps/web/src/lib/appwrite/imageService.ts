import { storage } from '$lib/appwrite/config';
import { ID } from 'appwrite';

// Use the specific bucket ID provided by the user
const STORAGE_BUCKET_ID = '688b54c800228ee5136f';

export interface ImageUploadResult {
  success: boolean;
  fileId?: string;
  url?: string;
  error?: string;
}

export interface ImageDeleteResult {
  success: boolean;
  error?: string;
}

class ImageService {
  private bucketId = STORAGE_BUCKET_ID;

  /**
   * Upload an image file to Appwrite Storage
   */
  async uploadImage(file: File, customId?: string): Promise<ImageUploadResult> {
    try {
      // Validate file type
      if (!this.isValidImageType(file)) {
        return {
          success: false,
          error: 'Invalid file type. Please upload a valid image file (JPEG, PNG, GIF, WebP).'
        };
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        return {
          success: false,
          error: 'File size too large. Please upload an image smaller than 5MB.'
        };
      }

      // Generate file ID
      const fileId = customId || ID.unique();

      // Upload file to Appwrite Storage
      const result = await storage.createFile(this.bucketId, fileId, file);

      // Get file URL for viewing
      const fileUrl = this.getImageUrl(result.$id);

      return {
        success: true,
        fileId: result.$id,
        url: fileUrl
      };
    } catch (error: unknown) {
      console.error('Image upload failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to upload image'
      };
    }
  }

  /**
   * Delete an image from Appwrite Storage
   */
  async deleteImage(fileId: string): Promise<ImageDeleteResult> {
    try {
      await storage.deleteFile(this.bucketId, fileId);
      return {
        success: true
      };
    } catch (error: unknown) {
      console.error('Image deletion failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete image'
      };
    }
  }

  /**
   * Get image URL for viewing
   */
  getImageUrl(fileId: string): string {
    try {
      const result = storage.getFileView(this.bucketId, fileId);
      return result.toString();
    } catch (error) {
      console.error('Failed to get image URL:', error);
      return '';
    }
  }

  /**
   * Get image download URL
   */
  getImageDownloadUrl(fileId: string): string {
    try {
      const result = storage.getFileDownload(this.bucketId, fileId);
      return result.toString();
    } catch (error) {
      console.error('Failed to get download URL:', error);
      return '';
    }
  }

  /**
   * Get image preview URL with dimensions
   */
  getImagePreview(fileId: string, width?: number, height?: number, quality?: number): string {
    try {
      const result = storage.getFilePreview(
        this.bucketId,
        fileId,
        width,
        height,
        undefined, // gravity
        quality || 80,
        undefined, // borderWidth
        undefined, // borderColor
        undefined, // borderRadius
        undefined, // opacity
        undefined, // rotation
        undefined, // background
        undefined // output format
      );
      return result.toString();
    } catch (error) {
      console.error('Failed to get image preview:', error);
      return this.getImageUrl(fileId); // Fallback to regular view
    }
  }

  /**
   * Update/Replace an existing image
   */
  async updateImage(oldFileId: string, newFile: File): Promise<ImageUploadResult> {
    try {
      // Upload new image
      const uploadResult = await this.uploadImage(newFile);

      if (!uploadResult.success) {
        return uploadResult;
      }

      // Delete old image (if it exists and is not a URL)
      if (oldFileId && !oldFileId.startsWith('http')) {
        await this.deleteImage(oldFileId);
      }

      return uploadResult;
    } catch (error: unknown) {
      console.error('Image update failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update image'
      };
    }
  }

  /**
   * Validate if the file is a valid image type
   */
  private isValidImageType(file: File): boolean {
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
    return validTypes.includes(file.type);
  }

  /**
   * Generate optimized image URL for different use cases
   */
  getOptimizedImageUrl(fileId: string, type: 'thumbnail' | 'medium' | 'large' = 'medium'): string {
    switch (type) {
      case 'thumbnail':
        return this.getImagePreview(fileId, 150, 150, 70);
      case 'medium':
        return this.getImagePreview(fileId, 500, 500, 80);
      case 'large':
        return this.getImagePreview(fileId, 1200, 1200, 85);
      default:
        return this.getImageUrl(fileId);
    }
  }

  /**
   * Extract file ID from URL or return the ID if it's already an ID
   */
  extractFileId(urlOrId: string): string {
    if (!urlOrId) return '';

    // If it's already a file ID (doesn't start with http), return as is
    if (!urlOrId.startsWith('http')) {
      return urlOrId;
    }

    // Extract file ID from Appwrite URL pattern
    const regex = /\/files\/([a-zA-Z0-9]+)\/view/;
    const match = urlOrId.match(regex);
    return match ? match[1] : urlOrId;
  }

  /**
   * Check if a file exists in storage
   */
  async fileExists(fileId: string): Promise<boolean> {
    try {
      await storage.getFile(this.bucketId, fileId);
      return true;
    } catch {
      return false;
    }
  }
}

export const imageService = new ImageService();
export default imageService;
