export interface ApiProductRef {
  _id: string;
  nameEn?: string;
  nameAr?: string;
  name?: string;
  image?: string;
}

export interface ApiProduct {
  _id: string;
  id?: string;
  nameEn: string;
  nameAr?: string;
  title?: string;
  titleAr?: string;
  slug?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  description?: string;
  price: number;
  priceAfterDiscount?: number;
  finalPrice?: number;
  activePromotion?: {
    _id?: string;
    titleEn?: string;
    titleAr?: string;
    discountPercentage?: number;
  } | null;
  quantity?: number;
  sold?: number;
  isAvailable?: boolean;
  trackStock?: boolean;
  new?: boolean;
  colors?: string[];
  imageCover?: string;
  images?: string[];
  category: ApiProductRef | string;
  subcategories?: Array<ApiProductRef | string>;
  brand?: ApiProductRef | string;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProductPayload {
  nameEn: string;
  nameAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  price: number;
  priceAfterDiscount?: number;
  category: string;
  subcategories?: string[];
  brand?: string;
  quantity?: number;
  trackStock?: boolean;
  isAvailable?: boolean;
  new?: boolean;
  colors?: string[];
  imageCover?: string;
  images?: string[];
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  keyword?: string;
  category?: string;
  subcategory?: string;
  brand?: string;
  available?: boolean;
  sort?: string;
}
