import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Building } from "lucide-react";
import type { CaseStudy } from "@shared/schema";

interface CaseStudyCardProps {
  caseStudy: CaseStudy;
  onDownload?: (caseStudy: CaseStudy) => void;
}

export function CaseStudyCard({ caseStudy, onDownload }: CaseStudyCardProps) {
  const handleDownload = () => {
    if (onDownload) {
      onDownload(caseStudy);
    }
  };

  const getIndustryColor = (industry: string) => {
    const colors: Record<string, string> = {
      automotive: "bg-red-100 text-red-800",
      "food-drink": "bg-orange-100 text-orange-800",
      "warehousing-distribution": "bg-green-100 text-green-800",
      manufacturing: "bg-blue-100 text-blue-800",
      airports: "bg-indigo-100 text-indigo-800",
      "parking-lot": "bg-purple-100 text-purple-800",
    };
    return colors[industry.toLowerCase()] || "bg-gray-100 text-gray-800";
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300" data-testid={`case-study-card-${caseStudy.id}`}>
      <CardHeader className="pb-3">
        {caseStudy.imageUrl && (
          <div className="aspect-video rounded-lg overflow-hidden mb-3">
            <img
              src={caseStudy.imageUrl}
              alt={caseStudy.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              data-testid={`case-study-image-${caseStudy.id}`}
              onError={(e) => {
                console.error('Failed to load image:', caseStudy.imageUrl);
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}
        
        <div className="flex items-start justify-between mb-2">
          <Badge className={getIndustryColor(caseStudy.industry)}>
            {caseStudy.industry}
          </Badge>
        </div>
        
        <h3 className="font-bold text-black text-lg leading-tight" data-testid={`case-study-title-${caseStudy.id}`}>
          {caseStudy.title}
        </h3>
        
        {caseStudy.company && (
          <div className="flex items-center text-sm text-gray-600 mt-1">
            <Building className="h-4 w-4 mr-1" />
            {caseStudy.company}
          </div>
        )}
      </CardHeader>
      
      <CardContent className="pt-0">
        <p className="text-gray-600 text-sm mb-4 line-clamp-3" data-testid={`case-study-description-${caseStudy.id}`}>
          {caseStudy.description}
        </p>

        {caseStudy.challenge && (
          <div className="mb-3">
            <h4 className="font-semibold text-sm text-gray-800 mb-1">Challenge:</h4>
            <p className="text-xs text-gray-600 line-clamp-2">{caseStudy.challenge}</p>
          </div>
        )}

        {caseStudy.solution && (
          <div className="mb-3">
            <h4 className="font-semibold text-sm text-gray-800 mb-1">Solution:</h4>
            <p className="text-xs text-gray-600 line-clamp-2">{caseStudy.solution}</p>
          </div>
        )}

        {caseStudy.outcomes && Array.isArray(caseStudy.outcomes) && caseStudy.outcomes.length > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-sm text-gray-800 mb-2">Key Outcomes:</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              {caseStudy.outcomes.slice(0, 2).map((outcome, index) => (
                <li key={index} className="flex items-center">
                  <span className="w-1 h-1 bg-green-500 rounded-full mr-2"></span>
                  <span>{typeof outcome === 'string' ? outcome : String(outcome)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-xs text-gray-500">
            {caseStudy.createdAt ? new Date(caseStudy.createdAt).toLocaleDateString() : ''}
          </div>
          
          {caseStudy.pdfUrl && (
            <Button
              onClick={handleDownload}
              variant="outline"
              size="sm"
              className="hover:bg-yellow-50"
              data-testid={`button-download-case-study-${caseStudy.id}`}
            >
              <Download className="h-3 w-3 mr-1" />
              Download PDF
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
