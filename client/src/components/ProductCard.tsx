import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Download, ShoppingCart } from "lucide-react";
import { AddToCartModal } from "@/components/AddToCartModal";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onViewDetails?: (product: Product) => void;
  onRequestQuote?: (product: Product) => void;
}

export function ProductCard({ product, onViewDetails, onRequestQuote }: ProductCardProps) {
  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails(product);
    }
  };

  const handleDownloadSpec = () => {
    if (product.technicalSheetUrl) {
      window.open(product.technicalSheetUrl, '_blank');
    }
  };

  const handleRequestQuote = () => {
    if (onRequestQuote) {
      onRequestQuote(product);
    }
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:scale-105" data-testid={`product-card-${product.id}`}>
      <CardHeader className="pb-3">
        {product.imageUrl && (
          <div className="aspect-video rounded-lg overflow-hidden mb-3">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-contain bg-gray-50 group-hover:scale-110 transition-transform duration-300"
              data-testid={`product-image-${product.id}`}
            />
          </div>
        )}
        <div className="flex items-start justify-between">
          <h3 className="font-bold text-black text-lg leading-tight" data-testid={`product-name-${product.id}`}>
            {product.name}
          </h3>
          {product.impactRating && product.impactRating > 0 && (
            <Badge className="bg-yellow-400 text-black hover:bg-yellow-500 ml-2 shrink-0">
              {product.impactRating.toLocaleString()}J
            </Badge>
          )}
        </div>
        <div className="flex gap-2 flex-wrap mt-2">
          <Badge variant="outline" className="text-xs">
            {product.category}
          </Badge>
          {product.heightMax && (
            <Badge className="bg-blue-500 text-white text-xs">
              Height: {product.heightMax}mm
            </Badge>
          )}
          {product.subcategory && (
            <Badge variant="outline" className="text-xs">
              {product.subcategory}
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <p className="text-gray-600 text-sm mb-4 line-clamp-3" data-testid={`product-description-${product.id}`}>
          {product.description}
        </p>

        {product.features && Array.isArray(product.features) && product.features.length > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-sm mb-2">Key Features:</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              {((product.features as any[]).slice(0, 3) as string[]).map((feature, index) => (
                <li key={index} className="flex items-center">
                  <span className="w-1 h-1 bg-yellow-400 rounded-full mr-2"></span>
                  <span>{String(feature)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {product.applications && Array.isArray(product.applications) && product.applications.length > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-sm mb-2">Applications:</h4>
            <div className="flex flex-wrap gap-1">
              {((product.applications as any[]).slice(0, 3) as string[]).map((application, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {String(application)}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3 pt-4 border-t">
          {product.price && Number(product.price) > 0 ? (
            <div className="text-center">
              <span className="text-yellow-600 font-bold text-lg" data-testid={`product-price-${product.id}`}>
                {product.currency || 'AED'} {Number(product.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                {product.category === 'column-protection' || product.category === 'wall-guards' ? '/unit' : '/m'}
              </span>
            </div>
          ) : (
            <div className="text-sm text-gray-500 text-center">Contact for pricing</div>
          )}
          
          <div className="flex gap-2">
            <Button
              onClick={handleRequestQuote}
              className="bg-yellow-400 hover:bg-yellow-500 text-black flex-1"
              size="sm"
              data-testid={`button-request-quote-${product.id}`}
            >
              Quote
            </Button>
            <Button
              onClick={handleViewDetails}
              className="bg-black text-white hover:bg-gray-800 flex-1"
              size="sm"
              data-testid={`button-view-details-${product.id}`}
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Details
            </Button>
          </div>
          
          <AddToCartModal product={product as any}>
            <Button
              className="w-full bg-green-600 hover:bg-green-700 text-white"
              size="sm"
              data-testid={`button-add-to-cart-${product.id}`}
            >
              <ShoppingCart className="h-3 w-3 mr-1" />
              Add to Cart
            </Button>
          </AddToCartModal>
          
          {product.technicalSheetUrl && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadSpec}
              className="w-full hover:bg-yellow-50"
              data-testid={`button-download-spec-${product.id}`}
            >
              <Download className="h-3 w-3 mr-1" />
              Technical Sheet
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
