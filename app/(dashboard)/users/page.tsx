import UserListPage from "@/features/dashboard/users/template/userListPage";

export const metadata = {
  title: "Staff & Users - Take Five Admin",
  description: "Manage accounts and permissions",
};

export default function UsersRoute() {
  return <UserListPage />;
}
