import type { Metadata } from "next";
import AdminView from "@/components/AdminView";

export const metadata: Metadata = {
  title: "Inquiries - Iros",
  robots: { index: false },
};

export default function Admin() {
  return <AdminView />;
}
