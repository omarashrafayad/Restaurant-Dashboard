import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function RootDashboardPage() {
  const cookieStore = await cookies();
  const role = cookieStore.get("role")?.value?.toLowerCase();
  if (role === "delivery") {
    redirect("/delivery");
  }
  redirect("/overview");
}
