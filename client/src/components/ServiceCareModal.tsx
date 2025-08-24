import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, CheckCircle2, Star, Settings, Check, X, Clock, Headphones, GraduationCap, Wrench, DollarSign, Info, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ServiceCareOption {
  id: string;
  title: string;
  description: string;
  chargeable: boolean;
  value: string;
  isActive: boolean;
}

interface UserServiceSelection {
  id: string;
  userId: string;
  serviceOptionId: string;
  isSelected: boolean;
}

interface ServiceCareModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
}

export function ServiceCareModal({ isOpen, onClose, user }: ServiceCareModalProps) {
  const [selectedService, setSelectedService] = useState<string>("");
  const [showFeatureExplanation, setShowFeatureExplanation] = useState<string | null>(null);
  const [showDetailedComparison, setShowDetailedComparison] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch available service care options
  const { data: serviceOptions = [], isLoading: optionsLoading } = useQuery<ServiceCareOption[]>({
    queryKey: ["/api/service-care-options"],
    enabled: isOpen && !!user,
  });

  // Fetch user's current selection
  const { data: userSelection, isLoading: selectionLoading } = useQuery<UserServiceSelection>({
    queryKey: ["/api/user-service-selection"],
    enabled: isOpen && !!user,
  });

  // Update selected service when user selection loads
  useEffect(() => {
    if (userSelection?.serviceOptionId) {
      setSelectedService(userSelection.serviceOptionId);
    } else if (serviceOptions.length > 0) {
      // Default to Essential Care if no selection
      setSelectedService("SERVICE_ESSENTIAL");
    }
  }, [userSelection, serviceOptions]);

  // Save selection mutation
  const saveSelectionMutation = useMutation({
    mutationFn: async (serviceOptionId: string) => {
      return apiRequest("/api/user-service-selection", "POST", {
        serviceOptionId
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-service-selection"] });
      toast({
        title: "Success",
        description: "Your service care package has been updated",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save service selection",
        variant: "destructive",
      });
    },
  });

  const getServiceIcon = (serviceId: string) => {
    switch (serviceId) {
      case "SERVICE_ESSENTIAL":
        return <Shield className="h-6 w-6" />;
      case "SERVICE_ENHANCED":
        return <CheckCircle2 className="h-6 w-6" />;
      case "SERVICE_ELITE":
        return <Star className="h-6 w-6" />;
      default:
        return <Settings className="h-6 w-6" />;
    }
  };

  const getServiceColors = (serviceId: string) => {
    switch (serviceId) {
      case "SERVICE_ESSENTIAL":
        return {
          border: "border-gray-300",
          bg: "bg-gradient-to-br from-gray-50 to-gray-100",
          text: "text-gray-700",
          iconBg: "bg-gray-200",
          iconText: "text-gray-600",
          theme: "Silver"
        };
      case "SERVICE_ENHANCED":
        return {
          border: "border-yellow-300",
          bg: "bg-gradient-to-br from-yellow-50 to-amber-100",
          text: "text-amber-700",
          iconBg: "bg-yellow-200",
          iconText: "text-yellow-700",
          theme: "Gold"
        };
      case "SERVICE_ELITE":
        return {
          border: "border-purple-300",
          bg: "bg-gradient-to-br from-purple-50 to-violet-100",
          text: "text-purple-700",
          iconBg: "bg-purple-200",
          iconText: "text-purple-700",
          theme: "Platinum"
        };
      default:
        return {
          border: "border-gray-300",
          bg: "bg-gray-50",
          text: "text-gray-700",
          iconBg: "bg-gray-200",
          iconText: "text-gray-600",
          theme: "Basic"
        };
    }
  };

  const comparisonFeatures = [
    {
      icon: <Check className="h-4 w-4" />,
      name: "Basic Inspection",
      essential: true,
      enhanced: true,
      elite: true,
      explanation: {
        title: "Basic Inspection",
        description: "Initial safety assessment and barrier condition check",
        essential: "Standard visual inspection included",
        enhanced: "Comprehensive inspection with detailed report",
        elite: "Advanced inspection with performance analysis and recommendations"
      }
    },
    {
      icon: <Headphones className="h-4 w-4" />,
      name: "Technical Support",
      essential: "Standard",
      enhanced: "Priority",
      elite: "24/7 Premium",
      explanation: {
        title: "Technical Support",
        description: "Expert assistance for technical issues and guidance",
        essential: "Business hours email and phone support",
        enhanced: "Priority support with faster response times",
        elite: "24/7 premium support with dedicated account manager"
      }
    },
    {
      icon: <GraduationCap className="h-4 w-4" />,
      name: "Staff Training",
      essential: false,
      enhanced: "Basic",
      elite: "Advanced",
      explanation: {
        title: "Staff Training",
        description: "Professional training for your team on barrier systems",
        essential: "Online resources and documentation only",
        enhanced: "Basic on-site training session for key personnel",
        elite: "Advanced comprehensive training program with certification"
      }
    },
    {
      icon: <Wrench className="h-4 w-4" />,
      name: "Maintenance Visits",
      essential: false,
      enhanced: "2 per year",
      elite: "4 per year",
      explanation: {
        title: "Maintenance Visits",
        description: "Regular professional maintenance to ensure optimal performance",
        essential: "Self-maintenance with guidance documentation",
        enhanced: "2 professional maintenance visits per year",
        elite: "Quarterly professional maintenance visits with detailed reports"
      }
    },
    {
      icon: <Shield className="h-4 w-4" />,
      name: "Extended Warranty",
      essential: false,
      enhanced: "+1 Year",
      elite: "+2 Years",
      explanation: {
        title: "Extended Warranty",
        description: "Additional warranty coverage beyond standard terms",
        essential: "Standard warranty coverage only",
        enhanced: "Extended warranty for additional 1 year coverage",
        elite: "Premium extended warranty for additional 2 years coverage"
      }
    },
    {
      icon: <Clock className="h-4 w-4" />,
      name: "Response Time",
      essential: "Standard",
      enhanced: "Fast",
      elite: "48h",
      explanation: {
        title: "Response Time",
        description: "How quickly we respond to your support requests",
        essential: "Standard response within 5-7 business days",
        enhanced: "Fast response within 2-3 business days",
        elite: "Premium response within 48 hours guaranteed"
      }
    }
  ];

  if (optionsLoading || selectionLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto mx-2">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Loading Service Care Options...
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-8">
            <div className="h-6 bg-gray-200 rounded animate-pulse" />
            <div className="h-20 bg-gray-200 rounded animate-pulse" />
            <div className="h-20 bg-gray-200 rounded animate-pulse" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const essentialOption = serviceOptions.find(opt => opt.id === "SERVICE_ESSENTIAL");
  const enhancedOption = serviceOptions.find(opt => opt.id === "SERVICE_ENHANCED");
  const eliteOption = serviceOptions.find(opt => opt.id === "SERVICE_ELITE");

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto mx-2">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Shield className="h-6 w-6" />
              Service Care Package
            </DialogTitle>
            <DialogDescription className="text-base">
              Choose your preferred service care package for ongoing support and maintenance
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-8">
            {/* Service Package Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[essentialOption, enhancedOption, eliteOption].map((option) => {
                if (!option) return null;
                const colors = getServiceColors(option.id);
                const isSelected = selectedService === option.id;
                
                return (
                  <Card 
                    key={option.id}
                    className={`cursor-pointer transition-all duration-200 border-2 ${colors.border} ${colors.bg} ${
                      isSelected ? 'ring-2 ring-blue-500 ring-offset-2 scale-105' : 'hover:scale-102'
                    }`}
                    onClick={() => {
                      setSelectedService(option.id);
                      saveSelectionMutation.mutate(option.id);
                    }}
                  >
                    <CardHeader className="text-center pb-3">
                      <div className={`w-16 h-16 mx-auto rounded-full ${colors.iconBg} flex items-center justify-center mb-3`}>
                        <div className={colors.iconText}>
                          {getServiceIcon(option.id)}
                        </div>
                      </div>
                      <CardTitle className={`text-lg font-bold ${colors.text}`}>
                        {option.title}
                      </CardTitle>
                      <div className={`flex items-center ${option.value === "Included" ? "justify-center" : "justify-center gap-2"}`}>
                        <Badge 
                          variant="secondary"
                          className={`text-sm font-semibold px-3 py-1 ${
                            option.value === "Included" 
                              ? "bg-green-100 text-green-800 border-green-300" 
                              : "bg-orange-100 text-orange-800 border-orange-300"
                          }`}
                        >
                          {option.value}
                        </Badge>
                        {option.value !== "Included" && (
                          <div className={`${isSelected ? 'text-blue-500' : 'text-gray-300'}`}>
                            {isSelected ? <CheckCircle className="h-4 w-4" /> : <div className="w-4 h-4 rounded-full border-2 border-current" />}
                          </div>
                        )}
                        {option.value === "Included" && (
                          <div className={`ml-2 ${isSelected ? 'text-blue-500' : 'text-gray-300'}`}>
                            {isSelected ? <CheckCircle className="h-4 w-4" /> : <div className="w-4 h-4 rounded-full border-2 border-current" />}
                          </div>
                        )}
                      </div>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>

            {/* Comparison Table */}
            <div 
              className="bg-white rounded-lg border shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                setShowDetailedComparison(true);
                // Scroll to detailed section after a brief delay to allow state update
                setTimeout(() => {
                  document.getElementById('detailed-comparison')?.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                  });
                }, 100);
              }}
              title="Click to view detailed comparison"
            >
              <div className="bg-gray-50 px-3 sm:px-6 py-3 sm:py-4 border-b">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 text-center">
                  Service Package Comparison
                  <span className="block text-xs text-gray-500 mt-1">Click for detailed view</span>
                </h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px]">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="px-2 sm:px-6 py-2 sm:py-4 text-left">
                        <div className="flex items-center gap-1 sm:gap-2">
                          <Settings className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                          <span className="text-xs sm:text-sm font-medium text-gray-700">Features</span>
                        </div>
                      </th>
                      <th className="px-1 sm:px-6 py-2 sm:py-4 text-center">
                        <div className="flex flex-col items-center gap-1 sm:gap-2">
                          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-200 rounded-full flex items-center justify-center">
                            <Shield className="h-3 w-3 sm:h-4 sm:w-4 text-gray-600" />
                          </div>
                          <span className="text-xs sm:text-sm font-medium text-gray-700">Essential</span>
                          <span className="text-xs text-green-600 font-semibold">Silver</span>
                        </div>
                      </th>
                      <th className="px-1 sm:px-6 py-2 sm:py-4 text-center">
                        <div className="flex flex-col items-center gap-1 sm:gap-2">
                          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-yellow-200 rounded-full flex items-center justify-center">
                            <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-700" />
                          </div>
                          <span className="text-xs sm:text-sm font-medium text-amber-700">Enhanced</span>
                          <span className="text-xs text-yellow-600 font-semibold">Gold</span>
                        </div>
                      </th>
                      <th className="px-1 sm:px-6 py-2 sm:py-4 text-center">
                        <div className="flex flex-col items-center gap-1 sm:gap-2">
                          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-purple-200 rounded-full flex items-center justify-center">
                            <Star className="h-3 w-3 sm:h-4 sm:w-4 text-purple-700" />
                          </div>
                          <span className="text-xs sm:text-sm font-medium text-purple-700">Elite</span>
                          <span className="text-xs text-purple-600 font-semibold">Platinum</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonFeatures.map((feature, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="px-2 sm:px-6 py-2 sm:py-4">
                          <div className="flex items-center gap-1 sm:gap-3">
                            <button
                              className="text-gray-500 hover:text-blue-600 transition-colors cursor-pointer p-0.5 sm:p-1 rounded-full hover:bg-blue-50 relative group flex-shrink-0"
                              onClick={() => setShowFeatureExplanation(feature.name)}
                              title="Click for detailed explanation"
                            >
                              {feature.icon}
                              <div className="tooltip-below">
                                Click for details
                              </div>
                            </button>
                            <span className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                              {feature.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-1 sm:px-6 py-2 sm:py-4 text-center">
                          <div className="flex justify-center">
                            {feature.essential === true ? (
                              <Check className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                            ) : feature.essential === false ? (
                              <X className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                            ) : (
                              <span className="text-xs sm:text-sm text-gray-600 font-medium">
                                {feature.essential}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-1 sm:px-6 py-2 sm:py-4 text-center">
                          <div className="flex justify-center">
                            {feature.enhanced === true ? (
                              <Check className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                            ) : feature.enhanced === false ? (
                              <X className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                            ) : (
                              <span className="text-xs sm:text-sm text-amber-700 font-medium">
                                {feature.enhanced}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-1 sm:px-6 py-2 sm:py-4 text-center">
                          <div className="flex justify-center">
                            {feature.elite === true ? (
                              <Check className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                            ) : feature.elite === false ? (
                              <X className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                            ) : (
                              <span className="text-xs sm:text-sm text-purple-700 font-medium">
                                {feature.elite}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    
                    {/* Pricing Row */}
                    <tr className="bg-gray-50 border-b-2 border-gray-200">
                      <td className="px-2 sm:px-6 py-2 sm:py-4">
                        <div className="flex items-center gap-1 sm:gap-3">
                          <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                          <span className="text-xs sm:text-sm font-semibold text-gray-900">Cost</span>
                        </div>
                      </td>
                      <td className="px-1 sm:px-6 py-2 sm:py-4 text-center">
                        <Badge className="bg-green-100 text-green-800 border-green-300 font-bold text-xs">
                          Free
                        </Badge>
                      </td>
                      <td className="px-1 sm:px-6 py-2 sm:py-4 text-center">
                        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300 font-bold text-xs">
                          5%
                        </Badge>
                      </td>
                      <td className="px-1 sm:px-6 py-2 sm:py-4 text-center">
                        <Badge className="bg-purple-100 text-purple-800 border-purple-300 font-bold text-xs">
                          10%
                        </Badge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              {/* Footer with rating indicators */}
              <div className="bg-gray-50 px-3 sm:px-6 py-3 sm:py-4 border-t">
                <div className="flex justify-center gap-4 sm:gap-8 text-xs sm:text-sm">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full"></div>
                    <span className="text-gray-600">Good</span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-gray-600">Better</span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-purple-500 rounded-full"></div>
                    <span className="text-gray-600">Best</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Comparison Section */}
            {showDetailedComparison && (
              <div id="detailed-comparison" className="space-y-6 border-t pt-6">
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Detailed Service Package Comparison</h3>
                  <p className="text-gray-600">Complete breakdown of features and benefits for each service tier</p>
                </div>

                {/* Detailed Feature Cards */}
                <div className="space-y-4">
                  {comparisonFeatures.map((feature, index) => (
                    <Card key={index} className="border border-gray-200">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-3 text-lg">
                          {feature.icon}
                          {feature.name}
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1">
                          {feature.explanation.description}
                        </p>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Essential */}
                          <div className="border border-gray-300 rounded-lg p-4 bg-gradient-to-br from-gray-50 to-gray-100">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                                <Shield className="h-3 w-3 text-gray-600" />
                              </div>
                              <span className="font-semibold text-gray-700">Essential</span>
                              <Badge className="bg-green-100 text-green-800 border-green-300 text-xs">Free</Badge>
                            </div>
                            <div className="flex justify-center mb-2">
                              {feature.essential === true ? (
                                <Check className="h-6 w-6 text-green-600" />
                              ) : feature.essential === false ? (
                                <X className="h-6 w-6 text-gray-400" />
                              ) : (
                                <span className="text-sm text-gray-600 font-medium">
                                  {feature.essential}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600">
                              {feature.explanation.essential}
                            </p>
                          </div>

                          {/* Enhanced */}
                          <div className="border border-yellow-300 rounded-lg p-4 bg-gradient-to-br from-yellow-50 to-amber-100">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 bg-yellow-200 rounded-full flex items-center justify-center">
                                <CheckCircle2 className="h-3 w-3 text-yellow-700" />
                              </div>
                              <span className="font-semibold text-amber-700">Enhanced</span>
                              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300 text-xs">5%</Badge>
                            </div>
                            <div className="flex justify-center mb-2">
                              {feature.enhanced === true ? (
                                <Check className="h-6 w-6 text-green-600" />
                              ) : feature.enhanced === false ? (
                                <X className="h-6 w-6 text-gray-400" />
                              ) : (
                                <span className="text-sm text-amber-700 font-medium">
                                  {feature.enhanced}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-amber-700">
                              {feature.explanation.enhanced}
                            </p>
                          </div>

                          {/* Elite */}
                          <div className="border border-purple-300 rounded-lg p-4 bg-gradient-to-br from-purple-50 to-violet-100">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 bg-purple-200 rounded-full flex items-center justify-center">
                                <Star className="h-3 w-3 text-purple-700" />
                              </div>
                              <span className="font-semibold text-purple-700">Elite</span>
                              <Badge className="bg-purple-100 text-purple-800 border-purple-300 text-xs">10%</Badge>
                            </div>
                            <div className="flex justify-center mb-2">
                              {feature.elite === true ? (
                                <Check className="h-6 w-6 text-green-600" />
                              ) : feature.elite === false ? (
                                <X className="h-6 w-6 text-gray-400" />
                              ) : (
                                <span className="text-sm text-purple-700 font-medium">
                                  {feature.elite}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-purple-700">
                              {feature.explanation.elite}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Hide Detailed View Button */}
                <div className="flex justify-center pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowDetailedComparison(false)}
                    className="px-6 py-2"
                  >
                    Hide Detailed View
                  </Button>
                </div>
              </div>
            )}

            {/* Close Button */}
            <div className="flex justify-center pt-4 border-t">
              <Button
                variant="outline"
                onClick={onClose}
                className="px-8 py-2"
                data-testid="button-close-service"
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Feature Explanation Dialog */}
      {showFeatureExplanation && (
        <Dialog open={true} onOpenChange={() => setShowFeatureExplanation(null)}>
          <DialogContent className="max-w-2xl z-[60]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                {comparisonFeatures.find(f => f.name === showFeatureExplanation)?.explanation.title}
              </DialogTitle>
              <DialogDescription>
                {comparisonFeatures.find(f => f.name === showFeatureExplanation)?.explanation.description}
              </DialogDescription>
            </DialogHeader>
          
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Essential */}
                <Card className="border-gray-300 bg-gradient-to-br from-gray-50 to-gray-100">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-gray-700 text-base flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Essential
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      {comparisonFeatures.find(f => f.name === showFeatureExplanation)?.explanation.essential}
                    </p>
                  </CardContent>
                </Card>

                {/* Enhanced */}
                <Card className="border-yellow-300 bg-gradient-to-br from-yellow-50 to-amber-100">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-amber-700 text-base flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Enhanced
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-amber-700">
                      {comparisonFeatures.find(f => f.name === showFeatureExplanation)?.explanation.enhanced}
                    </p>
                  </CardContent>
                  </Card>

                {/* Elite */}
                <Card className="border-purple-300 bg-gradient-to-br from-purple-50 to-violet-100">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-purple-700 text-base flex items-center gap-2">
                      <Star className="h-4 w-4" />
                      Elite
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-purple-700">
                      {comparisonFeatures.find(f => f.name === showFeatureExplanation)?.explanation.elite}
                    </p>
                  </CardContent>
                </Card>
              </div>
              
              <div className="flex justify-center pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowFeatureExplanation(null)}
                  className="px-6 py-2"
                >
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}