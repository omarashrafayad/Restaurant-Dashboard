import clientAxios from "@/lib/axios/clientAxios";

export interface OpeningHourSlot {
  day: number;
  open: string;
  close: string;
  closed?: boolean;
}

export interface RestaurantSettings {
  _id?: string;
  key?: string;
  nameEn?: string;
  nameAr?: string;
  name?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  description?: string;
  logo?: string;
  phone?: string;
  secondaryPhone?: string;
  whatsapp?: string;
  addressEn?: string;
  addressAr?: string;
  address?: string;
  currency?: string;
  acceptingOrders?: boolean;
  pausedMessageEn?: string;
  pausedMessageAr?: string;
  pausedMessage?: string;
  taxPercentage?: number;
  defaultEstimatedDeliveryMinutes?: number;
  allowCustomerCancelWhilePending?: boolean;
  openingHours?: OpeningHourSlot[];
  rejectionReasons?: string[];
}

export interface UpdateSettingsPayload {
  nameEn?: string;
  nameAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  phone?: string;
  secondaryPhone?: string;
  whatsapp?: string;
  addressEn?: string;
  addressAr?: string;
  acceptingOrders?: boolean;
  pausedMessageEn?: string;
  pausedMessageAr?: string;
  taxPercentage?: number;
  defaultEstimatedDeliveryMinutes?: number;
  allowCustomerCancelWhilePending?: boolean;
  openingHours?: OpeningHourSlot[];
  rejectionReasons?: string[];
}

export const getSettings = async (): Promise<RestaurantSettings> => {
  const res = await clientAxios.get("/settings/admin");
  return res.data?.data || res.data;
};

export const updateSettings = async (
  data: UpdateSettingsPayload
): Promise<RestaurantSettings> => {
  const res = await clientAxios.patch("/settings", data);
  return res.data?.data || res.data;
};

export const toggleAcceptingOrders = async (payload: {
  acceptingOrders: boolean;
  pausedMessageEn?: string;
  pausedMessageAr?: string;
}): Promise<RestaurantSettings> => {
  const res = await clientAxios.patch("/settings/accepting-orders", payload);
  return res.data?.data || res.data;
};
