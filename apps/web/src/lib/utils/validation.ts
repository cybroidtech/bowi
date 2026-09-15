import type { BookingForm, ContactForm, NewsletterSubscription, FormErrors, ValidationResult } from '$lib/types';

export function validateBookingForm(form: Partial<BookingForm>): ValidationResult {
  const errors: FormErrors = {};

  // Destination validation
  if (!form.destination) {
    errors.destination = 'Please select a destination';
  }

  // Date validation
  if (!form.departureDate) {
    errors.departureDate = 'Please select a departure date';
  } else {
    const departureDate = new Date(form.departureDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (departureDate < today) {
      errors.departureDate = 'Departure date cannot be in the past';
    }
  }

  if (!form.returnDate) {
    errors.returnDate = 'Please select a return date';
  } else if (form.departureDate) {
    const departureDate = new Date(form.departureDate);
    const returnDate = new Date(form.returnDate);
    
    if (returnDate <= departureDate) {
      errors.returnDate = 'Return date must be after departure date';
    }
  }

  // Passenger validation
  if (!form.adults || form.adults < 1) {
    errors.adults = 'At least one adult is required';
  }

  if (form.children && form.children < 0) {
    errors.children = 'Number of children cannot be negative';
  }

  // Tour type validation
  if (!form.tourType) {
    errors.tourType = 'Please select a tour type';
  }

  // Contact info validation
  if (form.contactInfo) {
    if (!form.contactInfo.name?.trim()) {
      errors['contactInfo.name'] = 'Name is required';
    }

    if (!form.contactInfo.email?.trim()) {
      errors['contactInfo.email'] = 'Email is required';
    } else if (!isValidEmail(form.contactInfo.email)) {
      errors['contactInfo.email'] = 'Please enter a valid email address';
    }

    if (!form.contactInfo.phone?.trim()) {
      errors['contactInfo.phone'] = 'Phone number is required';
    }

    if (!form.contactInfo.country?.trim()) {
      errors['contactInfo.country'] = 'Country is required';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function validateContactForm(form: Partial<ContactForm>): ValidationResult {
  const errors: FormErrors = {};

  if (!form.name?.trim()) {
    errors.name = 'Name is required';
  }

  if (!form.email?.trim()) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(form.email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!form.phone?.trim()) {
    errors.phone = 'Phone number is required';
  }

  if (!form.subject?.trim()) {
    errors.subject = 'Subject is required';
  }

  if (!form.message?.trim()) {
    errors.message = 'Message is required';
  } else if (form.message.length < 10) {
    errors.message = 'Message must be at least 10 characters long';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function validateNewsletterSubscription(form: Partial<NewsletterSubscription>): ValidationResult {
  const errors: FormErrors = {};

  if (!form.email?.trim()) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(form.email)) {
    errors.email = 'Please enter a valid email address';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  // Basic phone validation - can be customized for specific regions
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

export function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format for Uganda numbers
  if (cleaned.startsWith('256')) {
    return `+${cleaned}`;
  } else if (cleaned.startsWith('0')) {
    return `+256${cleaned.substring(1)}`;
  } else if (cleaned.length === 9) {
    return `+256${cleaned}`;
  }
  
  return phone;
}

export function generateBookingReference(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `BOWI-${timestamp}-${random}`.toUpperCase();
}

export function calculateTourPrice(
  basePrice: number,
  adults: number,
  children: number,
  duration: number
): number {
  const adultPrice = basePrice * adults;
  const childPrice = (basePrice * 0.6) * children; // 60% of adult price for children
  return adultPrice + childPrice;
}

export function formatPrice(price: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(price);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function getDaysBetween(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
} 