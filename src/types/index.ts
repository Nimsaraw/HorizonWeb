// Horizon E-commerce Types

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  qty: number;
  deliveryFeeColombo: number;
  deliveryFeeOther: number;
  dateAdded: string;
  category: Category;
  brand: Brand;
  model: Model;
  color: Color;
  condition: Condition;
  status: Status;
  images: string[];
  seller: User;
}

export interface Category {
  id: number;
  name: string;
}

export interface Brand {
  id: number;
  name: string;
}

export interface Model {
  id: number;
  name: string;
}

export interface Color {
  id: number;
  name: string;
}

export interface Condition {
  id: number;
  name: string;
}

export interface Status {
  id: number;
  name: string;
}

export interface User {
  email: string;
  firstName: string;
  lastName: string;
  mobile?: string;
  joinedDate?: string;
  profileImage?: string;
}

export interface CartItem {
  id: number;
  product: Product;
  qty: number;
}

export interface WatchlistItem {
  id: number;
  product: Product;
}

export interface Address {
  id: number;
  line1: string;
  line2?: string;
  postalCode: string;
  city: City;
}

export interface City {
  id: number;
  name: string;
  district: District;
}

export interface District {
  id: number;
  name: string;
  province: Province;
}

export interface Province {
  id: number;
  name: string;
}

export interface Invoice {
  id: number;
  orderId: string;
  date: string;
  total: number;
  qty: number;
  status: number;
  product: Product;
  user: User;
}