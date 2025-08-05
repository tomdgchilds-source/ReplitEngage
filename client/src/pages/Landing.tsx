import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Calculator, Package, FileText, Download, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white text-black shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-16 w-full">
            {/* Logo */}
            <div className="flex items-center flex-shrink-0">
              <img 
                src="/asafe-logo.jpeg" 
                alt="A-SAFE Logo" 
                className="h-10 w-auto"
              />
            </div>

            {/* Centered ENGAGE Title */}
            <div className="flex-1 flex justify-center">
              <h1 className="text-2xl font-bold leading-tight text-gray-600 ml-4" data-testid="brand-title">ENGAGE</h1>
            </div>

            {/* Sign In Button */}
            <div className="flex items-center">
              <Button 
                asChild 
                className="bg-yellow-400 text-black hover:bg-yellow-500 whitespace-nowrap"
                data-testid="login-button"
              >
                <a href="/api/login">Sign In</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-black via-gray-800 to-black text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Welcome to <span className="text-yellow-400">A-SAFE ENGAGE</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
            Your comprehensive safety solution portal for the GCC region. Access products, calculate impact ratings, manage orders, and download resources.
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <Button 
              asChild 
              size="lg"
              className="bg-yellow-400 text-black hover:bg-yellow-500"
              data-testid="get-started-button"
            >
              <a href="/api/login">Get Started</a>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              size="lg"
              className="border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black"
            >
              <a href="#features">Learn More</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-black mb-4">Pioneering Workplace Safety</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Creating the safest and most advanced workplaces in the world with scientifically engineered safety solutions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-black" />
                </div>
                <h3 className="font-bold text-xl mb-2">Protecting People</h3>
                <p className="text-gray-600">
                  Keep people safe, reduce risk and drive efficiency with industrial-strength guardrails and barriers that flex upon impact.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calculator className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-bold text-xl mb-2">Impact Calculator</h3>
                <p className="text-gray-600">
                  Calculate kinetic energy using PAS 13 methodology and get personalized product recommendations.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-bold text-xl mb-2">Complete Catalog</h3>
                <p className="text-gray-600">
                  Explore our comprehensive range of safety barriers, bollards, column guards, and specialized protection solutions.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-bold text-xl mb-2">Case Studies</h3>
                <p className="text-gray-600">
                  Discover how A-SAFE solutions transform workplace safety across manufacturing, logistics, and pharmaceutical industries.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Download className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-bold text-xl mb-2">Resource Center</h3>
                <p className="text-gray-600">
                  Access installation guides, PAS 13 certifications, safety templates, and technical specifications.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-bold text-xl mb-2">Expert Support</h3>
                <p className="text-gray-600">
                  Get support from our Dubai-based team with comprehensive installation services throughout the GCC region.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Why A-SAFE Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-black mb-6">Why Choose A-SAFE?</h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-black text-sm font-bold">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Global Leader</h3>
                    <p className="text-gray-600">Nearly 40 years of experience serving 65+ countries worldwide with industry-leading safety solutions.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-black text-sm font-bold">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">PAS 13 Certified</h3>
                    <p className="text-gray-600">All products tested to rigorous PAS 13 standards and independently certified by TÜV Nord.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-black text-sm font-bold">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Memaplex™ Technology</h3>
                    <p className="text-gray-600">Proprietary triple-layer polymer system that flexes, absorbs energy, and bounces back after impact.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-black text-sm font-bold">4</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Low Maintenance</h3>
                    <p className="text-gray-600">No rust, corrosion, or fading. Never needs painting and requires minimal maintenance.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-center">
              <img
                src="https://webcdn.asafe.com/media/vgghaahs/safety_innovation_1156x556.jpg"
                alt="A-SAFE Safety Innovation"
                className="rounded-lg shadow-lg w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-black text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of companies worldwide who trust A-SAFE to protect their people, assets, and operations.
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <Button 
              asChild 
              size="lg"
              className="bg-yellow-400 text-black hover:bg-yellow-500"
            >
              <a href="/api/login">Access Portal</a>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              size="lg"
              className="border-white text-black bg-white hover:bg-gray-100"
            >
              <a href="mailto:support@asafe.ae">Contact Sales</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-600 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-bold mb-4 text-yellow-400">A-SAFE Middle East</h3>
              <div className="space-y-2 text-sm">
                <p>Office 220, Dubai South Business Park</p>
                <p>Dubai, UAE</p>
                <p>Phone: +971 4224 5678</p>
                <p>Email: support@asafe.ae</p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Products</h4>
              <ul className="space-y-2 text-sm">
                <li>Traffic Guardrails</li>
                <li>Pedestrian Barriers</li>
                <li>Safety Bollards</li>
                <li>Column Protection</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Industries</h4>
              <ul className="space-y-2 text-sm">
                <li>Manufacturing</li>
                <li>Logistics & Warehousing</li>
                <li>Pharmaceuticals</li>
                <li>Automotive</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-500 mt-8 pt-8 text-center text-sm text-gray-300">
            <p>&copy; 2025 A-SAFE Middle East. All rights reserved. | Pioneering Workplace Safety</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
