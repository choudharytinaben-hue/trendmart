import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddProduct,
  useAllProducts,
  useDeleteProduct,
  useEditProduct,
  useIsAdmin,
} from "../hooks/useQueries";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  category: "",
  imageUrl: "",
  stock: "10",
};

type FormState = typeof EMPTY_FORM;

export default function AdminPanel() {
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: products = [], isLoading: productsLoading } = useAllProducts();
  const { mutate: addProduct, isPending: addPending } = useAddProduct();
  const { mutate: editProduct, isPending: editPending } = useEditProduct();
  const { mutate: deleteProduct } = useDeleteProduct();
  const { loginStatus, login } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success";

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [activeTab, setActiveTab] = useState("products");

  const setField = (field: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      imageUrl: product.imageUrl,
      stock: product.stock.toString(),
    });
    setActiveTab("form");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      toast.error("Please fill in required fields");
      return;
    }

    const productInput: Product = {
      id: editingId ?? BigInt(0),
      name: form.name,
      description: form.description,
      price: Number.parseFloat(form.price),
      category: form.category,
      imageUrl: form.imageUrl,
      stock: BigInt(Number.parseInt(form.stock) || 0),
    };

    if (editingId !== null) {
      editProduct(
        { id: editingId, product: productInput },
        {
          onSuccess: () => {
            toast.success("Product updated!");
            resetForm();
            setActiveTab("products");
          },
          onError: () => toast.error("Failed to update product"),
        },
      );
    } else {
      addProduct(productInput, {
        onSuccess: () => {
          toast.success("Product added!");
          resetForm();
          setActiveTab("products");
        },
        onError: () => toast.error("Failed to add product"),
      });
    }
  };

  if (!isLoggedIn) {
    return (
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center gap-4"
        data-ocid="admin.panel"
      >
        <Lock className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-bold text-foreground">Login Required</h2>
        <p className="text-muted-foreground text-sm">
          Please log in to access the Admin Panel.
        </p>
        <Button
          className="bg-brand-teal hover:bg-brand-teal/90 text-white"
          onClick={login}
          data-ocid="admin.primary_button"
        >
          Login to Continue
        </Button>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="h-8 w-8 animate-spin text-brand-teal" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center gap-4"
        data-ocid="admin.error_state"
      >
        <Lock className="h-12 w-12 text-destructive" />
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p className="text-muted-foreground text-sm">
          You don't have admin privileges.
        </p>
      </div>
    );
  }

  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      data-ocid="admin.panel"
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your product catalog
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        data-ocid="admin.tab"
      >
        <TabsList className="mb-6 bg-white border border-border">
          <TabsTrigger
            value="products"
            data-ocid="admin.products.tab"
            className="data-[state=active]:bg-brand-teal data-[state=active]:text-white"
          >
            Products ({products.length})
          </TabsTrigger>
          <TabsTrigger
            value="form"
            data-ocid="admin.form.tab"
            className="data-[state=active]:bg-brand-teal data-[state=active]:text-white"
          >
            {editingId ? "Edit Product" : "Add Product"}
          </TabsTrigger>
        </TabsList>

        {/* Products Table */}
        <TabsContent value="products">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-bold">
                All Products
              </CardTitle>
              <Button
                size="sm"
                className="bg-brand-teal hover:bg-brand-teal/90 text-white text-xs"
                onClick={() => {
                  resetForm();
                  setActiveTab("form");
                }}
                data-ocid="admin.open_modal_button"
              >
                <Plus className="h-4 w-4 mr-1" /> Add Product
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {productsLoading ? (
                <div
                  className="p-8 flex justify-center"
                  data-ocid="admin.table.loading_state"
                >
                  <Loader2 className="h-6 w-6 animate-spin text-brand-teal" />
                </div>
              ) : (
                <div className="overflow-x-auto" data-ocid="admin.table">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-brand-canvas">
                        <TableHead className="text-xs font-bold uppercase tracking-wide">
                          Product
                        </TableHead>
                        <TableHead className="text-xs font-bold uppercase tracking-wide">
                          Category
                        </TableHead>
                        <TableHead className="text-xs font-bold uppercase tracking-wide">
                          Price
                        </TableHead>
                        <TableHead className="text-xs font-bold uppercase tracking-wide">
                          Stock
                        </TableHead>
                        <TableHead className="text-xs font-bold uppercase tracking-wide text-right">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.map((product, idx) => (
                        <TableRow
                          key={product.id.toString()}
                          data-ocid={`admin.row.${idx + 1}`}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-brand-canvas shrink-0">
                                <img
                                  src={
                                    product.imageUrl ||
                                    `https://picsum.photos/seed/${product.id}/100/100`
                                  }
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      `https://picsum.photos/seed/${product.id}/100/100`;
                                  }}
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-sm">
                                  {product.name}
                                </p>
                                <p className="text-muted-foreground text-xs line-clamp-1">
                                  {product.description}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-xs bg-brand-teal/10 text-brand-teal px-2 py-1 rounded-full font-medium">
                              {product.category}
                            </span>
                          </TableCell>
                          <TableCell className="font-bold text-sm">
                            ${product.price.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <span
                              className={`text-xs font-semibold ${Number(product.stock) === 0 ? "text-destructive" : "text-brand-teal"}`}
                            >
                              {Number(product.stock) === 0
                                ? "Out of Stock"
                                : Number(product.stock)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 px-2 text-xs hover:border-brand-teal hover:text-brand-teal"
                                onClick={() => handleEdit(product)}
                                data-ocid={`admin.edit_button.${idx + 1}`}
                              >
                                <Pencil className="h-3 w-3 mr-1" /> Edit
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 text-xs hover:border-destructive hover:text-destructive"
                                    data-ocid={`admin.delete_button.${idx + 1}`}
                                  >
                                    <Trash2 className="h-3 w-3 mr-1" /> Delete
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent data-ocid="admin.dialog">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Delete Product
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete "
                                      {product.name}"? This cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel data-ocid="admin.cancel_button">
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                                      onClick={() =>
                                        deleteProduct(product.id, {
                                          onSuccess: () =>
                                            toast.success("Product deleted"),
                                          onError: () =>
                                            toast.error(
                                              "Failed to delete product",
                                            ),
                                        })
                                      }
                                      data-ocid="admin.confirm_button"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Product Form */}
        <TabsContent value="form">
          <Card data-ocid="admin.card">
            <CardHeader>
              <CardTitle className="text-base font-bold">
                {editingId ? "Edit Product" : "Add New Product"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                <div className="space-y-2">
                  <Label
                    htmlFor="name"
                    className="text-xs font-semibold uppercase tracking-wide"
                  >
                    Product Name *
                  </Label>
                  <Input
                    id="name"
                    data-ocid="admin.name.input"
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    placeholder="e.g. Wireless Headphones"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="category"
                    className="text-xs font-semibold uppercase tracking-wide"
                  >
                    Category *
                  </Label>
                  <Input
                    id="category"
                    data-ocid="admin.category.input"
                    value={form.category}
                    onChange={(e) => setField("category", e.target.value)}
                    placeholder="e.g. Tech"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="price"
                    className="text-xs font-semibold uppercase tracking-wide"
                  >
                    Price ($) *
                  </Label>
                  <Input
                    id="price"
                    data-ocid="admin.price.input"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setField("price", e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="stock"
                    className="text-xs font-semibold uppercase tracking-wide"
                  >
                    Stock
                  </Label>
                  <Input
                    id="stock"
                    data-ocid="admin.stock.input"
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setField("stock", e.target.value)}
                    placeholder="10"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label
                    htmlFor="imageUrl"
                    className="text-xs font-semibold uppercase tracking-wide"
                  >
                    Image URL
                  </Label>
                  <Input
                    id="imageUrl"
                    data-ocid="admin.image_url.input"
                    value={form.imageUrl}
                    onChange={(e) => setField("imageUrl", e.target.value)}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label
                    htmlFor="description"
                    className="text-xs font-semibold uppercase tracking-wide"
                  >
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    data-ocid="admin.description.textarea"
                    value={form.description}
                    onChange={(e) => setField("description", e.target.value)}
                    placeholder="Product description..."
                    rows={3}
                  />
                </div>

                <div className="md:col-span-2 flex gap-3">
                  <Button
                    type="submit"
                    disabled={addPending || editPending}
                    className="bg-brand-teal hover:bg-brand-teal/90 text-white font-bold uppercase text-xs tracking-widest"
                    data-ocid="admin.submit_button"
                  >
                    {addPending || editPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        {editingId ? "Saving..." : "Adding..."}
                      </>
                    ) : editingId ? (
                      "Save Changes"
                    ) : (
                      "Add Product"
                    )}
                  </Button>
                  {editingId && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={resetForm}
                      data-ocid="admin.cancel_button"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
