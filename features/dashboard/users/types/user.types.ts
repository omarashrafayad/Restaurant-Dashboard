export type UserRole = "admin" | "manager" | "delivery" | "user";

export interface ApiUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  profileImg?: string;
  role: UserRole | string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: UserRole | string;
}

export interface UserQueryParams {
  page?: number;
  limit?: number;
  keyword?: string;
  ignoreLimit?: boolean;
  sort?: string;
}
