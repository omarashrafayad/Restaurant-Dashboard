export interface ApiUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  profileImg?: string;
  role: "admin" | "manager" | "user" | string;
  active: boolean;
  createdAt?: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: "admin" | "manager" | "user" | string;
}

export interface UserQueryParams {
  page?: number;
  limit?: number;
  keyword?: string;
  role?: string;
}
