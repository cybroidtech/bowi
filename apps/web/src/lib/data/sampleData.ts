import type { Destination, Tour, Testimonial, BookingForm } from '$lib/types';

export const sampleDestinations: Destination[] = [
  {
    id: 'bwindi',
    name: 'Bwindi Impenetrable National Park',
    location: 'Southwestern Uganda',
    description: 'Home to half of the world\'s remaining mountain gorillas, Bwindi offers unforgettable gorilla trekking experiences in pristine rainforest.',
    image: '/assets/img/travel/feeding-gorilla.jpg',
    tag: 'Most Popular',
    toursCount: 15,
    rating: 4.9,
    reviewCount: 312,
    startingPrice: 1250,
    region: 'Southwestern Uganda',
    highlights: ['Gorilla Trekking', 'Rainforest', 'Bird Watching', 'Cultural Village Visits'],
    coordinates: { lat: -1.0586, lng: 29.7194 }
  },
  {
    id: 'murchison-falls',
    name: 'Murchison Falls National Park',
    location: 'Northwestern Uganda',
    description: 'Witness the powerful Murchison Falls where the Nile River forces through a narrow gorge, creating one of Africa\'s most spectacular waterfalls.',
    image: '/assets/img/travel/Murchison-Falls.avif',
    tag: 'Best Value',
    toursCount: 12,
    rating: 4.8,
    reviewCount: 245,
    startingPrice: 980,
    region: 'Northwestern Uganda',
    highlights: ['Murchison Falls', 'Wildlife Safari', 'Nile River Cruise', 'Big Five'],
    coordinates: { lat: 2.1833, lng: 31.7833 }
  },
  {
    id: 'queen-elizabeth',
    name: 'Queen Elizabeth National Park',
    location: 'Western Uganda',
    description: 'Experience diverse wildlife including tree-climbing lions, elephants, and over 600 bird species in this biodiverse savanna landscape.',
    image: '/assets/img/travel/Queen-Elizabeth.jpg',
    toursCount: 18,
    rating: 4.7,
    reviewCount: 189,
    startingPrice: 850,
    region: 'Western Uganda',
    highlights: ['Tree-climbing Lions', 'Elephants', 'Bird Watching', 'Kazinga Channel'],
    coordinates: { lat: -0.1833, lng: 30.0167 }
  },
  {
    id: 'kibale',
    name: 'Kibale National Park',
    location: 'Western Uganda',
    description: 'Track chimpanzees in their natural habitat and explore the lush tropical forest home to 13 primate species and diverse wildlife.',
    image: '/assets/img/travel/Kibale-Forest.jpg',
    tag: 'Limited Spots',
    toursCount: 8,
    rating: 4.9,
    reviewCount: 156,
    startingPrice: 1150,
    region: 'Western Uganda',
    highlights: ['Chimpanzee Tracking', 'Primate Watching', 'Forest Walks', 'Bird Watching'],
    coordinates: { lat: 0.4500, lng: 30.4000 }
  },
  {
    id: 'lake-mburo',
    name: 'Lake Mburo National Park',
    location: 'Western Uganda',
    description: 'A compact gem featuring rolling hills, open savannas, and a beautiful lake perfect for boat safaris and walking safaris.',
    image: '/assets/img/travel/Lake-Mburo.jpg',
    toursCount: 6,
    rating: 4.6,
    reviewCount: 98,
    startingPrice: 750,
    region: 'Western Uganda',
    highlights: ['Walking Safari', 'Boat Safari', 'Zebras', 'Impala'],
    coordinates: { lat: -0.6333, lng: 30.9667 }
  },
  {
    id: 'rwenzori',
    name: 'Rwenzori Mountains',
    location: 'Western Uganda',
    description: 'Challenge yourself with a trek through the mystical Mountains of the Moon, home to unique alpine vegetation and stunning glaciers.',
    image: '/assets/img/travel/Mount-Rwenzori-Peak.webp',
    toursCount: 4,
    rating: 4.9,
    reviewCount: 67,
    startingPrice: 2950,
    region: 'Western Uganda',
    highlights: ['Mountain Trekking', 'Alpine Scenery', 'Glaciers', 'Unique Flora'],
    coordinates: { lat: 0.3833, lng: 29.8833 }
  }
];

