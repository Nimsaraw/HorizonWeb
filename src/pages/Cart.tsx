import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { generateInvoicePDF } from "@/utils/generateInvoice";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

const Cart = () => {
  const { items, removeFromCart, updateQuantity, totalPrice, clearCart } =
    useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [customer, setCustomer] = useState<CustomerInfo>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "Colombo",
  });

  const deliveryFee = totalPrice > 10000 ? 0 : 500;
  const grandTotal = totalPrice + deliveryFee;

  const handleInputChange = (field: keyof CustomerInfo, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
  };

  const isFormValid =
    customer.firstName && customer.email && customer.phone && customer.address;

  const loadPayHereScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (document.getElementById("payhere-script")) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://www.payhere.lk/lib/payhere.js";
      script.id = "payhere-script";
      script.onload = () => resolve();
      script.onerror = () => reject("PayHere script failed to load");
      document.body.appendChild(script);
    });
  };

  const handlePayHereCheckout = async () => {
    if (!isFormValid) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsProcessing(true);

    try {
      await loadPayHereScript();

      if (!window.payhere) {
        toast.error("PayHere payment gateway not loaded");
        setIsProcessing(false);
        return;
      }

      const orderId = "ORDER_" + Date.now();
      const amountFormatted = grandTotal.toFixed(2);

      // Get hash from edge function
      const { data: hashData, error: hashError } = await supabase.functions.invoke(
        "payhere-hash",
        {
          body: {
            merchant_id: "1231453",
            order_id: orderId,
            amount: amountFormatted,
            currency: "LKR",
          },
        }
      );

      if (hashError || !hashData?.hash) {
        toast.error("Failed to initialize payment");
        setIsProcessing(false);
        return;
      }

      const baseUrl = window.location.origin;

      const payment = {
        sandbox: true,
        merchant_id: "1231453",
        return_url: `${baseUrl}/payment-success`,
        cancel_url: `${baseUrl}/cart`,
        notify_url: `${baseUrl}/payment-notify`,
        order_id: orderId,
        items: items.map((i) => i.product.title).join(", "),
        amount: amountFormatted,
        currency: "LKR",
        hash: hashData.hash,
        first_name: customer.firstName,
        last_name: customer.lastName,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        country: "Sri Lanka",
      };

      const invoiceItems = [...items];
      const invoiceSubtotal = totalPrice;
      const invoiceDelivery = deliveryFee;
      const invoiceGrand = grandTotal;

      window.payhere.onCompleted = async function (completedOrderId: string) {
        console.log("Payment completed. OrderID:", completedOrderId);

        // Save order to database
        try {
          const { data: session } = await supabase.auth.getSession();
          const userId = session?.session?.user?.id ?? null;

          const { data: orderData, error: orderError } = await supabase
            .from("orders" as any)
            .insert({
              order_id: completedOrderId,
              user_id: userId,
              first_name: customer.firstName,
              last_name: customer.lastName,
              email: customer.email,
              phone: customer.phone,
              address: customer.address,
              city: customer.city,
              subtotal: invoiceSubtotal,
              delivery_fee: invoiceDelivery,
              total: invoiceGrand,
              status: "completed",
            })
            .select("id")
            .single();

          if (orderError) {
            console.error("Failed to save order:", orderError);
          } else if (orderData) {
            const orderItems = invoiceItems.map((item) => ({
              order_id: (orderData as any).id,
              product_id: String(item.product.id),
              product_title: item.product.title,
              product_price: item.product.price,
              quantity: item.qty,
              subtotal: item.product.price * item.qty,
            }));

            const { error: itemsError } = await supabase
              .from("order_items" as any)
              .insert(orderItems);

            if (itemsError) {
              console.error("Failed to save order items:", itemsError);
            }
          }
        } catch (dbErr) {
          console.error("Database save error:", dbErr);
        }

        generateInvoicePDF(
          invoiceItems,
          completedOrderId,
          invoiceSubtotal,
          invoiceDelivery,
          invoiceGrand
        );
        clearCart();
        setShowCheckoutForm(false);
        toast.success("Payment successful! Invoice generated.");
      };

      window.payhere.onDismissed = function () {
        toast.info("Payment cancelled");
        setIsProcessing(false);
      };

      window.payhere.onError = function (error: string) {
        console.error("PayHere Error:", error);
        toast.error("Payment error occurred");
        setIsProcessing(false);
      };

      window.payhere.startPayment(payment);
      setIsProcessing(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to start payment");
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-16">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground mb-6">
              Start shopping and add some items to your cart
            </p>
            <Button asChild className="btn-gold">
              <Link to="/products">
                Start Shopping
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="section-container py-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="font-display text-3xl font-bold">Shopping Cart</h1>
            <Button
              variant="ghost"
              onClick={clearCart}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Cart
            </Button>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 bg-card rounded-xl border border-border"
                >
                  <Link
                    to={`/product/${item.product.id}`}
                    className="w-24 h-24 rounded-lg overflow-hidden bg-muted"
                  >
                    <img
                      src={item.product.images[0]}
                      alt={item.product.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1">
                    <h3 className="font-medium">{item.product.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {item.product.brand.name}
                    </p>
                    <p className="font-semibold">
                      {formatPrice(item.product.price)}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromCart(item.product.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>

                    <div className="flex items-center border rounded-lg">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          updateQuantity(item.product.id, item.qty - 1)
                        }
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center">{item.qty}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          updateQuantity(item.product.id, item.qty + 1)
                        }
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>

                    <p className="font-semibold">
                      {formatPrice(item.product.price * item.qty)}
                    </p>
                  </div>
                </div>
              ))}

              {/* Checkout Form */}
              {showCheckoutForm && (
                <div className="p-6 bg-card rounded-xl border border-border space-y-4">
                  <h2 className="font-semibold text-lg">Customer Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        value={customer.firstName}
                        onChange={(e) =>
                          handleInputChange("firstName", e.target.value)
                        }
                        placeholder="John"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={customer.lastName}
                        onChange={(e) =>
                          handleInputChange("lastName", e.target.value)
                        }
                        placeholder="Doe"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customer.email}
                        onChange={(e) =>
                          handleInputChange("email", e.target.value)
                        }
                        placeholder="john@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone *</Label>
                      <Input
                        id="phone"
                        value={customer.phone}
                        onChange={(e) =>
                          handleInputChange("phone", e.target.value)
                        }
                        placeholder="0771234567"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="address">Address *</Label>
                      <Input
                        id="address"
                        value={customer.address}
                        onChange={(e) =>
                          handleInputChange("address", e.target.value)
                        }
                        placeholder="No. 1, Galle Road"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={customer.city}
                        onChange={(e) =>
                          handleInputChange("city", e.target.value)
                        }
                        placeholder="Colombo"
                      />
                    </div>
                  </div>

                  <Button
                    className="w-full btn-gold mt-4"
                    onClick={handlePayHereCheckout}
                    disabled={!isFormValid || isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Pay {formatPrice(grandTotal)}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-card rounded-xl border p-6">
                <h2 className="font-semibold text-lg mb-4">Order Summary</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatPrice(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>
                      {deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}
                    </span>
                  </div>
                  <div className="border-t pt-3 flex justify-between font-bold">
                    <span>Total</span>
                    <span>{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                {!showCheckoutForm ? (
                  <Button
                    className="w-full btn-gold mb-3"
                    onClick={() => setShowCheckoutForm(true)}
                  >
                    Proceed to Checkout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full mb-3"
                    onClick={() => setShowCheckoutForm(false)}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Cart
                  </Button>
                )}

                <Button variant="outline" className="w-full" asChild>
                  <Link to="/products">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Continue Shopping
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Cart;
