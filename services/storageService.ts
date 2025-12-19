// Storage Service để quản lý localStorage
import { User, CartItem, Order, HealthStats, TripPlan } from '../types';

const STORAGE_KEYS = {
  USER: 'earth_trek_user',
  IS_LOGGED_IN: 'earth_trek_is_logged_in',
  CART: 'earth_trek_cart',
  ORDERS: 'earth_trek_orders',
  HEALTH_STATS: 'earth_trek_health_stats',
  LOCATION_HISTORY: 'earth_trek_location_history',
  TRIP_PLANS: 'earth_trek_trip_plans',
} as const;

export const storageService = {
  // User Management
  saveUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  },

  getUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  // Auth State
  saveLoginState: (isLoggedIn: boolean) => {
    localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, JSON.stringify(isLoggedIn));
  },

  getLoginState: (): boolean => {
    const data = localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN);
    return data ? JSON.parse(data) : false;
  },

  // Cart Management
  saveCart: (cart: CartItem[]) => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  },

  getCart: (): CartItem[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CART);
    return data ? JSON.parse(data) : [];
  },

  // Orders Management
  saveOrders: (orders: Order[]) => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  },

  getOrders: (): Order[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
  },

  addOrder: (order: Order) => {
    const orders = storageService.getOrders();
    orders.unshift(order);
    storageService.saveOrders(orders);
  },

  // Health Stats
  saveHealthStats: (stats: HealthStats) => {
    localStorage.setItem(STORAGE_KEYS.HEALTH_STATS, JSON.stringify(stats));
  },

  getHealthStats: (): HealthStats | null => {
    const data = localStorage.getItem(STORAGE_KEYS.HEALTH_STATS);
    return data ? JSON.parse(data) : null;
  },

  // Location History (for GPS tracking)
  saveLocation: (location: { lat: number; lng: number; timestamp: number; accuracy?: number }) => {
    const history = storageService.getLocationHistory();
    history.push(location);
    // Giữ tối đa 1000 điểm để không làm đầy storage
    if (history.length > 1000) {
      history.shift();
    }
    localStorage.setItem(STORAGE_KEYS.LOCATION_HISTORY, JSON.stringify(history));
  },

  getLocationHistory: (): Array<{ lat: number; lng: number; timestamp: number; accuracy?: number }> => {
    const data = localStorage.getItem(STORAGE_KEYS.LOCATION_HISTORY);
    return data ? JSON.parse(data) : [];
  },

  clearLocationHistory: () => {
    localStorage.removeItem(STORAGE_KEYS.LOCATION_HISTORY);
  },

  // Trip Plans Management
  saveTripPlans: (plans: TripPlan[]) => {
    localStorage.setItem(STORAGE_KEYS.TRIP_PLANS, JSON.stringify(plans));
  },

  getTripPlans: (): TripPlan[] => {
    const data = localStorage.getItem(STORAGE_KEYS.TRIP_PLANS);
    return data ? JSON.parse(data) : [];
  },

  addTripPlan: (plan: TripPlan) => {
    const plans = storageService.getTripPlans();
    plans.unshift(plan);
    storageService.saveTripPlans(plans);
  },

  // Clear all data (logout)
  clearAll: () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN);
    localStorage.removeItem(STORAGE_KEYS.CART);
    // Giữ orders và health stats sau logout
  },
};

