import { useState, useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ShoppingCart, Plus, Minus, MapPin, Wrench, ChevronDown, ChevronUp, Package, Percent } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { GoogleMapSelector } from "./GoogleMapSelector";
import { computeCartTotals, DEFAULT_RECIPROCAL_COMMITMENTS, type Cart, type ReciprocalCommitmentItem } from "@/utils/cart-pricing";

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
  const [requiresDelivery, setRequiresDelivery] = useState(true);
  const [showDeliveryOptions, setShowDeliveryOptions] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState<{ address: string; lat: number; lng: number } | null>(null);
  const [manualAddress, setManualAddress] = useState("");
  
  // Installation options
  const [requiresInstallation, setRequiresInstallation] = useState(true);
  
  // Column guard specific options
  const [columnLength, setColumnLength] = useState("");
  const [columnWidth, setColumnWidth] = useState("");
  const [sidesToProtect, setSidesToProtect] = useState<number>(4);
  
  // Reciprocal commitment options
  const [reciprocalCommitments, setReciprocalCommitments] = useState<ReciprocalCommitmentItem[]>(DEFAULT_RECIPROCAL_COMMITMENTS);
  const [showDiscountOptions, setShowDiscountOptions] = useState(false);
  const [cartTotals, setCartTotals] = useState<Cart['totals'] | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Helper functions to determine product types
  const isColumnGuard = product.category === "column-protection" || 
    product.name.toLowerCase().includes("column guard") || 
    product.name.toLowerCase().includes("column protector");
  
  const isFlexiShieldColumnGuard = product.name.toLowerCase().includes("flexishield column guard");

  // Helper functions for cost calculations
  const getDeliveryCost = () => {
    if (!pricingData || !requiresDelivery) return 0;
    return pricingData.totalPrice * 0.096271916; // 9.6271916% of total product cost
  };

  const getInstallationCost = () => {
    if (!pricingData || !requiresInstallation) return 0;
    return pricingData.totalPrice * 0.235679237; // 23.5679237% of total product cost
  };

  // Enhanced cart calculation with reciprocal commitments
  const calculateCartTotals = () => {
    if (!pricingData) return null;

    const cart: Cart = {
      line_items: [{
        qty: quantity,
        unit_price: pricingData.unitPrice,
      }],
      reciprocal_commitments: {
        items: reciprocalCommitments,
        max_discount_percent: 25, // Max 25% total discount
      },
      delivery_installation: {
        delivery_cost: getDeliveryCost(),
        installation_cost: getInstallationCost(),
      },
      taxes: {
        vat_percent: 5, // 5% VAT for UAE
        apply_vat_to: ['products', 'delivery', 'installation'],
      },
      rules: {
        max_total_discount_percent: 25,
        allow_offset_of_service_package_with_discounts: false,
      },
    };

    return computeCartTotals(cart);
  };

  // Update cart totals when pricing data or selections change
  useEffect(() => {
    const totals = calculateCartTotals();
    setCartTotals(totals?.totals || null);
  }, [pricingData, quantity, requiresDelivery, requiresInstallation, reciprocalCommitments]);

  const handleCommitmentToggle = (id: string) => {
    setReciprocalCommitments(prev => 
      prev.map(item => 
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  };

  const getFinalTotal = () => {
    return cartTotals?.grand_total || 0;
  };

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
        // Column guard specific data
        columnLength: isColumnGuard ? columnLength : undefined,
        columnWidth: isColumnGuard ? columnWidth : undefined,
        sidesToProtect: isColumnGuard && !isFlexiShieldColumnGuard ? sidesToProtect : undefined,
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
      // Reset column guard specific fields
      setColumnLength("");
      setColumnWidth("");
      setSidesToProtect(4);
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
          {/* Column Guard Specific Options - At Top */}
          {isColumnGuard && (
            <div className="space-y-4 border border-blue-200 bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-blue-600" />
                <Label className="text-base font-medium text-blue-800">Column Specifications</Label>
              </div>
              
              {/* Column Dimensions */}
              <div className="grid grid-cols-2 gap-4 items-end">
                <div className="flex flex-col">
                  <Label htmlFor="column-length" className="mb-2 text-xs">
                    Column Length (mm)
                  </Label>
                  <Input
                    id="column-length"
                    type="number"
                    value={columnLength}
                    onChange={(e) => setColumnLength(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.currentTarget.blur();
                        // Scroll to pricing section after a brief delay
                        setTimeout(() => {
                          const pricingSection = document.querySelector('[data-testid="pricing-info"]');
                          if (pricingSection) {
                            pricingSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                          }
                        }, 300);
                      }
                    }}
                    placeholder="e.g., 300"
                    min="1"
                    data-testid="input-column-length"
                  />
                </div>
                <div className="flex flex-col">
                  <Label htmlFor="column-width" className="mb-2 text-xs">
                    Column Width (mm)
                  </Label>
                  <Input
                    id="column-width"
                    type="number"
                    value={columnWidth}
                    onChange={(e) => setColumnWidth(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.currentTarget.blur();
                        // Scroll to pricing section after a brief delay
                        setTimeout(() => {
                          const pricingSection = document.querySelector('[data-testid="pricing-info"]');
                          if (pricingSection) {
                            pricingSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                          }
                        }, 300);
                      }
                    }}
                    placeholder="e.g., 300"
                    min="1"
                    data-testid="input-column-width"
                  />
                </div>
              </div>

              {/* Sides to Protect (not for FlexiShield Column Guard) */}
              {!isFlexiShieldColumnGuard && (
                <div className="space-y-2">
                  <Label htmlFor="sides-to-protect" className="text-xs">
                    Number of Sides to Protect
                  </Label>
                  <select
                    id="sides-to-protect"
                    value={sidesToProtect}
                    onChange={(e) => setSidesToProtect(Number(e.target.value))}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    data-testid="select-sides-to-protect"
                  >
                    <option value={1}>1 Side</option>
                    <option value={2}>2 Sides</option>
                    <option value={3}>3 Sides</option>
                    <option value={4}>4 Sides</option>
                  </select>
                  <p className="text-xs text-muted-foreground">
                    Select how many sides of the column need protection
                  </p>
                </div>
              )}
              
              <div className="text-sm text-blue-700 bg-blue-100 p-3 rounded">
                <p><strong>Note:</strong> Column dimensions help us provide accurate pricing and ensure proper fit for your specific application.</p>
              </div>
            </div>
          )}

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
                  
                  // Calculate price on Enter key and minimize keyboard
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const inputValue = parseFloat(e.currentTarget.value);
                    if (!isNaN(inputValue) && inputValue >= minQuantity) {
                      updateQuantity(inputValue);
                      // Blur the input to minimize keyboard on mobile
                      e.currentTarget.blur();
                      // Scroll to pricing section after a brief delay
                      setTimeout(() => {
                        const pricingSection = document.querySelector('[data-testid="pricing-info"]');
                        if (pricingSection) {
                          pricingSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                        }
                      }, 300);
                    } else {
                      // If invalid value, blur anyway to minimize keyboard
                      e.currentTarget.blur();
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
                  {Math.round(pricingData.unitPrice).toLocaleString('en-US')} AED/{isLinearMeter ? "m" : "item"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Pricing Tier:</span>
                <Badge variant="secondary" data-testid="badge-pricing-tier">
                  {pricingData.tier}
                </Badge>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span>Product Subtotal:</span>
                <span data-testid="text-product-subtotal">
                  {cartTotals?.products_subtotal ? Math.round(cartTotals.products_subtotal).toLocaleString('en-US') : Math.round(pricingData.totalPrice).toLocaleString('en-US')} AED
                </span>
              </div>
              
              {/* Reciprocal Discount Commitments Section */}
              <Collapsible open={showDiscountOptions} onOpenChange={setShowDiscountOptions}>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="w-full justify-between p-2 h-auto" data-testid="button-toggle-discount-options">
                    <div className="flex items-center gap-2">
                      <Percent className="h-4 w-4 text-green-600" />
                      <span className="text-green-600 font-medium">Available Discounts</span>
                      {cartTotals && cartTotals.reciprocal_discount_percent > 0 && (
                        <Badge variant="secondary" className="bg-green-100 text-green-700">
                          -{cartTotals.reciprocal_discount_percent.toFixed(1)}%
                        </Badge>
                      )}
                    </div>
                    {showDiscountOptions ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-3 pt-2">
                  <div className="text-sm text-muted-foreground mb-3">
                    Select commitment options to unlock project discounts (max 25%):
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {reciprocalCommitments.map((commitment) => (
                      <div key={commitment.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50" data-testid={`commitment-${commitment.id}`}>
                        <Checkbox
                          checked={commitment.selected}
                          onCheckedChange={() => handleCommitmentToggle(commitment.id)}
                          className="mt-0.5"
                          data-testid={`checkbox-commitment-${commitment.id}`}
                        />
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium">{commitment.title}</h4>
                            <Badge variant="outline" className="text-green-600 border-green-200">
                              {commitment.discount_percent}%
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{commitment.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {cartTotals && cartTotals.reciprocal_discount_percent > 0 && (
                    <div className="pt-2 border-t">
                      <div className="flex justify-between items-center text-sm">
                        <span>Selected Discounts:</span>
                        <span className="font-medium text-green-600">
                          -{cartTotals.reciprocal_discount_percent.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )}
                </CollapsibleContent>
              </Collapsible>
              
              {cartTotals && cartTotals.products_discount_value > 0 && (
                <div className="flex justify-between items-center text-green-600">
                  <span>Discount Applied:</span>
                  <span data-testid="text-discount-amount">
                    -{Math.round(cartTotals.products_discount_value).toLocaleString('en-US')} AED
                  </span>
                </div>
              )}
              
              {requiresDelivery && (
                <div className="flex justify-between items-center text-blue-600">
                  <span>Delivery:</span>
                  <span data-testid="text-delivery-cost">
                    {cartTotals ? Math.round(cartTotals.delivery_cost).toLocaleString('en-US') : Math.round(getDeliveryCost()).toLocaleString('en-US')} AED
                  </span>
                </div>
              )}
              {requiresInstallation && (
                <div className="flex justify-between items-center text-orange-600">
                  <span>Installation:</span>
                  <span data-testid="text-installation-cost">
                    {cartTotals ? Math.round(cartTotals.installation_cost).toLocaleString('en-US') : Math.round(getInstallationCost()).toLocaleString('en-US')} AED
                  </span>
                </div>
              )}
              
              {cartTotals && cartTotals.vat_value > 0 && (
                <div className="flex justify-between items-center text-muted-foreground">
                  <span>VAT (5%):</span>
                  <span data-testid="text-vat-amount">
                    {Math.round(cartTotals.vat_value).toLocaleString('en-US')} AED
                  </span>
                </div>
              )}
              
              <Separator />
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total:</span>
                <span data-testid="text-total-price">
                  {Math.round(getFinalTotal()).toLocaleString('en-US')} AED
                </span>
              </div>
              
              {cartTotals && cartTotals.reciprocal_discount_percent > 0 && (
                <div className="text-xs text-center text-green-600 font-medium">
                  You saved {Math.round(cartTotals.products_discount_value).toLocaleString('en-US')} AED with selected commitments!
                </div>
              )}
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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <Label className="text-base font-medium">
                    Delivery {pricingData && `(${Math.round(getDeliveryCost()).toLocaleString('en-US')} AED)`}
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm ${!requiresDelivery ? 'font-medium' : 'text-muted-foreground'}`}>No</span>
                  <Switch
                    checked={requiresDelivery}
                    onCheckedChange={(checked) => {
                      setRequiresDelivery(checked);
                      if (!checked) {
                        setShowDeliveryOptions(false);
                        setDeliveryLocation(null);
                        setManualAddress("");
                      }
                    }}
                    data-testid="switch-requires-delivery"
                  />
                  <span className={`text-sm ${requiresDelivery ? 'font-medium' : 'text-muted-foreground'}`}>Yes</span>
                </div>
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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  <Label className="text-base font-medium">
                    Installation {pricingData && `(${getInstallationCost().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AED)`}
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm ${!requiresInstallation ? 'font-medium' : 'text-muted-foreground'}`}>No</span>
                  <Switch
                    checked={requiresInstallation}
                    onCheckedChange={setRequiresInstallation}
                    data-testid="switch-requires-installation"
                  />
                  <span className={`text-sm ${requiresInstallation ? 'font-medium' : 'text-muted-foreground'}`}>Yes</span>
                </div>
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
              disabled={!pricingData || addToCartMutation.isPending || (isColumnGuard && (!columnLength || !columnWidth))}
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