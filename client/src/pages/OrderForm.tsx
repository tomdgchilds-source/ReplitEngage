import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { CheckSquare, FileText, Shield, Tag, Building2, Phone, Mail, Calendar } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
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
  applicationArea?: string;
  requiresDelivery?: boolean;
  deliveryAddress?: string;
  requiresInstallation?: boolean;
  category?: string;
  impactRating?: number;
}

interface DiscountOption {
  id: string;
  title: string;
  description: string;
  discountPercent: number;
  category: string;
}

interface UserDiscountSelection {
  id: string;
  userId: string;
  discountOptionId: string;
  isSelected: boolean;
}

interface ServiceCareOption {
  id: string;
  title: string;
  description: string;
  chargeable: boolean;
  value: string;
}

export function OrderForm() {
  const { user } = useAuth();

  // Fetch cart items
  const { data: cartItems = [], isLoading: cartLoading } = useQuery<CartItem[]>({
    queryKey: ["/api/cart"],
  });

  // Fetch all products for additional details
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    staleTime: 5 * 60 * 1000,
  });

  // Fetch discount options
  const { data: discountOptions = [] } = useQuery<DiscountOption[]>({
    queryKey: ["/api/discount-options"],
  });

  // Fetch user's discount selections
  const { data: userDiscountSelections = [] } = useQuery<UserDiscountSelection[]>({
    queryKey: ["/api/user-discount-selections"],
    enabled: !!user,
  });

  // Fetch service care options
  const { data: serviceOptions = [] } = useQuery<ServiceCareOption[]>({
    queryKey: ["/api/service-care-options"],
  });

  // Fetch user's service selection
  const { data: userServiceSelection } = useQuery<any>({
    queryKey: ["/api/user-service-selection"],
    enabled: !!user,
  });

  // Helper functions
  const getProductDetails = (productName: string) => {
    return products.find(p => p.name === productName);
  };

  const getSelectedDiscounts = () => {
    return userDiscountSelections.map(selection => {
      const option = discountOptions.find(opt => opt.id === selection.discountOptionId);
      return option;
    }).filter(Boolean);
  };

  const getTotalDiscountPercent = () => {
    return getSelectedDiscounts().reduce((total, discount) => total + (discount?.discountPercent || 0), 0);
  };

  const getSelectedServicePackage = () => {
    if (!userServiceSelection?.serviceOptionId) return null;
    return serviceOptions.find(opt => opt.id === userServiceSelection.serviceOptionId);
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  const calculateDiscountAmount = () => {
    const subtotal = calculateSubtotal();
    const discountPercent = getTotalDiscountPercent();
    return (subtotal * discountPercent) / 100;
  };

  const calculateServiceCost = () => {
    const servicePackage = getSelectedServicePackage();
    if (!servicePackage || !servicePackage.chargeable) return 0;
    
    const subtotal = calculateSubtotal();
    const servicePercent = parseFloat(servicePackage.value.replace('%', ''));
    return (subtotal * servicePercent) / 100;
  };

  const calculateDeliveryCost = () => {
    const subtotal = calculateSubtotal();
    const hasDelivery = cartItems.some(item => item.requiresDelivery);
    return hasDelivery ? (subtotal * 9.6271916) / 100 : 0;
  };

  const calculateInstallationCost = () => {
    const subtotal = calculateSubtotal();
    const hasInstallation = cartItems.some(item => item.requiresInstallation);
    return hasInstallation ? (subtotal * 23.5679237) / 100 : 0;
  };

  const calculateVAT = () => {
    const subtotal = calculateSubtotal();
    const serviceCost = calculateServiceCost();
    const deliveryCost = calculateDeliveryCost();
    const installationCost = calculateInstallationCost();
    const discountAmount = calculateDiscountAmount();
    
    const totalBeforeVAT = subtotal + serviceCost + deliveryCost + installationCost - discountAmount;
    return totalBeforeVAT * 0.05; // 5% VAT
  };

  const calculateGrandTotal = () => {
    const subtotal = calculateSubtotal();
    const serviceCost = calculateServiceCost();
    const deliveryCost = calculateDeliveryCost();
    const installationCost = calculateInstallationCost();
    const discountAmount = calculateDiscountAmount();
    const vat = calculateVAT();
    
    return subtotal + serviceCost + deliveryCost + installationCost - discountAmount + vat;
  };

  if (cartLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded animate-pulse" />
            <div className="h-64 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const currentDate = new Date().toLocaleDateString('en-GB');

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto bg-white shadow-lg">
        {/* Header */}
        <div className="bg-yellow-400 p-6 text-black">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">A-SAFE ORDER FORM</h1>
              <p className="text-lg mt-2">Industrial Safety Barrier Solutions</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4" />
                <span className="font-semibold">Date: {currentDate}</span>
              </div>
              <div className="text-sm">Order Form #{Date.now().toString().slice(-6)}</div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Customer Name</p>
                <p className="font-semibold">{user?.name || user?.email || 'Customer Name'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-semibold">{user?.email || 'customer@email.com'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="font-semibold">{user?.phone || '+971 XX XXX XXXX'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Company</p>
                <p className="font-semibold">{user?.company || 'Company Name'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Product Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Product Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cartItems.map((item, index) => {
                  const product = getProductDetails(item.productName);
                  return (
                    <div key={item.id} className="border-b pb-4 last:border-b-0">
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-1 text-center font-semibold">{index + 1}</div>
                        <div className="col-span-5">
                          <h4 className="font-semibold">{item.productName}</h4>
                          {product?.impactRating && (
                            <p className="text-sm text-gray-600">{product.impactRating.toLocaleString()}J Impact Rating</p>
                          )}
                          {item.applicationArea && (
                            <p className="text-sm text-blue-600">Application: {item.applicationArea}</p>
                          )}
                        </div>
                        <div className="col-span-2 text-center">
                          <p className="font-semibold">{item.quantity}</p>
                          <p className="text-sm text-gray-600">{item.pricingType === "linear_meter" ? "meters" : "items"}</p>
                        </div>
                        <div className="col-span-2 text-center">
                          <p className="font-semibold">AED {Math.round(item.unitPrice).toLocaleString()}</p>
                          <p className="text-sm text-gray-600">per {item.pricingType === "linear_meter" ? "meter" : "item"}</p>
                        </div>
                        <div className="col-span-2 text-right">
                          <p className="font-bold text-lg">AED {Math.round(item.totalPrice).toLocaleString()}</p>
                        </div>
                      </div>
                      
                      {/* Service indicators */}
                      <div className="mt-2 flex gap-2">
                        {item.requiresDelivery && (
                          <Badge variant="outline" className="text-xs">Delivery Required</Badge>
                        )}
                        {item.requiresInstallation && (
                          <Badge variant="outline" className="text-xs">Installation Required</Badge>
                        )}
                        {item.pricingTier && (
                          <Badge variant="secondary" className="text-xs">{item.pricingTier}</Badge>
                        )}
                      </div>

                      {item.notes && (
                        <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                          <strong>Notes:</strong> {item.notes}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Service Care Package */}
          {getSelectedServicePackage() && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Service Care Package
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{getSelectedServicePackage()?.title}</h4>
                    <p className="text-sm text-gray-600">{getSelectedServicePackage()?.description}</p>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">
                    {getSelectedServicePackage()?.value}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Applied Discounts */}
          {getSelectedDiscounts().length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Applied Discounts ({getTotalDiscountPercent()}%)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getSelectedDiscounts().map((discount) => (
                    <div key={discount?.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold">{discount?.title}</h4>
                        <p className="text-sm text-gray-600">{discount?.description}</p>
                      </div>
                      <Badge variant="outline">{discount?.discountPercent}%</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Pricing Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-semibold">AED {Math.round(calculateSubtotal()).toLocaleString()}</span>
              </div>
              
              {calculateServiceCost() > 0 && (
                <div className="flex justify-between">
                  <span>Service Care Package:</span>
                  <span className="font-semibold">AED {Math.round(calculateServiceCost()).toLocaleString()}</span>
                </div>
              )}
              
              {calculateDeliveryCost() > 0 && (
                <div className="flex justify-between">
                  <span>Delivery (9.63%):</span>
                  <span className="font-semibold">AED {Math.round(calculateDeliveryCost()).toLocaleString()}</span>
                </div>
              )}
              
              {calculateInstallationCost() > 0 && (
                <div className="flex justify-between">
                  <span>Installation (23.57%):</span>
                  <span className="font-semibold">AED {Math.round(calculateInstallationCost()).toLocaleString()}</span>
                </div>
              )}
              
              {calculateDiscountAmount() > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({getTotalDiscountPercent()}%):</span>
                  <span className="font-semibold">-AED {Math.round(calculateDiscountAmount()).toLocaleString()}</span>
                </div>
              )}
              
              <div className="flex justify-between">
                <span>VAT (5%):</span>
                <span className="font-semibold">AED {Math.round(calculateVAT()).toLocaleString()}</span>
              </div>
              
              <Separator />
              
              <div className="flex justify-between text-lg font-bold">
                <span>Grand Total:</span>
                <span className="text-green-600">AED {Math.round(calculateGrandTotal()).toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* Approval Sections */}
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckSquare className="h-5 w-5" />
                  Technical Approval
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Approved By:</p>
                  <div className="border-b border-gray-300 pb-1 min-h-[40px]"></div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Signature:</p>
                  <div className="border-b border-gray-300 pb-1 min-h-[60px]"></div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Date:</p>
                  <div className="border-b border-gray-300 pb-1 min-h-[30px]"></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckSquare className="h-5 w-5" />
                  Commercial Approval
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Approved By:</p>
                  <div className="border-b border-gray-300 pb-1 min-h-[40px]"></div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Signature:</p>
                  <div className="border-b border-gray-300 pb-1 min-h-[60px]"></div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Date:</p>
                  <div className="border-b border-gray-300 pb-1 min-h-[30px]"></div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 p-4 rounded-lg text-center text-sm text-gray-600">
            <p className="font-semibold">A-SAFE (Middle East) FZE</p>
            <div className="flex justify-center gap-6 mt-2">
              <div className="flex items-center gap-1">
                <Phone className="h-3 w-3" />
                <span>+971 4 123 4567</span>
              </div>
              <div className="flex items-center gap-1">
                <Mail className="h-3 w-3" />
                <span>info@asafe.ae</span>
              </div>
            </div>
            <p className="mt-2">This order form is valid for 30 days from the date of issue.</p>
          </div>

          {/* Print/Export Actions */}
          <div className="flex gap-4 justify-center pt-4 border-t">
            <Button onClick={() => window.print()} className="bg-blue-600 hover:bg-blue-700">
              Print Order Form
            </Button>
            <Button variant="outline" onClick={() => window.close()}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}