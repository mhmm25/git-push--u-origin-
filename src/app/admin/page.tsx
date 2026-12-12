import AdminApp from "@/components/admin/AdminApp";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "لوحة المدير — منصة يامال العز",
};

export default function AdminPage() {
  return <AdminApp />;
}
