import OrderDetailPage from "@/features/dashboard/orders/template/orderDetailPage";

export const metadata = {
  title: "Order Details - Take Five Admin",
  description: "View and manage order lifecycle",
};

export default function OrderDetailsRoute() {
  return <OrderDetailPage />;
}
