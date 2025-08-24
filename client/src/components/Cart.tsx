import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Minus, ShoppingCart, MapPin, Wrench, Shield, Settings, Calculator, Gift, Calendar, Star, Building, AlertCircle, CheckCircle2, Check, X, Search, Headphones, GraduationCap, ShieldCheck, Clock, DollarSign, Info, FileText, ExternalLink, ChevronDown, ChevronUp, ArrowRight, Save, FolderOpen, Download } from "lucide-react";
import { useAutoMinimize } from "@/hooks/useAutoMinimize";
import { CartItem } from "@/components/CartItem";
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
import { Link } from "wouter";

interface CartItemType {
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
    kineticEnergy: number;
    riskLevel: string;
  };
}

interface CartResponse {
  items: CartItemType[];
  totalAmount: number;
  itemCount: number;
  serviceSelection: string | null;
  currency: string;
  exchangeRate: number;
  originalCurrency: string;
  originalTotalAmount: number;
  serviceCarePrice: number;
  deliveryPrice: number;
  installationPrice: number;
  discountAmount: number;
  vatAmount: number;
  finalAmount: number;
  userDiscountSelections?: {
    discountType: 'commitment' | 'quantity' | 'partnership' | 'seasonal';
    percentage: number;
    appliedAmount: number;
    description: string;
    metadata?: {
      commitmentDuration?: number;
      validUntil?: string;
      minimumQuantity?: number;
      minOrder?: number;
    };
  }[];
  hasDelivery: boolean;
  hasInstallation: boolean;
}

