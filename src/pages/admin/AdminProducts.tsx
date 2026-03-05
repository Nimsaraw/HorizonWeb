import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Ban, CheckCircle, Pencil, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/data/mockData";

interface DbProduct {
  id: string;
  title: string;
  price: number;
  qty: number;
  category: string | null;
  brand: string | null;
  model: string | null;
  color: string | null;
  condition: string | null;
  is_blocked: boolean;
  created_at: string;
  updated_at: string;
  status: string | null;
  description: string | null;
  delivery_fee_colombo: number | null;
  delivery_fee_other: number | null;
  images: string[] | null;
  seller_id: string | null;
}

const emptyForm = {
  title: "", price: "", qty: "", category: "", brand: "", model: "",
  color: "", condition: "New", description: "", status: "Available",
  delivery_fee_colombo: "", delivery_fee_other: "",
};

const AdminProducts = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<DbProduct | null>(null);
  const [form, setForm] = useState({ ...emptyForm });

  const fetchProducts = async () => {
    const { data } = await supabase.from("products" as any).select("*").order("created_at", { ascending: false });
    setProducts((data as any as DbProduct[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, []);

  const logAction = async (actionType: string, targetId: string, details: any) => {
    await supabase.from("admin_actions" as any).insert({
      admin_id: user!.id, action_type: actionType,
      target_type: "product", target_id: targetId, details,
    } as any);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.from("products" as any).insert({
      title: form.title, price: parseFloat(form.price), qty: parseInt(form.qty),
      category: form.category || null, brand: form.brand || null, model: form.model || null,
      color: form.color || null, condition: form.condition || "New",
      description: form.description || null, status: form.status || "Available",
      delivery_fee_colombo: form.delivery_fee_colombo ? parseFloat(form.delivery_fee_colombo) : 0,
      delivery_fee_other: form.delivery_fee_other ? parseFloat(form.delivery_fee_other) : 0,
      seller_id: user!.id,
    } as any).select().single();
    if (error) { toast.error(error.message); return; }
    await logAction("add_product", (data as any).id, { title: form.title });
    toast.success("Product added");
    setForm({ ...emptyForm });
    setAddOpen(false);
    fetchProducts();
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const { error } = await supabase.from("products" as any).update({
      title: form.title, price: parseFloat(form.price), qty: parseInt(form.qty),
      category: form.category || null, brand: form.brand || null, model: form.model || null,
      color: form.color || null, condition: form.condition || "New",
      description: form.description || null, status: form.status || "Available",
      delivery_fee_colombo: form.delivery_fee_colombo ? parseFloat(form.delivery_fee_colombo) : 0,
      delivery_fee_other: form.delivery_fee_other ? parseFloat(form.delivery_fee_other) : 0,
    } as any).eq("id", selectedProduct.id);
    if (error) { toast.error(error.message); return; }
    await logAction("update_product", selectedProduct.id, { title: form.title });
    toast.success("Product updated");
    setEditOpen(false);
    setSelectedProduct(null);
    fetchProducts();
  };

  const openEdit = (p: DbProduct) => {
    setSelectedProduct(p);
    setForm({
      title: p.title, price: String(p.price), qty: String(p.qty),
      category: p.category ?? "", brand: p.brand ?? "", model: p.model ?? "",
      color: p.color ?? "", condition: p.condition ?? "New",
      description: p.description ?? "", status: p.status ?? "Available",
      delivery_fee_colombo: String(p.delivery_fee_colombo ?? ""),
      delivery_fee_other: String(p.delivery_fee_other ?? ""),
    });
    setEditOpen(true);
  };

  const openDetail = (p: DbProduct) => { setSelectedProduct(p); setDetailOpen(true); };

  const toggleBlock = async (product: DbProduct) => {
    const newBlocked = !product.is_blocked;
    await supabase.from("products" as any).update({ is_blocked: newBlocked } as any).eq("id", product.id);
    await logAction(newBlocked ? "block_product" : "unblock_product", product.id, { title: product.title });
    toast.success(newBlocked ? "Product blocked" : "Product unblocked");
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
    const product = products.find(p => p.id === id);
    await supabase.from("products" as any).delete().eq("id", id);
    await logAction("delete_product", id, { title: product?.title });
    toast.success("Product deleted");
    setDeleteConfirm(null);
    fetchProducts();
  };

  const f = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const ProductForm = ({ onSubmit, submitLabel }: { onSubmit: (e: React.FormEvent) => void; submitLabel: string }) => (
    <form onSubmit={onSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
      <div><Label>Title *</Label><Input value={form.title} onChange={e => f("title", e.target.value)} required /></div>
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Price (LKR) *</Label><Input type="number" step="0.01" value={form.price} onChange={e => f("price", e.target.value)} required /></div>
        <div><Label>Quantity *</Label><Input type="number" value={form.qty} onChange={e => f("qty", e.target.value)} required /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Category</Label><Input value={form.category} onChange={e => f("category", e.target.value)} /></div>
        <div><Label>Brand</Label><Input value={form.brand} onChange={e => f("brand", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Model</Label><Input value={form.model} onChange={e => f("model", e.target.value)} /></div>
        <div><Label>Color</Label><Input value={form.color} onChange={e => f("color", e.target.value)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Condition</Label>
          <Select value={form.condition} onValueChange={v => f("condition", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="New">New</SelectItem>
              <SelectItem value="Used - Like New">Used - Like New</SelectItem>
              <SelectItem value="Used - Good">Used - Good</SelectItem>
              <SelectItem value="Used - Fair">Used - Fair</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Status</Label>
          <Select value={form.status} onValueChange={v => f("status", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Available">Available</SelectItem>
              <SelectItem value="Sold">Sold</SelectItem>
              <SelectItem value="Reserved">Reserved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Delivery Fee (Colombo)</Label><Input type="number" step="0.01" value={form.delivery_fee_colombo} onChange={e => f("delivery_fee_colombo", e.target.value)} /></div>
        <div><Label>Delivery Fee (Other)</Label><Input type="number" step="0.01" value={form.delivery_fee_other} onChange={e => f("delivery_fee_other", e.target.value)} /></div>
      </div>
      <div><Label>Description</Label><Textarea value={form.description} onChange={e => f("description", e.target.value)} rows={3} /></div>
      <Button type="submit" className="w-full btn-gold">{submitLabel}</Button>
    </form>
  );

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold">Products</h1>
        <Dialog open={addOpen} onOpenChange={o => { setAddOpen(o); if (!o) setForm({ ...emptyForm }); }}>
          <DialogTrigger asChild>
            <Button className="btn-gold"><Plus className="h-4 w-4 mr-2" /> Add Product</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
            <ProductForm onSubmit={handleAdd} submitLabel="Add Product" />
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" /></div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Condition</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id} className={p.is_blocked ? "opacity-50" : ""}>
                  <TableCell className="font-medium max-w-[200px] truncate">{p.title}</TableCell>
                  <TableCell>{formatPrice(p.price)}</TableCell>
                  <TableCell>{p.qty}</TableCell>
                  <TableCell>{p.category ?? "—"}</TableCell>
                  <TableCell>{p.brand ?? "—"}</TableCell>
                  <TableCell>{p.condition ?? "—"}</TableCell>
                  <TableCell>
                    {p.is_blocked ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive">Blocked</span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Active</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openDetail(p)} title="View Details">
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)} title="Edit">
                        <Pencil className="h-4 w-4 text-blue-500" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => toggleBlock(p)} title={p.is_blocked ? "Unblock" : "Block"}>
                        {p.is_blocked ? <CheckCircle className="h-4 w-4 text-green-600" /> : <Ban className="h-4 w-4 text-orange-500" />}
                      </Button>
                      {deleteConfirm === p.id ? (
                        <div className="flex items-center gap-1">
                          <Button variant="destructive" size="sm" onClick={() => handleDelete(p.id)}>Confirm</Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteConfirm(null)}><X className="h-4 w-4" /></Button>
                        </div>
                      ) : (
                        <Button variant="ghost" size="icon" onClick={() => setDeleteConfirm(p.id)} title="Delete">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {products.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No products yet</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={o => { setEditOpen(o); if (!o) setSelectedProduct(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
          <ProductForm onSubmit={handleUpdate} submitLabel="Save Changes" />
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={o => { setDetailOpen(o); if (!o) setSelectedProduct(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Product Details</DialogTitle></DialogHeader>
          {selectedProduct && (
            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div><span className="text-muted-foreground">Title</span><p className="font-medium">{selectedProduct.title}</p></div>
                <div><span className="text-muted-foreground">Price</span><p className="font-medium">{formatPrice(selectedProduct.price)}</p></div>
                <div><span className="text-muted-foreground">Quantity</span><p className="font-medium">{selectedProduct.qty}</p></div>
                <div><span className="text-muted-foreground">Category</span><p className="font-medium">{selectedProduct.category ?? "—"}</p></div>
                <div><span className="text-muted-foreground">Brand</span><p className="font-medium">{selectedProduct.brand ?? "—"}</p></div>
                <div><span className="text-muted-foreground">Model</span><p className="font-medium">{selectedProduct.model ?? "—"}</p></div>
                <div><span className="text-muted-foreground">Color</span><p className="font-medium">{selectedProduct.color ?? "—"}</p></div>
                <div><span className="text-muted-foreground">Condition</span><p className="font-medium">{selectedProduct.condition ?? "—"}</p></div>
                <div><span className="text-muted-foreground">Status</span><p className="font-medium">{selectedProduct.status ?? "—"}</p></div>
                <div>
                  <span className="text-muted-foreground">Blocked</span>
                  <p className="font-medium">{selectedProduct.is_blocked ? "Yes" : "No"}</p>
                </div>
                <div><span className="text-muted-foreground">Delivery (Colombo)</span><p className="font-medium">{formatPrice(selectedProduct.delivery_fee_colombo ?? 0)}</p></div>
                <div><span className="text-muted-foreground">Delivery (Other)</span><p className="font-medium">{formatPrice(selectedProduct.delivery_fee_other ?? 0)}</p></div>
                <div className="col-span-2"><span className="text-muted-foreground">Created</span><p className="font-medium">{new Date(selectedProduct.created_at).toLocaleString()}</p></div>
                <div className="col-span-2"><span className="text-muted-foreground">Updated</span><p className="font-medium">{new Date(selectedProduct.updated_at).toLocaleString()}</p></div>
              </div>
              {selectedProduct.description && (
                <div className="text-sm"><span className="text-muted-foreground">Description</span><p className="font-medium mt-1">{selectedProduct.description}</p></div>
              )}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => { setDetailOpen(false); openEdit(selectedProduct); }} className="flex-1">
                  <Pencil className="h-4 w-4 mr-2" /> Edit
                </Button>
                <Button variant={selectedProduct.is_blocked ? "default" : "outline"} onClick={() => { toggleBlock(selectedProduct); setDetailOpen(false); }} className="flex-1">
                  {selectedProduct.is_blocked ? <><CheckCircle className="h-4 w-4 mr-2" /> Unblock</> : <><Ban className="h-4 w-4 mr-2" /> Block</>}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminProducts;
