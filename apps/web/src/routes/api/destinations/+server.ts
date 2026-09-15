import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { ApiResponse, Destination } from '$lib/types';
import { destinationService } from '$lib/appwrite/services';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const destinationId = url.searchParams.get('id');
    const featured = url.searchParams.get('featured') === 'true';

    if (destinationId) {
      // Get specific destination
      const destination = await destinationService.getDestination(destinationId);
      return json<ApiResponse<Destination>>({
        success: true,
        data: destination
      });
    } else if (featured) {
      // Get featured destinations
      const destinations = await destinationService.getFeaturedDestinations();
      return json<ApiResponse<Destination[]>>({
        success: true,
        data: destinations
      });
    } else {
      // Get all destinations
      const destinations = await destinationService.getAllDestinations();
      return json<ApiResponse<Destination[]>>({
        success: true,
        data: destinations
      });
    }

  } catch (error) {
    console.error('Destinations fetch error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch destinations'
    }, { status: 500 });
  }
}; 