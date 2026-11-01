export type ProductCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR';
export type ProductStatus = 'DRAFT' | 'PENDING_REVIEW' | 'ACTIVE' | 'PAUSED' | 'REJECTED';

export interface Category {
  categoryId: string;
  parentId?: string | null;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  displayOrder: number;
  children?: Category[];
}

export interface ProductImage {
  imageId: string;
  objectKey: string;
  url: string;
  displayOrder: number;
  imageType: string;
}

export interface AvailabilityRange {
  availabilityId?: string;
  startDate: string;
  endDate: string;
  status: string;
}

export interface OwnerSummary {
  ownerId: string;
  name: string;
  memberSince: string;
}

export interface ProductSummary {
  productId: string;
  title: string;
  categoryName: string;
  categorySlug: string;
  condition: ProductCondition;
  dailyPrice: number;
  deposit: number;
  currency: string;
  city: string;
  area?: string;
  distanceKm?: number;
  primaryImageUrl?: string;
  status: ProductStatus;
  createdAt: string;
}

export interface ProductDetail {
  productId: string;
  title: string;
  description: string;
  condition: ProductCondition;
  dailyPrice: number;
  deposit: number;
  currency: string;
  city: string;
  area?: string;
  latitude?: number;
  longitude?: number;
  rentalTerms?: string;
  status: ProductStatus;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  category: Category;
  owner: OwnerSummary;
  images: ProductImage[];
  blockedRanges: AvailabilityRange[];
}

export interface ProductCreateRequest {
  categoryId: string;
  title: string;
  description: string;
  condition: ProductCondition;
  dailyPrice: number;
  deposit: number;
  currency?: string;
  city: string;
  area?: string;
  latitude?: number;
  longitude?: number;
  rentalTerms?: string;
}

export type ProductUpdateRequest = Partial<ProductCreateRequest>;

export interface PagedResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface ProductSearchParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  city?: string;
  area?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  page?: number;
  size?: number;
}