export const sampleTours: Tour[] = [
  {
    id: 'gorilla-trekking-3days',
    title: 'Gorilla Trekking Adventure',
    description: 'Experience the thrill of tracking and observing mountain gorillas in their natural habitat at Bwindi Impenetrable National Park.',
    image: '/assets/img/travel/Bwindi-impenetrable-national-park.jpeg',
    badge: { type: 'top-rated', text: 'Top Rated' },
    price: 1250,
    duration: 3,
    maxGroupSize: 8,
    highlights: ['Bwindi Forest', 'Gorilla Trekking', 'Local Culture'],
    rating: 4.8,
    reviewCount: 95,
    destinations: ['bwindi'],
    tourType: 'gorilla-trekking',
    difficulty: 'moderate',
    included: [
      'Gorilla trekking permit',
      'Accommodation (2 nights)',
      'All meals',
      'Transportation',
      'Professional guide',
      'Park fees'
    ],
    excluded: [
      'International flights',
      'Travel insurance',
      'Personal expenses',
      'Tips and gratuities'
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival and Briefing',
        description: 'Arrive in Bwindi, meet your guide, and attend a comprehensive briefing about gorilla trekking.',
        activities: ['Airport pickup', 'Transfer to lodge', 'Trekking briefing', 'Cultural village visit'],
        accommodation: 'Bwindi Lodge',
        meals: ['lunch', 'dinner']
      },
      {
        day: 2,
        title: 'Gorilla Trekking',
        description: 'Early morning trek to find and observe mountain gorillas in their natural habitat.',
        activities: ['Early breakfast', 'Gorilla trekking', 'Gorilla observation', 'Return to lodge'],
        accommodation: 'Bwindi Lodge',
        meals: ['breakfast', 'lunch', 'dinner']
      },
      {
        day: 3,
        title: 'Departure',
        description: 'Morning at leisure before transfer to airport for departure.',
        activities: ['Breakfast', 'Optional activities', 'Airport transfer'],
        meals: ['breakfast']
      }
    ],
    availableDates: ['2024-03-15', '2024-03-22', '2024-03-29', '2024-04-05'],
    maxSpots: 8,
    currentSpots: 3
  },
  {
    id: 'murchison-safari-4days',
    title: 'Murchison Falls Wildlife Safari',
    description: 'Discover the Big Five and witness the spectacular Murchison Falls on this comprehensive wildlife safari experience.',
    image: '/assets/img/travel/Murchison-Falls-National-Park.jpeg',
    badge: { type: 'limited', text: 'Only 4 Spots!' },
    price: 1850,
    duration: 4,
    maxGroupSize: 6,
    highlights: ['Murchison Falls', 'Wildlife Safari', 'Nile River'],
    rating: 4.6,
    reviewCount: 55,
    destinations: ['murchison-falls'],
    tourType: 'wildlife-safari',
    difficulty: 'easy',
    included: [
      'All park fees',
      'Accommodation (3 nights)',
      'All meals',
      'Game drives',
      'Boat cruise',
      'Professional guide'
    ],
    excluded: [
      'International flights',
      'Travel insurance',
      'Personal expenses',
      'Tips and gratuities'
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival and Game Drive',
        description: 'Arrive at Murchison Falls and enjoy an afternoon game drive.',
        activities: ['Airport pickup', 'Transfer to lodge', 'Afternoon game drive'],
        accommodation: 'Paraa Safari Lodge',
        meals: ['lunch', 'dinner']
      },
      {
        day: 2,
        title: 'Full Day Safari',
        description: 'Morning game drive and afternoon boat cruise on the Nile.',
        activities: ['Morning game drive', 'Boat cruise', 'Wildlife viewing'],
        accommodation: 'Paraa Safari Lodge',
        meals: ['breakfast', 'lunch', 'dinner']
      },
      {
        day: 3,
        title: 'Murchison Falls Visit',
        description: 'Visit the spectacular falls and enjoy another game drive.',
        activities: ['Falls visit', 'Game drive', 'Photography'],
        accommodation: 'Paraa Safari Lodge',
        meals: ['breakfast', 'lunch', 'dinner']
      },
      {
        day: 4,
        title: 'Departure',
        description: 'Morning game drive before transfer to airport.',
        activities: ['Morning game drive', 'Breakfast', 'Airport transfer'],
        meals: ['breakfast']
      }
    ],
    availableDates: ['2024-03-18', '2024-03-25', '2024-04-01', '2024-04-08'],
    maxSpots: 6,
    currentSpots: 2
  },
  {
    id: 'kibale-chimpanzee-2days',
    title: 'Kibale Chimpanzee Tracking',
    description: 'Track our closest relatives in the wild and learn about their behavior from expert local guides in Kibale Forest.',
    image: '/assets/img/travel/chimpanzees-in-kibale.jpg',
    badge: { type: 'new', text: 'Newly Added' },
    price: 950,
    duration: 2,
    maxGroupSize: 8,
    highlights: ['Kibale Forest', 'Chimpanzee Tracking', 'Bird Watching'],
    rating: 4.9,
    reviewCount: 72,
    destinations: ['kibale'],
    tourType: 'chimpanzee-tracking',
    difficulty: 'easy',
    included: [
      'Chimpanzee tracking permit',
      'Accommodation (1 night)',
      'All meals',
      'Forest walks',
      'Professional guide'
    ],
    excluded: [
      'International flights',
      'Travel insurance',
      'Personal expenses',
      'Tips and gratuities'
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival and Forest Walk',
        description: 'Arrive in Kibale and enjoy an afternoon forest walk.',
        activities: ['Airport pickup', 'Transfer to lodge', 'Forest walk', 'Bird watching'],
        accommodation: 'Kibale Forest Lodge',
        meals: ['lunch', 'dinner']
      },
      {
        day: 2,
        title: 'Chimpanzee Tracking',
        description: 'Early morning chimpanzee tracking in Kibale Forest.',
        activities: ['Early breakfast', 'Chimpanzee tracking', 'Forest exploration', 'Departure'],
        meals: ['breakfast', 'lunch']
      }
    ],
    availableDates: ['2024-03-20', '2024-03-27', '2024-04-03', '2024-04-10'],
    maxSpots: 8,
    currentSpots: 5
  }
];

