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
import { Shield, CheckCircle2, Star, Settings } from "lucide-react";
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
        return "border-green-300 bg-green-50";
      case "SERVICE_ENHANCED":
        return "border-blue-300 bg-blue-50";
      case "SERVICE_ELITE":
        return "border-purple-300 bg-purple-50";
      default:
        return "border-gray-300 bg-gray-50";
    }
  };

  if (optionsLoading || selectionLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Service Care Package
          </DialogTitle>
          <DialogDescription>
            Select a service care package for ongoing support and maintenance of your A-SAFE barriers
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <RadioGroup
            value={selectedService}
            onValueChange={setSelectedService}
            className="space-y-4"
          >
            {serviceOptions.map((option) => (
              <Card 
                key={option.id} 
                className={`cursor-pointer transition-colors border-2 ${
                  selectedService === option.id 
                    ? getServiceColor(option.id)
                    : 'border-gray-200 hover:border-gray-300'
                } ${saveSelectionMutation.isPending && selectedService === option.id ? 'opacity-70' : ''}`}
                onClick={() => {
                  setSelectedService(option.id);
                  saveSelectionMutation.mutate(option.id);
                }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <RadioGroupItem 
                        value={option.id} 
                        id={option.id}
                        data-testid={`radio-service-${option.id}`}
                      />
                      <Label htmlFor={option.id} className="cursor-pointer flex-1">
                        <div className="flex items-center gap-2">
                          {getServiceIcon(option.id)}
                          <CardTitle className="text-lg">{option.title}</CardTitle>
                        </div>
                      </Label>
                    </div>
                    <Badge 
                      variant={option.chargeable ? "secondary" : "default"}
                      className={`${
                        option.value === "Free" 
                          ? "bg-green-100 text-green-800" 
                          : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {option.value}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {option.description}
                  </p>
                  
                  {/* Highlight key features based on service level */}
                  <div className="mt-3 space-y-1">
                    {option.id === "SERVICE_ESSENTIAL" && (
                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-green-600" />
                          <span>Annual inspection included</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-green-600" />
                          <span>Basic technical support</span>
                        </div>
                      </div>
                    )}
                    
                    {option.id === "SERVICE_ENHANCED" && (
                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-blue-600" />
                          <span>Bi-annual maintenance visits</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-blue-600" />
                          <span>Staff training sessions</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-blue-600" />
                          <span>Priority repair service</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-blue-600" />
                          <span>1 year extended warranty</span>
                        </div>
                      </div>
                    )}
                    
                    {option.id === "SERVICE_ELITE" && (
                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-purple-600" />
                          <span>Quarterly inspections</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-purple-600" />
                          <span>Unlimited call-outs</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-purple-600" />
                          <span>48-72h response time</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-purple-600" />
                          <span>2 year extended warranty</span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </RadioGroup>

          {/* Close Button */}
          <div className="flex justify-center pt-4 border-t">
            <Button
              variant="outline"
              onClick={onClose}
              className="px-8"
              data-testid="button-close-service"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}