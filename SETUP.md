# Bowi Tours Admin Dashboard Setup

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Appwrite Configuration
PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
PUBLIC_APPWRITE_PROJECT_ID=your-project-id
PUBLIC_APPWRITE_DATABASE_ID=bowi_tours_db
```

Replace `your-project-id` with your actual Appwrite project ID.

## Features

### Authentication
- Sign-in page at `/auth/signin`
- Protected routes require authentication
- Automatic redirect to sign-in if not authenticated
- Sign-out functionality in navbar

### Admin Dashboard
- **Dashboard**: Overview page
- **Tours & Travel Management**:
  - Destinations: Create, edit, delete destinations
  - Tours: Manage tour packages
  - Bookings: Handle tour bookings
  - Testimonials: Customer reviews
- **Settings**: Application settings

### Removed Unnecessary Pages
- Removed old authentication pages
- Removed error pages
- Removed playground and docs
- Removed sample data pages
- Removed products and users CRUD (keeping only tour-related)

## Getting Started

1. Set up your environment variables
2. Run `npm run dev`
3. Navigate to `http://localhost:5173`
4. You'll be redirected to the sign-in page
5. Sign in with your Appwrite credentials
6. Access the admin dashboard

## Appwrite Setup

Make sure you have:
1. An Appwrite project created
2. Database with collections for destinations, tours, bookings, testimonials
3. Storage buckets for images
4. User authentication enabled

See `TOUR_ADMIN_SETUP.md` for detailed Appwrite configuration.
