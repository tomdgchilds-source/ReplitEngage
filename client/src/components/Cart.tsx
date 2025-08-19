import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Minus, ShoppingCart, MapPin, Wrench } from "lucide-react";
import { EnhancedQuoteRequestModal } from "@/components/EnhancedQuoteRequestModal";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

interface CartItem {
  id: string;
  productName: string;
  quantity: number;
  pricingType: string;
  unitPrice: number;
  totalPrice: number;
  pricingTier?: string;
  notes?: string;
  requiresDelivery?: boolean;
  deliveryAddress?: string;
  deliveryLatitude?: number;
  deliveryLongitude?: number;
  requiresInstallation?: boolean;
  category?: string;
  impactRating?: number;
}

interface CartProps {
  className?: string;
}

export function Cart({ className }: CartProps) {
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [editingQuantity, setEditingQuantity] = useState<{[key: string]: string}>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: cartItems = [], isLoading } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
  });

  // Fetch all products to get image URLs
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Helper function to find product by name
  const getProductDetails = (productName: string) => {
    return products.find(p => p.name === productName);
  };

  // Helper function to find product image by name
  const getProductImage = (productName: string): string | null => {
    const product = getProductDetails(productName);
    return product?.imageUrl || null;
  };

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

  const handleQuantityInputChange = (id: string, value: string) => {
    setEditingQuantity(prev => ({ ...prev, [id]: value }));
  };

  const handleQuantityInputBlur = (id: string, item: CartItem) => {
    const value = editingQuantity[id];
    if (value !== undefined) {
      const numValue = parseFloat(value);
      if (!isNaN(numValue) && numValue >= 0.2) {
        // Round to appropriate increment based on pricing type
        const roundedValue = item.pricingType === "linear_meter" 
          ? Math.round(numValue * 5) / 5 // Round to nearest 0.2
          : Math.round(numValue); // Round to nearest whole number
        updateQuantity(id, roundedValue);
      }
      // Clear the editing state
      setEditingQuantity(prev => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    }
  };

  const handleQuantityInputKeyPress = (e: React.KeyboardEvent, id: string, item: CartItem) => {
    if (e.key === 'Enter') {
      handleQuantityInputBlur(id, item);
    }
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
    <>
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
      <CardContent className="space-y-4">
        {cartItems.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground" data-testid="text-empty-cart">
            Your cart is empty
          </div>
        ) : (
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="border rounded-lg p-4 space-y-4"
                data-testid={`cart-item-${item.id}`}
              >
                {/* Mobile-First Responsive Layout */}
                <div className="space-y-3 lg:grid lg:grid-cols-4 lg:gap-4 lg:space-y-0">
                  
                  {/* Product Image and Name - Mobile: full width, Desktop: 2 columns */}
                  <div className="lg:col-span-2 flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-lg overflow-hidden bg-gray-100 border">
                        {getProductImage(item.productName) ? (
                          <img
                            src={getProductImage(item.productName)!}
                            alt={item.productName}
                            className="w-full h-full object-contain"
                            data-testid={`img-product-thumbnail-${item.id}`}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <ShoppingCart className="h-4 w-4 lg:h-6 lg:w-6" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 overflow-hidden">
                      <h4 className="font-semibold text-gray-900 leading-tight mb-1 text-xs lg:text-base truncate" 
                          data-testid={`text-product-name-${item.id}`}
                          title={item.productName}>
                        {item.productName}
                      </h4>
                      
                      {/* Product Details - Compact on mobile */}
                      <div className="space-y-1">
                        {(() => {
                          const product = getProductDetails(item.productName);
                          return (
                            <>
                              {product?.impactRating && (
                                <p className="text-xs text-gray-600 truncate">
                                  <span className="font-medium">{product.impactRating.toLocaleString()}J</span> Impact
                                </p>
                              )}
                              {product?.category && (
                                <p className="text-xs text-gray-500 capitalize truncate">
                                  {product.category.replace(/-/g, ' ')}
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-1">
                                <Badge variant="secondary" className="text-xs px-1 py-0">
                                  {item.pricingType === "linear_meter" ? "Linear" : "Item"}
                                </Badge>
                                {item.pricingTier && (
                                  <Badge variant="outline" className="text-xs px-1 py-0">
                                    {item.pricingTier}
                                  </Badge>
                                )}
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Controls - Mobile: inline with price, Desktop: separate column */}
                  <div className="flex justify-between items-center lg:flex-col lg:justify-center">
                    <div className="flex items-center gap-2 lg:flex-col lg:gap-1">
                      <span className="text-xs font-medium text-gray-700 lg:mb-1">Qty:</span>
                      <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity - (item.pricingType === "linear_meter" ? 0.2 : 1))}
                          disabled={updateItemMutation.isPending || (item.pricingType === "linear_meter" && item.quantity <= 0.2) || (item.pricingType !== "linear_meter" && item.quantity <= 1)}
                          data-testid={`button-decrease-${item.id}`}
                          className="h-6 w-6 p-0 lg:h-7 lg:w-7"
                        >
                          <Minus className="h-2 w-2 lg:h-3 lg:w-3" />
                        </Button>
                        
                        <Input
                          type="number"
                          step={item.pricingType === "linear_meter" ? "0.2" : "1"}
                          min={item.pricingType === "linear_meter" ? "0.2" : "1"}
                          value={editingQuantity[item.id] !== undefined ? editingQuantity[item.id] : item.quantity}
                          onChange={(e) => handleQuantityInputChange(item.id, e.target.value)}
                          onBlur={() => handleQuantityInputBlur(item.id, item)}
                          onKeyPress={(e) => handleQuantityInputKeyPress(e, item.id, item)}
                          className="text-center h-6 text-xs font-medium w-10 lg:h-7 lg:w-14"
                          data-testid={`input-quantity-${item.id}`}
                          disabled={updateItemMutation.isPending}
                        />
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity + (item.pricingType === "linear_meter" ? 0.2 : 1))}
                          disabled={updateItemMutation.isPending}
                          data-testid={`button-increase-${item.id}`}
                          className="h-6 w-6 p-0 lg:h-7 lg:w-7"
                        >
                          <Plus className="h-2 w-2 lg:h-3 lg:w-3" />
                        </Button>
                      </div>
                      <span className="text-xs text-gray-500 lg:mt-1 lg:text-center">
                        {item.pricingType === "linear_meter" ? "m" : "items"}
                      </span>
                    </div>

                    {/* Price and Actions - Mobile: inline with quantity, Desktop: separate column */}
                    <div className="flex flex-col items-end text-right lg:justify-center">
                      <div className="font-bold text-sm lg:text-lg text-gray-900 mb-1 truncate max-w-[120px]" 
                           data-testid={`text-total-price-${item.id}`}
                           title={`AED ${Math.round(item.totalPrice).toLocaleString()}`}>
                        AED {Math.round(item.totalPrice).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-600 mb-1 truncate max-w-[120px]" 
                           data-testid={`text-unit-price-${item.id}`}
                           title={`AED ${Math.round(item.unitPrice).toLocaleString()} per ${item.pricingType === "linear_meter" ? "m" : "item"}`}>
                        AED {Math.round(item.unitPrice).toLocaleString()}/m
                      </div>
                      <div className="text-xs text-gray-500 mb-1 truncate">
                        {item.quantity}m total
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItemMutation.mutate(item.id)}
                        disabled={removeItemMutation.isPending}
                        data-testid={`button-remove-${item.id}`}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 h-6 w-6 p-0 lg:h-7 lg:w-7"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Service Options */}
                {(item.requiresDelivery || item.requiresInstallation) && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
                    {item.requiresDelivery && (
                      <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                        <MapPin className="h-3 w-3" />
                        Delivery Required
                      </div>
                    )}
                    {item.requiresInstallation && (
                      <div className="flex items-center gap-1 text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                        <Wrench className="h-3 w-3" />
                        Installation Required
                      </div>
                    )}
                  </div>
                )}
                
                {/* Delivery Address */}
                {item.requiresDelivery && item.deliveryAddress && (
                  <div className="pt-2 border-t">
                    <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded break-words">
                      <strong>Delivery to:</strong> {item.deliveryAddress}
                    </p>
                  </div>
                )}

                {/* Notes */}
                {item.notes && (
                  <div className="pt-2 border-t">
                    <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded break-words">
                      <strong>Notes:</strong> {item.notes}
                    </p>
                  </div>
                )}
              </div>
            ))}

            <Separator />

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pt-4 bg-gray-50 rounded-lg p-4">
              <div className="text-xl font-bold text-center sm:text-left" data-testid="text-total-estimate">
                <span className="text-gray-600">Total Estimate:</span>
                <br className="sm:hidden" />
                <span className="text-green-600">AED {Math.round(getTotalEstimate()).toLocaleString('en-US')}</span>
              </div>
              <Button 
                size="lg" 
                className="bg-yellow-400 hover:bg-yellow-500 text-black font-semibold" 
                data-testid="button-request-quote"
                onClick={() => setQuoteModalOpen(true)}
                disabled={cartItems.length === 0}
              >
                Request Quote
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
    
    {/* Quote Request Modal */}
    <EnhancedQuoteRequestModal
      isOpen={quoteModalOpen}
      onClose={() => setQuoteModalOpen(false)}
      user={user as any}
    />
    </>
  );
}