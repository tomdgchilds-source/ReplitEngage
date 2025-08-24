import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Minus, ShoppingCart, MapPin, Wrench, Shield, Settings, Calculator, Gift, Calendar, Star, Building, AlertCircle, CheckCircle2, Check, X, Search, Headphones, GraduationCap, ShieldCheck, Clock, DollarSign, Info, FileText, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { useAutoMinimize } from "@/hooks/useAutoMinimize";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EnhancedQuoteRequestModal } from "@/components/EnhancedQuoteRequestModal";
import { DiscountModal } from "@/components/DiscountModal";
import { DiscountTermsModal } from "@/components/DiscountTermsModal";
import { SpendMoreSaveMoreDiscount } from "@/components/SpendMoreSaveMoreDiscount";
import { ServiceCareModal } from "@/components/ServiceCareModal";
import { CreateOrderModal } from "@/components/CreateOrderModal";
import { LayoutDrawingUpload } from "@/components/LayoutDrawingUpload";
import { LayoutMarkupEditor } from "@/components/LayoutMarkupEditor";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useHapticFeedback } from "@/hooks/useHapticFeedback";
import { useCurrency } from "@/contexts/CurrencyContext";
import type { Product, LayoutDrawing } from "@shared/schema";

interface CartItem {
  id: string;
  productName: string;
  quantity: number;
  pricingType: string;
  unitPrice: number;
  totalPrice: number;
  pricingTier?: string;
  notes?: string;
  applicationArea?: string;
  requiresDelivery?: boolean;
  deliveryAddress?: string;
  deliveryLatitude?: number;
  deliveryLongitude?: number;
  requiresInstallation?: boolean;
  category?: string;
  impactRating?: number;
  impactCalculationId?: string;
  calculationContext?: {
    operatingZone?: string;
    vehicleMass: number | string;
    loadMass: number | string;
    speed: number | string;
    speedUnit: string;
    impactAngle: number | string;
    kineticEnergy: number;
    riskLevel: string;
    totalMass: number;
    speedMs: number;
  };
}

interface CartProps {
  className?: string;
}

