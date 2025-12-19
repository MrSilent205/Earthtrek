
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  achievements: Achievement[];
  emergencyContacts: string[];
}

export interface Achievement {
  id: string;
  title: string;
  date: string;
  icon: string;
}

export interface TourLocation {
  id: string;
  name: string;
  description: string;
  difficulty: 'Khó' | 'Vừa' | 'Dễ' | 'Cực khó';
  image: string;
  distance: string;
  location: string;
  rating: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  variants: string[];
}

export interface CartItem extends Product {
  quantity: number;
  selectedVariant: string;
}

export type PaymentMethod = 'mobile_banking' | 'e_wallet' | 'cod';

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'Chờ xử lý' | 'Đang giao' | 'Đã giao';
  paymentMethod: PaymentMethod;
}

export interface HealthStats {
  steps: number;
  targetSteps: number;
  calories: number;
  distanceKm: number;
  heartRate: number;
  exerciseTimeMinutes: number;
}

export interface TripMember {
  id: string;
  name: string;
  age: number;
  phone: string;
  email?: string;
  emergencyContact?: string;
  healthConditions?: string;
  experienceLevel: 'Mới bắt đầu' | 'Có kinh nghiệm' | 'Chuyên nghiệp';
}

export interface TripPlan {
  id: string;
  tourId: string;
  tourName: string;
  tourLocation: string;
  tourImage: string;
  startDate: string;
  endDate?: string;
  duration: number; // số ngày
  members: TripMember[];
  guideId?: string;
  guideName?: string;
  guidePrice?: number;
  totalCost: number;
  status: 'Chờ xác nhận từ earth trek' | 'Đã xác nhận' | 'Đang diễn ra' | 'Đã hoàn thành' | 'Đã hủy';
  createdAt: string;
  notes?: string;
}
