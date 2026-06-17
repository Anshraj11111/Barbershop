import type { Service, Barber, HairstyleRecommendation, WorkingHours } from '../types';

// Each image is unique — no photo appears more than once across the entire app.

export const SERVICES: Service[] = [
  {
    id: '1',
    name: 'Classic Haircut',
    description: 'Precision cut tailored to your style and face shape. Includes wash, cut, and style with premium products.',
    duration: 30,
    price: 399,
    image: 'https://images.pexels.com/photos/1804638/pexels-photo-1804638.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Haircuts',
    popular: true,
  },
  {
    id: '2',
    name: 'Premium Haircut & Beard',
    description: 'Complete grooming with haircut, beard trim, and hot towel treatment for the full experience.',
    duration: 45,
    price: 599,
    image: 'https://images.pexels.com/photos/7447120/pexels-photo-7447120.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Haircuts',
    popular: true,
  },
  {
    id: '3',
    name: 'Hot Towel Shave',
    description: 'Traditional straight razor shave with hot towel ritual and premium shaving products.',
    duration: 30,
    price: 299,
    image: 'https://images.pexels.com/photos/6007400/pexels-photo-6007400.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Shaves',
    popular: false,
  },
  {
    id: '4',
    name: 'Beard Sculpting',
    description: 'Expert beard shaping, styling, and conditioning with premium beard oils and balms.',
    duration: 25,
    price: 249,
    image: 'https://images.pexels.com/photos/7447146/pexels-photo-7447146.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Beard',
    popular: false,
  },
  {
    id: '5',
    name: 'Hair Coloring',
    description: 'Professional hair coloring with ammonia-free products. Full grey coverage or fashion colors.',
    duration: 60,
    price: 799,
    image: 'https://images.pexels.com/photos/3993291/pexels-photo-3993291.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Color',
    popular: false,
  },
  {
    id: '6',
    name: 'Kids Haircut',
    description: 'Fun and gentle haircut experience for children under 12 in a comfortable environment.',
    duration: 20,
    price: 199,
    image: 'https://images.pexels.com/photos/5282408/pexels-photo-5282408.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Haircuts',
    popular: false,
  },
  {
    id: '7',
    name: 'Facial Treatment',
    description: 'Deep cleansing facial with charcoal mask, extraction, and moisturizing treatment.',
    duration: 40,
    price: 499,
    image: 'https://images.pexels.com/photos/2521978/pexels-photo-2521978.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Treatments',
    popular: true,
  },
  {
    id: '8',
    name: 'The Royal Package',
    description: 'Our signature full-service: haircut, beard, shave, facial, and relaxing scalp massage.',
    duration: 90,
    price: 1199,
    image: 'https://images.pexels.com/photos/13138476/pexels-photo-13138476.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Packages',
    popular: true,
  },
];

export const BARBERS: Barber[] = [
  {
    id: '1',
    name: 'Marcus Rivera',
    title: 'Master Barber',
    image: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
    rating: 4.9,
    experience: 12,
    specialties: ['Fades', 'Beard Sculpting', 'Hot Towel Shave'],
    bio: 'With over a decade of experience, Marcus is known for flawless fades and meticulous attention to detail.',
  },
  {
    id: '2',
    name: 'James Chen',
    title: 'Senior Stylist',
    image: 'https://images.pexels.com/photos/428361/pexels-photo-428361.jpeg?auto=compress&cs=tinysrgb&w=300',
    rating: 4.8,
    experience: 8,
    specialties: ['Classic Cuts', 'Hair Coloring', 'Styling'],
    bio: "James brings a contemporary edge to classic techniques, specializing in modern gentlemen's styling.",
  },
  {
    id: '3',
    name: 'Dante Williams',
    title: 'Style Expert',
    image: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=300',
    rating: 4.7,
    experience: 6,
    specialties: ['Textured Cuts', 'Kids Cuts', 'Facial Treatments'],
    bio: "Dante's creative approach and warm personality make every visit an enjoyable experience.",
  },
];

