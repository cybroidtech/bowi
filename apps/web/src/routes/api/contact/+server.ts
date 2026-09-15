import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { ContactForm, ApiResponse } from '$lib/types';
import { contactService } from '$lib/appwrite/services';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const contactData: ContactForm = await request.json();
    
    // Validate required fields
    if (!contactData.name || !contactData.email || !contactData.message) {
      return json<ApiResponse<null>>({
        success: false,
        message: 'Name, email, and message are required'
      }, { status: 400 });
    }

    // Send contact form using Appwrite
    await contactService.sendContactForm(contactData);

    // Send notification email to admin
    await sendContactNotificationEmail(contactData);

    return json<ApiResponse<{ message: string }>>({
      success: true,
      data: { message: 'Message sent successfully' },
      message: 'Thank you for your message. We will get back to you soon!'
    });

  } catch (error) {
    console.error('Contact form error:', error);
    return json<ApiResponse<null>>({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 });
  }
};

async function sendContactNotificationEmail(contactData: ContactForm) {
  // Implement admin notification email
  console.log('Sending contact notification for:', contactData.email);
  
  // Example implementation:
  /*
  const emailData = {
    to: 'admin@bowitours.com',
    subject: `New Contact Form Submission from ${contactData.name}`,
    template: 'contact-notification',
    data: {
      contactData,
      timestamp: new Date().toISOString()
    }
  };
  
  await emailService.send(emailData);
  */
} 