import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { ApiResponse, PaginatedResponse, Tour } from '$lib/types';
import { tourService } from '$lib/appwrite/services';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const tourId = url.searchParams.get('id');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '25');
    const tourType = url.searchParams.get('tourType');
    const destination = url.searchParams.get('destination');
    const minPrice = url.searchParams.get('minPrice') ? parseInt(url.searchParams.get('minPrice')!) : undefined;
    const maxPrice = url.searchParams.get('maxPrice') ? parseInt(url.searchParams.get('maxPrice')!) : undefined;

    if (tourId) {
      // Get specific tour
      const tour = await tourService.getTour(tourId);
      return json<ApiResponse<Tour>>({
        success: true,
        data: tour
      });
    } else {
      // Get tours with filters
      const { tours, total } = await tourService.getAllTours({
        tourType,
        destination,
        minPrice,
        maxPrice,
        limit,
        offset: (page - 1) * limit
      });

      return json<PaginatedResponse<Tour>>({
        data: tours,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    }

  } catch (error) {
    console.error('Tours fetch error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch tours'
    }, { status: 500 });
  }
}; 