import { useState, useRef, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  User, 
  Building, 
  Phone, 
  Mail, 
  Package, 
  Calculator,
  Shield,
  Crown,
  Percent,
  PenTool,
  Signature,
  Download,
  CheckCircle,
  Share2,
  Copy,
  Calendar,
  MapPin,
  Truck,
  Wrench,
  Star,
  Zap
} from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface OrderFormData {
  id: string;
  orderNumber: string;
  isForUser: boolean;
  customerName?: string;
  customerJobTitle?: string;
  customerCompany?: string;
  customerMobile?: string;
  customerEmail?: string;
  items: any[];
  servicePackage?: any;
  discountOptions?: any[];
  impactCalculationId?: string;
  totalAmount: number;
  currency: string;
  technicalSignature?: any;
  commercialSignature?: any;
  createdAt: string;
  user: any;
  impactCalculation?: any;
}

export function OrderForm() {
  const { id } = useParams();
  console.log('OrderForm ID from useParams:', id);
  const { formatPrice } = useCurrency();
  const { toast } = useToast();
  const [technicalSignature, setTechnicalSignature] = useState("");
  const [commercialSignature, setCommercialSignature] = useState("");
  const [technicalSignerJobTitle, setTechnicalSignerJobTitle] = useState("");
  const [technicalSignerMobile, setTechnicalSignerMobile] = useState("");
  const [commercialSignerJobTitle, setCommercialSignerJobTitle] = useState("");
  const [commercialSignerMobile, setCommercialSignerMobile] = useState("");
  const [shareableUrl, setShareableUrl] = useState("");
  const technicalCanvasRef = useRef<HTMLCanvasElement>(null);
  const commercialCanvasRef = useRef<HTMLCanvasElement>(null);

  // Generate shareable URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShareableUrl(window.location.href);
    }
  }, [id]);

  const { data: orderData, isLoading, error } = useQuery<OrderFormData>({
    queryKey: ["/api/orders", id],
    enabled: !!id,
  });
  
  console.log('Query enabled:', !!id, 'isLoading:', isLoading, 'error:', error, 'data:', orderData);

  const signOrderMutation = useMutation({
    mutationFn: async (signatureData: any) => {
      return apiRequest(`/api/orders/${id}/sign`, "POST", signatureData);
    },
    onSuccess: () => {
      toast({
        title: "Signature Added",
        description: "Your signature has been recorded successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save signature",
        variant: "destructive",
      });
    },
  });

  const handleSignature = (type: 'technical' | 'commercial') => {
    const signature = type === 'technical' ? technicalSignature : commercialSignature;
    const signerJobTitle = type === 'technical' ? technicalSignerJobTitle : commercialSignerJobTitle;
    const signerMobile = type === 'technical' ? technicalSignerMobile : commercialSignerMobile;

    if (!signature.trim() || !signerJobTitle.trim() || !signerMobile.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter your signature, job position, and mobile number",
        variant: "destructive",
      });
      return;
    }

    signOrderMutation.mutate({
      signatureType: type,
      signature: signature.trim(),
      signerJobTitle: signerJobTitle.trim(),
      signerMobile: signerMobile.trim(),
      signedAt: new Date().toISOString(),
    });

    if (type === 'technical') {
      setTechnicalSignature("");
      setTechnicalSignerJobTitle("");
      setTechnicalSignerMobile("");
    } else {
      setCommercialSignature("");
      setCommercialSignerJobTitle("");
      setCommercialSignerMobile("");
    }
  };

  const copyShareableUrl = () => {
    navigator.clipboard.writeText(shareableUrl);
    toast({
      title: "Link Copied",
      description: "Shareable order form link copied to clipboard",
    });
  };

  const downloadPDF = () => {
    // This would integrate with a PDF generation service
    toast({
      title: "PDF Download",
      description: "PDF generation feature will be implemented",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse" />
          <div className="h-64 bg-gray-200 rounded animate-pulse" />
          <div className="h-32 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Order Form Not Found</h2>
            <p className="text-gray-600">The requested order form could not be found.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const customer = orderData.isForUser ? orderData.user : {
    firstName: orderData.customerName?.split(' ')[0] || '',
    lastName: orderData.customerName?.split(' ').slice(1).join(' ') || '',
    email: orderData.customerEmail,
    company: orderData.customerCompany,
    phone: orderData.customerMobile,
    jobTitle: orderData.customerJobTitle,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Header with Shareable Link */}
        <Card>
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <img src="/asafe-logo.jpeg" alt="A-SAFE Logo" className="h-10" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              ORDER FORM
            </CardTitle>
            <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-4">
              <Badge variant="outline" className="text-lg px-4 py-2">
                Order #{orderData.orderNumber}
              </Badge>
              <div className="flex gap-2">
                <Button onClick={copyShareableUrl} variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Link
                </Button>
                <Button onClick={downloadPDF} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
              </div>
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <Label className="text-sm font-medium text-blue-800">Shareable Order Form URL:</Label>
              <div className="flex items-center gap-2 mt-1">
                <Input 
                  value={shareableUrl} 
                  readOnly 
                  className="text-sm bg-white border-blue-200"
                />
                <Button onClick={copyShareableUrl} size="sm" variant="outline">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Customer Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-500">Customer Name</Label>
              <p className="text-lg font-medium">
                {customer.firstName} {customer.lastName}
              </p>
            </div>
            {customer.jobTitle && (
              <div>
                <Label className="text-sm font-medium text-gray-500">Job Title</Label>
                <p className="text-lg">{customer.jobTitle}</p>
              </div>
            )}
            {customer.company && (
              <div>
                <Label className="text-sm font-medium text-gray-500">Company</Label>
                <p className="text-lg flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  {customer.company}
                </p>
              </div>
            )}
            <div>
              <Label className="text-sm font-medium text-gray-500">Email</Label>
              <p className="text-lg flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {customer.email}
              </p>
            </div>
            {customer.phone && (
              <div>
                <Label className="text-sm font-medium text-gray-500">Mobile</Label>
                <p className="text-lg flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  {customer.phone}
                </p>
              </div>
            )}
            <div>
              <Label className="text-sm font-medium text-gray-500">Order Date</Label>
              <p className="text-lg">
                {new Date(orderData.createdAt).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Impact Calculation Results */}
        {orderData.impactCalculation && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Impact Calculation Results
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">Operating Zone</Label>
                  <p className="text-lg font-medium">{orderData.impactCalculation.operatingZone}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Impact Rating</Label>
                  <p className="text-lg font-medium">{orderData.impactCalculation.impactRating}J</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Speed</Label>
                  <p className="text-lg">{orderData.impactCalculation.speed} km/h</p>
                </div>
              </div>
              {orderData.impactCalculation.vehicleType && (
                <div>
                  <Label className="text-sm font-medium text-gray-500">Vehicle Type</Label>
                  <p className="text-lg">{orderData.impactCalculation.vehicleType}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Product Items */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Order Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orderData.items.map((item: any, index: number) => (
                <div key={index} className="border rounded-lg p-6 bg-white">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Product Image */}
                    <div className="flex-shrink-0 mx-auto md:mx-0">
                      <div className="w-32 h-32 bg-gray-100 rounded-lg border overflow-hidden">
                        {item.imageUrl ? (
                          <img 
                            src={item.imageUrl} 
                            alt={item.productName}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <div className={`w-full h-full flex items-center justify-center text-gray-400 ${item.imageUrl ? 'hidden' : ''}`}>
                          <div className="text-center">
                            <Package className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                            <p className="text-xs text-gray-500">A-SAFE Product</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Product Details */}
                    <div className="flex-1 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                        <h3 className="font-semibold text-xl text-gray-900">{item.productName}</h3>
                        <Badge variant="outline" className="w-fit">{item.category}</Badge>
                      </div>
                      
                      {/* Product Specifications */}
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <Label className="text-gray-700 text-sm font-medium mb-2 block">Specifications:</Label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Impact Rating:</span>
                            <span className="font-medium text-gray-900">{item.impactRating || 'N/A'}J</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Material:</span>
                            <span className="font-medium text-gray-900">Memaplex™</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Height:</span>
                            <span className="font-medium text-gray-900">{item.dimensions?.height || 'Standard'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Length:</span>
                            <span className="font-medium text-gray-900">{item.dimensions?.length || 'Variable'}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Pricing Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <Label className="text-gray-600 text-sm">Quantity</Label>
                            <p className="font-medium text-gray-900">
                              {item.quantity} {item.pricingType === 'linear_meter' ? 'm' : 'units'}
                            </p>
                          </div>
                          <div className="flex justify-between">
                            <Label className="text-gray-600 text-sm">Unit Price</Label>
                            <p className="font-medium text-gray-900">{formatPrice(item.unitPrice)}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <Label className="text-gray-600 text-sm">Delivery</Label>
                            <div className="flex items-center gap-1">
                              {item.requiresDelivery && <Truck className="h-3 w-3 text-green-600" />}
                              <p className="text-sm font-medium text-gray-900">
                                {item.requiresDelivery ? 'Included' : 'Not required'}
                              </p>
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <Label className="text-gray-600 text-sm">Installation</Label>
                            <div className="flex items-center gap-1">
                              {item.requiresInstallation && <Wrench className="h-3 w-3 text-blue-600" />}
                              <p className="text-sm font-medium text-gray-900">
                                {item.requiresInstallation ? 'Included' : 'Not required'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Application Area and Total */}
                      <div className="pt-3 border-t border-gray-200">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3">
                          <div className="flex-1">
                            {item.applicationArea && (
                              <div>
                                <Label className="text-gray-600 text-sm">Application Area:</Label>
                                <p className="text-sm font-medium text-gray-900 mt-1">{item.applicationArea}</p>
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <Label className="text-gray-600 text-sm block">Item Total</Label>
                            <p className="text-2xl font-bold text-green-600 mt-1">{formatPrice(item.totalPrice)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Service Package */}
        {orderData.servicePackage && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Service Package
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-lg">{orderData.servicePackage.title}</h3>
                  <p className="text-gray-600">{orderData.servicePackage.description}</p>
                </div>
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {orderData.servicePackage.value}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Discount Options */}
        {orderData.discountOptions && orderData.discountOptions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Percent className="h-5 w-5" />
                Applied Discounts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {orderData.discountOptions.map((discount: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <h4 className="font-medium">{discount.title}</h4>
                      <p className="text-sm text-gray-600">{discount.description}</p>
                    </div>
                    <Badge variant="outline">{discount.discountPercent}%</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order Total */}
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-right">
              <p className="text-2xl font-bold text-green-600">
                Total: {formatPrice(orderData.totalAmount)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Signature Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Signature className="h-5 w-5" />
              Customer Approval
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Technical Signature */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-medium flex items-center gap-2">
                    <PenTool className="h-4 w-4" />
                    Technical Approval
                  </h3>
                  <p className="text-sm text-gray-600">
                    I confirm the technical specifications meet our requirements
                  </p>
                </div>
                {orderData.technicalSignature?.signed && (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                )}
              </div>
              
              {orderData.technicalSignature?.signed ? (
                <div className="bg-green-50 border border-green-200 rounded p-3">
                  <p className="text-green-800 font-medium">
                    Signed by: {orderData.technicalSignature.signature}
                  </p>
                  <p className="text-sm text-green-600">
                    Date: {new Date(orderData.technicalSignature.signedAt).toLocaleString()}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="technical-signature">Your Signature</Label>
                    <Textarea
                      id="technical-signature"
                      value={technicalSignature}
                      onChange={(e) => setTechnicalSignature(e.target.value)}
                      placeholder="Type your full name to sign"
                      className="resize-none"
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <Label htmlFor="technical-job-title">Job Position</Label>
                      <Input
                        id="technical-job-title"
                        value={technicalSignerJobTitle}
                        onChange={(e) => setTechnicalSignerJobTitle(e.target.value)}
                        placeholder="Enter your job position"
                      />
                    </div>
                    <div>
                      <Label htmlFor="technical-mobile">Mobile Number</Label>
                      <Input
                        id="technical-mobile"
                        value={technicalSignerMobile}
                        onChange={(e) => setTechnicalSignerMobile(e.target.value)}
                        placeholder="Enter your mobile number"
                        type="tel"
                      />
                    </div>
                  </div>
                  <Button 
                    onClick={() => handleSignature('technical')}
                    disabled={!technicalSignature.trim() || !technicalSignerJobTitle.trim() || !technicalSignerMobile.trim() || signOrderMutation.isPending}
                    className="w-full"
                  >
                    Sign Technical Approval
                  </Button>
                </div>
              )}
            </div>

            {/* Commercial Signature */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-medium flex items-center gap-2">
                    <Crown className="h-4 w-4" />
                    Commercial Approval
                  </h3>
                  <p className="text-sm text-gray-600">
                    I approve the commercial terms and pricing
                  </p>
                </div>
                {orderData.commercialSignature?.signed && (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                )}
              </div>
              
              {orderData.commercialSignature?.signed ? (
                <div className="bg-green-50 border border-green-200 rounded p-3">
                  <p className="text-green-800 font-medium">
                    Signed by: {orderData.commercialSignature.signature}
                  </p>
                  <p className="text-sm text-green-600">
                    Date: {new Date(orderData.commercialSignature.signedAt).toLocaleString()}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="commercial-signature">Your Signature</Label>
                    <Textarea
                      id="commercial-signature"
                      value={commercialSignature}
                      onChange={(e) => setCommercialSignature(e.target.value)}
                      placeholder="Type your full name to sign"
                      className="resize-none"
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <Label htmlFor="commercial-job-title">Job Position</Label>
                      <Input
                        id="commercial-job-title"
                        value={commercialSignerJobTitle}
                        onChange={(e) => setCommercialSignerJobTitle(e.target.value)}
                        placeholder="Enter your job position"
                      />
                    </div>
                    <div>
                      <Label htmlFor="commercial-mobile">Mobile Number</Label>
                      <Input
                        id="commercial-mobile"
                        value={commercialSignerMobile}
                        onChange={(e) => setCommercialSignerMobile(e.target.value)}
                        placeholder="Enter your mobile number"
                        type="tel"
                      />
                    </div>
                  </div>
                  <Button 
                    onClick={() => handleSignature('commercial')}
                    disabled={!commercialSignature.trim() || !commercialSignerJobTitle.trim() || !commercialSignerMobile.trim() || signOrderMutation.isPending}
                    className="w-full"
                  >
                    Sign Commercial Approval
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* A-SAFE Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              A-SAFE Middle East Contact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-yellow-600" />
                <div>
                  <p className="font-medium">Dubai Office</p>
                  <p>Office 220, Dubai South Business Park, Dubai, UAE</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-yellow-600" />
                <div>
                  <p className="font-medium">Phone</p>
                  <p>+971 4884 2422</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-yellow-600" />
                <div>
                  <p className="font-medium">Email</p>
                  <p>support@asafe.ae</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <div>
                  <p className="font-medium">5.0 ⭐ Google Reviews</p>
                  <a 
                    href="https://maps.app.goo.gl/55wf4FPkAe2NfKDHA?g_st=ipc" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View on Google Maps
                  </a>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <Card>
          <CardContent className="text-center py-6 text-gray-500">
            <div className="flex items-center justify-center gap-2 mb-2">
              <img src="/asafe-logo.jpeg" alt="A-SAFE Logo" className="h-6" />
              <p className="font-medium">A-SAFE ENGAGE Portal</p>
            </div>
            <p className="text-sm">This order form was generated on {new Date().toLocaleDateString()}</p>
            <p className="text-sm">For inquiries, please contact your A-SAFE representative</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}