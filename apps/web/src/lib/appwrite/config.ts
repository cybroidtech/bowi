import {
  PUBLIC_APPWRITE_ENDPOINT,
  PUBLIC_APPWRITE_PROJECT_ID,
  PUBLIC_APPWRITE_DATABASE_ID,
  PUBLIC_APPWRITE_STORAGE_ID,
} from "$env/static/public";
import { Client, Databases, Storage, Account, Teams } from "appwrite";

// Appwrite Configuration
export const appwriteConfig = {
  endpoint: PUBLIC_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1",
  projectId: PUBLIC_APPWRITE_PROJECT_ID || "your-project-id",
  databaseId: PUBLIC_APPWRITE_DATABASE_ID || "bowi-tours-db",
  storageId: PUBLIC_APPWRITE_STORAGE_ID || "bowi-tours-storage",

  // Collection IDs
  collections: {
    bookings: "bookings",
    tours: "tours",
    destinations: "destinations",
    testimonials: "testimonials",
    users: "users",
    newsletter: "newsletter",
    contact: "contacts",
  },

  // Bucket IDs for file storage
  buckets: {
    images: "tour-images",
    documents: "tour-documents",
  },
};

// Initialize Appwrite Client
export const client = new Client()
  .setEndpoint(appwriteConfig.endpoint)
  .setProject(appwriteConfig.projectId);

// Initialize Appwrite Services
export const databases = new Databases(client);
export const storage = new Storage(client);
export const account = new Account(client);
export const teams = new Teams(client);
