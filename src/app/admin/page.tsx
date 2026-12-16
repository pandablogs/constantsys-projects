import { AdminPanel } from "@/components/admin/AdminPanel";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin | Project Portfolio",
  description: "Add and edit portfolio projects",
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <AdminPanel />
    </div>
  );
}
