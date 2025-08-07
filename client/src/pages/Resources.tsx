import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Download, FileText, Shield, Wrench, ClipboardList } from "lucide-react";
import { ResourceCard } from "@/components/ResourceCard";
import { apiRequest } from "@/lib/queryClient";
import type { Resource } from "@shared/schema";

export default function Resources() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data: resources = [], isLoading, error } = useQuery<Resource[]>({
    queryKey: ["/api/resources", selectedCategory],
    queryFn: async () => {
      const url = selectedCategory 
        ? `/api/resources?category=${selectedCategory}` 
        : `/api/resources`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      return res.json();
    },
  });

  const trackDownloadMutation = useMutation({
    mutationFn: async (resourceId: string) => {
      const response = await apiRequest("POST", `/api/resources/${resourceId}/download`);
      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch resources to update download counts
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
    },
  });

  const categories = [
    { 
      value: "technical-specs", 
      label: "Product Catalogs & Specs", 
      icon: FileText,
      description: "Complete product guides, technical specifications, and detailed drawings",
      color: "bg-orange-100 text-orange-800"
    },
    { 
      value: "pricing", 
      label: "Pricing Guides", 
      icon: ClipboardList,
      description: "Official pricing documents and cost estimation guides",
      color: "bg-green-100 text-green-800"
    },
    { 
      value: "case-studies", 
      label: "Project Examples", 
      icon: Shield,
      description: "Real project quotes and implementation case studies",
      color: "bg-blue-100 text-blue-800"
    },
    { 
      value: "certificates", 
      label: "PAS 13 Certificates", 
      icon: Shield,
      description: "Official testing certifications and compliance documents",
      color: "bg-purple-100 text-purple-800"
    },
    { 
      value: "installation-guides", 
      label: "Installation Guides", 
      icon: Wrench,
      description: "Step-by-step installation procedures and best practices",
      color: "bg-cyan-100 text-cyan-800"
    },
    { 
      value: "safety-templates", 
      label: "Safety Templates", 
      icon: ClipboardList,
      description: "Risk assessment forms, safety checklists, and compliance templates",
      color: "bg-yellow-100 text-yellow-800"
    },
  ];

  const handleDownload = async (resource: Resource) => {
    // Track the download
    await trackDownloadMutation.mutateAsync(resource.id);
  };

  const filteredResources = resources.filter((resource: Resource) => {
    const matchesSearch = !searchTerm || 
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <Download className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-black mb-2">Error Loading Resources</h2>
              <p className="text-gray-600">
                Unable to load the resource center. Please try again later.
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
          <h1 className="text-3xl font-bold text-black mb-4" data-testid="resources-title">
            Resource Download Center
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Download installation guides, PAS 13 certifications, safety templates, and technical specifications. 
            All resources are free for A-SAFE customers.
          </p>
        </div>

        {/* Search */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search resources..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 focus:ring-yellow-400 focus:border-yellow-400"
                  data-testid="search-resources"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("");
                }}
                data-testid="clear-search"
              >
                Clear Search
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Resource Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {categories.map((category) => {
            const Icon = category.icon;
            const categoryResources = resources?.filter((r: Resource) => r.category === category.value) || [];
            
            return (
              <Card 
                key={category.value} 
                className={`cursor-pointer hover:shadow-lg transition-all duration-300 ${
                  selectedCategory === category.value ? 'ring-2 ring-yellow-400' : ''
                }`}
                onClick={() => setSelectedCategory(selectedCategory === category.value ? "" : category.value)}
                data-testid={`category-${category.value}`}
              >
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="h-8 w-8 text-gray-600" />
                  </div>
                  <h3 className="font-bold text-black mb-2">{category.label}</h3>
                  <p className="text-sm text-gray-600 mb-3">{category.description}</p>
                  <Badge className={category.color}>
                    {categoryResources.length} files
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Resources Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin h-8 w-8 border-2 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500">Loading resources...</p>
          </div>
        ) : filteredResources.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-black">
                  Resources ({filteredResources.length})
                </h2>
                {(searchTerm || selectedCategory) && (
                  <div className="flex gap-2">
                    {searchTerm && (
                      <Badge variant="secondary">
                        Search: "{searchTerm}"
                      </Badge>
                    )}
                    {selectedCategory && (
                      <Badge variant="secondary">
                        Category: {categories.find(c => c.value === selectedCategory)?.label}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="resources-grid">
              {filteredResources.map((resource: Resource) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Download className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-black mb-2">No Resources Found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedCategory
                  ? "No resources match your current search. Try adjusting your search criteria."
                  : "No resources are currently available. Please check back later."
                }
              </p>
              {(searchTerm || selectedCategory) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("");
                  }}
                >
                  Clear Search
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <Card className="mt-12 bg-blue-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <FileText className="h-6 w-6 text-blue-600 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-black mb-2">Need Additional Resources?</h3>
                <p className="text-sm text-gray-700 mb-4">
                  Can't find what you're looking for? Our technical support team can provide custom documentation, 
                  additional certifications, or specific installation guidance for your project.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button asChild size="sm" className="bg-black text-white hover:bg-gray-800">
                    <a href="mailto:support@asafe.ae">Request Documents</a>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <a href="https://wa.me/971503881285" target="_blank" rel="noopener noreferrer">
                      WhatsApp Support
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Download Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-black mb-1">
                {resources.reduce((total: number, r: Resource) => total + (r.downloadCount || 0), 0)}
              </div>
              <p className="text-xs text-gray-600">Total Downloads</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-black mb-1">
                {resources.filter((r: Resource) => r.category === 'installation-guides').length}
              </div>
              <p className="text-xs text-gray-600">Installation Guides</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-black mb-1">
                {resources.filter((r: Resource) => r.category === 'certificates').length}
              </div>
              <p className="text-xs text-gray-600">Certificates</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-black mb-1">
                {resources.filter((r: Resource) => r.category === 'technical-specs').length}
              </div>
              <p className="text-xs text-gray-600">Technical Specs</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
