import { Schema, model, Document, Types } from 'mongoose';

export interface IFooterSetting {
  socialLinks?: {
    facebook?: string;
    youtube?: string;
    tiktok?: string;
  };
  contactInfo?: {
    email?: string;
    phone?: string;
    address?: string;
  };
  policies?: {
    aboutUs?: string;
    privacyPolicy?: string;
    termsAndConditions?: string;
    returnPolicy?: string;
  };
  copyrightText?: string;
}

export interface IBannerImage {
  public_id: string;
  secure_url: string;
  provider?: 'cloudinary' | 'r2';
}

export interface IBannerSetting {
  images?: IBannerImage[];
  image?: IBannerImage;
  title?: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonLink?: string;
  showBannerContent?: boolean;
  showAnnouncement?: boolean;
  announcementText?: string;
  isSliding?: boolean;
  announcementBgColor?: string;
  announcementTextColor?: string;
}

export interface IShippingZone {
  name: string;
  cost: number;
  division?: string;
  districts?: string[];
}

export interface IChatWidgetSetting {
  enabled?: boolean;
  whatsappEnabled?: boolean;
  whatsappNumber?: string;
  whatsappMessage?: string;
  messengerEnabled?: boolean;
  messengerUsername?: string;
  autoOpen?: boolean;
  displayStyle?: 'expandable' | 'stacked';
  greetingText?: string;
}

export interface ITheme extends Document {
  tenantId: Types.ObjectId;
  themeId: string;
  primaryColor: string;
  primaryTextColor?: string;
  discountBadgeColor?: string;
  discountBadgeTextColor?: string;
  priceColor?: string;
  titleColor?: string;
  fontFamily: string;
  storeTitleFont?: string;
  storeTitleColor?: string;
  language?: string;
  currencySymbol?: string;
  footer?: IFooterSetting;
  banner?: IBannerSetting;
  chatWidget?: IChatWidgetSetting;
  buttonColors?: {
    addToCart?: string;
    addToCartText?: string;
    buyNow?: string;
    buyNowText?: string;
  };
  discountBadgeStyle?: 'save_amount' | 'save_percent' | 'percent_off' | 'sale' | 'custom';
  customLabels?: {
    save?: string;
    discountBadgeText?: string;
    addToCart?: string;
    buyNow?: string;
    topCategories?: string;
    seeAllCategories?: string;
    collections?: string;
  };
  shippingZones?: IShippingZone[];
  defaultShippingCost?: number;
  postOfficeDelivery?: {
    enabled: boolean;
    cost: number;
    label?: string;
  };
}

const footerSchema = new Schema<IFooterSetting>({
  socialLinks: {
    facebook: { type: String, default: '' },
    youtube: { type: String, default: '' },
    tiktok: { type: String, default: '' },
  },
  contactInfo: {
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
  },
  policies: {
    aboutUs: { type: String, default: '' },
    privacyPolicy: { type: String, default: '' },
    termsAndConditions: { type: String, default: '' },
    returnPolicy: { type: String, default: '' },
  },
  copyrightText: { type: String, default: '' },
}, { _id: false });

const bannerImageSchema = new Schema<IBannerImage>({
  public_id: { type: String, default: '' },
  secure_url: { type: String, default: '' },
  provider: { type: String, enum: ['cloudinary', 'r2'] },
}, { _id: false });

const bannerSchema = new Schema<IBannerSetting>({
  images: { type: [bannerImageSchema], default: [] },
  image: { type: bannerImageSchema, default: () => ({}) },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  description: { type: String, default: '' },
  buttonText: { type: String, default: '' },
  buttonLink: { type: String, default: '' },
  showBannerContent: { type: Boolean, default: true },
  showAnnouncement: { type: Boolean, default: false },
  announcementText: { type: String, default: '' },
  isSliding: { type: Boolean, default: false },
  announcementBgColor: { type: String, default: '#0f172a' },
  announcementTextColor: { type: String, default: '#ffffff' },
}, { _id: false });

const chatWidgetSchema = new Schema<IChatWidgetSetting>({
  enabled: { type: Boolean, default: false },
  whatsappEnabled: { type: Boolean, default: false },
  whatsappNumber: { type: String, default: '' },
  whatsappMessage: { type: String, default: 'Hello! I have a question about a product on your store.' },
  messengerEnabled: { type: Boolean, default: false },
  messengerUsername: { type: String, default: '' },
  autoOpen: { type: Boolean, default: false },
  displayStyle: { type: String, enum: ['expandable', 'stacked'], default: 'expandable' },
  greetingText: { type: String, default: 'Need help? Chat with us!' },
}, { _id: false });

const themeSchema = new Schema<ITheme>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, unique: true },
    themeId: { type: String, default: 'light' },
    primaryColor: { type: String, default: '#111827' },
    primaryTextColor: { type: String, default: '#ffffff' },
    discountBadgeColor: { type: String, default: '' },
    discountBadgeTextColor: { type: String, default: '' },
    priceColor: { type: String, default: '' },
    titleColor: { type: String, default: '' },
    fontFamily: { type: String, default: 'Inter' },
    storeTitleFont: { type: String, default: 'Inter' },
    storeTitleColor: { type: String, default: '' },
    language: { type: String, enum: ['en', 'bn'], default: 'en' },
    currencySymbol: { type: String, default: '৳' },
    footer: { type: footerSchema, default: () => ({}) },
    banner: { type: bannerSchema, default: () => ({}) },
    chatWidget: { type: chatWidgetSchema, default: () => ({}) },
    buttonColors: {
      addToCart: { type: String, default: '' },
      addToCartText: { type: String, default: '' },
      buyNow: { type: String, default: '' },
      buyNowText: { type: String, default: '' },
    },
    discountBadgeStyle: {
      type: String,
      enum: ['save_amount', 'save_percent', 'percent_off', 'sale', 'custom'],
      default: 'save_amount',
    },
    customLabels: {
      save: { type: String, default: '' },
      discountBadgeText: { type: String, default: '' },
      addToCart: { type: String, default: '' },
      buyNow: { type: String, default: '' },
      topCategories: { type: String, default: '' },
      seeAllCategories: { type: String, default: '' },
      collections: { type: String, default: '' },
    },
    shippingZones: {
      type: [
        {
          name: { type: String, required: true },
          cost: { type: Number, required: true, default: 0 },
          division: { type: String, default: '' },
          districts: [{ type: String }],
        }
      ],
      default: [],
    },
    defaultShippingCost: { type: Number, default: 120 },
    postOfficeDelivery: {
      enabled: { type: Boolean, default: false },
      cost: { type: Number, default: 60 },
      label: { type: String, default: 'ডাক বিভাগ / পোস্ট অফিস' },
    },
  },
  { timestamps: true }
);

export const Theme = model<ITheme>('Theme', themeSchema);
