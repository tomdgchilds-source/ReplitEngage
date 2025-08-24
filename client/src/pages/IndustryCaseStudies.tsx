import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download, ExternalLink, MapPin, Phone, Mail, Star } from "lucide-react";
import { Link } from "wouter";

// Industry display names mapping
const industryDisplayNames: Record<string, string> = {
  manufacturing: "Manufacturing",
  logistics: "Logistics & Warehousing", 
  pharmaceuticals: "Pharmaceuticals",
  automotive: "Automotive"
};

// Industry-specific tags mapping
const industryTags: Record<string, string[]> = {
  manufacturing: ["Manufacturing", "Industrial", "Factory", "Production"],
  logistics: ["Logistics", "Warehousing", "Distribution", "Supply Chain"],
  pharmaceuticals: ["Pharmaceuticals", "Healthcare", "Medical", "Laboratory"],
  automotive: ["Automotive", "Vehicle", "Transportation", "Assembly"]
};

export default function IndustryCaseStudies() {
  const params = useParams();
  const industry = params.industry as string;
  
  const displayName = industryDisplayNames[industry] || industry;
  const relevantTags = industryTags[industry] || [];

  // Fetch case studies
  const { data: caseStudies, isLoading } = useQuery({
    queryKey: ["/api/case-studies"],
    retry: false,
  });

  // Filter case studies by industry tags
  const filteredCaseStudies = Array.isArray(caseStudies) ? caseStudies.filter((study: any) => 
    relevantTags.some(tag => 
      study.tags?.some((studyTag: string) => 
        studyTag.toLowerCase().includes(tag.toLowerCase())
      ) ||
      study.title?.toLowerCase().includes(tag.toLowerCase()) ||
      study.description?.toLowerCase().includes(tag.toLowerCase()) ||
      study.industry?.toLowerCase().includes(tag.toLowerCase())
    )
  ) : [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading case studies...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
              <h1 className="text-2xl font-bold leading-tight text-gray-600 ml-4">ENGAGE</h1>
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

      <div className="container mx-auto px-4 py-8">
        {/* Back to Landing */}
        <div className="mb-6">
          <Button 
            asChild 
            variant="outline"
            className="text-gray-600 hover:text-black"
          >
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </Button>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-black mb-2">
            {displayName} Case Studies
          </h1>
          <p className="text-gray-600 text-lg">
            Discover how A-SAFE solutions transform workplace safety in the {displayName.toLowerCase()} industry
          </p>
        </div>

        {/* Case Studies Grid */}
        {filteredCaseStudies.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No case studies available yet
            </h3>
            <p className="text-gray-600 mb-6">
              We're continuously adding new case studies for the {displayName.toLowerCase()} industry.
            </p>
            <Button asChild className="bg-yellow-400 text-black hover:bg-yellow-500">
              <a href="/api/login">Sign In to Access Full Portal</a>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {filteredCaseStudies.map((study: any) => (
              <Card key={study.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {study.tags && study.tags.slice(0, 2).map((tag: string, index: number) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <CardTitle className="text-lg">{study.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {study.description}
                  </p>
                  
                  {study.keyBenefits && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-sm mb-2">Key Benefits:</h4>
                      <ul className="text-xs text-gray-600 space-y-1">
                        {study.keyBenefits.slice(0, 2).map((benefit: string, index: number) => (
                          <li key={index} className="flex items-start">
                            <span className="w-1 h-1 bg-yellow-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {study.pdfUrl && (
                    <Button 
                      asChild 
                      size="sm" 
                      className="w-full bg-yellow-400 text-black hover:bg-yellow-500"
                    >
                      <a 
                        href={study.pdfUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download Case Study
                      </a>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Call to Action */}
        <div className="bg-black text-white rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to Transform Your Workplace Safety?</h2>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Join thousands of companies in the {displayName.toLowerCase()} industry who trust A-SAFE to protect their people, assets, and operations.
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <Button 
              asChild 
              size="lg"
              className="bg-yellow-400 text-black hover:bg-yellow-500"
            >
              <a href="/api/login">Access Full Portal</a>
            </Button>
            <Button 
              asChild
              variant="outline" 
              size="lg"
              className="border-white text-black bg-white hover:bg-gray-100"
            >
              <a href="mailto:support@asafe.ae">Contact Our Experts</a>
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-600 text-white py-8 mt-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold mb-4 text-yellow-400">A-SAFE Middle East</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-yellow-400" />
                  <div>
                    <a 
                      href="https://www.google.com/maps/dir/?api=1&destination=Office+220,+Dubai+South+Business+Park,+Dubai,+UAE"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-yellow-300 transition-colors cursor-pointer"
                    >
                      <p>Office 220, Dubai South Business Park</p>
                      <p>Dubai, UAE</p>
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-yellow-400" />
                  <a 
                    href="tel:+97148842422"
                    className="hover:text-yellow-300 transition-colors cursor-pointer"
                  >
                    <p>+971 4884 2422</p>
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-yellow-400" />
                  <a 
                    href="mailto:support@asafe.ae"
                    className="hover:text-yellow-300 transition-colors cursor-pointer"
                  >
                    <p>support@asafe.ae</p>
                  </a>
                </div>
                
                {/* Google Maps Rating */}
                <div className="mt-4 pt-3 border-t border-gray-500">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <span className="text-sm font-medium">5.0</span>
                    <span className="text-xs text-gray-300">Google Reviews</span>
                  </div>
                  <a 
                    href="https://maps.app.goo.gl/55wf4FPkAe2NfKDHA?g_st=ipc" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-yellow-400 hover:text-yellow-300 transition-colors text-sm"
                  >
                    <span>Visit us on Google Maps</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Industries</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/industry-case-studies/manufacturing" className="hover:text-yellow-300 transition-colors cursor-pointer">
                    Manufacturing
                  </Link>
                </li>
                <li>
                  <Link href="/industry-case-studies/logistics" className="hover:text-yellow-300 transition-colors cursor-pointer">
                    Logistics & Warehousing
                  </Link>
                </li>
                <li>
                  <Link href="/industry-case-studies/pharmaceuticals" className="hover:text-yellow-300 transition-colors cursor-pointer">
                    Pharmaceuticals
                  </Link>
                </li>
                <li>
                  <Link href="/industry-case-studies/automotive" className="hover:text-yellow-300 transition-colors cursor-pointer">
                    Automotive
                  </Link>
                </li>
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