export interface ApiCategory {
  _id: string;
  id?: string;
  nameEn: string;
  nameAr?: string;
  name?: string;
  image?: string;
  slug?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCategoryPayload {
  nameEn: string;
  nameAr?: string;
  image?: string;
}
