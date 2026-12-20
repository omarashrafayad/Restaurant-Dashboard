export interface ApiProductRef {
  _id: string;
  nameEn?: string;
  nameAr?: string;
  name?: string;
  image?: string;
}

export interface ApiProductAddonRef {
  _id: string;
  nameEn: string;
  nameAr?: string;
  price: number;
  isAvailable?: boolean;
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
    title?: string;
    titleEn?: string;
    titleAr?: string;
    discountPercentage?: number;
    endDate?: string;
  } | null;
  sold?: number;
  isAvailable?: boolean;
  new?: boolean;
  colors?: string[];
  imageCover?: string;
  images?: string[];
  category: ApiProductRef | string;
  addons?: Array<ApiProductAddonRef | string>;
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
  addons?: string[];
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
  available?: boolean;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: string;
}
