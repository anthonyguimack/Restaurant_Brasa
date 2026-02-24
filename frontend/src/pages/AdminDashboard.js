import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import AdminSidebar from "@/components/AdminSidebar";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("admin_token");

  useEffect(() => {
    if (!token) navigate("/admin/login");
  }, [token, navigate]);

  if (!token) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex" data-testid="admin-dashboard">
      <AdminSidebar />
      <main className="flex-1 lg:ml-64 p-4 md:p-6 lg:p-8 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
