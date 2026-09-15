/**
 * Image utilities for handling image URLs and Appwrite Storage integration
 */

import { imageService } from '$lib/services/imageService';

const DOMAIN = 'https://bowitours.com';

/**
 * Get the full image URL by determining if it's an Appwrite file ID or traditional path
 * @param imagePath - The image path, file ID, or URL
 * @returns Full image URL
 */
export function getImageUrl(imagePath: string | null | undefined): string {
  if (!imagePath) {
    return '/placeholder-image.jpg'; // Default placeholder
  }

  // If it's already a full URL (starts with http/https), return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // If it's a data URL (base64), return as is
  if (imagePath.startsWith('data:')) {
    return imagePath;
  }

  // Check if it looks like an Appwrite file ID (alphanumeric, no slashes)
  if (isAppwriteFileId(imagePath)) {
    return imageService.getImageUrl(imagePath);
  }

  // If it starts with a slash, it's an absolute path on our domain
  if (imagePath.startsWith('/')) {
    return `${DOMAIN}${imagePath}`;
  }

  // Otherwise, it's a relative path, prepend domain and slash
  return `${DOMAIN}/${imagePath}`;
}

/**
 * Check if a string looks like an Appwrite file ID
 * @param str - String to check
 * @returns True if it looks like a file ID
 */
function isAppwriteFileId(str: string): boolean {
  // Appwrite file IDs are typically alphanumeric and don't contain slashes or dots
  return /^[a-zA-Z0-9]{20,}$/.test(str) && !str.includes('/') && !str.includes('.');
}

/**
 * Generate initials from a full name
 * @param name - Full name of the person
 * @returns Initials (up to 2 characters)
 */
export function getInitials(name: string): string {
  if (!name) return 'U';

  const words = name.trim().split(' ');
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase();
  }

  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
}

/**
 * Generate a consistent avatar color based on name
 * @param name - Full name of the person
 * @returns CSS color class
 */
export function getAvatarColor(name: string): string {
  if (!name) return 'bg-gray-500';

  const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-indigo-500', 'bg-pink-500', 'bg-teal-500'];

  // Use the name's character codes to generate a consistent color
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

/**
 * Check if an image URL is valid and accessible
 * @param url - Image URL to validate
 * @returns Promise that resolves to true if image is accessible
 */
export function isImageValid(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

/**
 * Get optimized image URL with resizing for Appwrite files or fallback to query parameters
 * @param imagePath - Original image path or file ID
 * @param width - Desired width
 * @param height - Desired height
 * @param quality - Image quality (1-100)
 * @returns Optimized image URL
 */
export function getOptimizedImageUrl(imagePath: string | null | undefined, width?: number, height?: number, quality?: number): string {
  if (!imagePath) {
    return '/placeholder-image.jpg';
  }

  // If it's an Appwrite file ID, use the preview service for optimization
  if (isAppwriteFileId(imagePath)) {
    return imageService.getImagePreview(imagePath, width, height, quality);
  }

  // For other URLs, fallback to query parameters
  const baseUrl = getImageUrl(imagePath);

  if (!width && !height) {
    return baseUrl;
  }

  const params = new URLSearchParams();
  if (width) params.append('w', width.toString());
  if (height) params.append('h', height.toString());
  if (quality) params.append('q', quality.toString());

  return `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}${params.toString()}`;
}

/**
 * Get thumbnail image URL (150x150)
 * @param imagePath - Original image path or file ID
 * @returns Thumbnail image URL
 */
export function getThumbnailUrl(imagePath: string | null | undefined): string {
  return getOptimizedImageUrl(imagePath, 150, 150, 70);
}

/**
 * Get medium image URL (500x500)
 * @param imagePath - Original image path or file ID
 * @returns Medium size image URL
 */
export function getMediumImageUrl(imagePath: string | null | undefined): string {
  return getOptimizedImageUrl(imagePath, 500, 500, 80);
}

/**
 * Upload image and return file ID
 * @param file - Image file to upload
 * @returns Promise with upload result
 */
export async function uploadImage(file: File): Promise<{ success: boolean; fileId?: string; error?: string }> {
  const result = await imageService.uploadImage(file);
  return {
    success: result.success,
    fileId: result.fileId,
    error: result.error
  };
}

/**
 * Delete image by file ID
 * @param fileId - Appwrite file ID
 * @returns Promise with deletion result
 */
export async function deleteImage(fileId: string): Promise<{ success: boolean; error?: string }> {
  if (!isAppwriteFileId(fileId)) {
    return { success: false, error: 'Invalid file ID' };
  }

  return await imageService.deleteImage(fileId);
}
