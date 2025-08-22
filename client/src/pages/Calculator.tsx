import { VehicleImpactCalculator } from "@/components/VehicleImpactCalculator";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Calculator as CalculatorIcon, Shield, Zap, Info } from "lucide-react";

export default function Calculator() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <CalculatorIcon className="h-10 w-10 text-black" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-4">
            <h1 className="text-4xl font-bold text-black" data-testid="calculator-title">
              Vehicle Impact Calculator
            </h1>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
                </TooltipTrigger>
                <TooltipContent className="max-w-sm">
                  <p>Calculate the kinetic energy of vehicle impacts using the PAS 13 methodology. Get instant product recommendations based on your specific requirements.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        {/* Calculator Component */}
        <VehicleImpactCalculator />

        {/* Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-6 text-center">
              <Shield className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-bold text-black mb-2">PAS 13 Standard</h3>
              <p className="text-sm text-gray-600">
                Our calculations follow the globally recognized PAS 13 code of practice for safety barrier testing and certification.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-6 text-center">
              <Zap className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-bold text-black mb-2">Instant Results</h3>
              <p className="text-sm text-gray-600">
                Get immediate kinetic energy calculations and safety barrier recommendations tailored to your specific impact scenarios.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="p-6 text-center">
              <CalculatorIcon className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
              <h3 className="font-bold text-black mb-2">Scientific Accuracy</h3>
              <p className="text-sm text-gray-600">
                Calculations are based on proven physics principles and validated against real-world testing data.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How to Use Guide */}
        <Card className="mt-12">
          <CardContent className="p-8">
            <div className="flex items-center justify-center gap-2 mb-6">
              <h2 className="text-2xl font-bold text-black text-center">How to Use the Calculator</h2>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p>Follow these 4 simple steps to calculate kinetic energy and get safety barrier recommendations.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-black font-bold">1</span>
                </div>
                <h4 className="font-semibold mb-2">Vehicle Details</h4>
                <p className="text-sm text-gray-600">
                  Enter the vehicle mass and maximum load it will carry during operation.
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-black font-bold">2</span>
                </div>
                <h4 className="font-semibold mb-2">Speed & Angle</h4>
                <p className="text-sm text-gray-600">
                  Set the maximum operational speed and likely impact angle for your facility.
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-black font-bold">3</span>
                </div>
                <h4 className="font-semibold mb-2">Calculate Energy</h4>
                <p className="text-sm text-gray-600">
                  Click calculate to get the kinetic energy and risk assessment for your scenario.
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-black font-bold">4</span>
                </div>
                <h4 className="font-semibold mb-2">Choose Products</h4>
                <p className="text-sm text-gray-600">
                  Review recommended products that meet or exceed your calculated energy requirements.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Safety Note */}
        <Card className="mt-8 bg-orange-50 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Shield className="h-6 w-6 text-orange-600 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-black mb-2">Safety Recommendation</h3>
                <p className="text-sm text-gray-700">
                  Always add a safety margin to your calculations. A-SAFE recommends selecting barriers with an impact rating 
                  at least 20% higher than your calculated kinetic energy. For critical applications, consider consulting with 
                  our safety engineers for a comprehensive site assessment.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
