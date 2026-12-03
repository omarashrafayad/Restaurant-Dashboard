import DeliveryZoneListPage from "@/features/dashboard/delivery-zones/template/deliveryZoneListPage";

export const metadata = {
  title: "Delivery Zones - Take Five Admin",
  description: "Configure delivery areas and courier fees",
};

export default function DeliveryZonesRoute() {
  return <DeliveryZoneListPage />;
}