export function Cart() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const haptic = useHapticFeedback();
  const { convertPrice, formatPrice, selectedCurrency } = useCurrency();

  // Auto-minimize states for main sections
  const autoMinimize = useAutoMinimize(true);

  // Local state
  const [editingQuantity, setEditingQuantity] = useState<{ [key: string]: number }>({});
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [discountModalOpen, setDiscountModalOpen] = useState(false);
  const [serviceCareModalOpen, setServiceCareModalOpen] = useState(false);
  const [createOrderModalOpen, setCreateOrderModalOpen] = useState(false);
  const [isServiceCareExpanded, setIsServiceCareExpanded] = useState(false);
  const [selectedLayoutDrawing, setSelectedLayoutDrawing] = useState<LayoutDrawing | null>(null);
  const [isMarkupEditorOpen, setIsMarkupEditorOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [selectedDiscountType, setSelectedDiscountType] = useState<'commitment' | 'quantity' | 'partnership' | 'seasonal'>('commitment');
  const [draftNameInput, setDraftNameInput] = useState('');
  const [saveDraftModalOpen, setSaveDraftModalOpen] = useState(false);
  const [draftsExpanded, setDraftsExpanded] = useState(false);

  // Fetch cart data
  const { data: cartData, isLoading } = useQuery<CartItemType[]>({
    queryKey: ['/api/cart'],
    enabled: !!user
  });

  // Fetch products data for details
  const { data: products } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    enabled: !!user
  });

  // Fetch cart project information
  const { data: projectInfo } = useQuery({
    queryKey: ['/api/cart-project-info'],
    enabled: !!user
  });

  // Fetch draft projects
  const { data: draftProjects, refetch: refetchDrafts } = useQuery({
    queryKey: ['/api/draft-projects'],
    enabled: !!user
  });

  // Load saved project information when data is available
  useEffect(() => {
    if (projectInfo) {
      setCompany(projectInfo.company || '');
      setLocation(projectInfo.location || '');
      setProjectDescription(projectInfo.projectDescription || '');
    }
  }, [projectInfo]);

  // Auto-save project information mutation
  const saveProjectInfoMutation = useMutation({
    mutationFn: async (data: { company?: string; location?: string; projectDescription?: string }) => {
      return apiRequest('/api/cart-project-info', 'POST', data);
    },
    onError: (error) => {
      console.error("Failed to save project information:", error);
    }
  });

  // Auto-save functions with debouncing
  const autoSaveProjectInfo = (field: string, value: string) => {
    const data = {
      company: field === 'company' ? value : company,
      location: field === 'location' ? value : location,
      projectDescription: field === 'projectDescription' ? value : projectDescription,
    };
    
    // Debounce the save operation
    setTimeout(() => {
      saveProjectInfoMutation.mutate(data);
    }, 500);
  };

  // Draft project mutations
  const saveDraftMutation = useMutation({
    mutationFn: async (data: { projectName: string; description?: string }) => {
      return apiRequest('/api/draft-projects', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/draft-projects'] });
      toast({
        title: "Draft Saved",
        description: "Your cart has been saved as a draft project"
      });
      setSaveDraftModalOpen(false);
      setDraftNameInput('');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save draft project",
        variant: "destructive"
      });
    }
  });

  const loadDraftMutation = useMutation({
    mutationFn: async (draftId: string) => {
      return apiRequest(`/api/draft-projects/${draftId}/load`, 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: "Draft Loaded",
        description: "Draft project has been loaded into your cart"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to load draft project",
        variant: "destructive"
      });
    }
  });

  const deleteDraftMutation = useMutation({
    mutationFn: async (draftId: string) => {
      return apiRequest(`/api/draft-projects/${draftId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/draft-projects'] });
      toast({
        title: "Draft Deleted",
        description: "Draft project has been deleted"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete draft project",
        variant: "destructive"
      });
    }
  });

  // Cart mutations
  const updateItemMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      return apiRequest('/api/cart/items', 'PATCH', { id, quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      haptic.light();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update item quantity",
        variant: "destructive"
      });
    }
  });

  const removeItemMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/cart/items/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      haptic.medium();
      toast({
        title: "Item Removed",
        description: "Item has been removed from your cart"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove item",
        variant: "destructive"
      });
    }
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('/api/cart/clear', 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      haptic.heavy();
      toast({
        title: "Cart Cleared",
        description: "All items have been removed from your cart"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear cart",
        variant: "destructive"
      });
    }
  });

  // Helper functions
  const cartItems = Array.isArray(cartData) ? cartData : [];
  const totalAmount = cartItems.reduce((sum: number, item: any) => sum + (item.totalPrice || 0), 0);
  // Fetch user's current service selection
  const { data: userServiceSelectionData } = useQuery<{serviceOptionId: string}>({
    queryKey: ["/api/user-service-selection"],
    enabled: !!user,
  });

  // Fetch service care options to get details
  const { data: serviceOptions = [] } = useQuery<Array<{id: string, title: string}>>({
    queryKey: ["/api/service-care-options"],
    enabled: !!user,
  });

  // Get the selected service details
  const userServiceSelection = userServiceSelectionData?.serviceOptionId 
    ? serviceOptions.find((opt: any) => opt.id === userServiceSelectionData.serviceOptionId)?.title
    : null;
  const userDiscountSelections: any[] = [];

  const getProductImage = (productName: string): string | null => {
    const product = products?.find(p => p.name === productName);
    return product?.imageUrl || null;
  };

  const getProductDetails = (productName: string) => {
    return products?.find(p => p.name === productName);
  };

  const updateQuantity = (id: string, quantity: number) => {
    updateItemMutation.mutate({ id, quantity });
  };

  const handleQuantityInputChange = (id: string, value: string) => {
    // Allow empty string for clearing the field
    if (value === '') {
      setEditingQuantity(prev => ({ ...prev, [id]: '' as any }));
      return;
    }
    
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setEditingQuantity(prev => ({ ...prev, [id]: numValue }));
    }
  };

  const handleQuantityInputBlur = (id: string, item: CartItemType) => {
    const newQuantity = editingQuantity[id];
    
    // If field is empty or invalid, reset to original value
    if (newQuantity === undefined || newQuantity === '' || isNaN(newQuantity as number)) {
      setEditingQuantity(prev => {
        const { [id]: removed, ...rest } = prev;
        return rest;
      });
      return;
    }
    
    if (newQuantity !== item.quantity) {
      const minQuantity = item.pricingType === "linear_meter" ? 0.2 : 1;
      if (newQuantity >= minQuantity) {
        updateQuantity(id, newQuantity);
      } else {
        // Reset to minimum value if below minimum
        updateQuantity(id, minQuantity);
      }
    }
    
    setEditingQuantity(prev => {
      const { [id]: removed, ...rest } = prev;
      return rest;
    });
  };

  const handleQuantityInputKeyPress = (e: React.KeyboardEvent, id: string, item: CartItemType) => {
    if (e.key === 'Enter') {
      handleQuantityInputBlur(id, item);
    }
  };

  const handleDrawingSelect = (drawing: LayoutDrawing) => {
    setSelectedLayoutDrawing(drawing);
    setIsMarkupEditorOpen(true);
  };

  const handleMarkupEditorClose = () => {
    setIsMarkupEditorOpen(false);
    setSelectedLayoutDrawing(null);
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Your Cart</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading cart...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Your Cart ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
            </CardTitle>
            {cartItems.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => clearCartMutation.mutate()}
                disabled={clearCartMutation.isPending}
                className="text-red-600 hover:text-red-700"
                data-testid="button-clear-cart"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Clear Cart
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Draft Projects Management */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-green-900 flex items-center gap-2">
                <FolderOpen className="h-5 w-5" />
                Draft Projects
              </h3>
              <div className="flex items-center gap-2">
                {cartItems.length > 0 && (
                  <Button
                    onClick={() => setSaveDraftModalOpen(true)}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                    data-testid="button-save-draft"
                  >
                    <Save className="h-4 w-4 mr-1" />
                    Save Draft
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDraftsExpanded(!draftsExpanded)}
                  className="h-8 w-8 p-0"
                  data-testid="button-toggle-drafts"
                >
                  {draftsExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {!draftsExpanded && draftProjects && draftProjects.length > 0 && (
              <p className="text-sm text-green-700">
                {draftProjects.length} saved {draftProjects.length === 1 ? 'draft' : 'drafts'}
              </p>
            )}

            {draftsExpanded && (
              <div className="space-y-2">
                {draftProjects && draftProjects.length > 0 ? (
                  draftProjects.map((draft: any) => (
                    <div key={draft.id} className="flex items-center justify-between bg-white rounded p-3 border">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{draft.projectName}</h4>
                        <p className="text-xs text-gray-500">
                          {formatPrice(parseFloat(draft.totalAmount))} • {new Date(draft.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          onClick={() => loadDraftMutation.mutate(draft.id)}
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50"
                          data-testid={`button-load-draft-${draft.id}`}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                        <Button
                          onClick={() => deleteDraftMutation.mutate(draft.id)}
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                          data-testid={`button-delete-draft-${draft.id}`}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No draft projects saved</p>
                )}
              </div>
            )}
          </div>

          {/* Project Information Input */}
          {cartItems.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-blue-900 flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Project Information
                </h3>
              </div>
              
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <Label htmlFor="company" className="text-sm font-medium text-blue-800">
                    Company Name
                  </Label>
                  <Input
                    id="company"
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value);
                      autoSaveProjectInfo('company', e.target.value);
                    }}
                    placeholder="Enter company name"
                    className="mt-1"
                    data-testid="input-company"
                  />
                </div>
                
                <div>
                  <Label htmlFor="location" className="text-sm font-medium text-blue-800">
                    Project Location
                  </Label>
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      autoSaveProjectInfo('location', e.target.value);
                    }}
                    placeholder="Enter project location"
                    className="mt-1"
                    data-testid="input-location"
                  />
                </div>
                
                <div>
                  <Label htmlFor="project" className="text-sm font-medium text-blue-800">
                    Project Description
                  </Label>
                  <Input
                    id="project"
                    value={projectDescription}
                    onChange={(e) => {
                      setProjectDescription(e.target.value);
                      autoSaveProjectInfo('projectDescription', e.target.value);
                    }}
                    placeholder="Brief project description"
                    className="mt-1"
                    data-testid="input-project-description"
                  />
                </div>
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
              {cartItems.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  updateQuantity={updateQuantity}
                  removeItem={() => removeItemMutation.mutate(item.id)}
                  getProductImage={getProductImage}
                  getProductDetails={getProductDetails}
                  formatPrice={formatPrice}
                  editingQuantity={editingQuantity}
                  handleQuantityInputChange={handleQuantityInputChange}
                  handleQuantityInputBlur={handleQuantityInputBlur}
                  handleQuantityInputKeyPress={handleQuantityInputKeyPress}
                  updateItemMutation={updateItemMutation}
                  removeItemMutation={removeItemMutation}
                />
              ))}

              {/* Add More Products Button */}
              <div className="flex justify-center my-6">
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <Button
                    asChild
                    variant="outline"
                    className="flex items-center justify-center gap-2 border-2 border-primary bg-primary/5 hover:bg-primary/10 text-primary hover:text-primary w-full sm:w-auto"
                    data-testid="button-browse-products"
                  >
                    <Link href="/products">
                      <Plus className="h-4 w-4" />
                      <span className="text-sm">Browse Products</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  
                  <Button
                    asChild
                    variant="outline"
                    className="flex items-center justify-center gap-2 border-2 border-blue-500 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 w-full sm:w-auto"
                    data-testid="button-use-calculator"
                  >
                    <Link href="/calculator">
                      <Calculator className="h-4 w-4" />
                      <span className="text-sm">Use Calculator</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Service Care Package Selection */}
              <div className="bg-white border rounded-lg p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0 mb-4">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-600" />
                    Service Care Package
                  </h3>
                  <div className="flex flex-col xs:flex-row items-start xs:items-center gap-2">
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
                    Selected: {userServiceSelection ? (
                      <span className="font-medium text-blue-600">{userServiceSelection}</span>
                    ) : (
                      <span className="text-gray-500">None selected</span>
                    )}
                  </p>
                )}
              </div>

              {/* Cart Summary */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <h3 className="font-semibold text-gray-800">Order Summary</h3>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total:</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-4">
                  <Button
                    onClick={() => setQuoteModalOpen(true)}
                    className="flex-1 w-full sm:w-auto"
                    data-testid="button-request-quote"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    <span className="text-sm">Request Quote</span>
                  </Button>
                  
                  <Button
                    onClick={() => setCreateOrderModalOpen(true)}
                    variant="outline"
                    className="flex-1 w-full sm:w-auto"
                    data-testid="button-create-order"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    <span className="text-sm">Create Order</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <EnhancedQuoteRequestModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        user={user as any}
      />

      <DiscountModal
        isOpen={discountModalOpen}
        onClose={() => setDiscountModalOpen(false)}
        user={user as any}
        cartItems={cartItems}
      />

      <ServiceCareModal
        isOpen={serviceCareModalOpen}
        onClose={() => setServiceCareModalOpen(false)}
        user={user as any}
      />

      <CreateOrderModal
        isOpen={createOrderModalOpen}
        onClose={() => setCreateOrderModalOpen(false)}
        user={user as any}
        cartItems={cartItems}
        userServiceSelection={userServiceSelection}
        userDiscountSelections={userDiscountSelections}
        impactCalculationId={cartItems.find(item => item.impactCalculationId)?.impactCalculationId}
      />

      <LayoutMarkupEditor
        isOpen={isMarkupEditorOpen}
        onClose={handleMarkupEditorClose}
        drawing={selectedLayoutDrawing}
        cartItems={cartItems}
      />

      <DiscountTermsModal
        isOpen={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        discountType={selectedDiscountType}
      />

      {/* Save Draft Modal */}
      {saveDraftModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Save Cart as Draft Project</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="draftName">Project Name</Label>
                <Input
                  id="draftName"
                  value={draftNameInput}
                  onChange={(e) => setDraftNameInput(e.target.value)}
                  placeholder={`Draft Project ${new Date().toLocaleDateString()}`}
                  className="mt-1"
                  data-testid="input-draft-name"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => saveDraftMutation.mutate({ 
                    projectName: draftNameInput || `Draft Project ${new Date().toLocaleDateString()}`,
                    description: projectDescription 
                  })}
                  disabled={saveDraftMutation.isPending}
                  className="flex-1"
                  data-testid="button-confirm-save-draft"
                >
                  {saveDraftMutation.isPending ? 'Saving...' : 'Save Draft'}
                </Button>
                <Button
                  onClick={() => {
                    setSaveDraftModalOpen(false);
                    setDraftNameInput('');
                  }}
                  variant="outline"
                  data-testid="button-cancel-save-draft"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}