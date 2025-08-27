import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Download, FileText, Shield, Wrench, ClipboardList, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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
      const response = await apiRequest(`/api/resources/${resourceId}/download`, "POST");
      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch resources to update download counts
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
    },
  });

  const categories = [
    { 
      value: "Technical Specifications", 
      label: "Product Catalogs & Specs", 
      icon: FileText,
      description: "Complete product guides, technical specifications, and detailed drawings",
      color: "bg-orange-100 text-orange-800"
    },
    { 
      value: "Video Guides", 
      label: "Video Guides", 
      icon: ClipboardList,
      description: "Installation tutorials, product demonstrations, and educational videos",
      color: "bg-green-100 text-green-800"
    },
    { 
      value: "Certificates", 
      label: "PAS 13 Certificates", 
      icon: Shield,
      description: "Official testing certifications and compliance documents",
      color: "bg-purple-100 text-purple-800"
    },
    { 
      value: "Installation Guides", 
      label: "Installation Guides", 
      icon: Wrench,
      description: "Step-by-step installation procedures and best practices",
      color: "bg-cyan-100 text-cyan-800"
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
        <div className="container mx-auto px-4 max-w-7xl">
          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <Download className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Error Loading Resources</h2>
              <p className="text-gray-600 dark:text-gray-300">
                Unable to load the resource center. Please try again later.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-3 sm:py-6">
      <div className="w-full px-2 sm:px-4">
        {/* Header */}
        <div className="text-center mb-4 sm:mb-6">
          <div className="flex items-center justify-center gap-2 mb-2 sm:mb-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white" data-testid="resources-title">
              Resource Download Center
            </h1>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-5 w-5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 cursor-pointer" />
                </TooltipTrigger>
                <TooltipContent className="max-w-[90vw] w-max">
                  <p>Download installation guides, PAS 13 certifications, safety templates, and technical specifications. All resources are free for A-SAFE customers.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        {/* Search */}
        <Card className="mb-4 sm:mb-6">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
              Search Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-4 w-4" />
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
                data-testid="clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Resource Categories - Only show when no category is selected */}
        {!selectedCategory && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 mb-4 sm:mb-6">
            {categories.map((category) => {
              const Icon = category.icon;
              const categoryResources = resources?.filter((r: Resource) => r.category === category.value) || [];
            
              return (
                <Card 
                  key={category.value} 
                  className="hover:shadow-lg transition-shadow cursor-pointer group"
                  onClick={() => setSelectedCategory(category.value)}
                  data-testid={`category-${category.value}`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <Icon className="h-8 w-8 text-gray-700 dark:text-gray-300 group-hover:text-yellow-500 transition-colors" />
                      <Badge variant="secondary" className={category.color}>
                        {categoryResources.length}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-yellow-600 dark:group-hover:text-yellow-400 transition-colors">
                        {category.label}
                      </h3>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 cursor-pointer" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-[90vw] w-max">
                            <p>{category.description}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Resources Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin h-8 w-8 border-2 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500 dark:text-gray-400">Loading resources...</p>
          </div>
        ) : filteredResources.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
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
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Resources Found</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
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
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-bold text-gray-900 dark:text-white">Need Additional Resources?</h3>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-4 w-4 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 cursor-pointer" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[90vw] w-max">
                        <p>Can't find what you're looking for? Our technical support team can provide custom documentation, additional certifications, or specific installation guidance for your project.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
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
              <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {resources.reduce((total: number, r: Resource) => total + (r.downloadCount || 0), 0)}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300">Total Downloads</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {resources.filter((r: Resource) => r.category === 'installation-guides').length}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300">Installation Guides</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {resources.filter((r: Resource) => r.category === 'certificates').length}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300">Certificates</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {resources.filter((r: Resource) => r.category === 'technical-specs').length}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300">Technical Specs</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
