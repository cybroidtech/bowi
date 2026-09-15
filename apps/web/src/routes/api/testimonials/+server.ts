import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { ApiResponse, PaginatedResponse, Testimonial } from '$lib/types';
import { testimonialService } from '$lib/appwrite/services';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const testimonialId = url.searchParams.get('id');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '25');
    const tourId = url.searchParams.get('tourId');
    const destinationId = url.searchParams.get('destinationId');

    if (testimonialId) {
      // Get specific testimonial
      const testimonial = await testimonialService.getDocument<Testimonial>(
        'testimonials',
        testimonialId
      );
      return json<ApiResponse<Testimonial>>({
        success: true,
        data: testimonial
      });
    } else {
      // Get testimonials with filters
      const { testimonials, total } = await testimonialService.getAllTestimonials({
        tourId,
        destinationId,
        limit,
        offset: (page - 1) * limit
      });

      return json<PaginatedResponse<Testimonial>>({
        data: testimonials,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    }

  } catch (error) {
    console.error('Testimonials fetch error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch testimonials'
    }, { status: 500 });
  }
};

export const POST: RequestHandler = async ({ request }) => {
  try {
    const testimonialData = await request.json();
    
    // Validate required fields
    if (!testimonialData.name || !testimonialData.content) {
      return json<ApiResponse<null>>({
        success: false,
        message: 'Name and content are required'
      }, { status: 400 });
    }

    // Create testimonial
    const testimonial = await testimonialService.createTestimonial({
      ...testimonialData,
      createdAt: new Date().toISOString()
    });

    return json<ApiResponse<Testimonial>>({
      success: true,
      data: testimonial,
      message: 'Testimonial created successfully'
    });

  } catch (error) {
    console.error('Testimonial creation error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to create testimonial'
    }, { status: 500 });
  }
}; 