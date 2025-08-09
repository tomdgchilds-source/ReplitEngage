import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ShoppingCart, Plus, Minus, MapPin, Wrench, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { GoogleMapSelector } from "./GoogleMapSelector";

interface Product {
  id: string;
  name: string;
  category: string;
  impactRating?: number;
}

interface AddToCartModalProps {
  product: Product;
  children?: React.ReactNode;
}

interface PricingData {
  unitPrice: number;
  totalPrice: number;
  tier: string;
}

export function AddToCartModal({ product, children }: AddToCartModalProps) {
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [pricingData, setPricingData] = useState<PricingData | null>(null);
  const [isLoadingPrice, setIsLoadingPrice] = useState(false);
  
  // Delivery options
  const [requiresDelivery, setRequiresDelivery] = useState(false);
  const [showDeliveryOptions, setShowDeliveryOptions] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState<{ address: string; lat: number; lng: number } | null>(null);
  const [manualAddress, setManualAddress] = useState("");
  
  // Installation options
  const [requiresInstallation, setRequiresInstallation] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Determine pricing type based on product category
  // Traffic and pedestrian barriers use linear meter pricing
  // Warehouse protection products (bollards, rack guards) use single-item pricing
  const isLinearMeter = ["traffic-barriers", "pedestrian-barriers"].includes(product.category);
  const step = isLinearMeter ? 0.2 : 1;
  const minQuantity = isLinearMeter ? 0.8 : 1;
  const unit = isLinearMeter ? "meters" : "items";

  const calculatePriceMutation = useMutation({
    mutationFn: async (qty: number): Promise<PricingData> => {
      setIsLoadingPrice(true);
      const response = await apiRequest("/api/product-pricing/calculate", "POST", {
        productName: product.name,
        quantity: qty,
      });
      setIsLoadingPrice(false);
      return response.json();
    },
    onSuccess: (data: PricingData) => {
      setPricingData(data);
    },
    onError: (error: any) => {
      setIsLoadingPrice(false);
      console.error("Pricing calculation error:", error);
      toast({
        title: "Error",
        description: `Failed to calculate pricing: ${error.message || "Unknown error"}`,
        variant: "destructive",
      });
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      if (!pricingData) throw new Error("No pricing data available");
      
      // Determine delivery address - prefer map location, fallback to manual address
      const finalDeliveryAddress = deliveryLocation?.address || manualAddress.trim() || null;
      
      const response = await apiRequest("/api/cart", "POST", {
        productName: product.name,
        quantity,
        pricingType: isLinearMeter ? "linear_meter" : "single_item",
        unitPrice: pricingData.unitPrice,
        totalPrice: pricingData.totalPrice,
        pricingTier: pricingData.tier,
        notes: notes.trim() || undefined,
        // Delivery options
        requiresDelivery,
        deliveryAddress: requiresDelivery ? finalDeliveryAddress : null,
        deliveryLatitude: requiresDelivery && deliveryLocation ? deliveryLocation.lat : null,
        deliveryLongitude: requiresDelivery && deliveryLocation ? deliveryLocation.lng : null,
        // Installation options
        requiresInstallation,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Success",
        description: `${product.name} added to cart`,
      });
      setOpen(false);
      setQuantity(minQuantity);
      setNotes("");
      setPricingData(null);
      setRequiresDelivery(false);
      setShowDeliveryOptions(false);
      setDeliveryLocation(null);
      setManualAddress("");
      setRequiresInstallation(false);
    },
    onError: (error: any) => {
      console.error("Add to cart error:", error);
      toast({
        title: "Error",
        description: `Failed to add to cart: ${error.message || "Unknown error"}`,
        variant: "destructive",
      });
    },
  });

  const updateQuantity = (newQuantity: number) => {
    if (newQuantity < minQuantity) return;
    
    // Round to nearest step increment for linear meters
    if (isLinearMeter) {
      newQuantity = Math.round(newQuantity / step) * step;
      // Ensure minimum quantity is maintained
      if (newQuantity < minQuantity) {
        newQuantity = minQuantity;
      }
    } else {
      // For single items, ensure whole numbers
      newQuantity = Math.round(newQuantity);
    }
    
    setQuantity(newQuantity);
    calculatePriceMutation.mutate(newQuantity);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      // Reset to minimum quantity when opening
      const initialQuantity = minQuantity;
      setQuantity(initialQuantity);
      calculatePriceMutation.mutate(initialQuantity);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm" data-testid={`button-add-to-cart-${product.id}`}>
            <ShoppingCart className="h-4 w-4 mr-2" />
            Add to Cart
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto" data-testid={`modal-add-to-cart-${product.id}`}>
        <DialogHeader>
          <DialogTitle>Add to Cart</DialogTitle>
          <DialogDescription>
            Configure quantity and options for {product.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="quantity">
              Quantity ({unit})
            </Label>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateQuantity(quantity - step)}
                disabled={quantity <= minQuantity || isLoadingPrice}
                data-testid="button-decrease-quantity"
              >
                <Minus className="h-3 w-3" />
              </Button>
              <Input
                id="quantity"
                type="text"
                value={quantity === 0 ? "" : quantity.toString()}
                onChange={(e) => {
                  const value = e.target.value;
                  
                  // Allow completely empty input for easy deletion
                  if (value === "") {
                    setQuantity(0);
                    return;
                  }
                  
                  // Allow partial decimal inputs like "." or "0."
                  if (value === "." || value === "0.") {
                    setQuantity(0);
                    return;
                  }
                  
                  const inputValue = parseFloat(value);
                  if (isNaN(inputValue)) {
                    return;
                  }
                  
                  // Allow intermediate values during typing
                  setQuantity(inputValue);
                }}
                onBlur={(e) => {
                  // Validate and correct value on blur
                  const inputValue = parseFloat(e.target.value);
                  if (isNaN(inputValue) || inputValue < minQuantity) {
                    setQuantity(minQuantity);
                    calculatePriceMutation.mutate(minQuantity);
                    return;
                  }
                  updateQuantity(inputValue);
                }}
                onKeyDown={(e) => {
                  // Allow backspace and delete to clear all content
                  if (e.key === "Backspace" || e.key === "Delete") {
                    if (e.currentTarget.value === "0" || e.currentTarget.value.length === 1) {
                      e.preventDefault();
                      setQuantity(0);
                      return;
                    }
                  }
                  
                  // Calculate price on Enter key
                  if (e.key === "Enter") {
                    const inputValue = parseFloat(e.currentTarget.value);
                    if (!isNaN(inputValue) && inputValue >= minQuantity) {
                      updateQuantity(inputValue);
                    }
                  }
                }}
                min={minQuantity}
                step={step}
                className="text-center"
                data-testid="input-quantity"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateQuantity(quantity + step)}
                disabled={isLoadingPrice}
                data-testid="button-increase-quantity"
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            {isLinearMeter ? (
              <p className="text-sm text-muted-foreground">
                Minimum 0.8 meters, increments of 0.2m
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Single item quantity
              </p>
            )}
          </div>

          {pricingData && (
            <div className="space-y-3 p-4 bg-muted rounded-lg" data-testid="pricing-info">
              <div className="flex justify-between items-center">
                <span>Unit Price:</span>
                <span className="font-medium" data-testid="text-unit-price">
                  {pricingData.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED/{isLinearMeter ? "m" : "item"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Pricing Tier:</span>
                <Badge variant="secondary" data-testid="badge-pricing-tier">
                  {pricingData.tier}
                </Badge>
              </div>
              <Separator />
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total:</span>
                <span data-testid="text-total-price">
                  {pricingData.totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED
                </span>
              </div>
            </div>
          )}

          {isLoadingPrice && (
            <div className="text-center py-4 text-muted-foreground">
              Calculating pricing...
            </div>
          )}

          <div className="space-y-4">
            <Separator />
            
            {/* Delivery Options */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="requires-delivery"
                  checked={requiresDelivery}
                  onCheckedChange={(checked) => {
                    setRequiresDelivery(!!checked);
                    if (!checked) {
                      setShowDeliveryOptions(false);
                      setDeliveryLocation(null);
                      setManualAddress("");
                    }
                  }}
                  data-testid="checkbox-requires-delivery"
                />
                <Label htmlFor="requires-delivery" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Requires Delivery
                </Label>
              </div>

              {requiresDelivery && (
                <Collapsible open={showDeliveryOptions} onOpenChange={setShowDeliveryOptions}>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="w-full justify-between" data-testid="button-toggle-delivery-options">
                      Select Delivery Location
                      {showDeliveryOptions ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="manual-address">Known Location Address</Label>
                      <Textarea
                        id="manual-address"
                        value={manualAddress}
                        onChange={(e) => setManualAddress(e.target.value)}
                        placeholder="Enter a known address or location description..."
                        rows={2}
                        data-testid="textarea-manual-address"
                      />
                    </div>
                    
                    <div className="text-center text-sm text-muted-foreground">
                      - OR -
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Select Location on Map</Label>
                      <GoogleMapSelector
                        onLocationSelect={setDeliveryLocation}
                        selectedLocation={deliveryLocation}
                        className="w-full"
                      />
                      {deliveryLocation && (
                        <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                          <strong>Selected Location:</strong><br />
                          {deliveryLocation.address}
                        </div>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )}
            </div>

            {/* Installation Options */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="requires-installation"
                  checked={requiresInstallation}
                  onCheckedChange={(checked) => setRequiresInstallation(!!checked)}
                  data-testid="checkbox-requires-installation"
                />
                <Label htmlFor="requires-installation" className="flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  Requires Installation Service
                </Label>
              </div>
              
              {requiresInstallation && (
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded">
                  <p>Our certified installation team will contact you after your order to schedule professional installation.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">
              Additional Notes (Optional)
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special requirements or notes..."
              rows={3}
              data-testid="textarea-notes"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={() => addToCartMutation.mutate()}
              disabled={!pricingData || addToCartMutation.isPending}
              className="flex-1"
              data-testid="button-confirm-add-to-cart"
            >
              {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}