export const sampleTestimonials: Testimonial[] = [
  {
    id: '1',
    name: 'Michael Johnson',
    role: 'Adventure Traveler',
    image: '/assets/img/person/person-m-9.webp',
    content: 'Bowi Tours & Travel exceeded all our expectations! The gorilla trekking experience in Bwindi was absolutely magical. Our guide was incredibly knowledgeable and made us feel safe throughout the entire journey. The accommodations were perfect and the local food was delicious.',
    rating: 5,
    tourId: 'gorilla-trekking-3days',
    destinationId: 'bwindi',
    createdAt: '2024-02-15'
  },
  {
    id: '2',
    name: 'Sarah Williams',
    role: 'Family Traveler',
    image: '/assets/img/person/person-f-5.webp',
    content: 'Our family safari to Murchison Falls was the highlight of our year! The kids were thrilled to see elephants, lions, and giraffes up close. The boat cruise on the Nile was spectacular. Bowi Tours made everything seamless from start to finish.',
    rating: 5,
    tourId: 'murchison-safari-4days',
    destinationId: 'murchison-falls',
    createdAt: '2024-02-10'
  },
  {
    id: '3',
    name: 'Emma Rodriguez',
    role: 'Wildlife Enthusiast',
    image: '/assets/img/person/person-f-12.webp',
    content: 'The chimpanzee tracking in Kibale was an unforgettable experience. Our guide\'s expertise in primate behavior made the encounter so much more meaningful. Bowi Tours\' commitment to conservation and local community support is truly commendable.',
    rating: 5,
    tourId: 'kibale-chimpanzee-2days',
    destinationId: 'kibale',
    createdAt: '2024-02-08'
  },
  {
    id: '4',
    name: 'Lisa Chen',
    role: 'Solo Traveler',
    image: '/assets/img/person/person-m-12.webp',
    content: 'As a solo female traveler, I felt completely safe and well-cared for throughout my entire trip. The cultural village visits were eye-opening, and the local guides shared fascinating insights about Ugandan traditions. Highly recommend Bowi Tours!',
    rating: 5,
    createdAt: '2024-02-05'
  },
  {
    id: '5',
    name: 'David Thompson',
    role: 'Mountain Climber',
    image: '/assets/img/person/person-m-13.webp',
    content: 'The Rwenzori Mountains trek was challenging but absolutely worth it! The alpine scenery was breathtaking, and our mountain guides were professional and encouraging. Bowi Tours\' attention to detail and safety standards are outstanding.',
    rating: 5,
    destinationId: 'rwenzori',
    createdAt: '2024-02-01'
  }
];

export const tourTypes = [
  { value: 'gorilla-trekking', label: 'Gorilla Trekking' },
  { value: 'wildlife-safari', label: 'Wildlife Safari' },
  { value: 'chimpanzee-tracking', label: 'Chimpanzee Tracking' },
  { value: 'cultural-tour', label: 'Cultural Tour' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'luxury-safari', label: 'Luxury Safari' }
];

export const destinations = [
  { value: 'bwindi', label: 'Bwindi Impenetrable National Park' },
  { value: 'murchison-falls', label: 'Murchison Falls National Park' },
  { value: 'queen-elizabeth', label: 'Queen Elizabeth National Park' },
  { value: 'kibale', label: 'Kibale National Park' },
  { value: 'lake-mburo', label: 'Lake Mburo National Park' },
  { value: 'rwenzori', label: 'Rwenzori Mountains' }
]; 