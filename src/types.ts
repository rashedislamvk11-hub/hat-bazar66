export interface Review {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string; // Base64
  productType: 'key' | 'file' | 'link' | 'text';
  productData: string; // Exposed after order approval
  reviews: Review[];
  salesCount: number;
  averageRating: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerWhatsApp?: string;
  customerEmail: string;
  productId: string;
  productName: string;
  price: number;
  paymentMethod: 'bKash' | 'Nagad';
  senderNumber: string;
  trxId: string;
  amountPaid: number;
  couponCode?: string;
  discountAmount?: number;
  status: 'pending' | 'approved' | 'rejected';
  rejectReason?: string;
  productData?: string; // Revealed link/key
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchase?: number;
  isActive: boolean;
}

export interface WebsiteSettings {
  logo: string; // Base64 or Empty (for default icon)
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  telegram: string;
  facebook: string;
  bKashNumber: string;
  bKashLogo: string; // Base64 or empty
  bKashQrCode: string; // Base64 or empty
  nagadNumber: string;
  nagadLogo: string; // Base64 or empty
  nagadQrCode: string; // Base64 or empty
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string; // Base64 or default
  heroButtonText: string;
  // WhatsApp Automation Configurations
  waAutomationEnabled?: boolean;
  waGatewayType?: 'ultramsg' | 'greenapi' | 'generic' | 'none';
  waInstanceId?: string;
  waToken?: string;
  waGenericUrl?: string;
  waCustomMessageTemplate?: string;
}
