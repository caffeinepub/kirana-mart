import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Edit, Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../../backend";
import {
  useAddProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "../../hooks/useQueries";
import { formatRupees } from "../../lib/formatters";

function AddProductDialog({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "",
    priceRs: "",
    stock: "",
    description: "",
  });
  const addProduct = useAddProduct();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.priceRs) {
      toast.error("Fill all required fields");
      return;
    }
    try {
      await addProduct.mutateAsync({
        name: form.name,
        category: form.category,
        price: BigInt(Math.round(Number.parseFloat(form.priceRs) * 100)),
        stock: BigInt(Number.parseInt(form.stock) || 0),
        description: form.description,
      });
      toast.success("Product added!");
      setForm({
        name: "",
        category: "",
        priceRs: "",
        stock: "",
        description: "",
      });
      setOpen(false);
      onSuccess();
    } catch {
      toast.error("Failed to add product");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="bg-primary text-primary-foreground gap-2"
          data-ocid="admin.add_product_button"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid="admin.product_dialog">
        <DialogHeader>
          <DialogTitle className="font-display">Add New Product</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5 col-span-2">
              <Label>Name *</Label>
              <Input
                placeholder="Basmati Rice 5kg"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                data-ocid="admin.product_name_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Input
                placeholder="Rice & Grains"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                data-ocid="admin.product_category_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Price (\u20b9) *</Label>
              <Input
                type="number"
                placeholder="299"
                value={form.priceRs}
                onChange={(e) => setForm({ ...form, priceRs: e.target.value })}
                data-ocid="admin.product_price_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Stock</Label>
              <Input
                type="number"
                placeholder="100"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                data-ocid="admin.product_stock_input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Input
                placeholder="Short description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                data-ocid="admin.product_description_input"
              />
            </div>
          </div>
          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground"
            disabled={addProduct.isPending}
            data-ocid="admin.product_submit_button"
          >
            {addProduct.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Adding...
              </>
            ) : (
              "Add Product"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditProductDialog({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const [priceRs, setPriceRs] = useState(String(Number(product.price) / 100));
  const [stock, setStock] = useState(String(product.stock));
  const updateProduct = useUpdateProduct();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProduct.mutateAsync({
        id: product.id,
        price: BigInt(Math.round(Number.parseFloat(priceRs) * 100)),
        stock: BigInt(Number.parseInt(stock) || 0),
      });
      toast.success("Product updated!");
      setOpen(false);
    } catch {
      toast.error("Failed to update");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
          <Edit className="w-3 h-3" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display">
            Edit {product.name}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Price (\u20b9)</Label>
              <Input
                type="number"
                value={priceRs}
                onChange={(e) => setPriceRs(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Stock</Label>
              <Input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
          </div>
          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground"
            disabled={updateProduct.isPending}
          >
            {updateProduct.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminProducts() {
  const { data: products = [], isLoading } = useProducts();
  const deleteProduct = useDeleteProduct();

  const handleDelete = async (id: bigint, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await deleteProduct.mutateAsync(id);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold">Products</h1>
        <AddProductDialog onSuccess={() => {}} />
      </div>
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm">{products.length} products</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {["a", "b", "c", "d", "e"].map((k) => (
                <Skeleton key={k} className="h-10" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p, idx) => (
                  <TableRow
                    key={String(p.id)}
                    data-ocid={`admin.product_row.${idx + 1}`}
                  >
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {p.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold rupee-amount">
                      {formatRupees(p.price)}
                    </TableCell>
                    <TableCell>{String(p.stock)}</TableCell>
                    <TableCell>
                      {p.isActive ? (
                        <Badge className="bg-green-100 text-green-700 text-xs">
                          Active
                        </Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-700 text-xs">
                          Inactive
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <EditProductDialog product={p} />
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1 text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(p.id, p.name)}
                          data-ocid={`admin.product_delete_button.${idx + 1}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