export function Cart({ className }: CartProps) {
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [discountModalOpen, setDiscountModalOpen] = useState(false);
  const [serviceCareModalOpen, setServiceCareModalOpen] = useState(false);
  const [createOrderModalOpen, setCreateOrderModalOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [selectedDiscountType, setSelectedDiscountType] = useState<string>("");
  const [summerOfferApplied, setSummerOfferApplied] = useState(false);
  const [editingQuantity, setEditingQuantity] = useState<{[key: string]: string}>({});
  
  // Single auto-minimize hook for the entire cart
  const { isExpanded: isCartExpanded, toggleExpanded: toggleCartExpanded, cardRef: cartRef } = useAutoMinimize(true);
  
  // Individual section expansion states (not auto-minimized)
  const [isCartItemsExpanded, setIsCartItemsExpanded] = useState(true);
  const [isServiceCareExpanded, setIsServiceCareExpanded] = useState(true);
  const [isCostBreakdownExpanded, setIsCostBreakdownExpanded] = useState(true);
  const [company, setCompany] = useState<string>(() => {
    return localStorage.getItem('projectCompany') || '';
  });
  const [location, setLocation] = useState<string>(() => {
    return localStorage.getItem('projectLocation') || '';
  });
  const [projectDescription, setProjectDescription] = useState<string>(() => {
    return localStorage.getItem('projectDescription') || '';
  });
  const [companyError, setCompanyError] = useState<string>('');
  const [locationError, setLocationError] = useState<string>('');
  const [projectDescriptionError, setProjectDescriptionError] = useState<string>('');
  const [selectedLayoutDrawing, setSelectedLayoutDrawing] = useState<LayoutDrawing | null>(null);
  const [isMarkupEditorOpen, setIsMarkupEditorOpen] = useState(false);
  const [isProjectDataSaved, setIsProjectDataSaved] = useState<boolean>(() => {
    return localStorage.getItem('projectDataSaved') === 'true';
  });
  const [isEditingProject, setIsEditingProject] = useState(false);
  const { toast } = useToast();
  const haptic = useHapticFeedback();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { formatPrice } = useCurrency();

  const { data: cartItems = [], isLoading } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
  });

  // Fetch all products to get image URLs
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Fetch user's current service selection
  const { data: userServiceSelection } = useQuery<any>({
    queryKey: ["/api/user-service-selection"],
    enabled: !!user,
  });

  // Fetch service care options to get the title
  const { data: serviceOptions = [] } = useQuery<any[]>({
    queryKey: ["/api/service-care-options"],
    enabled: !!user,
  });

  // Fetch discount options to calculate discount amounts
  const { data: discountOptions = [] } = useQuery<any[]>({
    queryKey: ["/api/discount-options"],
    enabled: !!user,
  });

  // Fetch user's discount selections
  const { data: userDiscountSelections = [] } = useQuery<any[]>({
    queryKey: ["/api/user-discount-selections"],
    enabled: !!user,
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
      haptic.save();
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
      haptic.delete();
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

  const handleCompanyChange = (value: string) => {
    setCompany(value);
    localStorage.setItem('projectCompany', value);
    if (value.trim() && companyError) {
      setCompanyError('');
    }
    // Mark as unsaved when editing
    if (isProjectDataSaved) {
      setIsProjectDataSaved(false);
      localStorage.setItem('projectDataSaved', 'false');
    }
  };

  const handleLocationChange = (value: string) => {
    setLocation(value);
    localStorage.setItem('projectLocation', value);
    if (value.trim() && locationError) {
      setLocationError('');
    }
    // Mark as unsaved when editing
    if (isProjectDataSaved) {
      setIsProjectDataSaved(false);
      localStorage.setItem('projectDataSaved', 'false');
    }
  };

  const handleProjectDescriptionChange = (value: string) => {
    setProjectDescription(value);
    localStorage.setItem('projectDescription', value);
    if (value.trim() && projectDescriptionError) {
      setProjectDescriptionError('');
    }
    // Mark as unsaved when editing
    if (isProjectDataSaved) {
      setIsProjectDataSaved(false);
      localStorage.setItem('projectDataSaved', 'false');
    }
  };

  const validateProjectFields = () => {
    let isValid = true;
    
    if (!company.trim()) {
      setCompanyError('Company name is required');
      isValid = false;
    } else {
      setCompanyError('');
    }
    
    if (!location.trim()) {
      setLocationError('Location is required');
      isValid = false;
    } else {
      setLocationError('');
    }
    
    if (!projectDescription.trim()) {
      setProjectDescriptionError('Project description is required');
      isValid = false;
    } else {
      setProjectDescriptionError('');
    }
    
    return isValid;
  };

  const handleDrawingSelect = (drawing: LayoutDrawing) => {
    setSelectedLayoutDrawing(drawing);
    setIsMarkupEditorOpen(true);
  };

  const handleMarkupEditorClose = () => {
    setIsMarkupEditorOpen(false);
    setSelectedLayoutDrawing(null);
  };

  const handleSaveProjectData = () => {
    if (validateProjectFields()) {
      setIsProjectDataSaved(true);
      setIsEditingProject(false);
      localStorage.setItem('projectDataSaved', 'true');
      toast({
        title: "Project Data Saved",
        description: "Your project information has been saved successfully.",
      });
    }
  };

  const handleEditProjectData = () => {
    setIsEditingProject(true);
    setIsProjectDataSaved(false);
    localStorage.setItem('projectDataSaved', 'false');
  };

  const getTotalEstimate = () => {
    // Calculate base product total
    const productTotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // Calculate delivery costs (9.6271916% of products requiring delivery)
    const deliveryTotal = cartItems
      .filter(item => item.requiresDelivery)
      .reduce((sum, item) => sum + (item.totalPrice * 0.096271916), 0);
    
    // Calculate installation costs (23.5679237% of products requiring installation)
    const installationTotal = cartItems
      .filter(item => item.requiresInstallation)
      .reduce((sum, item) => sum + (item.totalPrice * 0.235679237), 0);
    
    // Calculate service package cost
    let servicePackageCost = 0;
    if (userServiceSelection?.serviceOptionId) {
      const selectedOption = serviceOptions.find(opt => opt.id === userServiceSelection.serviceOptionId);
      if (selectedOption && selectedOption.chargeable && selectedOption.value) {
        // Parse percentage value (e.g., "5%" -> 5)
        const percentageMatch = selectedOption.value.match(/(\d+(?:\.\d+)?)%/);
        if (percentageMatch) {
          const percentage = parseFloat(percentageMatch[1]);
          servicePackageCost = productTotal * (percentage / 100);
        }
      }
    }
    
    // Calculate discount amount
    const selectedDiscountOptions = userDiscountSelections
      .filter((selection: any) => selection.isSelected)
      .map((selection: any) => selection.discountOptionId);
    
    const totalDiscountPercent = selectedDiscountOptions.reduce((sum: number, optionId: string) => {
      const option = discountOptions.find((opt: any) => opt.id === optionId);
      return sum + (option?.discountPercent || 0);
    }, 0);
    
    // Apply discount to products and service package (cap at 20%)
    const appliedDiscountPercent = Math.min(totalDiscountPercent, 20);
    const subtotal = productTotal + deliveryTotal + installationTotal + servicePackageCost;
    const discountAmount = subtotal * (appliedDiscountPercent / 100);
    
    // Calculate final total
    const finalTotal = subtotal - discountAmount;
    
    return Math.max(finalTotal, 0); // Ensure total doesn't go negative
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
    <Card className={className} data-testid="cart-component" ref={cartRef}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          <div className="flex flex-col">
            <span>Project Cart</span>
            <span className="text-sm text-gray-600 font-normal">({cartItems.length} items)</span>
          </div>
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCartItemsExpanded(!isCartItemsExpanded)}
            className="h-8 w-8 p-0"
            data-testid="button-toggle-cart-items"
          >
            {isCartItemsExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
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
        </div>
      </CardHeader>
      
      {!isCartItemsExpanded && cartItems.length > 0 && (
        <div className="px-6 pb-4">
          <p className="text-sm text-gray-600">
            Total: {formatPrice(cartItems.reduce((sum, item) => sum + item.totalPrice, 0))}
          </p>
        </div>
      )}
      {isCartItemsExpanded && (
        <CardContent className="space-y-4">
        {/* Project Name Field - Always visible when there are items */}
        {cartItems.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2 mb-3">
              <Building className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Project Identification</h3>
              <Badge variant="destructive" className="text-xs">Required</Badge>
              <div className="group relative">
                <button 
                  className="ml-2 text-blue-600 hover:text-blue-800 transition-colors"
                  title="Click for more information"
                  data-testid="button-project-info"
                >
                  <Info className="h-4 w-4" />
                </button>
                <div className="absolute top-full right-0 mt-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 max-w-[90vw] w-max whitespace-normal">
                  Please provide your company name, project location, and description of the application (e.g., pedestrian segregation, racking protection, loading bay protection, etc.)
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Company Field */}
              <div className="space-y-2">
                <Label htmlFor="company-name" className="text-sm font-medium text-blue-800">
                  Company *
                </Label>
                <Input
                  id="company-name"
                  placeholder="e.g., Dnata Logistics"
                  value={company}
                  onChange={(e) => handleCompanyChange(e.target.value)}
                  onBlur={() => {
                    if (!company.trim()) {
                      setCompanyError('Company name is required');
                    }
                  }}
                  className={companyError ? 'border-red-300 focus:border-red-500' : 'border-blue-200 focus:border-blue-500'}
                  data-testid="input-company-name"
                  disabled={isProjectDataSaved && !isEditingProject}
                />
                {companyError && (
                  <div className="flex items-center gap-1 text-red-600 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    <span>{companyError}</span>
                  </div>
                )}
              </div>

              {/* Location Field */}
              <div className="space-y-2">
                <Label htmlFor="project-location" className="text-sm font-medium text-blue-800">
                  Location *
                </Label>
                <Input
                  id="project-location"
                  placeholder="e.g., Dubai South FZ"
                  value={location}
                  onChange={(e) => handleLocationChange(e.target.value)}
                  onBlur={() => {
                    if (!location.trim()) {
                      setLocationError('Location is required');
                    }
                  }}
                  className={locationError ? 'border-red-300 focus:border-red-500' : 'border-blue-200 focus:border-blue-500'}
                  data-testid="input-project-location"
                  disabled={isProjectDataSaved && !isEditingProject}
                />
                {locationError && (
                  <div className="flex items-center gap-1 text-red-600 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    <span>{locationError}</span>
                  </div>
                )}
              </div>

              {/* Project Description Field */}
              <div className="space-y-2">
                <Label htmlFor="project-description" className="text-sm font-medium text-blue-800">
                  Project Description *
                </Label>
                <Input
                  id="project-description"
                  placeholder="e.g., Pedestrian Segregation"
                  value={projectDescription}
                  onChange={(e) => handleProjectDescriptionChange(e.target.value)}
                  onBlur={() => {
                    if (!projectDescription.trim()) {
                      setProjectDescriptionError('Project description is required');
                    }
                  }}
                  className={projectDescriptionError ? 'border-red-300 focus:border-red-500' : 'border-blue-200 focus:border-blue-500'}
                  data-testid="input-project-description"
                  disabled={isProjectDataSaved && !isEditingProject}
                />
                {projectDescriptionError && (
                  <div className="flex items-center gap-1 text-red-600 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    <span>{projectDescriptionError}</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Save/Edit Button */}
            <div className="flex justify-end pt-3 border-t border-blue-200">
              {isProjectDataSaved && !isEditingProject ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleEditProjectData}
                  className="border-blue-300 text-blue-700 hover:bg-blue-100"
                  data-testid="button-edit-project"
                >
                  <Settings className="h-4 w-4 mr-1" />
                  Edit Project Info
                </Button>
              ) : (
                <Button
                  onClick={handleSaveProjectData}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  data-testid="button-save-project"
                  disabled={!company.trim() || !location.trim() || !projectDescription.trim()}
                >
                  <Building className="h-4 w-4 mr-1" />
                  Save Project Info
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Layout Drawing Upload Section */}
        {cartItems.length > 0 && (
          <LayoutDrawingUpload
            company={company}
            location={location}
            projectName={projectDescription}
            onDrawingSelect={handleDrawingSelect}
          />
        )}

        {cartItems.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground" data-testid="text-empty-cart">
            Your cart is empty
          </div>
        ) : (
          <div className="space-y-4">
            {cartItems.map((item) => {
              // Each cart item gets its own auto-minimize hook
              const itemAutoMinimize = useAutoMinimize(true);
              
              return (
              <div
                key={item.id}
                ref={itemAutoMinimize.cardRef}
                className="border rounded-lg overflow-hidden"
                data-testid={`cart-item-${item.id}`}
              >
                {/* Minimized Header - Always Visible */}
                <div className="p-3 sm:p-4 flex items-center justify-between bg-gray-50 border-b">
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
                      <h4 className="font-medium text-gray-900 text-sm truncate" title={item.productName}>
                        {item.productName}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <span>{item.quantity}{item.pricingType === "linear_meter" ? "m" : " items"}</span>
                        <span>•</span>
                        <span className="font-medium">{formatPrice(item.totalPrice)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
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
                      <h4 className="font-semibold text-gray-900 leading-tight mb-2 text-sm sm:text-base break-words line-clamp-2" 
                          data-testid={`text-product-name-${item.id}`}
                          title={item.productName}>
                        {item.productName}
                      </h4>
                      
                      {/* Product Details - Better spacing on all sizes */}
                      <div className="space-y-1.5">
                        {(() => {
                          const product = getProductDetails(item.productName);
                          return (
                            <>
                              {product?.impactRating && (
                                <p className="text-xs sm:text-sm text-gray-600">
                                  <span className="font-medium">{product.impactRating.toLocaleString()}J</span> Impact Rating
                                </p>
                              )}
                              {product?.category && (
                                <p className="text-xs sm:text-sm text-gray-500 capitalize">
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
                      <span className="text-sm font-medium text-gray-700 md:mb-1">Quantity:</span>
                      <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1.5">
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
                          onKeyPress={(e) => handleQuantityInputKeyPress(e, item.id, item)}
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
                    <div className="text-xs text-gray-500 text-center mt-1">
                      {item.pricingType === "linear_meter" ? "meters" : "items"}
                    </div>
                  </div>

                  {/* Price and Actions - MD+: 3 columns */}
                  <div className="md:col-span-3 flex flex-row justify-between items-center md:flex-col md:justify-center">
                    <div className="text-right md:text-center">
                      <div className="font-bold text-lg sm:text-xl text-gray-900 mb-1" 
                           data-testid={`text-total-price-${item.id}`}>
                        {formatPrice(item.totalPrice)}
                      </div>
                      <div className="text-sm text-gray-600 mb-1" 
                           data-testid={`text-unit-price-${item.id}`}>
                        {formatPrice(item.unitPrice)}/{item.pricingType === "linear_meter" ? "m" : "item"}
                      </div>
                      <div className="text-xs text-gray-500 mb-2">
                        {item.quantity}{item.pricingType === "linear_meter" ? "m" : " items"} total
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItemMutation.mutate(item.id)}
                      disabled={removeItemMutation.isPending}
                      data-testid={`button-remove-${item.id}`}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Service Options */}
                {(item.requiresDelivery || item.requiresInstallation) && (
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t">
                    {item.requiresDelivery && (
                      <div className="flex items-center gap-1.5 text-xs sm:text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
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
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg break-words leading-relaxed">
                      <strong className="text-gray-800">Delivery to:</strong> {item.deliveryAddress}
                    </p>
                  </div>
                )}

                {/* Notes */}
                {item.notes && (
                  <div className="pt-3 border-t">
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg break-words leading-relaxed">
                      <strong className="text-gray-800">Notes:</strong> {item.notes}
                    </p>
                  </div>
                )}
                </div>
                )}
              </div>
              );
            })}

            <Separator />

            {/* Service Care Package Selection - Horizontal Layout */}
            <div className="bg-white border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  Service Care Package
                </h3>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsServiceCareExpanded(!isServiceCareExpanded)}
                    className="h-8 w-8 p-0"
                    data-testid="button-toggle-service-care"
                  >
                    {isServiceCareExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setServiceCareModalOpen(true)}
                    className="text-blue-600 hover:bg-blue-50"
                    data-testid="button-view-service-details"
                  >
                    <Settings className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                </div>
              </div>
              
              {!isServiceCareExpanded && (
                <p className="text-sm text-gray-600">
                  Selected: {userServiceSelection ? 
                    serviceOptions.find(opt => opt.id === userServiceSelection.serviceOptionId)?.title || 'Essential Care'
                    : 'Essential Care'}
                </p>
              )}
              
              {isServiceCareExpanded && (
                <TooltipProvider>
                <div className="grid grid-cols-3 gap-3">
                  {serviceOptions
                    .sort((a, b) => {
                      const order: Record<string, number> = { 'SERVICE_ESSENTIAL': 1, 'SERVICE_ENHANCED': 2, 'SERVICE_ELITE': 3 };
                      return (order[a.id] || 999) - (order[b.id] || 999);
                    })
                    .map((option) => {
                    const isSelected = userServiceSelection?.serviceOptionId === option.id || 
                                     (!userServiceSelection?.serviceOptionId && option.id === "SERVICE_ESSENTIAL");
                    
                    const getServiceIcon = (serviceId: string) => {
                      switch (serviceId) {
                        case "SERVICE_ESSENTIAL":
                          return <Shield className="h-5 w-5" />;
                        case "SERVICE_ENHANCED":
                          return <CheckCircle2 className="h-5 w-5" />;
                        case "SERVICE_ELITE":
                          return <Star className="h-5 w-5" />;
                        default:
                          return <Settings className="h-5 w-5" />;
                      }
                    };

                    const getServiceColor = (serviceId: string) => {
                      switch (serviceId) {
                        case "SERVICE_ESSENTIAL":
                          return isSelected ? "border-green-500 bg-green-50" : "border-green-300 hover:border-green-400";
                        case "SERVICE_ENHANCED":
                          return isSelected ? "border-blue-500 bg-blue-50" : "border-blue-300 hover:border-blue-400";
                        case "SERVICE_ELITE":
                          return isSelected ? "border-purple-500 bg-purple-50" : "border-purple-300 hover:border-purple-400";
                        default:
                          return "border-gray-300 hover:border-gray-400";
                      }
                    };

                    const getIconColor = (serviceId: string) => {
                      switch (serviceId) {
                        case "SERVICE_ESSENTIAL":
                          return isSelected ? "text-green-700" : "text-green-600";
                        case "SERVICE_ENHANCED":
                          return isSelected ? "text-blue-700" : "text-blue-600";
                        case "SERVICE_ELITE":
                          return isSelected ? "text-purple-700" : "text-purple-600";
                        default:
                          return "text-gray-600";
                      }
                    };

                    const getDetailedDescription = (serviceId: string) => {
                      switch (serviceId) {
                        case "SERVICE_ESSENTIAL":
                          return "• Annual inspection included\n• Basic technical support\n• Compliance reporting\n• No additional cost";
                        case "SERVICE_ENHANCED":
                          return "• Bi-annual maintenance visits\n• Staff training sessions\n• Priority repair service\n• 1 year extended warranty\n• Preferential parts pricing";
                        case "SERVICE_ELITE":
                          return "• Quarterly inspections\n• Unlimited call-outs\n• 48-72h response time\n• 2 year extended warranty\n• Showcase recognition\n• Dedicated account manager";
                        default:
                          return "";
                      }
                    };

                    return (
                      <Tooltip key={option.id}>
                        <TooltipTrigger asChild>
                          <Card 
                            className={`cursor-pointer transition-all duration-200 border-2 ${getServiceColor(option.id)} ${
                              isSelected ? 'shadow-md ring-2 ring-offset-2 ring-opacity-50' + 
                                (option.id === 'SERVICE_ESSENTIAL' ? ' ring-green-200' : 
                                 option.id === 'SERVICE_ENHANCED' ? ' ring-blue-200' : ' ring-purple-200')
                                : 'hover:shadow-sm'
                            }`}
                            onClick={async () => {
                              if (option.id !== userServiceSelection?.serviceOptionId) {
                                try {
                                  await apiRequest("/api/user-service-selection", "POST", {
                                    serviceOptionId: option.id
                                  });
                                  queryClient.invalidateQueries({ queryKey: ["/api/user-service-selection"] });
                                  toast({
                                    title: "Success",
                                    description: `Switched to ${option.title}`,
                                  });
                                } catch (error: any) {
                                  toast({
                                    title: "Error",
                                    description: error.message || "Failed to update service selection",
                                    variant: "destructive",
                                  });
                                }
                              }
                            }}
                            data-testid={`service-card-${option.id}`}
                          >
                            <CardContent className="p-3 text-center">
                              <div className={`${getIconColor(option.id)} mb-2 flex justify-center`}>
                                {getServiceIcon(option.id)}
                              </div>
                              <div className="space-y-1">
                                <p className={`text-sm font-medium ${
                                  isSelected ? 'text-gray-900' : 'text-gray-700'
                                }`}>
                                  {option.title.replace(' Care', '')}
                                </p>
                                <Badge 
                                  variant={option.chargeable ? "secondary" : "default"}
                                  className={`text-xs ${
                                    option.value === "Included" || option.value === "Free"
                                      ? "bg-green-100 text-green-800" 
                                      : "bg-orange-100 text-orange-800"
                                  }`}
                                >
                                  {option.value}
                                </Badge>
                                {isSelected && (
                                  <div className={`flex justify-center mt-1`}>
                                    <div className={`w-2 h-2 rounded-full ${
                                      option.id === 'SERVICE_ESSENTIAL' ? 'bg-green-500' :
                                      option.id === 'SERVICE_ENHANCED' ? 'bg-blue-500' : 'bg-purple-500'
                                    }`} />
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </TooltipTrigger>
                        <TooltipContent 
                          side="bottom" 
                          className="max-w-[90vw] w-max p-3 text-sm whitespace-pre-line"
                        >
                          <div className="space-y-2">
                            <p className="font-semibold">{option.title}</p>
                            <p>{getDetailedDescription(option.id)}</p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              </TooltipProvider>
              )}

              {isServiceCareExpanded && (
              <>
              {/* Feature Comparison Table */}
              <div className="mt-4">
                <div className="text-sm font-medium text-gray-900 mb-3 text-center">
                  Service Package Comparison
                </div>
                <div className="text-xs text-gray-600 mb-3 text-center">
                  Click for detailed view
                </div>
                <div className="overflow-hidden border rounded-lg bg-white">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="border-b bg-gray-50">
                        <th className="text-left py-1.5 px-1.5 font-medium text-gray-700 w-2/5">
                          <div className="flex items-center gap-1">
                            <Settings className="h-2.5 w-2.5" />
                            <span className="text-xs">Features</span>
                          </div>
                        </th>
                        <th className="text-center py-1.5 px-0.5 font-medium text-green-700 w-1/5">
                          <div className="flex flex-col items-center gap-0.5">
                            <div className="w-3.5 h-3.5 rounded-full border border-green-500 flex items-center justify-center">
                              <span className="text-xs font-bold">0</span>
                            </div>
                            <span className="text-xs">Essential</span>
                          </div>
                        </th>
                        <th className="text-center py-1.5 px-0.5 font-medium text-yellow-600 w-1/5">
                          <div className="flex flex-col items-center gap-0.5">
                            <div className="w-3.5 h-3.5 rounded-full bg-yellow-400 flex items-center justify-center">
                              <span className="text-xs">😊</span>
                            </div>
                            <span className="text-xs">Enhanced</span>
                          </div>
                        </th>
                        <th className="text-center py-1.5 px-0.5 font-medium text-purple-700 w-1/5">
                          <div className="flex flex-col items-center gap-0.5">
                            <div className="w-3.5 h-3.5 rounded-full bg-purple-400 flex items-center justify-center">
                              <Star className="h-2.5 w-2.5 text-white" />
                            </div>
                            <span className="text-xs">Elite</span>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr className="hover:bg-gray-25">
                        <td className="py-1.5 px-1.5 text-left">
                          <div className="flex items-center gap-0.5">
                            <Check className="h-2.5 w-2.5 text-green-600" />
                            <span className="text-xs">Basic Inspection</span>
                          </div>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <Check className="h-2.5 w-2.5 text-green-600 mx-auto" />
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <Check className="h-2.5 w-2.5 text-green-600 mx-auto" />
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <Check className="h-2.5 w-2.5 text-green-600 mx-auto" />
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-25">
                        <td className="py-1.5 px-1.5 text-left">
                          <div className="flex items-center gap-0.5">
                            <Headphones className="h-2.5 w-2.5 text-gray-600" />
                            <span className="text-xs">Technical Support</span>
                          </div>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-gray-600">Standard</span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-yellow-600 font-medium">Priority</span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-purple-600 font-medium">24/7</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-25">
                        <td className="py-1.5 px-1.5 text-left">
                          <div className="flex items-center gap-0.5">
                            <GraduationCap className="h-2.5 w-2.5 text-gray-600" />
                            <span className="text-xs">Staff Training</span>
                          </div>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <X className="h-2.5 w-2.5 text-gray-400 mx-auto" />
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-yellow-600 font-medium">Basic</span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-purple-600 font-medium">Advanced</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-25">
                        <td className="py-1.5 px-1.5 text-left">
                          <div className="flex items-center gap-0.5">
                            <Wrench className="h-2.5 w-2.5 text-gray-600" />
                            <span className="text-xs">Maintenance Visits</span>
                          </div>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <X className="h-2.5 w-2.5 text-gray-400 mx-auto" />
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-yellow-600 font-medium">2/year</span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-purple-600 font-medium">4/year</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-25">
                        <td className="py-1.5 px-1.5 text-left">
                          <div className="flex items-center gap-0.5">
                            <ShieldCheck className="h-2.5 w-2.5 text-gray-600" />
                            <span className="text-xs">Extended Warranty</span>
                          </div>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <X className="h-2.5 w-2.5 text-gray-400 mx-auto" />
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-yellow-600 font-medium">+1 Year</span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-purple-600 font-medium">+2 Year</span>
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-25">
                        <td className="py-1.5 px-1.5 text-left">
                          <div className="flex items-center gap-0.5">
                            <Clock className="h-2.5 w-2.5 text-gray-600" />
                            <span className="text-xs">Response Time</span>
                          </div>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-gray-600">Standard</span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-yellow-600 font-medium">Fast</span>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <span className="text-xs text-purple-600 font-medium">48h</span>
                        </td>
                      </tr>
                      <tr className="bg-gray-50 border-t-2">
                        <td className="py-1.5 px-1.5 text-left">
                          <div className="flex items-center gap-0.5">
                            <DollarSign className="h-2.5 w-2.5 text-gray-800" />
                            <span className="text-xs font-medium">Cost</span>
                          </div>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <Badge className="bg-green-100 text-green-800 text-xs px-1 py-0.5">Free</Badge>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <Badge className="bg-yellow-100 text-yellow-800 text-xs px-1 py-0.5">5%</Badge>
                        </td>
                        <td className="py-1.5 px-0.5 text-center">
                          <Badge className="bg-purple-100 text-purple-800 text-xs px-1 py-0.5">10%</Badge>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                {/* Value Progression Indicator */}
                <div className="mt-2 flex items-center justify-center gap-3 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-1 bg-green-300 rounded"></div>
                    <span>Good</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-1 bg-blue-400 rounded"></div>
                    <span>Better</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-1 bg-purple-500 rounded"></div>
                    <span>Best</span>
                  </div>
                </div>
              </div>
              </>
              )}
            </div>

            {/* Cost Breakdown */}
            <div className="bg-white border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-800">Cost Breakdown</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsCostBreakdownExpanded(!isCostBreakdownExpanded)}
                  className="h-8 w-8 p-0"
                  data-testid="button-toggle-cost-breakdown"
                >
                  {isCostBreakdownExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </div>
              
              {!isCostBreakdownExpanded && (
                <p className="text-sm text-gray-600">
                  Subtotal: {formatPrice((() => {
                    const productTotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
                    const deliveryTotal = cartItems
                      .filter(item => item.requiresDelivery)
                      .reduce((sum, item) => sum + (item.totalPrice * 0.096271916), 0);
                    const installationTotal = cartItems
                      .filter(item => item.requiresInstallation)
                      .reduce((sum, item) => sum + (item.totalPrice * 0.235679237), 0);
                    let servicePackageCost = 0;
                    if (userServiceSelection?.serviceOptionId) {
                      const selectedOption = serviceOptions.find(opt => opt.id === userServiceSelection.serviceOptionId);
                      if (selectedOption && selectedOption.priceAED) {
                        servicePackageCost = selectedOption.priceAED;
                      }
                    }
                    return productTotal + deliveryTotal + installationTotal + servicePackageCost;
                  })())}
                </p>
              )}
              
              {isCostBreakdownExpanded && (
                <div className="space-y-2 text-sm">
                {(() => {
                  const productTotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
                  const deliveryTotal = cartItems
                    .filter(item => item.requiresDelivery)
                    .reduce((sum, item) => sum + (item.totalPrice * 0.096271916), 0);
                  const installationTotal = cartItems
                    .filter(item => item.requiresInstallation)
                    .reduce((sum, item) => sum + (item.totalPrice * 0.235679237), 0);
                  
                  let servicePackageCost = 0;
                  if (userServiceSelection?.serviceOptionId) {
                    const selectedOption = serviceOptions.find(opt => opt.id === userServiceSelection.serviceOptionId);
                    if (selectedOption && selectedOption.priceAED) {
                      servicePackageCost = selectedOption.priceAED;
                    }
                  }
                  
                  const selectedDiscountOptions = userDiscountSelections
                    .filter((selection: any) => selection.isSelected)
                    .map((selection: any) => selection.discountOptionId);
                  
                  const totalDiscountPercent = selectedDiscountOptions.reduce((sum: number, optionId: string) => {
                    const option = discountOptions.find((opt: any) => opt.id === optionId);
                    return sum + (option?.discountPercent || 0);
                  }, 0);
                  
                  const appliedDiscountPercent = Math.min(totalDiscountPercent, 20);
                  const subtotal = productTotal + deliveryTotal + installationTotal + servicePackageCost;
                  const discountAmount = subtotal * (appliedDiscountPercent / 100);
                  
                  return (
                    <>
                      <div className="flex justify-between">
                        <span>Products Total:</span>
                        <span className="font-medium">{formatPrice(productTotal)}</span>
                      </div>
                      {deliveryTotal > 0 && (
                        <div className="flex justify-between text-blue-600">
                          <span>Delivery:</span>
                          <span className="font-medium">{formatPrice(deliveryTotal)}</span>
                        </div>
                      )}
                      {installationTotal > 0 && (
                        <div className="flex justify-between text-orange-600">
                          <span>Installation:</span>
                          <span className="font-medium">{formatPrice(installationTotal)}</span>
                        </div>
                      )}
                      {servicePackageCost > 0 && (
                        <div className="flex justify-between text-purple-600">
                          <span>Service Package:</span>
                          <span className="font-medium">{formatPrice(servicePackageCost)}</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t">
                        <span>Subtotal:</span>
                        <span className="font-medium">{formatPrice(subtotal)}</span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-green-600">
                            <span>Discount ({appliedDiscountPercent.toFixed(1)}%):</span>
                            <span className="font-medium">-{formatPrice(discountAmount)}</span>
                          </div>
                          {userDiscountSelections.length > 0 && (
                            <div className="flex justify-end">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedDiscountType(userDiscountSelections[0]?.discountOptionId || "");
                                  setTermsModalOpen(true);
                                }}
                                className="text-xs text-blue-600 hover:text-blue-800 p-0 h-auto font-normal"
                              >
                                <FileText className="h-3 w-3 mr-1" />
                                View Terms
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  );
                })()}
                </div>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <div className="text-center sm:text-left">
                  <div className="text-lg text-gray-600 mb-1">Total Estimate</div>
                  <div className="text-2xl sm:text-3xl font-bold text-green-600" data-testid="text-total-estimate">
                    {formatPrice(getTotalEstimate())}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    {cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in cart
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  {/* Spend More Save More Section */}
                  <div className="space-y-3">
                    <SpendMoreSaveMoreDiscount
                      cartItems={cartItems}
                      currency="AED"
                    />
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="w-full" 
                      data-testid="button-traditional-discounts"
                      onClick={() => setDiscountModalOpen(true)}
                      disabled={cartItems.length === 0}
                    >
                      View Additional Discounts
                    </Button>
                    <p className="text-xs text-gray-500 text-center">Additional qualifying discounts may apply</p>
                  </div>
                  
                  {/* Special Summer Offer */}
                  {!summerOfferApplied && cartItems.length > 0 && (
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Button 
                          size="lg" 
                          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-black font-bold w-full py-4 text-base shadow-lg border-0 transition-all duration-200" 
                          data-testid="button-summer-offer"
                          onClick={() => {
                            setSummerOfferApplied(true);
                            toast({
                              title: "⭐ Complimentary 5-Year Warranty Activated!",
                              description: "Exclusive upgrade from 2 years when order is confirmed within 30 days.",
                            });
                          }}
                        >
                          ⭐ Complimentary 5-Year Warranty
                        </Button>
                        <p className="text-sm text-gray-600 text-center">Exclusive upgrade from 2 years when order is confirmed within 30 days</p>
                      </div>
                      
                    </div>
                  )}

                  {summerOfferApplied && (
                    <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-green-700 font-medium mb-2">
                        <Shield className="h-5 w-5" />
                        Limited Time Offer Active - 5-Year Warranty
                      </div>
                      <p className="text-sm text-gray-600">
                        Your order now includes extended 5-year warranty coverage. 
                        <span className="font-medium text-orange-600"> Confirm within 30 days to activate.</span>
                      </p>
                      <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                        <Calendar className="h-3 w-3" />
                        Offer expires: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                  
                  {/* Generate Order Form Button */}
                  <div className="space-y-2">
                    <Button 
                      size="lg" 
                      className="bg-green-600 hover:bg-green-700 text-black font-bold w-full py-4 text-base border-0 shadow-lg transition-all duration-200"
                      data-testid="button-create-order-form"
                      onClick={() => {
                        if (!validateProjectFields()) {
                          toast({
                            title: "Project Information Required",
                            description: "Please fill in all project fields (Company, Location, and Project Description) before creating an order form.",
                            variant: "destructive",
                          });
                          return;
                        }
                        setCreateOrderModalOpen(true);
                      }}
                      disabled={cartItems.length === 0}
                    >
                      Generate Order Form
                    </Button>
                    <p className="text-sm text-gray-600 text-center">Lock in your estimate, selected discounts, and warranty upgrade</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        </CardContent>
      )}
    </Card>
    
    {/* Quote Request Modal */}
    <EnhancedQuoteRequestModal
      isOpen={quoteModalOpen}
      onClose={() => setQuoteModalOpen(false)}
      user={user as any}
    />
    
    {/* Discount Modal */}
    <DiscountModal
      isOpen={discountModalOpen}
      onClose={() => setDiscountModalOpen(false)}
      user={user as any}
      cartItems={cartItems}
    />
    
    {/* Service Care Modal */}
    <ServiceCareModal
      isOpen={serviceCareModalOpen}
      onClose={() => setServiceCareModalOpen(false)}
      user={user as any}
    />
    
    {/* Create Order Modal */}
    <CreateOrderModal
      isOpen={createOrderModalOpen}
      onClose={() => setCreateOrderModalOpen(false)}
      user={user as any}
      cartItems={cartItems}
      userServiceSelection={userServiceSelection}
      userDiscountSelections={userDiscountSelections}
      impactCalculationId={cartItems.find(item => item.impactCalculationId)?.impactCalculationId}
    />

    {/* Layout Markup Editor Modal */}
    <LayoutMarkupEditor
      isOpen={isMarkupEditorOpen}
      onClose={handleMarkupEditorClose}
      drawing={selectedLayoutDrawing}
      cartItems={cartItems.map(item => ({
        id: item.id,
        productName: item.productName,
        quantity: item.quantity,
      }))}
    />
    
    {/* Discount Terms Modal */}
    <DiscountTermsModal
      isOpen={termsModalOpen}
      onClose={() => setTermsModalOpen(false)}
      discountType={selectedDiscountType}
    />
    </>
  );
}