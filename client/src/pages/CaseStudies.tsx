import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, FileText, Building, TrendingUp } from "lucide-react";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import type { CaseStudy } from "@shared/schema";

export default function CaseStudies() {
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: caseStudies, isLoading, error } = useQuery({
    queryKey: ["/api/case-studies", selectedIndustry],
  });

  const industries = [
    { value: "manufacturing", label: "Manufacturing", color: "bg-blue-100 text-blue-800" },
    { value: "logistics", label: "Logistics & Warehousing", color: "bg-green-100 text-green-800" },
    { value: "pharmaceuticals", label: "Pharmaceuticals", color: "bg-purple-100 text-purple-800" },
    { value: "automotive", label: "Automotive", color: "bg-red-100 text-red-800" },
    { value: "aerospace", label: "Aerospace", color: "bg-indigo-100 text-indigo-800" },
    { value: "food", label: "Food & Beverage", color: "bg-orange-100 text-orange-800" },
    { value: "chemical", label: "Chemical & Power", color: "bg-yellow-100 text-yellow-800" },
  ];

  const handleDownload = async (caseStudy: CaseStudy) => {
    if (caseStudy.pdfUrl) {
      window.open(caseStudy.pdfUrl, '_blank');
    }
  };

  const filteredCaseStudies = caseStudies?.filter((study: CaseStudy) => {
    const matchesSearch = !searchTerm || 
      study.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      study.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      study.company?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  }) || [];

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <FileText className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-black mb-2">Error Loading Case Studies</h2>
              <p className="text-gray-600">
                Unable to load case studies. Please try again later.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-black mb-4" data-testid="case-studies-title">
            Industry Case Studies
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Discover how A-SAFE solutions transform workplace safety across industries. 
            Learn from real-world implementations and their measurable outcomes.
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search & Filter Case Studies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search case studies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 focus:ring-yellow-400 focus:border-yellow-400"
                  data-testid="search-case-studies"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedIndustry("");
                }}
                data-testid="clear-filters"
              >
                Clear Filters
              </Button>
            </div>

            {/* Industry Filter Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={!selectedIndustry ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedIndustry("")}
                className={!selectedIndustry ? "bg-yellow-400 text-black hover:bg-yellow-500" : ""}
                data-testid="filter-all-industries"
              >
                All Industries
              </Button>
              {industries.map((industry) => (
                <Button
                  key={industry.value}
                  variant={selectedIndustry === industry.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedIndustry(industry.value)}
                  className={selectedIndustry === industry.value ? "bg-yellow-400 text-black hover:bg-yellow-500" : ""}
                  data-testid={`filter-industry-${industry.value}`}
                >
                  {industry.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="text-center">
            <CardContent className="p-6">
              <Building className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <div className="text-2xl font-bold text-black mb-1">500+</div>
              <p className="text-sm text-gray-600">Global Installations</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <TrendingUp className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <div className="text-2xl font-bold text-black mb-1">40%</div>
              <p className="text-sm text-gray-600">Average Cost Reduction</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <FileText className="h-12 w-12 text-purple-600 mx-auto mb-4" />
              <div className="text-2xl font-bold text-black mb-1">99%</div>
              <p className="text-sm text-gray-600">Customer Satisfaction</p>
            </CardContent>
          </Card>
        </div>

        {/* Case Studies Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin h-8 w-8 border-2 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500">Loading case studies...</p>
          </div>
        ) : filteredCaseStudies.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-black">
                  Case Studies ({filteredCaseStudies.length})
                </h2>
                {(searchTerm || selectedIndustry) && (
                  <div className="flex gap-2">
                    {searchTerm && (
                      <Badge variant="secondary">
                        Search: "{searchTerm}"
                      </Badge>
                    )}
                    {selectedIndustry && (
                      <Badge variant="secondary">
                        Industry: {industries.find(i => i.value === selectedIndustry)?.label}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="case-studies-grid">
              {filteredCaseStudies.map((caseStudy: CaseStudy) => (
                <CaseStudyCard
                  key={caseStudy.id}
                  caseStudy={caseStudy}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-black mb-2">No Case Studies Found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedIndustry
                  ? "No case studies match your current filters. Try adjusting your search criteria."
                  : "No case studies are currently available. Please check back later."
                }
              </p>
              {(searchTerm || selectedIndustry) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedIndustry("");
                  }}
                >
                  Clear All Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Call to Action */}
        <Card className="mt-12 bg-yellow-50 border-yellow-200">
          <CardContent className="p-8 text-center">
            <h3 className="text-xl font-bold text-black mb-4">Ready to Transform Your Workplace Safety?</h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              See how A-SAFE solutions can deliver similar results in your facility. 
              Contact our team for a personalized consultation and site assessment.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild className="bg-black text-white hover:bg-gray-800">
                <a href="mailto:support@asafe.ae">Request Consultation</a>
              </Button>
              <Button asChild variant="outline">
                <a href="https://wa.me/971503881285" target="_blank" rel="noopener noreferrer">
                  WhatsApp Us
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
