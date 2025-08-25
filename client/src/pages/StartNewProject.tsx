import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Calculator, Package, PenTool, CheckCircle, ArrowRight, ArrowLeft, FileText, Lightbulb, Target, MapPin, Plus } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";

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
  const [currentStep, setCurrentStep] = useState(1);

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

  const calculationsArray = Array.isArray(calculations) ? calculations : [];
  const cartArray = Array.isArray(cartData) ? cartData : [];
  const layoutDrawingsArray = Array.isArray(layoutDrawings) ? layoutDrawings : [];

  const hasRecentCalculations = calculationsArray.length > 0;
  const hasItemsInCart = cartArray.length > 0;
  const hasLayoutDrawingsData = layoutDrawingsArray.length > 0;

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
      href: "/cart" // Layout markup is accessed from cart
    }
  ];

  const completedSteps = steps.filter(step => step.completed).length;
  const progressPercentage = (completedSteps / steps.length) * 100;

  useEffect(() => {
    // Auto-advance to next incomplete step
    const nextIncompleteStep = steps.find(step => !step.completed);
    if (nextIncompleteStep) {
      setCurrentStep(nextIncompleteStep.id);
    } else {
      setCurrentStep(steps.length); // All completed
    }
  }, [hasRecentCalculations, hasItemsInCart, hasLayoutDrawingsData]);

  const handleStepClick = (step: ProjectStep) => {
    setCurrentStep(step.id);
    if (step.href) {
      setLocation(step.href);
    }
  };

  const getCurrentStepDetails = () => {
    const currentStepData = steps.find(step => step.id === currentStep);
    return currentStepData || steps[0];
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Start a New Project
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-lg">
          Follow our step-by-step workflow to design your safety barrier solution
        </p>
      </div>

      {/* Current Project Status */}
      {(hasRecentCalculations || hasItemsInCart || hasLayoutDrawingsData) && (
        <Card className="mb-8 border-blue-200 bg-blue-50 dark:bg-blue-900/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Current Project in Progress
              </CardTitle>
              <Badge variant="outline" className="border-blue-300 text-blue-700">
                {completedSteps} of {steps.length} completed
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={progressPercentage} className="mb-4" />
            <div className="space-y-3">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                {completedSteps === steps.length 
                  ? "🎉 Your current project is complete and ready for quote submission."
                  : `You have work in progress. Complete ${steps.length - completedSteps} more step${steps.length - completedSteps !== 1 ? 's' : ''} to finish.`
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    // TODO: Add save current project as draft functionality
                    alert('Save as draft functionality coming soon!');
                  }}
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Save Current as Draft
                </Button>
                <Button 
                  variant="default"
                  size="sm"
                  onClick={() => {
                    // TODO: Add clear and start fresh functionality
                    if (confirm('This will clear your current project progress. Continue?')) {
                      alert('Clear project functionality coming soon!');
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Start Fresh Project
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* New Project Guide */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Project Setup Guide
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {(hasRecentCalculations || hasItemsInCart || hasLayoutDrawingsData) 
              ? "Continue with your current project or start a fresh one using the workflow below."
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
                {/* Step-specific content and guidance */}
                {step.id === 1 && (
                  <div className="space-y-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
                        📊 Impact Calculation Overview
                      </h4>
                      <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
                        <li>• Enter vehicle mass, load weight, and operating speed</li>
                        <li>• Calculate kinetic energy using PAS 13 methodology</li>
                        <li>• Determine risk level and safety requirements</li>
                        <li>• Generate impact test report for your project</li>
                      </ul>
                    </div>
                    {hasRecentCalculations && (
                      <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                        <p className="text-sm text-green-800 dark:text-green-300">
                          ✅ You have {calculationsArray.length} impact calculation{calculationsArray.length !== 1 ? 's' : ''} completed
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {step.id === 2 && (
                  <div className="space-y-4">
                    <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                      <h4 className="font-medium text-orange-900 dark:text-orange-200 mb-2">
                        🛡️ Product Selection Guidance
                      </h4>
                      <ul className="text-sm text-orange-800 dark:text-orange-300 space-y-1">
                        <li>• Browse safety barriers that meet your impact requirements</li>
                        <li>• Use filters to find products for your specific application</li>
                        <li>• Add recommended products to your cart</li>
                        <li>• Configure quantities, delivery, and installation options</li>
                      </ul>
                    </div>
                    {hasItemsInCart && (
                      <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                        <p className="text-sm text-green-800 dark:text-green-300">
                          ✅ You have {cartArray.length} item{cartArray.length !== 1 ? 's' : ''} in your cart
                        </p>
                      </div>
                    )}
                    {hasRecentCalculations && !hasItemsInCart && (
                      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                        <p className="text-sm text-blue-800 dark:text-blue-300">
                          💡 Based on your impact calculations, we can recommend suitable products
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {step.id === 3 && (
                  <div className="space-y-4">
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                      <h4 className="font-medium text-purple-900 dark:text-purple-200 mb-2">
                        📐 Layout Planning Tools
                      </h4>
                      <ul className="text-sm text-purple-800 dark:text-purple-300 space-y-1">
                        <li>• Upload your site layout drawings or floor plans</li>
                        <li>• Use markup tools to mark barrier placement locations</li>
                        <li>• Add measurements and annotations</li>
                        <li>• Generate comprehensive project documentation</li>
                      </ul>
                    </div>
                    {hasLayoutDrawingsData && (
                      <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                        <p className="text-sm text-green-800 dark:text-green-300">
                          ✅ You have {layoutDrawingsArray.length} layout drawing{layoutDrawingsArray.length !== 1 ? 's' : ''} with markup
                        </p>
                      </div>
                    )}
                    {hasItemsInCart && !hasLayoutDrawingsData && (
                      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                        <p className="text-sm text-blue-800 dark:text-blue-300">
                          💡 Upload drawings in the cart section to plan your barrier layout
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <Separator className="my-4" />

                {/* Action Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {index > 0 && (
                      <Button
                        variant="outline"
                        onClick={() => setCurrentStep(steps[index - 1].id)}
                        className="flex items-center gap-2"
                        data-testid={`button-previous-step-${step.id}`}
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Previous
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {step.href && (
                      <Link href={step.href}>
                        <Button
                          className="flex items-center gap-2"
                          variant={step.completed ? "outline" : "default"}
                          data-testid={`button-goto-step-${step.id}`}
                        >
                          {step.completed ? "Review" : "Start"} {step.title}
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                    {index < steps.length - 1 && step.completed && (
                      <Button
                        onClick={() => setCurrentStep(steps[index + 1].id)}
                        className="flex items-center gap-2"
                        variant="outline"
                        data-testid={`button-next-step-${step.id}`}
                      >
                        Next Step
                        <ArrowRight className="h-4 w-4" />
                      </Button>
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
                  <Button className="flex items-center gap-2">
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
    </div>
  );
}