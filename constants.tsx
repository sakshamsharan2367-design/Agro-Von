
import { MandiPrice, NewsItem, Task, ForecastDay, Notification, Scheme } from './types';

export const LANGUAGES = [
  { id: 'en', label: 'English', sub: 'English', flag: 'GB' },
  { id: 'hi', label: 'हिंदी', sub: 'Hindi', flag: 'IN' },
  { id: 'pa', label: 'ਪੰਜਾਬੀ', sub: 'Punjabi', flag: 'IN' },
  { id: 'te', label: 'తెలుగు', sub: 'Telugu', flag: 'IN' },
  { id: 'bho', label: 'भोजपुरी', sub: 'Bhojpuri', flag: 'IN' },
];

export const MOCK_PRICES: MandiPrice[] = [
  { crop: 'Wheat', price: 2450, change: 1.2, mandi: 'Azadpur Mandi', location: 'North Delhi', state: 'Delhi' },
  { crop: 'Rice', price: 2210, change: 0.8, mandi: 'Narela Mandi', location: 'North West Delhi', state: 'Delhi' },
  { crop: 'Tomato', price: 2500, change: 12.4, mandi: 'Okhla Mandi', location: 'South East Delhi', state: 'Delhi' },
  { crop: 'Potato', price: 1100, change: -2.5, mandi: 'Najafgarh Mandi', location: 'South West Delhi', state: 'Delhi' },
  { crop: 'Onion', price: 2900, change: 5.6, mandi: 'Ghazipur Mandi', location: 'East Delhi', state: 'Delhi' },
  { crop: 'Maize', price: 2150, change: 3.1, mandi: 'Shahdara Mandi', location: 'North East Delhi', state: 'Delhi' },
  { crop: 'Mustard', price: 5400, change: 1.1, mandi: 'Gurugram Mandi', location: 'Old Gurugram', state: 'Haryana (NCR)' },
  { crop: 'Wheat', price: 2420, change: 0.4, mandi: 'Faridabad Mandi', location: 'NIT Faridabad', state: 'Haryana (NCR)' },
  { crop: 'Vegetables', price: 1850, change: 4.2, mandi: 'Noida Mandi', location: 'Sector 88', state: 'UP (NCR)' },
  { crop: 'Fruits', price: 3300, change: -1.2, mandi: 'Ghaziabad Mandi', location: 'Sahibabad', state: 'UP (NCR)' },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'Rain Alert: Delhi NCR',
    message: 'Light to moderate rain expected in your area within 2 hours. Move harvested crops to safety.',
    type: 'alert',
    time: '2 mins ago',
    read: false
  },
  {
    id: '2',
    title: 'Mandi Price High!',
    message: 'Wheat prices in Azadpur Mandi have hit an all-time season high of ₹2,450.',
    type: 'success',
    time: '15 mins ago',
    read: false
  },
  {
    id: '3',
    title: 'Fertilizer Stock Update',
    message: 'New urea stocks have arrived at the Narela Co-operative. Priority access for registered farmers.',
    type: 'info',
    time: '1 hour ago',
    read: false
  },
  {
    id: '4',
    title: 'Soil Moisture Low',
    message: 'Your field sensors in Sector 4 show moisture below 25%. Irrigation scheduled for 6:00 PM.',
    type: 'alert',
    time: '3 hours ago',
    read: true
  },
  {
    id: '5',
    title: 'New Scheme Available',
    message: 'Apply for the PM-Kisan 16th installment verification now through Agro-Von.',
    type: 'info',
    time: '5 hours ago',
    read: true
  },
  {
    id: '6',
    title: 'Payment Successful',
    message: 'Direct benefit transfer of ₹2,000 for seed subsidy has been credited to your bank account.',
    type: 'success',
    time: 'Yesterday',
    read: true
  }
];

export const MOCK_SCHEMES: Scheme[] = [
  {
    id: 's1',
    title: 'PM-Kisan Samman Nidhi',
    description: 'Get ₹6,000 yearly in 3 installments directly in your bank account.',
    url: 'https://pmkisan.gov.in/',
    icon: 'fa-hand-holding-dollar',
    color: 'bg-indigo-600'
  },
  {
    id: 's2',
    title: 'Fasal Bima Yojana',
    description: 'Insurance coverage and financial support in case of crop failure.',
    url: 'https://pmfby.gov.in/',
    icon: 'fa-shield-halved',
    color: 'bg-amber-600'
  },
  {
    id: 's3',
    title: 'Soil Health Card',
    description: 'Get your soil tested and receive expert crop-wise nutrient recommendations.',
    url: 'https://www.soilhealth.dac.gov.in/',
    icon: 'fa-vial-circle-check',
    color: 'bg-teal-600'
  },
  {
    id: 's4',
    title: 'Kisan Credit Card (KCC)',
    description: 'Access low-interest loans for your farming and cultivation needs.',
    url: 'https://www.myscheme.gov.in/schemes/kcc',
    icon: 'fa-credit-card',
    color: 'bg-rose-600'
  }
];

export const MOCK_TASKS: Task[] = [
  { id: '1', title: 'Irrigate the Northern wheat patch', time: '06:00 AM', completed: true },
  { id: '2', title: 'Check NPK levels in sector B', time: '09:00 AM', completed: false },
  { id: '3', title: 'Pick up fertilizer from NCR co-op', time: '02:00 PM', completed: false },
  { id: '4', title: 'Update mandi sales log', time: '07:00 PM', completed: false },
];

export const MOCK_NEWS: NewsItem[] = [
  {
    id: 'n1',
    title: 'Wheat MSP Increased by ₹150 for 2024-25 Season',
    category: 'MSP',
    date: 'Jan 24',
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?q=80&w=1000&auto=format&fit=crop',
    description: 'Government announces new minimum support price...'
  },
  {
    id: 'n2',
    title: 'Delhi NCR Pollution: Farming Advisory Issued',
    category: 'WEATHER',
    date: 'Jan 23',
    image: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=1000&auto=format&fit=crop',
    description: 'Guidelines for farmers to manage crop residue...'
  },
  {
    id: 'n3',
    title: 'New Digital Mandi Subsidy in Uttar Pradesh',
    category: 'POLICY',
    date: 'Jan 22',
    image: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?q=80&w=1000&auto=format&fit=crop',
    description: 'Up to 90% subsidy announced for smart devices...'
  }
];

export const MOCK_FORECAST: ForecastDay[] = [
  { day: 'Mon', temp: 28, low: 18, condition: 'sunny', icon: 'fa-sun' },
  { day: 'Tue', temp: 27, low: 17, condition: 'sunny', icon: 'fa-sun' },
  { day: 'Wed', temp: 24, low: 16, condition: 'cloudy', icon: 'fa-cloud' },
  { day: 'Thu', temp: 22, low: 15, condition: 'rainy', icon: 'fa-cloud-showers-heavy' },
  { day: 'Fri', temp: 23, low: 16, condition: 'cloudy', icon: 'fa-cloud-sun' },
  { day: 'Sat', temp: 26, low: 18, condition: 'sunny', icon: 'fa-sun' },
  { day: 'Sun', temp: 29, low: 19, condition: 'sunny', icon: 'fa-sun' },
];
