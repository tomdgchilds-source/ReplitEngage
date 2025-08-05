import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Minus, ShoppingCart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CartItem {
  id: string;
  productName: string;
  quantity: number;
  pricingType: string;
  unitPrice: number;
  totalPrice: number;
  pricingTier?: string;
  notes?: string;
}

interface CartProps {
  className?: string;
}

export function Cart({ className }: CartProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cartItems = [], isLoading } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      return apiRequest(`/api/cart/${id}`, "PUT", { quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update cart item",
        variant: "destructive",
      });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/cart/${id}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Success",
        description: "Item removed from cart",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove item",
        variant: "destructive",
      });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("/api/cart", "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Success",
        description: "Cart cleared",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear cart",
        variant: "destructive",
      });
    },
  });

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 0.2) return;
    updateItemMutation.mutate({ id, quantity: newQuantity });
  };

  const getTotalEstimate = () => {
    return cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 bg-gray-200 rounded animate-pulse" />
        <div className="h-20 bg-gray-200 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <Card className={className} data-testid="cart-component">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          Cart ({cartItems.length} items)
        </CardTitle>
        {cartItems.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => clearCartMutation.mutate()}
            disabled={clearCartMutation.isPending}
            data-testid="button-clear-cart"
          >
            Clear All
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {cartItems.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground" data-testid="text-empty-cart">
            Your cart is empty
          </div>
        ) : (
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 border rounded-lg"
                data-testid={`cart-item-${item.id}`}
              >
                <div className="flex-1">
                  <h4 className="font-medium" data-testid={`text-product-name-${item.id}`}>
                    {item.productName}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" data-testid={`badge-pricing-type-${item.id}`}>
                      {item.pricingType === "linear_meter" ? "Linear Meter" : "Per Item"}
                    </Badge>
                    {item.pricingTier && (
                      <Badge variant="outline" data-testid={`badge-pricing-tier-${item.id}`}>
                        {item.pricingTier}
                      </Badge>
                    )}
                  </div>
                  {item.notes && (
                    <p className="text-sm text-muted-foreground mt-1" data-testid={`text-notes-${item.id}`}>
                      {item.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(item.id, item.quantity - (item.pricingType === "linear_meter" ? 0.2 : 1))}
                      disabled={updateItemMutation.isPending}
                      data-testid={`button-decrease-${item.id}`}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="min-w-16 text-center" data-testid={`text-quantity-${item.id}`}>
                      {item.quantity} {item.pricingType === "linear_meter" ? "m" : ""}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(item.id, item.quantity + (item.pricingType === "linear_meter" ? 0.2 : 1))}
                      disabled={updateItemMutation.isPending}
                      data-testid={`button-increase-${item.id}`}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="text-right min-w-20">
                    <div className="font-medium" data-testid={`text-total-price-${item.id}`}>
                      {item.totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED
                    </div>
                    <div className="text-sm text-muted-foreground" data-testid={`text-unit-price-${item.id}`}>
                      {item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED/{item.pricingType === "linear_meter" ? "m" : "item"}
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItemMutation.mutate(item.id)}
                    disabled={removeItemMutation.isPending}
                    data-testid={`button-remove-${item.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}

            <Separator />

            <div className="flex justify-between items-center pt-4">
              <div className="text-lg font-semibold" data-testid="text-total-estimate">
                Total Estimate: {getTotalEstimate().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED
              </div>
              <Button size="lg" data-testid="button-request-quote">
                Request Quote
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}