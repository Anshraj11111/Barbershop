export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  image: string;
  category: string;
  popular: boolean;
}

export interface Barber {
  id: string;
  name: string;
  title: string;
  image: string;
  rating: number;
  experience: number;
  specialties: string[];
  bio: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface Booking {
  id: string;
  customer_id: string;
  service_id: string;
  barber_id: string | null;
  booking_date: string;
  booking_time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  advance_paid: number;
  total_amount: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  notes: string;
  service: Service;
  barber: Barber | null;
  created_at: string;
  updated_at: string;
}

export interface WorkingHours {
  day: number;
  open: string;
  close: string;
  is_closed: boolean;
}

export interface Holiday {
  id: string;
  date: string;
  name: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: 'customer' | 'admin';
  avatar_url: string | null;
  created_at: string;
}

export interface DashboardStats {
  totalRevenue: number;
  todayBookings: number;
  pendingAppointments: number;
  completedAppointments: number;
  customerCount: number;
}

export type FaceShape = 'oval' | 'round' | 'square' | 'heart' | 'oblong' | 'diamond';

export interface HairstyleRecommendation {
  name: string;
  description: string;
  image: string;
  faceShapes: FaceShape[];
  match: number;
}
