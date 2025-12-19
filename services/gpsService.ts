// GPS Service để quản lý Geolocation API

export interface LocationData {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
  altitude?: number;
  heading?: number;
  speed?: number;
}

export interface TrackingOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
}

class GPSService {
  private watchId: number | null = null;
  private onLocationUpdateCallback: ((location: LocationData) => void) | null = null;
  private isTracking = false;

  // Kiểm tra xem browser có support Geolocation không
  isSupported(): boolean {
    return 'geolocation' in navigator;
  }

  // Lấy vị trí hiện tại một lần
  async getCurrentPosition(options: TrackingOptions = {}): Promise<LocationData | null> {
    if (!this.isSupported()) {
      console.warn('Geolocation không được hỗ trợ trên trình duyệt này');
      return null;
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: LocationData = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy || 0,
            timestamp: position.timestamp,
            altitude: position.coords.altitude || undefined,
            heading: position.coords.heading || undefined,
            speed: position.coords.speed || undefined,
          };
          resolve(location);
        },
        (error) => {
          console.error('Lỗi lấy vị trí GPS:', error);
          reject(error);
        },
        {
          enableHighAccuracy: options.enableHighAccuracy ?? true,
          timeout: options.timeout ?? 10000,
          maximumAge: options.maximumAge ?? 0,
        }
      );
    });
  }

  // Bắt đầu tracking liên tục
  startTracking(
    onUpdate: (location: LocationData) => void,
    options: TrackingOptions = {}
  ): boolean {
    if (!this.isSupported()) {
      console.warn('Geolocation không được hỗ trợ');
      return false;
    }

    if (this.isTracking) {
      console.warn('Đang tracking rồi, dừng tracking cũ trước');
      this.stopTracking();
    }

    this.onLocationUpdateCallback = onUpdate;
    this.isTracking = true;

    this.watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location: LocationData = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy || 0,
          timestamp: position.timestamp,
          altitude: position.coords.altitude || undefined,
          heading: position.coords.heading || undefined,
          speed: position.coords.speed || undefined,
        };

        if (this.onLocationUpdateCallback) {
          this.onLocationUpdateCallback(location);
        }
      },
      (error) => {
        console.error('Lỗi tracking GPS:', error);
        this.isTracking = false;
      },
      {
        enableHighAccuracy: options.enableHighAccuracy ?? true,
        timeout: options.timeout ?? 10000,
        maximumAge: options.maximumAge ?? 5000, // Cache 5 giây
      }
    );

    return true;
  }

  // Dừng tracking
  stopTracking(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.isTracking = false;
    this.onLocationUpdateCallback = null;
  }

  // Kiểm tra trạng thái tracking
  getTrackingState(): boolean {
    return this.isTracking;
  }

  // Tính khoảng cách giữa 2 điểm (Haversine formula)
  calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number {
    const R = 6371; // Bán kính Trái Đất (km)
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Khoảng cách tính bằng km
  }

  private toRad(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }
}

export const gpsService = new GPSService();