export const HAIRSTYLE_RECOMMENDATIONS: HairstyleRecommendation[] = [
  {
    name: 'Classic Pompadour',
    description: 'Volume on top with sleek sides. A timeless look for formal and casual settings.',
    image: 'https://images.pexels.com/photos/6876708/pexels-photo-6876708.jpeg?auto=compress&cs=tinysrgb&w=400',
    faceShapes: ['oval', 'oblong'],
    match: 95,
  },
  {
    name: 'Textured Crop',
    description: 'Short, textured top with faded sides. Modern and low maintenance.',
    image: 'https://images.pexels.com/photos/7447126/pexels-photo-7447126.jpeg?auto=compress&cs=tinysrgb&w=400',
    faceShapes: ['round', 'square'],
    match: 90,
  },
  {
    name: 'Side Part',
    description: 'Clean side part with tapered sides. Professional and versatile.',
    image: 'https://images.pexels.com/photos/7447149/pexels-photo-7447149.jpeg?auto=compress&cs=tinysrgb&w=400',
    faceShapes: ['oval', 'diamond', 'heart'],
    match: 88,
  },
  {
    name: 'Buzz Cut',
    description: 'Uniform short length all over. Bold and confident statement.',
    image: 'https://images.pexels.com/photos/19664871/pexels-photo-19664871.jpeg?auto=compress&cs=tinysrgb&w=400',
    faceShapes: ['oval', 'square', 'diamond'],
    match: 85,
  },
  {
    name: 'Undercut',
    description: 'Long top with disconnected short sides. Edgy and statement-making.',
    image: 'https://images.pexels.com/photos/30547746/pexels-photo-30547746.jpeg?auto=compress&cs=tinysrgb&w=400',
    faceShapes: ['round', 'heart', 'oblong'],
    match: 87,
  },
  {
    name: 'Quiff',
    description: 'Swept-up front with textured styling. Classic meets contemporary.',
    image: 'https://images.pexels.com/photos/12505400/pexels-photo-12505400.jpeg?auto=compress&cs=tinysrgb&w=400',
    faceShapes: ['oval', 'square', 'diamond'],
    match: 92,
  },
];

export const WORKING_HOURS: WorkingHours[] = [
  { day: 0, open: '10:00', close: '18:00', is_closed: false },
  { day: 1, open: '09:00', close: '20:00', is_closed: false },
  { day: 2, open: '09:00', close: '20:00', is_closed: false },
  { day: 3, open: '09:00', close: '20:00', is_closed: false },
  { day: 4, open: '09:00', close: '20:00', is_closed: false },
  { day: 5, open: '09:00', close: '20:00', is_closed: false },
  { day: 6, open: '09:00', close: '18:00', is_closed: false },
];

export const TESTIMONIALS = [
  {
    name: 'David Mitchell',
    role: 'Regular Client',
    text: 'Elite Barber transformed my grooming routine. The attention to detail is unmatched, and the booking experience is seamless.',
    rating: 5,
  },
  {
    name: 'Sarah Thompson',
    role: 'Gift Customer',
    text: "Booked a Royal Package for my husband's birthday. He was absolutely thrilled with the experience. Will definitely return!",
    rating: 5,
  },
  {
    name: 'Michael Rodriguez',
    role: 'VIP Member',
    text: "I've been to premium barbershops across the country, and Elite Barber stands out. The ambiance, the skill, the service — all top-tier.",
    rating: 5,
  },
];

export const STATS = [
  { label: 'Years of Excellence', value: '15+' },
  { label: 'Happy Clients', value: '12K+' },
  { label: 'Expert Barbers', value: '8' },
  { label: '5-Star Reviews', value: '2.5K+' },
];

export const GALLERY_IMAGES = [
  'https://images.pexels.com/photos/1813350/pexels-photo-1813350.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/2076930/pexels-photo-2076930.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/19664890/pexels-photo-19664890.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/19664876/pexels-photo-19664876.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/16372646/pexels-photo-16372646.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/19664889/pexels-photo-19664889.jpeg?auto=compress&cs=tinysrgb&w=400',
];
