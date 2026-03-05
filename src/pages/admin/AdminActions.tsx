import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface DbAction {
  id: string;
  admin_id: string;
  action_type: string;
  target_type: string;
  target_id: string | null;
  details: any;
  created_at: string;
}

const actionColors: Record<string, string> = {
  add_product: "bg-green-100 text-green-800",
  delete_product: "bg-red-100 text-red-800",
  block_product: "bg-orange-100 text-orange-800",
  unblock_product: "bg-blue-100 text-blue-800",
  block_user: "bg-orange-100 text-orange-800",
  unblock_user: "bg-blue-100 text-blue-800",
  delete_user: "bg-red-100 text-red-800",
};

const AdminActions = () => {
  const [actions, setActions] = useState<DbAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("admin_actions" as any).select("*").order("created_at", { ascending: false }).limit(100);
      setActions((data as any as DbAction[]) ?? []);
      setLoading(false);
    };
    fetch();
  }, []);

  return (
    <AdminLayout>
      <h1 className="font-display text-2xl font-bold mb-6">Admin Actions Log</h1>
      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {actions.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="whitespace-nowrap">{new Date(a.created_at).toLocaleString()}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${actionColors[a.action_type] ?? "bg-muted text-muted-foreground"}`}>
                      {a.action_type.replace(/_/g, " ")}
                    </span>
                  </TableCell>
                  <TableCell className="capitalize">{a.target_type}</TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                    {a.details ? JSON.stringify(a.details) : "—"}
                  </TableCell>
                </TableRow>
              ))}
              {actions.length === 0 && (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No actions logged yet</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminActions;
