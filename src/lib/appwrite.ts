import { PUBLIC_APPWRITE_DATABASE_ID, PUBLIC_APPWRITE_ENDPOINT, PUBLIC_APPWRITE_PROJECT_ID } from '$env/static/public';
import { Client, Databases, Storage, Account } from 'appwrite';

// Appwrite configuration
const APPWRITE_ENDPOINT = PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
const APPWRITE_PROJECT_ID = PUBLIC_APPWRITE_PROJECT_ID || 'your-project-id';

// Database and collection IDs
export const DATABASE_ID = PUBLIC_APPWRITE_DATABASE_ID || 'bowi_tours_db';
export const COLLECTIONS = {
  DESTINATIONS: 'destinations',
  TOURS: 'tours',
  BOOKINGS: 'bookings',
  TESTIMONIALS: 'testimonials',
  USERS: 'users',
  CONTACT_FORMS: 'contacts',
  NEWSLETTER_SUBSCRIPTIONS: 'newsletters'
} as const;

// Storage bucket IDs
export const BUCKETS = {
  IMAGES: '688b54c800228ee5136f', // Main images bucket
  TOUR_IMAGES: 'tour_images',
  DESTINATION_IMAGES: 'destination_images',
  TESTIMONIAL_IMAGES: 'testimonial_images',
  USER_AVATARS: 'user_avatars'
} as const;

// Initialize Appwrite client
export const client = new Client().setEndpoint(APPWRITE_ENDPOINT).setProject(APPWRITE_PROJECT_ID);

// Initialize services
export const databases = new Databases(client);
export const storage = new Storage(client);
export const account = new Account(client);

// Helper function to get database instance
export const getDatabase = () => databases;

// Helper function to get storage instance
export const getStorage = () => storage;

// Helper function to get account instance
export const getAccount = () => account;
