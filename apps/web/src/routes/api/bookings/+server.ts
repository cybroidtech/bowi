import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { BookingForm, ApiResponse, Booking } from '$lib/types';
import { bookingService } from '$lib/appwrite/services';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const bookingData: BookingForm = await request.json();
    
    // Validate the booking data
    if (!bookingData.destination || !bookingData.departureDate || !bookingData.returnDate) {
      return json<ApiResponse<null>>({
        success: false,
        message: 'Missing required booking information'
      }, { status: 400 });
    }

    // Create booking using Appwrite
    const booking = await bookingService.createBooking(bookingData);
    
    // Send confirmation email (you can implement this)
    await sendBookingConfirmationEmail(bookingData, booking.reference);

    return json<ApiResponse<Booking>>({
      success: true,
      data: booking,
      message: 'Booking created successfully'
    });

  } catch (error) {
    console.error('Booking creation error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
};

export const GET: RequestHandler = async ({ url }) => {
  try {
    const userId = url.searchParams.get('userId');
    const bookingId = url.searchParams.get('id');

    if (!userId && !bookingId) {
      return json<ApiResponse<null>>({
        success: false,
        message: 'User ID or Booking ID is required'
      }, { status: 400 });
    }

    if (bookingId) {
      const booking = await bookingService.getBooking(bookingId);
      return json<ApiResponse<Booking>>({
        success: true,
        data: booking
      });
    } else {
      const bookings = await bookingService.getUserBookings(userId!);
      return json<ApiResponse<Booking[]>>({
        success: true,
        data: bookings
      });
    }

  } catch (error) {
    console.error('Booking fetch error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
};

export const PUT: RequestHandler = async ({ request, url }) => {
  try {
    const bookingId = url.searchParams.get('id');
    if (!bookingId) {
      return json<ApiResponse<null>>({
        success: false,
        message: 'Booking ID is required'
      }, { status: 400 });
    }

    const updates = await request.json();
    const booking = await bookingService.updateBooking(bookingId, updates);

    return json<ApiResponse<Booking>>({
      success: true,
      data: booking,
      message: 'Booking updated successfully'
    });

  } catch (error) {
    console.error('Booking update error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
};

export const DELETE: RequestHandler = async ({ url }) => {
  try {
    const bookingId = url.searchParams.get('id');
    if (!bookingId) {
      return json<ApiResponse<null>>({
        success: false,
        message: 'Booking ID is required'
      }, { status: 400 });
    }

    await bookingService.cancelBooking(bookingId);

    return json<ApiResponse<null>>({
      success: true,
      message: 'Booking cancelled successfully'
    });

  } catch (error) {
    console.error('Booking cancellation error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
};

async function sendBookingConfirmationEmail(bookingData: BookingForm, reference: string) {
  // Implement email sending logic here
  // You can use services like SendGrid, AWS SES, or your own SMTP server
  console.log('Sending confirmation email for booking:', reference);
  
  // Example implementation:
  /*
  const emailData = {
    to: bookingData.contactInfo.email,
    subject: `Booking Confirmation - ${reference}`,
    template: 'booking-confirmation',
    data: {
      reference,
      bookingData,
      nextSteps: [
        'We will review your booking within 24 hours',
        'You will receive a detailed itinerary via email',
        'Payment instructions will be sent separately'
      ]
    }
  };
  
  await emailService.send(emailData);
  */
} 