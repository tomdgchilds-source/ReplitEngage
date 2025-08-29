import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Calculator, 
  Package, 
  PenTool, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft, 
  FileText, 
  Lightbulb, 
  Target, 
  MapPin, 
  Plus,
  RefreshCw,
  Eye,
  Save,
  Building,
  Info,
  AlertCircle,
  Trash2
} from "lucide-react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { InfoPopover } from "@/components/ui/info-popover";

interface ProjectStep {
  id: number;
  title: string;
  description: string;
  icon: any;
  completed: boolean;
  active: boolean;
  href?: string;
}

export default function StartNewProject() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(0); // 0 for project info, 1-3 for other steps
  const [showProjectInfo, setShowProjectInfo] = useState(true);
  
  // Project Information State
  const [projectCompany, setProjectCompany] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [isProjectInfoSaved, setIsProjectInfoSaved] = useState(false);

  // Fetch cart project info
  const { data: cartProjectInfo } = useQuery({
    queryKey: ['/api/cart-project-info'],
    enabled: !!user
  });

  // Fetch recent calculations to determine step completion
  const { data: calculations = [] } = useQuery({
    queryKey: ['/api/calculations'],
    enabled: !!user
  });

  // Fetch cart data to see if products have been added
  const { data: cartData = [] } = useQuery({
    queryKey: ['/api/cart'],
    enabled: !!user
  });

  // Fetch layout drawings to see if any markup has been done
  const { data: layoutDrawings = [] } = useQuery({
    queryKey: ['/api/layout-drawings'],
    enabled: !!user
  });

  // Fetch draft projects
  const { data: draftProjects = [] } = useQuery({
    queryKey: ['/api/draft-projects'],
    enabled: !!user
  });

  const calculationsArray = Array.isArray(calculations) ? calculations : [];
  const cartArray = Array.isArray(cartData) ? cartData : [];
  const layoutDrawingsArray = Array.isArray(layoutDrawings) ? layoutDrawings : [];
  const draftProjectsArray = Array.isArray(draftProjects) ? draftProjects : [];

  const hasRecentCalculations = calculationsArray.length > 0;
  const hasItemsInCart = cartArray.length > 0;
  const hasLayoutDrawingsData = layoutDrawingsArray.length > 0;

  // Load existing project info on mount
  useEffect(() => {
    if (cartProjectInfo) {
      setProjectCompany(cartProjectInfo.company || "");
      setProjectLocation(cartProjectInfo.location || "");
      setProjectDescription(cartProjectInfo.projectDescription || "");
      if (cartProjectInfo.company || cartProjectInfo.location || cartProjectInfo.projectDescription) {
        setIsProjectInfoSaved(true);
      }
    }
  }, [cartProjectInfo]);

  // Save project info mutation
  const saveProjectInfoMutation = useMutation({
    mutationFn: async (data: { company: string; location: string; projectDescription: string }) => {
      return apiRequest('/api/cart-project-info', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      setIsProjectInfoSaved(true);
      queryClient.invalidateQueries({ queryKey: ['/api/cart-project-info'] });
      toast({
        title: "Project Information Saved",
        description: "Your project details have been saved successfully.",
      });
      setShowProjectInfo(false);
      setCurrentStep(1);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save project information. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Save draft mutation
  const saveDraftMutation = useMutation({
    mutationFn: async () => {
      if (!projectCompany || !projectDescription) {
        throw new Error("Project information is required");
      }
      
      return apiRequest('/api/draft-projects', {
        method: 'POST',
        body: JSON.stringify({
          projectName: `${projectCompany} - ${projectLocation || 'New Project'}`,
          description: projectDescription,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/draft-projects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: "Draft Saved",
        description: "Your project has been saved as a draft and cart has been cleared.",
      });
      // Clear form
      handleStartFresh();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save draft. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Clear cart mutation
  const clearCartMutation = useMutation({
    mutationFn: async () => {
      // Clear all cart items
      const deletePromises = cartArray.map(item => 
        apiRequest(`/api/cart/${item.id}`, { method: 'DELETE' })
      );
      await Promise.all(deletePromises);
      
      // Clear project info
      return apiRequest('/api/cart-project-info', {
        method: 'POST',
        body: JSON.stringify({
          company: '',
          location: '',
          projectDescription: '',
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      queryClient.invalidateQueries({ queryKey: ['/api/cart-project-info'] });
      handleStartFresh();
      toast({
        title: "Project Cleared",
        description: "Your project has been cleared. You can start a new one.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear project. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveProjectInfo = () => {
    if (!projectCompany || !projectLocation || !projectDescription) {
      toast({
        title: "Required Fields",
        description: "Please fill in all project information fields.",
        variant: "destructive",
      });
      return;
    }
    
    saveProjectInfoMutation.mutate({
      company: projectCompany,
      location: projectLocation,
      projectDescription: projectDescription,
    });
  };

  const handleStartFresh = () => {
    setProjectCompany("");
    setProjectLocation("");
    setProjectDescription("");
    setIsProjectInfoSaved(false);
    setShowProjectInfo(true);
    setCurrentStep(0);
  };

  const steps: ProjectStep[] = [
    {
      id: 1,
      title: "Impact Calculation",
      description: "Calculate kinetic energy and identify safety requirements using PAS 13 methodology",
      icon: Calculator,
      completed: hasRecentCalculations,
      active: currentStep === 1,
      href: "/calculator"
    },
    {
      id: 2,
      title: "Product Selection",
      description: "View recommended safety barriers based on your impact calculation results",
      icon: Package,
      completed: hasItemsInCart,
      active: currentStep === 2,
      href: "/products"
    },
    {
      id: 3,
      title: "Layout Planning",
      description: "Upload site drawings and mark barrier placement with drawing markup tools",
      icon: PenTool,
      completed: hasLayoutDrawingsData,
      active: currentStep === 3,
      href: "/cart"
    }
  ];

  const completedSteps = steps.filter(step => step.completed).length;
  const progressPercentage = isProjectInfoSaved ? ((completedSteps + 1) / 4) * 100 : 0;

  useEffect(() => {
    if (!showProjectInfo && isProjectInfoSaved) {
      // Auto-advance to next incomplete step
      const nextIncompleteStep = steps.find(step => !step.completed);
      if (nextIncompleteStep) {
        setCurrentStep(nextIncompleteStep.id);
      } else {
        setCurrentStep(steps.length);
      }
    }
  }, [hasRecentCalculations, hasItemsInCart, hasLayoutDrawingsData, showProjectInfo, isProjectInfoSaved]);

  // Get latest data for display
  const getLatestCalculation = () => {
    if (calculationsArray.length > 0) {
      const latest = calculationsArray[0];
      return {
        energy: latest.kineticEnergy,
        riskLevel: latest.riskLevel,
        vehicle: latest.vehicleType,
        date: new Date(latest.createdAt).toLocaleDateString()
      };
    }
    return null;
  };

  const getCartSummary = () => {
    if (cartArray.length > 0) {
      const totalItems = cartArray.reduce((sum, item) => sum + item.quantity, 0);
      return {
        items: cartArray.length,
        totalQuantity: totalItems,
        products: cartArray.map(item => item.productName).slice(0, 3)
      };
    }
    return null;
  };

  const getLayoutSummary = () => {
    if (layoutDrawingsArray.length > 0) {
      return {
        count: layoutDrawingsArray.length,
        latest: layoutDrawingsArray[0]?.fileName || 'Drawing',
        hasMarkup: layoutDrawingsArray.some(d => d.markupData)
      };
    }
    return null;
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Start a New Project
          </h1>
          <InfoPopover 
            content="Follow our step-by-step workflow to design your complete safety barrier solution. Start with project information, then proceed through impact calculation, product selection, and layout planning."
            iconClassName="h-5 w-5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 cursor-pointer"
          />
        </div>
      </div>

      {/* Project Information Card - Always visible at top */}
      {showProjectInfo ? (
        <Card className="mb-8 border-blue-200 bg-blue-50 dark:bg-blue-900/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5 text-blue-600" />
                Project Information
              </CardTitle>
              <Badge variant="outline" className="border-red-300 text-red-700">
                Required
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  Please provide your project details before proceeding with the workflow
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="company">Company Name *</Label>
                  <Input
                    id="company"
                    value={projectCompany}
                    onChange={(e) => setProjectCompany(e.target.value)}
                    placeholder="Enter your company name"
                    className="mt-1"
                    data-testid="input-company-name"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Project Location *</Label>
                  <Input
                    id="location"
                    value={projectLocation}
                    onChange={(e) => setProjectLocation(e.target.value)}
                    placeholder="e.g., SPARK - Dammam"
                    className="mt-1"
                    data-testid="input-project-location"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Project Description *</Label>
                <Textarea
                  id="description"
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Describe your safety barrier project requirements..."
                  className="mt-1 min-h-[100px]"
                  data-testid="input-project-description"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  onClick={handleSaveProjectInfo}
                  disabled={!projectCompany || !projectLocation || !projectDescription || saveProjectInfoMutation.isPending}
                  className="bg-yellow-400 text-black hover:bg-yellow-500"
                  data-testid="button-save-project-info"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save & Continue
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-8 border-green-200 bg-green-50 dark:bg-green-900/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Project Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Company Name</p>
                <p className="font-medium">{projectCompany}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Project Location</p>
                <p className="font-medium">{projectLocation}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Project Description</p>
                <p className="font-medium truncate">{projectDescription}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowProjectInfo(true)}
                data-testid="button-edit-project-info"
              >
                <PenTool className="h-4 w-4 mr-2" />
                Edit Information
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Project Status */}
      {isProjectInfoSaved && (hasRecentCalculations || hasItemsInCart || hasLayoutDrawingsData) && (
        <Card className="mb-8 border-yellow-200 bg-yellow-50 dark:bg-yellow-900/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-yellow-600" />
                Current Project in Progress
              </CardTitle>
              <Badge variant="outline" className="border-yellow-300 text-yellow-700">
                {completedSteps} of 3 completed
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={(completedSteps / 3) * 100} className="mb-4" />
            <div className="space-y-3">
              <p className="text-sm text-yellow-800 dark:text-yellow-300">
                {completedSteps === steps.length 
                  ? "🎉 Your current project is complete and ready for quote submission."
                  : `Complete ${steps.length - completedSteps} more step${steps.length - completedSteps !== 1 ? 's' : ''} to finish your project.`
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => saveDraftMutation.mutate()}
                  disabled={saveDraftMutation.isPending}
                  className="flex items-center gap-2"
                  data-testid="button-save-draft"
                >
                  <Save className="h-4 w-4" />
                  Save as Draft & Clear
                </Button>
                <Button 
                  variant="default"
                  size="sm"
                  onClick={() => {
                    if (confirm('This will clear your current project progress. Continue?')) {
                      clearCartMutation.mutate();
                    }
                  }}
                  disabled={clearCartMutation.isPending}
                  className="flex items-center gap-2 bg-red-500 hover:bg-red-600"
                  data-testid="button-start-fresh"
                >
                  <Trash2 className="h-4 w-4" />
                  Start Fresh Project
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Saved Drafts */}
      {draftProjectsArray.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Saved Draft Projects ({draftProjectsArray.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {draftProjectsArray.slice(0, 3).map((draft: any) => (
                <div key={draft.id} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium">{draft.projectName}</p>
                    <p className="text-sm text-gray-600">{new Date(draft.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Link href="/cart">
                    <Button variant="outline" size="sm">
                      Load Draft
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Project Setup Guide - Only show after project info is saved */}
      {isProjectInfoSaved && (
        <>
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                Project Setup Guide
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {(hasRecentCalculations || hasItemsInCart || hasLayoutDrawingsData) 
                  ? "Continue with your current project or review completed steps below."
                  : "Follow these steps to create your complete safety barrier solution."
                }
              </p>
            </CardContent>
          </Card>

          {/* Step-by-Step Workflow */}
          <div className="space-y-6">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = step.id === currentStep;
              
              return (
                <Card 
                  key={step.id} 
                  className={`transition-all duration-200 ${
                    isActive 
                      ? 'ring-2 ring-primary shadow-lg border-primary' 
                      : step.completed 
                        ? 'border-green-200 bg-green-50 dark:bg-green-900/10' 
                        : 'hover:shadow-md'
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`flex items-center justify-center w-12 h-12 rounded-full ${
                          step.completed 
                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' 
                            : isActive 
                              ? 'bg-primary text-primary-foreground' 
                              : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {step.completed ? (
                            <CheckCircle className="h-6 w-6" />
                          ) : (
                            <StepIcon className="h-6 w-6" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Step {step.id}: {step.title}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-300">
                            {step.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {step.completed && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            ✓ Complete
                          </Badge>
                        )}
                        {isActive && !step.completed && (
                          <Badge variant="default">
                            Current Step
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-0">
                    {/* Step-specific content with latest data */}
                    {step.id === 1 && (
                      <div className="space-y-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                          <h4 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
                            Latest Calculation Data
                          </h4>
                          {getLatestCalculation() ? (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                              <div>
                                <p className="text-blue-600">Energy:</p>
                                <p className="font-medium">{getLatestCalculation()!.energy} kJ</p>
                              </div>
                              <div>
                                <p className="text-blue-600">Risk Level:</p>
                                <p className="font-medium">{getLatestCalculation()!.riskLevel}</p>
                              </div>
                              <div>
                                <p className="text-blue-600">Vehicle:</p>
                                <p className="font-medium">{getLatestCalculation()!.vehicle}</p>
                              </div>
                              <div>
                                <p className="text-blue-600">Date:</p>
                                <p className="font-medium">{getLatestCalculation()!.date}</p>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm text-blue-800 dark:text-blue-300">
                              No calculations yet. Start by entering vehicle and impact data.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {step.id === 2 && (
                      <div className="space-y-4">
                        <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                          <h4 className="font-medium text-orange-900 dark:text-orange-200 mb-2">
                            Current Cart Summary
                          </h4>
                          {getCartSummary() ? (
                            <div className="space-y-2 text-sm">
                              <p className="text-orange-800 dark:text-orange-300">
                                {getCartSummary()!.items} products ({getCartSummary()!.totalQuantity} total items)
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {getCartSummary()!.products.map((product, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {product}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm text-orange-800 dark:text-orange-300">
                              No products selected yet. Browse and add safety barriers to your cart.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {step.id === 3 && (
                      <div className="space-y-4">
                        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                          <h4 className="font-medium text-purple-900 dark:text-purple-200 mb-2">
                            Layout Drawing Status
                          </h4>
                          {getLayoutSummary() ? (
                            <div className="space-y-2 text-sm">
                              <p className="text-purple-800 dark:text-purple-300">
                                {getLayoutSummary()!.count} drawing{getLayoutSummary()!.count !== 1 ? 's' : ''} uploaded
                              </p>
                              <p className="text-purple-700 dark:text-purple-400">
                                Latest: {getLayoutSummary()!.latest}
                              </p>
                              {getLayoutSummary()!.hasMarkup && (
                                <Badge className="bg-purple-100 text-purple-800">
                                  Has Markup
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <p className="text-sm text-purple-800 dark:text-purple-300">
                              No drawings uploaded yet. Upload your site plans in the cart section.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <Separator className="my-4" />

                    {/* Action Buttons with Review and Redo options */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {step.completed && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setLocation(step.href!)}
                            className="flex items-center gap-2"
                            data-testid={`button-review-step-${step.id}`}
                          >
                            <Eye className="h-4 w-4" />
                            Review Data
                          </Button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {step.completed && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setLocation(step.href!)}
                            className="flex items-center gap-2"
                            data-testid={`button-redo-step-${step.id}`}
                          >
                            <RefreshCw className="h-4 w-4" />
                            Redo {step.title}
                          </Button>
                        )}
                        {step.href && (
                          <Link href={step.href}>
                            <Button
                              className="flex items-center gap-2"
                              variant={step.completed ? "outline" : "default"}
                              data-testid={`button-goto-step-${step.id}`}
                            >
                              {step.completed ? "Update" : "Start"} {step.title}
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Quick Actions */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <Link href="/solution-finder" className="block">
                  <Button 
                    variant="outline" 
                    className="w-full h-24 p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 flex flex-col justify-center items-start overflow-hidden"
                  >
                    <div className="w-full space-y-1.5">
                      <div className="font-medium text-gray-900 dark:text-white text-sm leading-tight truncate">
                        Solution Finder
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-2">
                        Get AI-powered product recommendations
                      </div>
                    </div>
                  </Button>
                </Link>
                <Link href="/calculations-history" className="block">
                  <Button 
                    variant="outline" 
                    className="w-full h-24 p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 flex flex-col justify-center items-start overflow-hidden"
                  >
                    <div className="w-full space-y-1.5">
                      <div className="font-medium text-gray-900 dark:text-white text-sm leading-tight truncate">
                        View All Calculations
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-2">
                        Access your impact calculation history
                      </div>
                    </div>
                  </Button>
                </Link>
                <Link href="/case-studies" className="block">
                  <Button 
                    variant="outline" 
                    className="w-full h-24 p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 flex flex-col justify-center items-start overflow-hidden"
                  >
                    <div className="w-full space-y-1.5">
                      <div className="font-medium text-gray-900 dark:text-white text-sm leading-tight truncate">
                        Case Studies
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-2">
                        Learn from real-world implementations
                      </div>
                    </div>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Project Completion */}
          {completedSteps === steps.length && (
            <Card className="mt-8 border-green-200 bg-green-50 dark:bg-green-900/10">
              <CardContent className="pt-6">
                <div className="text-center space-y-4">
                  <CheckCircle className="h-16 w-16 text-green-600 mx-auto" />
                  <h3 className="text-2xl font-bold text-green-900 dark:text-green-200">
                    🎉 Project Setup Complete!
                  </h3>
                  <p className="text-green-800 dark:text-green-300">
                    You've successfully completed all project setup steps. Your safety barrier solution is ready for implementation.
                  </p>
                  <div className="flex justify-center gap-4 pt-4">
                    <Link href="/cart">
                      <Button className="flex items-center gap-2 bg-yellow-400 text-black hover:bg-yellow-500">
                        <FileText className="h-4 w-4" />
                        Request Quote
                      </Button>
                    </Link>
                    <Link href="/contact">
                      <Button variant="outline" className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Contact Support
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}