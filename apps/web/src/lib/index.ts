// place files you want to import through the `$lib` alias in this folder.

// Components
export { default as Header } from './components/Header.svelte';
export { default as Footer } from './components/Footer.svelte';
export { default as Hero } from './components/Hero.svelte';
export { default as WhyUs } from './components/WhyUs.svelte';
export { default as FeaturedDestinations } from './components/FeaturedDestinations.svelte';
export { default as FeaturedTours } from './components/FeaturedTours.svelte';
export { default as Testimonials } from './components/Testimonials.svelte';
export { default as CallToAction } from './components/CallToAction.svelte';

// Appwrite Configuration
export * from './appwrite/config';
export * from './appwrite/services';
export * from './appwrite/seedData';

// API Utilities
export * from './utils/appwriteApi';
export * from './utils/validation';

// Types
export * from './types';

// Data
export * from './data/sampleData';

// Stores
export * from './stores/bookingStore';
