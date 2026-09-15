# Appwrite Integration Setup Guide

## Overview
This guide will help you set up Appwrite as the backend for your Bowi Tours & Travel (U) Ltd website. Appwrite provides a complete backend solution with database, authentication, storage, and real-time features.

## Prerequisites
- Appwrite account (free at [appwrite.io](https://appwrite.io))
- Node.js and npm installed
- Basic understanding of Appwrite concepts

## Step 1: Create Appwrite Project

1. **Sign up/Login to Appwrite Console**
   - Go to [cloud.appwrite.io](https://cloud.appwrite.io)
   - Create a new account or login

2. **Create New Project**
   - Click "Create Project"
   - Name: `Bowi Tours & Travel`
   - Project ID: `bowi-tours-project` (or your preferred ID)

## Step 2: Set Up Database

1. **Create Database**
   - Go to "Databases" in your project
   - Click "Create Database"
   - Name: `Bowi Tours Database`
   - Database ID: `bowi-tours-db`

2. **Create Collections**

### Bookings Collection
- Collection ID: `bookings`
- Permissions: Read/Write for authenticated users
- Attributes:
  ```
  - id (string, required)
  - bookingForm (object, required)
  - tourId (string, optional)
  - status (string, required) - enum: pending, confirmed, cancelled, completed
  - totalPrice (number, required)
  - createdAt (string, required)
  - updatedAt (string, required)
  - paymentStatus (string, required) - enum: pending, paid, refunded
  - reference (string, required)
  - userId (string, optional)
  ```

### Tours Collection
- Collection ID: `tours`
- Permissions: Read for all, Write for admin
- Attributes:
  ```
  - id (string, required)
  - title (string, required)
  - description (string, required)
  - image (string, required)
  - price (number, required)
  - duration (number, required)
  - maxGroupSize (number, required)
  - highlights (string[], required)
  - rating (number, required)
  - reviewCount (number, required)
  - destinations (string[], required)
  - tourType (string, required)
  - difficulty (string, optional)
  - included (string[], required)
  - excluded (string[], required)
  - itinerary (object[], required)
  - availableDates (string[], required)
  - maxSpots (number, required)
  - currentSpots (number, required)
  - featured (boolean, required)
  ```

### Destinations Collection
- Collection ID: `destinations`
- Permissions: Read for all, Write for admin
- Attributes:
  ```
  - id (string, required)
  - name (string, required)
  - location (string, required)
  - description (string, required)
  - image (string, required)
  - tag (string, optional)
  - toursCount (number, required)
  - rating (number, required)
  - reviewCount (number, required)
  - startingPrice (number, required)
  - region (string, required)
  - highlights (string[], required)
  - coordinates (object, optional)
  - featured (boolean, required)
  ```

### Testimonials Collection
- Collection ID: `testimonials`
- Permissions: Read for all, Write for admin
- Attributes:
  ```
  - id (string, required)
  - name (string, required)
  - role (string, required)
  - image (string, required)
  - content (string, required)
  - rating (number, required)
  - tourId (string, optional)
  - destinationId (string, optional)
  - createdAt (string, required)
  ```

### Newsletter Collection
- Collection ID: `newsletter`
- Permissions: Read/Write for all
- Attributes:
  ```
  - email (string, required)
  - preferences (object, required)
  - subscribedAt (string, required)
  - status (string, required) - enum: active, unsubscribed
  ```

### Contact Collection
- Collection ID: `contact`
- Permissions: Read/Write for all
- Attributes:
  ```
  - name (string, required)
  - email (string, required)
  - phone (string, required)
  - subject (string, required)
  - message (string, required)
  - createdAt (string, required)
  - status (string, required) - enum: new, read, replied
  ```

## Step 3: Set Up Storage

1. **Create Storage Bucket**
   - Go to "Storage" in your project
   - Click "Create Bucket"
   - Name: `Tour Images`
   - Bucket ID: `tour-images`
   - Permissions: Read for all, Write for authenticated users

2. **Create Documents Bucket**
   - Name: `Tour Documents`
   - Bucket ID: `tour-documents`
   - Permissions: Read for authenticated users, Write for admin

## Step 4: Environment Configuration

Create a `.env` file in your project root:

```env
# Appwrite Configuration
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id_here
VITE_APPWRITE_DATABASE_ID=bowi-tours-db
VITE_APPWRITE_STORAGE_ID=bowi-tours-storage

# Site Configuration
VITE_SITE_URL=http://localhost:5173
VITE_SITE_NAME="Bowi Tours & Travel (U) Ltd"

# Email Configuration (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

## Step 5: Seed Data

1. **Start your development server**
   ```bash
   npm run dev
   ```

2. **Seed the database**
   - Visit `http://localhost:5173/api/seed` in your browser
   - Or use the API endpoint: `POST /api/seed`

3. **Verify data**
   - Check your Appwrite console to see the seeded data
   - Visit your website to see the data loaded

## Step 6: Test the Integration

1. **Test Booking Form**
   - Fill out the booking form on the homepage
   - Check if the booking is created in Appwrite

2. **Test Contact Form**
   - Submit a contact form
   - Verify it appears in the contact collection

3. **Test Newsletter Subscription**
   - Subscribe to the newsletter
   - Check the newsletter collection

## Step 7: Production Deployment

1. **Update Environment Variables**
   - Set production Appwrite project ID
   - Update site URL
   - Configure production email settings

2. **Set Up Custom Domain (Optional)**
   - Configure custom domain in Appwrite
   - Update CORS settings

3. **Security Considerations**
   - Review and adjust collection permissions
   - Set up proper authentication if needed
   - Configure rate limiting

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Add your domain to Appwrite CORS settings
   - Check environment variables

2. **Permission Errors**
   - Verify collection permissions
   - Check if user is authenticated (if required)

3. **Data Not Loading**
   - Check browser console for errors
   - Verify API endpoints are working
   - Check Appwrite console for data

### Debug Mode

Enable debug logging by adding to your `.env`:
```env
VITE_DEBUG=true
```

## API Endpoints

The following API endpoints are available:

- `GET /api/destinations` - Get all destinations
- `GET /api/destinations?featured=true` - Get featured destinations
- `GET /api/tours` - Get all tours
- `GET /api/tours?featured=true` - Get featured tours
- `GET /api/testimonials` - Get all testimonials
- `POST /api/bookings` - Create new booking
- `POST /api/contact` - Submit contact form
- `POST /api/newsletter` - Subscribe to newsletter
- `POST /api/seed` - Seed sample data

## Support

For Appwrite-specific issues:
- [Appwrite Documentation](https://appwrite.io/docs)
- [Appwrite Community](https://appwrite.io/discord)

For project-specific issues:
- Check the project documentation
- Review the code comments
- Contact the development team 