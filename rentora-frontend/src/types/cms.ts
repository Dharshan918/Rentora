export interface CmsBanner {
  bannerId: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  imageUrl?: string;
  bgGradient?: string;
  ctaText?: string;
  ctaLink?: string;
  promoCode?: string;
  displayOrder: number;
}

export type CmsBannerDto = CmsBanner;

export interface CmsFaq {
  faqId: string;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
}

export type CmsFaqDto = CmsFaq;

export interface CmsCity {
  cityId: string;
  name: string;
  slug: string;
  pincode: string;
  state: string;
  displayOrder: number;
}

export type CmsCityDto = CmsCity;

export interface CmsHomeResponse {
  banners: CmsBanner[];
  faqs: CmsFaq[];
  cities: CmsCity[];
}
