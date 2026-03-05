import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Ban, CheckCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface DbProfile {
  id: string;
  user_id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  is_blocked: boolean;
  created_at: string;
}

const AdminUsers = () => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<DbProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    const { data } = await supabase.from("profiles" as any).select("*").order("created_at", { ascending: false });
    setProfiles((data as any as DbProfile[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const logAction = async (actionType: string, targetId: string, details: any) => {
    await supabase.from("admin_actions" as any).insert({
      admin_id: user!.id,
      action_type: actionType,
      target_type: "user",
      target_id: targetId,
      details,
    } as any);
  };

  const toggleBlock = async (profile: DbProfile) => {
    if (profile.user_id === user!.id) { toast.error("Cannot block yourself"); return; }
    const newBlocked = !profile.is_blocked;
    await supabase.from("profiles" as any).update({ is_blocked: newBlocked } as any).eq("id", profile.id);
    await logAction(newBlocked ? "block_user" : "unblock_user", profile.user_id, { email: profile.email });
    toast.success(newBlocked ? "User blocked" : "User unblocked");
    fetchUsers();
  };

  const handleDelete = async (profile: DbProfile) => {
    if (profile.user_id === user!.id) { toast.error("Cannot delete yourself"); return; }
    await supabase.from("profiles" as any).delete().eq("id", profile.id);
    await logAction("delete_user", profile.user_id, { email: profile.email });
    toast.success("User profile deleted");
    fetchUsers();
  };

  return (
    <AdminLayout>
      <h1 className="font-display text-2xl font-bold mb-6">Users</h1>
      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.map((p) => (
                <TableRow key={p.id} className={p.is_blocked ? "opacity-50" : ""}>
                  <TableCell className="font-medium">{[p.first_name, p.last_name].filter(Boolean).join(" ") || "—"}</TableCell>
                  <TableCell>{p.email ?? "—"}</TableCell>
                  <TableCell>{new Date(p.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {p.is_blocked ? (
                      <span className="text-xs font-medium text-destructive">Blocked</span>
                    ) : (
                      <span className="text-xs font-medium text-green-600">Active</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => toggleBlock(p)}>
                      {p.is_blocked ? <CheckCircle className="h-4 w-4 text-green-600" /> : <Ban className="h-4 w-4 text-orange-500" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(p)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {profiles.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No users yet</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;
