import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { NewsletterSubscription, ApiResponse } from '$lib/types';
import { newsletterService } from '$lib/appwrite/services';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const subscriptionData: NewsletterSubscription = await request.json();
    
    // Validate email
    if (!subscriptionData.email) {
      return json<ApiResponse<null>>({
        success: false,
        message: 'Email is required'
      }, { status: 400 });
    }

    // Subscribe using Appwrite
    await newsletterService.subscribeNewsletter(subscriptionData);

    // Send welcome email
    await sendWelcomeEmail(subscriptionData.email);

    return json<ApiResponse<{ message: string }>>({
      success: true,
      data: { message: 'Subscribed successfully' },
      message: 'Welcome aboard! Check your email for exclusive Ugandan travel offers.'
    });

  } catch (error) {
    console.error('Newsletter subscription error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
};

export const DELETE: RequestHandler = async ({ url }) => {
  try {
    const email = url.searchParams.get('email');
    
    if (!email) {
      return json<ApiResponse<null>>({
        success: false,
        message: 'Email is required'
      }, { status: 400 });
    }

    await newsletterService.unsubscribeNewsletter(email);

    return json<ApiResponse<{ message: string }>>({
      success: true,
      data: { message: 'Unsubscribed successfully' },
      message: 'You have been successfully unsubscribed from our newsletter.'
    });

  } catch (error) {
    console.error('Newsletter unsubscribe error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
};

async function sendWelcomeEmail(email: string) {
  // Implement welcome email
  console.log('Sending welcome email to:', email);
  
  // Example implementation:
  /*
  const emailData = {
    to: email,
    subject: 'Welcome to Bowi Tours & Travel Newsletter!',
    template: 'newsletter-welcome',
    data: {
      email,
      unsubscribeUrl: `${process.env.SITE_URL}/unsubscribe?email=${encodeURIComponent(email)}`
    }
  };
  
  await emailService.send(emailData);
  */
} 