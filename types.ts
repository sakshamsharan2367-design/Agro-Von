
export type Language = 'en' | 'hi' | 'pa' | 'bho' | 'te';

export interface UserProfile {
  name: string;
  location: string;
  district: string;
  state: string;
  mobile: string;
  mainCrop: string;
  landArea: string;
}

export interface MandiPrice {
  crop: string;
  price: number;
  change: number;
  mandi: string;
  location: string;
  state: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'alert' | 'info' | 'success';
  time: string;
  read: boolean;
}

export interface Task {
  id: string;
  title: string;
  time: string;
  completed: boolean;
}

export interface NewsItem {
  id: string;
  title: string;
  category: 'MSP' | 'WEATHER' | 'POLICY';
  date: string;
  image: string;
  description: string;
  fullContent?: string;
}

export interface Scheme {
  id: string;
  title: string;
  description: string;
  url: string;
  icon: string;
  color: string;
}

export interface ForecastDay {
  day: string;
  temp: number;
  low: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'stormy';
  icon: string;
}

export interface AgroBozoResponse {
  device_status: string;
  timestamp: string;
  sensor_data: {
    temperature: number;
    moisture: number;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
  };
  levels: {
    temperature: string;
    moisture: string;
    nitrogen: string;
    phosphorus: string;
    potassium: string;
  };
  alerts: string[];
  recommendations: {
    text: string;
    urgency: 'HIGH' | 'MEDIUM' | 'LOW';
  }[];
  voice_summary: string;
}

export enum Page {
  LANDING = 'landing',
  AUTH = 'auth',
  SIGNUP = 'signup',
  DASHBOARD = 'dashboard',
  SOIL = 'soil',
  AGROBOT = 'agrobot',
  MARKET = 'market',
  PROFILE = 'profile',
  NEWS_DETAIL = 'news_detail'
}
