import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Filter, FileText, Video, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { CaseStudy } from "@shared/schema";

interface CaseStudySelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCaseStudies: string[];
  onSelectionChange: (selectedIds: string[]) => void;
}

export function CaseStudySelector({
  open,
  onOpenChange,
  selectedCaseStudies,
  onSelectionChange,
}: CaseStudySelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [industryFilter, setIndustryFilter] = useState<string>("all");
  const [contentTypeFilter, setContentTypeFilter] = useState<string>("all");
  const [localSelectedIds, setLocalSelectedIds] = useState<string[]>(selectedCaseStudies);

  // Fetch case studies
  const { data: caseStudies = [], isLoading } = useQuery<CaseStudy[]>({
    queryKey: ["/api/case-studies"],
  });

  // Get unique industries
  const industries = Array.from(new Set(caseStudies.map(cs => cs.industry).filter(Boolean)));

  // Filter case studies
  const filteredCaseStudies = caseStudies.filter(cs => {
    const matchesSearch = searchTerm === "" || 
      cs.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cs.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cs.company?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesIndustry = industryFilter === "all" || cs.industry === industryFilter;
    const matchesContentType = contentTypeFilter === "all" || cs.contentType === contentTypeFilter;
    
    return matchesSearch && matchesIndustry && matchesContentType && cs.isPublished;
  });

  // Update local selection when prop changes
  useEffect(() => {
    setLocalSelectedIds(selectedCaseStudies);
  }, [selectedCaseStudies]);

  const handleToggleSelection = (caseStudyId: string) => {
    setLocalSelectedIds(prev =>
      prev.includes(caseStudyId)
        ? prev.filter(id => id !== caseStudyId)
        : [...prev, caseStudyId]
    );
  };

  const handleApplySelection = () => {
    onSelectionChange(localSelectedIds);
    onOpenChange(false);
  };

  const handleClearSelection = () => {
    setLocalSelectedIds([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Select Case Study References</DialogTitle>
          <DialogDescription>
            Choose relevant case studies to include as references in your project. These will help demonstrate similar successful implementations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search and Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search case studies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-case-study-search"
              />
            </div>
            
            <Select value={industryFilter} onValueChange={setIndustryFilter}>
              <SelectTrigger data-testid="select-industry-filter">
                <SelectValue placeholder="Filter by industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                {industries.map(industry => (
                  <SelectItem key={industry} value={industry}>
                    {industry}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
              <SelectTrigger data-testid="select-content-type-filter">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="document">Documents</SelectItem>
                <SelectItem value="video">Videos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Selection Info */}
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {localSelectedIds.length} case {localSelectedIds.length === 1 ? 'study' : 'studies'} selected
            </div>
            {localSelectedIds.length > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleClearSelection}
                data-testid="button-clear-selection"
              >
                Clear Selection
              </Button>
            )}
          </div>

          {/* Case Studies Grid */}
          <ScrollArea className="h-[400px] pr-4">
            {isLoading ? (
              <div className="flex justify-center items-center h-full">
                <div className="text-gray-500">Loading case studies...</div>
              </div>
            ) : filteredCaseStudies.length === 0 ? (
              <div className="flex justify-center items-center h-full">
                <div className="text-gray-500">No case studies found</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCaseStudies.map(caseStudy => (
                  <Card 
                    key={caseStudy.id} 
                    className={`cursor-pointer transition-all ${
                      localSelectedIds.includes(caseStudy.id) 
                        ? 'ring-2 ring-[#FFC72C] bg-[#FFC72C]/5' 
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => handleToggleSelection(caseStudy.id)}
                    data-testid={`card-case-study-${caseStudy.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          checked={localSelectedIds.includes(caseStudy.id)}
                          onCheckedChange={() => handleToggleSelection(caseStudy.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1"
                          data-testid={`checkbox-case-study-${caseStudy.id}`}
                        />
                        
                        <div className="flex-1 space-y-2">
                          {/* Thumbnail and Title */}
                          <div className="flex items-start space-x-3">
                            {caseStudy.imageUrl ? (
                              <img
                                src={caseStudy.imageUrl}
                                alt={caseStudy.title}
                                className="w-20 h-20 object-cover rounded"
                              />
                            ) : (
                              <div className="w-20 h-20 bg-gray-200 rounded flex items-center justify-center">
                                {caseStudy.contentType === "video" ? (
                                  <Video className="h-8 w-8 text-gray-400" />
                                ) : (
                                  <FileText className="h-8 w-8 text-gray-400" />
                                )}
                              </div>
                            )}
                            
                            <div className="flex-1">
                              <h4 className="font-semibold text-sm line-clamp-2">{caseStudy.title}</h4>
                              {caseStudy.company && (
                                <p className="text-xs text-gray-500 mt-1">{caseStudy.company}</p>
                              )}
                            </div>
                          </div>

                          {/* Description */}
                          <p className="text-xs text-gray-600 line-clamp-2">
                            {caseStudy.description}
                          </p>

                          {/* Badges */}
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="secondary" className="text-xs">
                              {caseStudy.industry}
                            </Badge>
                            <Badge 
                              variant="outline" 
                              className="text-xs"
                            >
                              {caseStudy.contentType === "video" ? (
                                <><Video className="h-3 w-3 mr-1" /> Video</>
                              ) : (
                                <><FileText className="h-3 w-3 mr-1" /> Document</>
                              )}
                            </Badge>
                            {localSelectedIds.includes(caseStudy.id) && (
                              <CheckCircle className="h-4 w-4 text-[#FFC72C] ml-auto" />
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              className="bg-[#FFC72C] hover:bg-[#FFD700] text-black"
              onClick={handleApplySelection}
              disabled={localSelectedIds.length === 0}
              data-testid="button-apply-selection"
            >
              Apply Selection ({localSelectedIds.length})
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}