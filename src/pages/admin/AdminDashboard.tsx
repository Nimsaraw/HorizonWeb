import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Package, Users, ShieldAlert, ClipboardList } from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({ products: 0, users: 0, blocked: 0, actions: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const [products, users, blocked, actions] = await Promise.all([
        supabase.from("products" as any).select("id", { count: "exact", head: true }),
        supabase.from("profiles" as any).select("id", { count: "exact", head: true }),
        supabase.from("profiles" as any).select("id", { count: "exact", head: true }).eq("is_blocked", true),
        supabase.from("admin_actions" as any).select("id", { count: "exact", head: true }),
      ]);
      setStats({
        products: products.count ?? 0,
        users: users.count ?? 0,
        blocked: blocked.count ?? 0,
        actions: actions.count ?? 0,
      });
    };
    fetchStats();
  }, []);

  const cards = [
    { label: "Total Products", value: stats.products, icon: Package, color: "text-accent" },
    { label: "Total Users", value: stats.users, icon: Users, color: "text-blue-500" },
    { label: "Blocked Users", value: stats.blocked, icon: ShieldAlert, color: "text-destructive" },
    { label: "Admin Actions", value: stats.actions, icon: ClipboardList, color: "text-green-500" },
  ];

  return (
    <AdminLayout>
      <h1 className="font-display text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">{card.label}</span>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <p className="text-3xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
