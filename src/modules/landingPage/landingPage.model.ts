import { Schema, model, Types } from 'mongoose';

export interface ILandingPage {
  _id?: Types.ObjectId;
  tenantId: Types.ObjectId;
  productId?: Types.ObjectId | null;
  templateId: string;
  slug: string;
  title: string;
  isPublished: boolean;
  primaryColor: string;
  accentColor: string;
  ctaBgColor: string;
  logoUrl?: string;
  contactButtonText: string;
  contactPhone?: string;
  heroTitle: string;
  heroSubtitle?: string;
  heroCtaText: string;
  heroImage?: string;
  benefitsTitle: string;
  benefitsSubtitle?: string;
  benefitsImage?: string;
  benefitsList: string[];
  benefitsCtaText: string;
  comparisonTitle: string;
  comparisonSubtitle?: string;
  ourTitle: string;
  ourPoints: string[];
  othersTitle: string;
  othersPoints: string[];
  callBannerTitle: string;
  callBannerButtonText: string;
  checkoutTitle: string;
  checkoutButtonText: string;
  insideDhakaShipping: number;
  outsideDhakaShipping: number;
  customPrice?: number | null;
  countdownEnabled?: boolean;
  countdownEndDate?: string;
  sectionColors?: {
    heroBg?: string;
    heroText?: string;
    benefitsBg?: string;
    benefitsText?: string;
    comparisonBg?: string;
    comparisonText?: string;
    callBannerBg?: string;
    callBannerText?: string;
    checkoutBg?: string;
    checkoutText?: string;
  };
  footerText?: string;
  views: number;
  ordersCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const landingPageSchema = new Schema<ILandingPage>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: false, default: null },
    templateId: { type: String, default: 'lp-01', trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    isPublished: { type: Boolean, default: true },
    primaryColor: { type: String, default: '#6b1038', trim: true },
    accentColor: { type: String, default: '#facc15', trim: true },
    ctaBgColor: { type: String, default: '#dc2626', trim: true },
    logoUrl: { type: String, trim: true },
    contactButtonText: { type: String, default: 'Contact us', trim: true },
    contactPhone: { type: String, trim: true },
    heroTitle: { type: String, required: true, trim: true },
    heroSubtitle: { type: String, default: '', trim: true },
    heroCtaText: { type: String, default: 'অর্ডার করুন', trim: true },
    heroImage: { type: String, trim: true },
    benefitsTitle: { type: String, default: 'প্রোডাক্টের উপকারিতা', trim: true },
    benefitsSubtitle: { type: String, default: '', trim: true },
    benefitsImage: { type: String, trim: true },
    benefitsList: { type: [String], default: [] },
    benefitsCtaText: { type: String, default: 'অর্ডার করুন', trim: true },
    comparisonTitle: { type: String, default: 'আমরা VS অন্যরা', trim: true },
    comparisonSubtitle: { type: String, default: '', trim: true },
    ourTitle: { type: String, default: 'আমাদের প্রোডাক্ট', trim: true },
    ourPoints: { type: [String], default: [] },
    othersTitle: { type: String, default: 'বাজারের অন্যান্য প্রোডাক্ট', trim: true },
    othersPoints: { type: [String], default: [] },
    callBannerTitle: { type: String, default: 'ফোনে অর্ডার করুন অথবা প্রয়োজনে কল করুন', trim: true },
    callBannerButtonText: { type: String, default: 'ফোন করুন', trim: true },
    checkoutTitle: { type: String, default: 'অর্ডার করতে নিচের ফর্মটি পূরণ করুন', trim: true },
    checkoutButtonText: { type: String, default: 'অর্ডার করুন', trim: true },
    insideDhakaShipping: { type: Number, default: 80, min: 0 },
    outsideDhakaShipping: { type: Number, default: 120, min: 0 },
    customPrice: { type: Number, default: null, min: 0 },
    countdownEnabled: { type: Boolean, default: true },
    countdownEndDate: { type: String, trim: true, default: '' },
    sectionColors: {
      type: {
        heroBg: String,
        heroText: String,
        benefitsBg: String,
        benefitsText: String,
        comparisonBg: String,
        comparisonText: String,
        callBannerBg: String,
        callBannerText: String,
        checkoutBg: String,
        checkoutText: String,
      },
      default: {},
    },
    footerText: { type: String, trim: true },
    views: { type: Number, default: 0 },
    ordersCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

landingPageSchema.index({ tenantId: 1, slug: 1 }, { unique: true });
landingPageSchema.index({ tenantId: 1, createdAt: -1 });

export const LandingPage = model<ILandingPage>('LandingPage', landingPageSchema);
