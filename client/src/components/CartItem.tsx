import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Minus, ShoppingCart, MapPin, Wrench, Calculator, ChevronDown, ChevronUp, Edit } from "lucide-react";
import { useAutoMinimize } from "@/hooks/useAutoMinimize";
import { Link } from "wouter";
import { AddToCartModal } from "@/components/AddToCartModal";

interface CartItemProps {
  item: any;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  getProductImage: (name: string) => string | null;
  getProductDetails: (name: string) => any;
  formatPrice: (price: number) => string;
  editingQuantity: { [key: string]: number };
  handleQuantityInputChange: (id: string, value: string) => void;
  handleQuantityInputBlur: (id: string, item: any) => void;
  handleQuantityInputKeyPress: (e: any, id: string, item: any) => void;
  updateItemMutation: any;
  removeItemMutation: any;
}

export function CartItem({ 
  item, 
  updateQuantity, 
  removeItem, 
  getProductImage, 
  getProductDetails, 
  formatPrice,
  editingQuantity,
  handleQuantityInputChange,
  handleQuantityInputBlur,
  handleQuantityInputKeyPress,
  updateItemMutation,
  removeItemMutation
}: CartItemProps) {
  const itemAutoMinimize = useAutoMinimize(true);
  const [showAddToCartModal, setShowAddToCartModal] = useState(false);
  
  // Get product details to find the product ID
  const productDetails = getProductDetails(item.productName);
  const productId = productDetails?.id;

  const handleProductClick = () => {
    if (productDetails) {
      setShowAddToCartModal(true);
    }
  };

  return (
    <div
      ref={itemAutoMinimize.cardRef}
      className="border rounded-lg overflow-hidden"
      data-testid={`cart-item-${item.id}`}
    >
      {/* Minimized Header - Always Visible */}
      <div className="p-3 sm:p-4 flex items-center justify-between bg-gray-50 dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 border flex-shrink-0">
            {getProductImage(item.productName) ? (
              <img
                src={getProductImage(item.productName)!}
                alt={item.productName}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <ShoppingCart className="h-4 w-4" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            {productDetails ? (
              <h4 
                className="font-medium text-gray-900 dark:text-white text-sm truncate hover:text-primary transition-colors cursor-pointer" 
                title={`${item.productName} - Click to modify`}
                onClick={handleProductClick}
              >
                {item.productName}
              </h4>
            ) : (
              <h4 className="font-medium text-gray-900 dark:text-white text-sm truncate" title={item.productName}>
                {item.productName}
              </h4>
            )}
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <span>{item.quantity}{item.pricingType === "linear_meter" ? "m" : " items"}</span>
              <span>•</span>
              <span className="font-medium">{formatPrice(item.totalPrice)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {productDetails && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleProductClick}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-7 w-7 p-0"
              data-testid={`button-edit-${item.id}`}
              title="Modify item"
            >
              <Edit className="h-3 w-3" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => removeItemMutation.mutate(item.id)}
            disabled={removeItemMutation.isPending}
            className="text-red-600 hover:text-red-700 hover:bg-red-50 h-7 w-7 p-0"
            data-testid={`button-remove-${item.id}`}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={itemAutoMinimize.toggleExpanded}
            className="h-7 w-7 p-0"
            data-testid={`button-toggle-${item.id}`}
          >
            {itemAutoMinimize.isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </Button>
        </div>
      </div>

      {/* Expanded Content */}
      {itemAutoMinimize.isExpanded && (
        <div className="p-3 sm:p-4 space-y-3">
          {/* Fully Responsive Layout */}
          <div className="flex flex-col space-y-3 md:grid md:grid-cols-12 md:gap-4 md:space-y-0">
            
            {/* Product Image and Name - Mobile: full width, MD+: 6 columns */}
            <div className="md:col-span-6 flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-gray-100 border">
                  {getProductImage(item.productName) ? (
                    <img
                      src={getProductImage(item.productName)!}
                      alt={item.productName}
                      className="w-full h-full object-contain"
                      data-testid={`img-product-thumbnail-${item.id}`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <ShoppingCart className="h-5 w-5" />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                {productDetails ? (
                  <h4 
                    className="font-semibold text-gray-900 dark:text-white leading-tight mb-2 text-sm sm:text-base break-words line-clamp-2 hover:text-primary transition-colors cursor-pointer" 
                    data-testid={`text-product-name-${item.id}`}
                    title={`${item.productName} - Click to modify`}
                    onClick={handleProductClick}
                  >
                    {item.productName}
                  </h4>
                ) : (
                  <h4 className="font-semibold text-gray-900 dark:text-white leading-tight mb-2 text-sm sm:text-base break-words line-clamp-2" 
                      data-testid={`text-product-name-${item.id}`}
                      title={item.productName}>
                    {item.productName}
                  </h4>
                )}
                
                {/* Product Details - Better spacing on all sizes */}
                <div className="space-y-1.5">
                  {(() => {
                    const product = getProductDetails(item.productName);
                    return (
                      <>
                        {product?.impactRating && (
                          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                            <span className="font-medium">{product.impactRating.toLocaleString()}J</span> Impact Rating
                          </p>
                        )}
                        {product?.category && (
                          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 capitalize">
                            {product.category.replace(/-/g, ' ')}
                          </p>
                        )}
                        {item.applicationArea && (
                          <p className="text-xs sm:text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                            <span className="font-medium">Application:</span> {item.applicationArea}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="secondary" className="text-xs px-2 py-0.5">
                            {item.pricingType === "linear_meter" ? "Linear Meter" : "Per Item"}
                          </Badge>
                          {item.pricingTier && (
                            <Badge variant="outline" className="text-xs px-2 py-0.5">
                              {item.pricingTier}
                            </Badge>
                          )}
                        </div>
                        
                        {/* Impact Calculation Context Display */}
                        {item.calculationContext && (
                          <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center gap-1 mb-1">
                              <Calculator className="h-3 w-3 text-green-600" />
                              <span className="text-xs font-medium text-green-800">Linked Impact Test</span>
                            </div>
                            {item.calculationContext.operatingZone && (
                              <div className="mb-2 p-1.5 bg-blue-50 border border-blue-200 rounded text-xs">
                                <span className="font-medium text-blue-800">📍 Operating Zone:</span>
                                <span className="text-blue-700 ml-1">{item.calculationContext.operatingZone}</span>
                              </div>
                            )}
                            <div className="grid grid-cols-2 gap-1 text-xs text-green-700">
                              <div>
                                <span className="font-medium">{Math.round(item.calculationContext.kineticEnergy).toLocaleString()}J</span> Energy
                              </div>
                              <div>
                                <span className="font-medium">{item.calculationContext.riskLevel}</span>
                              </div>
                              <div>Vehicle: {item.calculationContext.vehicleMass}kg</div>
                              <div>Speed: {item.calculationContext.speed} {item.calculationContext.speedUnit}</div>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Quantity Controls - MD+: 3 columns */}
            <div className="md:col-span-3 flex flex-col justify-center">
              <div className="flex items-center justify-between md:justify-center md:flex-col md:gap-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 md:mb-1">Quantity:</span>
                <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-800 rounded-lg p-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(item.id, item.quantity - (item.pricingType === "linear_meter" ? 0.2 : 1))}
                    disabled={updateItemMutation.isPending || (item.pricingType === "linear_meter" && item.quantity <= 0.2) || (item.pricingType !== "linear_meter" && item.quantity <= 1)}
                    data-testid={`button-decrease-${item.id}`}
                    className="h-7 w-7 p-0"
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  
                  <Input
                    type="number"
                    step={item.pricingType === "linear_meter" ? "0.2" : "1"}
                    min={item.pricingType === "linear_meter" ? "0.2" : "1"}
                    value={editingQuantity[item.id] !== undefined ? editingQuantity[item.id] : item.quantity}
                    onChange={(e) => handleQuantityInputChange(item.id, e.target.value)}
                    onBlur={() => handleQuantityInputBlur(item.id, item)}
                    onKeyDown={(e) => handleQuantityInputKeyPress(e, item.id, item)}
                    className="text-center h-7 text-sm font-medium w-16 md:w-20"
                    data-testid={`input-quantity-${item.id}`}
                    disabled={updateItemMutation.isPending}
                  />
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(item.id, item.quantity + (item.pricingType === "linear_meter" ? 0.2 : 1))}
                    disabled={updateItemMutation.isPending}
                    data-testid={`button-increase-${item.id}`}
                    className="h-7 w-7 p-0"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 text-center mt-1">
                {item.pricingType === "linear_meter" ? "meters" : "items"}
              </div>
            </div>

            {/* Price and Actions - MD+: 3 columns */}
            <div className="md:col-span-3 flex flex-row justify-between items-center md:flex-col md:justify-center">
              <div className="text-right md:text-center">
                <div className="font-bold text-lg sm:text-xl text-gray-900 dark:text-white mb-1" 
                     data-testid={`text-total-price-${item.id}`}>
                  {formatPrice(item.totalPrice)}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1" 
                     data-testid={`text-unit-price-${item.id}`}>
                  {formatPrice(item.unitPrice)}/{item.pricingType === "linear_meter" ? "m" : "item"}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  {item.quantity}{item.pricingType === "linear_meter" ? "m" : " items"} total
                </div>
              </div>
            </div>
          </div>

          {/* Services and Options */}
          {(item.requiresDelivery || item.requiresInstallation) && (
            <div className="flex flex-wrap gap-2">
              {item.requiresDelivery && (
                <div className="flex items-center gap-1.5 text-xs sm:text-sm text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
                  <MapPin className="h-3 w-3 sm:h-4 sm:w-4" />
                  Delivery Required
                </div>
              )}
              {item.requiresInstallation && (
                <div className="flex items-center gap-1.5 text-xs sm:text-sm text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full">
                  <Wrench className="h-3 w-3 sm:h-4 sm:w-4" />
                  Installation Required
                </div>
              )}
            </div>
          )}
          
          {/* Delivery Address */}
          {item.requiresDelivery && item.deliveryAddress && (
            <div className="pt-3 border-t">
              <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg break-words leading-relaxed">
                <strong className="text-gray-800 dark:text-gray-200">Delivery to:</strong> {item.deliveryAddress}
              </p>
            </div>
          )}

          {/* Notes */}
          {item.notes && (
            <div className="pt-3 border-t">
              <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg break-words leading-relaxed">
                <strong className="text-gray-800 dark:text-gray-200">Notes:</strong> {item.notes}
              </p>
            </div>
          )}
        </div>
      )}
      
      {/* Add to Cart Modal */}
      {productDetails && (
        <AddToCartModal
          isOpen={showAddToCartModal}
          onClose={() => setShowAddToCartModal(false)}
          product={productDetails}
          initialQuantity={item.quantity}
          initialPricingType={item.pricingType}
          isEditMode={true}
          editItemId={item.id}
        />
      )}
    </div>
  );
}