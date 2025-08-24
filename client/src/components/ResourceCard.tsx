import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, File, FileText, Image, Archive, ExternalLink } from "lucide-react";
import type { Resource } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";

interface Product {
  name: string;
  imageUrl?: string;
}

interface ResourceCardProps {
  resource: Resource;
  onDownload?: (resource: Resource) => void;
}

// Function to map resource names to product names for image lookup
const getProductNameFromResource = (resourceTitle: string): string => {
  // Clean the resource title to match product naming
  let productName = resourceTitle
    .replace(/Benefits Sheet|Installation Instructions|Installation Video|Specification Sheet/g, '')
    .replace(/GuardRail|Guardrail/g, 'Barrier')
    .replace(/Guard/g, 'Barrier')
    .replace(/Cold Storage/g, '')
    .replace(/Parking Lot/g, '')
    .replace(/Ground Level|Ground/g, '')
    .replace(/Heavy Duty/g, '')
    .replace(/Plus/g, '+')
    .replace(/\s+/g, ' ')
    .trim();

  // Handle specific mappings
  if (productName.includes('iFlex Pedestrian')) return 'iFlex Pedestrian 3 Rail';
  if (productName.includes('eFlex Pedestrian')) return 'eFlex Pedestrian 3 Rail';
  if (productName.includes('RackGuard')) return 'RackGuard Rack Leg Protector';
  if (productName.includes('RackEnd')) return 'iFlex Single Rackend Barrier';
  if (productName.includes('FlexiShield Column')) return 'FlexiShield Column Guard';
  if (productName.includes('FlexiShield Corner')) return 'flexishield corner guard - FlexiShield Corner Guard -Yellow';
  
  return productName;
};

export function ResourceCard({ resource, onDownload }: ResourceCardProps) {
  const handleViewDocument = async () => {
    if (onDownload) {
      onDownload(resource);
    }
    
    // Open the document in a new tab/window for viewing
    if (resource.fileUrl) {
      window.open(resource.fileUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const getFileIcon = (fileType: string) => {
    const type = fileType?.toLowerCase() || '';
    if (type.includes('pdf')) return FileText;
    if (type.includes('doc') || type.includes('docx')) return FileText;
    if (type.includes('xls') || type.includes('xlsx')) return File;
    if (type.includes('ppt') || type.includes('pptx')) return File;
    if (type.includes('zip') || type.includes('rar')) return Archive;
    if (type.includes('jpg') || type.includes('png') || type.includes('gif')) return Image;
    return File;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'installation-guides': 'bg-blue-100 text-blue-800',
      'certificates': 'bg-green-100 text-green-800',
      'safety-templates': 'bg-purple-100 text-purple-800',
      'technical-specs': 'bg-orange-100 text-orange-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Fetch products to get image URLs
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    queryFn: async () => {
      const res = await fetch('/api/products', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json();
    },
  });

  // Find matching product image
  const productName = getProductNameFromResource(resource.title);
  const matchingProduct = products.find(p => 
    p.name.toLowerCase().includes(productName.toLowerCase()) ||
    productName.toLowerCase().includes(p.name.toLowerCase())
  );
  
  const FileIcon = getFileIcon(resource.fileType || '');

  return (
    <Card className="group hover:shadow-lg transition-all duration-300" data-testid={`resource-card-${resource.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between mb-2">
          <Badge className={getCategoryColor(resource.category)}>
            {resource.category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </Badge>
          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
            <Download className="h-3 w-3 mr-1" />
            {resource.downloadCount || 0}
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <div className="flex flex-col items-center gap-2 shrink-0">
            {matchingProduct?.imageUrl ? (
              <div className="relative">
                <img 
                  src={matchingProduct.imageUrl} 
                  alt={productName}
                  className="w-16 h-12 object-contain rounded-lg border border-gray-200 bg-white"
                />
                <div className="absolute -bottom-1 -right-1 p-1 bg-gray-100 rounded-full">
                  <FileIcon className="h-3 w-3 text-gray-600 dark:text-gray-400" />
                </div>
              </div>
            ) : (
              <div className="p-3 bg-gray-100 rounded-lg">
                <FileIcon className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight mb-1" data-testid={`resource-title-${resource.id}`}>
              {resource.title}
            </h3>
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="uppercase">{resource.fileType}</span>
              {resource.fileSize && (
                <>
                  <span>•</span>
                  <span>{formatFileSize(resource.fileSize)}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {resource.description && (
          <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3" data-testid={`resource-description-${resource.id}`}>
            {resource.description}
          </p>
        )}

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Added {new Date(resource.createdAt || new Date()).toLocaleDateString()}
          </div>
          
          <Button
            onClick={handleViewDocument}
            className="bg-yellow-400 text-black hover:bg-yellow-500"
            size="sm"
            data-testid={`button-view-resource-${resource.id}`}
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            View Document
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
