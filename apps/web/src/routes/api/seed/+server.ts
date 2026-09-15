import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { seedAllData, checkDataExists } from '$lib/appwrite/seedData';

export const POST: RequestHandler = async () => {
  try {
    // Check if data already exists
    const existingData = await checkDataExists();
    
    if (existingData.destinations && existingData.tours && existingData.testimonials) {
      return json({
        success: false,
        message: 'Data already exists in the database'
      }, { status: 400 });
    }

    // Seed the data
    await seedAllData();

    return json({
      success: true,
      message: 'Data seeded successfully'
    });

  } catch (error) {
    console.error('Seeding error:', error);
    return json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to seed data'
    }, { status: 500 });
  }
};

export const GET: RequestHandler = async () => {
  try {
    const existingData = await checkDataExists();
    
    return json({
      success: true,
      data: existingData
    });

  } catch (error) {
    console.error('Data check error:', error);
    return json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to check data'
    }, { status: 500 });
  }
}; 