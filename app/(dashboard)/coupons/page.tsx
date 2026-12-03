import CouponListPage from "@/features/dashboard/coupons/template/couponListPage";

export const metadata = {
  title: "Coupons - Take Five Admin",
  description: "Manage discount codes and vouchers",
};

export default function CouponsRoute() {
  return <CouponListPage />;
}
