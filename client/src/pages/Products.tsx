import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Package, Zap, ArrowLeft, ExternalLink } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { GroupedProductCard } from "@/components/GroupedProductCard";
import { EnhancedQuoteRequestModal } from "@/components/EnhancedQuoteRequestModal";
import { AddToCartModal } from "@/components/AddToCartModal";
import { useAuth } from "../hooks/useAuth";
import { useCurrency } from "@/contexts/CurrencyContext";
import { ProductCardSkeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft, Download, ShoppingCart, FileText, Truck, Zap, Shield, Info, Camera, Play, ExternalLink } from "lucide-react";
import type { Product } from "@shared/schema";

export default function Products() {
  const params = useParams();
  const productId = params.id;
  const [location] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [tempSearchTerm, setTempSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Check if we're coming from the calculator
  const isFromCalculator = location.includes('?from=calculator');
  
  // Get authenticated user data for quote requests
  const { user } = useAuth();
  const { formatPrice } = useCurrency();

  // If we have a product ID, fetch individual product, otherwise fetch all products
  const { data: products, isLoading, error } = useQuery({
    queryKey: productId ? ["/api/products", productId] : ["/api/products", selectedCategory, searchTerm],
    queryFn: async () => {
      if (productId) {
        const response = await fetch(`/api/products/${productId}`);
        if (!response.ok) throw new Error('Failed to fetch product');
        return response.json();
      } else {
        const params = new URLSearchParams();
        if (selectedCategory !== 'all') params.append('category', selectedCategory);
        if (searchTerm) params.append('search', searchTerm);
        // Don't append 'grouped=false' to let server group variants automatically
        
        const response = await fetch(`/api/products?${params.toString()}`);
        if (!response.ok) throw new Error('Failed to fetch products');
        return response.json();
      }
    },
    enabled: !productId, // Only run this query when not viewing individual product
  });

  const { data: individualProduct, isLoading: isLoadingProduct, error: productError } = useQuery<Product>({
    queryKey: [`/api/products/${productId}`],
    queryFn: async () => {
      const response = await fetch(`/api/products/${productId}`);
      if (!response.ok) throw new Error('Failed to fetch product');
      return response.json();
    },
    enabled: !!productId,
  });

  const categories = [
    { value: "traffic-barriers", label: "Traffic Barriers" },
    { value: "pedestrian-barriers", label: "Pedestrian Barriers" },
    { value: "rack-protection", label: "Rack Protection" },
    { value: "loading-bay-protection", label: "Loading Bay Protection" },
    { value: "overhead-protection", label: "Overhead Protection" },
    { value: "column-protection", label: "Column Protection" },
    { value: "wall-protection", label: "Wall Protection" },
    { value: "fork-protection", label: "Fork Protection" },
    { value: "charging-unit-protection", label: "Charging Unit Protection" },
    { value: "cold-storage", label: "Cold Storage Protection" },
    { value: "bollards", label: "Bollards" },
    { value: "gates", label: "Gates & Access Control" },
  ];


  const handleProductDetails = (product: Product) => {
    window.location.href = `/products/${product.id}`;
  };



  const handleSearch = () => {
    setSearchTerm(tempSearchTerm);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Function to process products with variants from the server
  const groupProducts = (products: Product[]) => {
    // If products already have variant information from the server, use it
    const grouped: { product: Product; variants?: Product[] }[] = [];
    
    // Check if we're getting pre-grouped products from server
    const isPreGrouped = products.some(p => 'hasVariants' in p && 'productVariants' in p);
    
    // First, handle special cases that need manual grouping regardless of server grouping
    const processedIds = new Set<string>();
    
    // Group Vehicle Stops
    const vehicleStops = products.filter(p => 
      ['Car Stop', 'Coach Stop', 'Truck Stop'].includes(p.name)
    );
    if (vehicleStops.length > 0) {
      const mainProduct = {
        ...vehicleStops[0],
        id: 'vehicle-stops-group',
        name: 'Vehicle Stops',
        description: 'Vehicle stopping systems for cars, coaches, and trucks. Prevents over-travel damage in loading and unloading areas.',
        price: String(Math.min(...vehicleStops.map(v => parseFloat(String(v.price || '0')))))
      };
      grouped.push({
        product: mainProduct,
        variants: vehicleStops.sort((a, b) => {
          const order = ['Car Stop', 'Coach Stop', 'Truck Stop'];
          return order.indexOf(a.name) - order.indexOf(b.name);
        })
      });
      vehicleStops.forEach(v => processedIds.add(v.id));
    }
    
    // Group Slide Gates
    const slideGates = products.filter(p => 
      p.name.includes('Slide Gate')
    );
    if (slideGates.length > 0) {
      const mainProduct = {
        ...slideGates[0],
        id: 'slide-gates-group',
        name: 'iFlex Slide Gates',
        description: 'Slide Gate system for controlled vehicle access. Robust sliding gate system for industrial vehicle access control with manual operation.',
        price: String(Math.min(...slideGates.map(v => parseFloat(String(v.price || '0')))))
      };
      grouped.push({
        product: mainProduct,
        variants: slideGates.sort((a, b) => {
          const getWidth = (name: string) => {
            const match = name.match(/(\d+)mm/);
            return match ? parseInt(match[1]) : 0;
          };
          return getWidth(a.name) - getWidth(b.name);
        })
      });
      slideGates.forEach(v => processedIds.add(v.id));
    }
    
    // Now handle remaining products
    if (isPreGrouped) {
      // Use server-provided grouping for remaining products
      products.forEach(product => {
        if (processedIds.has(product.id)) return; // Skip already processed
        
        const serverProduct = product as any;
        if (serverProduct.hasVariants && serverProduct.productVariants && serverProduct.productVariants.length > 1) {
          grouped.push({
            product: {
              ...product,
              // Ensure we have the min/max prices from server
              price: serverProduct.minPrice || product.price
            },
            variants: serverProduct.productVariants
          });
        } else {
          grouped.push({ product });
        }
      });
      
      return grouped;
    }
    
    // Fallback to client-side grouping if needed
    // Helper function to extract base name from product name
    const getBaseName = (name: string): string => {
      // Skip already processed products
      if (['Car Stop', 'Coach Stop', 'Truck Stop'].includes(name)) {
        return 'SKIP'; // These are already grouped above
      }
      if (name.includes('Slide Gate')) {
        return 'SKIP'; // These are already grouped above
      }
      
      // Generic pattern matching for variants (remove size specifications)
      return name
        .replace(/ – \d+.*$/, '') // Remove " – 123 x 456 mm" type suffixes
        .replace(/ \d+mm.*$/, '') // Remove "123mm" type suffixes
        .replace(/ \d+x\d+.*$/, '') // Remove "123x456" type suffixes
        .replace(/ \d+ OD.*$/, '') // Remove "190 OD x 123mm" type suffixes
        .replace(/, (Grey|Yellow|Black).*$/, '') // Remove color specifications
        .trim();
    };

    // Group products by base name
    const productGroups = new Map<string, Product[]>();
    
    for (const product of products) {
      if (processedIds.has(product.id)) continue; // Skip already processed
      
      const baseName = getBaseName(product.name);
      if (baseName === 'SKIP') continue; // Skip vehicle stops and slide gates
      
      if (!productGroups.has(baseName)) {
        productGroups.set(baseName, []);
      }
      productGroups.get(baseName)!.push(product);
    }

    // Process each group
    for (const [baseName, groupProducts] of Array.from(productGroups.entries())) {
      if (groupProducts.length === 1) {
        // Single product - add as-is
        grouped.push({ product: groupProducts[0] });
      } else {
        // Multiple variants - create grouped card
        const sortedVariants = groupProducts.sort((a: Product, b: Product) => {
          // Special sorting for known groups
          if (baseName === 'Vehicle Stops') {
            const order = ['Car Stop', 'Coach Stop', 'Truck Stop'];
            return order.indexOf(a.name) - order.indexOf(b.name);
          }
          if (baseName === 'Slide Gates') {
            const getWidth = (name: string) => {
              const match = name.match(/(\d+)mm/);
              return match ? parseInt(match[1]) : 0;
            };
            return getWidth(a.name) - getWidth(b.name);
          }
          
          // Generic dimension-based sorting (length, width, height, OD)
          const extractDimension = (product: Product): number => {
            const name = product.name;
            
            // Extract numeric dimensions from product name
            // Look for patterns like "1500 mm", "900 x 900", "190 OD", etc.
            const dimensionMatches = [
              name.match(/\u2013\s*(\d{3,4})\s*mm/), // "– 1500 mm" pattern
              name.match(/(\d{3,4})\s*x\s*(\d{3,4})/), // "900 x 900" pattern
              name.match(/(\d{2,3})\s*OD/), // "190 OD" pattern
              name.match(/(\d{3,4})\s*mm/) // "1500mm" pattern
            ];
            
            for (const match of dimensionMatches) {
              if (match) return parseInt(match[1]);
            }
            
            return 9999; // Unknown dimensions go to end
          };
          
          const dimA = extractDimension(a);
          const dimB = extractDimension(b);
          
          if (dimA !== dimB) return dimA - dimB;
          
          // If dimensions are equal, sort by price
          const priceA = parseFloat(String(a.price || '0'));
          const priceB = parseFloat(String(b.price || '0'));
          if (priceA !== priceB) return priceA - priceB;
          
          // Finally, sort by name
          return a.name.localeCompare(b.name);
        });
        
        // Create main product using first variant as base
        const mainProduct = {
          ...sortedVariants[0],
          name: baseName,
          description: groupProducts[0].description || `${baseName} available in multiple configurations.`,
          price: String(Math.min(...groupProducts.map((p: Product) => parseFloat(String(p.price || '0')))))
        };
        
        grouped.push({
          product: mainProduct,
          variants: sortedVariants
        });
      }
    }

    return grouped.sort((a, b) => {
      // Sort by category first, then by name
      const categoryOrder = [
        'traffic-barriers',
        'pedestrian-barriers', 
        'car-park-barriers',
        'rack-protection',
        'column-protection',
        'bollards',
        'gates',
        'wall-protection',
        'vehicle-stops',
        'signage'
      ];
      
      const catA = categoryOrder.indexOf(a.product.category);
      const catB = categoryOrder.indexOf(b.product.category);
      
      if (catA !== catB) {
        return catA - catB;
      }
      
      return a.product.name.localeCompare(b.product.name);
    });
  };

  // Legacy grouping function - keeping for compatibility but simplified
  const legacyGroupProducts = (products: Product[]) => {
    const grouped: { product: Product; variants?: Product[] }[] = [];
    const processedIds = new Set<string>();

    for (const product of products) {
      if (processedIds.has(product.id)) continue;

      // Group Vehicle Stops
      if (['Car Stop', 'Coach Stop', 'Truck Stop'].includes(product.name)) {
        const vehicleStops = products.filter(p => 
          ['Car Stop', 'Coach Stop', 'Truck Stop'].includes(p.name)
        );
        
        if (vehicleStops.length > 0) {
          // Create main product card
          const mainProduct = {
            ...vehicleStops[0],
            id: vehicleStops[0].id, // Use the actual product ID instead of custom group ID
            name: 'Vehicle Stops',
            description: 'Vehicle stopping systems for cars, coaches, and trucks. Prevents over-travel damage in loading and unloading areas.',
            price: String(Math.min(...vehicleStops.map(v => parseFloat(String(v.price || '0')))))
          };
          
          grouped.push({ 
            product: mainProduct, 
            variants: vehicleStops.sort((a, b) => {
              const order = ['Car Stop', 'Coach Stop', 'Truck Stop'];
              return order.indexOf(a.name) - order.indexOf(b.name);
            })
          });
          
          vehicleStops.forEach(vs => processedIds.add(vs.id));
        }
      }
      // Group Slide Gates
      else if (product.name.includes('Slide Gate')) {
        const slideGates = products.filter(p => p.name.includes('Slide Gate'));
        
        if (slideGates.length > 0) {
          // Create main product card
          const mainProduct = {
            ...slideGates[0],
            id: slideGates[0].id, // Use the actual product ID instead of custom group ID
            name: 'Slide Gates',
            description: 'Hydraulic slide gate systems available in 1000mm, 1500mm, and 2000mm widths for vehicle access control.',
            price: String(Math.min(...slideGates.map(g => parseFloat(String(g.price || '0')))))
          };
          
          grouped.push({ 
            product: mainProduct, 
            variants: slideGates.sort((a, b) => {
              const getWidth = (name: string) => {
                const match = name.match(/(\d+)mm/);
                return match ? parseInt(match[1]) : 0;
              };
              return getWidth(a.name) - getWidth(b.name);
            })
          });
          
          slideGates.forEach(sg => processedIds.add(sg.id));
        }
      }
      // Regular product
      else {
        grouped.push({ product });
        processedIds.add(product.id);
      }
    }

    return grouped;
  };

  // If viewing individual product
  if (productId) {
    if (isLoadingProduct) {
      return (
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="text-center py-12">
              <div className="animate-spin h-8 w-8 border-2 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-500">Loading product details...</p>
            </div>
          </div>
        </div>
      );
    }

    if (productError || !individualProduct) {
      return (
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="container mx-auto px-4 max-w-7xl">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-6 text-center">
                <Package className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-black mb-2">Product Not Found</h2>
                <p className="text-gray-600 mb-4">The requested product could not be found.</p>
                <Link href="/products">
                  <Button className="bg-yellow-400 hover:bg-yellow-500 text-black">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Products
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    // Check if this is a grouped product and get all variants
    const getProductVariants = () => {
      if (!products || !products.length) return [];
      
      // Check if this product is part of Vehicle Stops group
      if (['Car Stop', 'Coach Stop', 'Truck Stop'].includes(individualProduct.name)) {
        return products.filter(p => ['Car Stop', 'Coach Stop', 'Truck Stop'].includes(p.name))
          .sort((a, b) => {
            const order = ['Car Stop', 'Coach Stop', 'Truck Stop'];
            return order.indexOf(a.name) - order.indexOf(b.name);
          });
      }
      
      // Check if this product is part of Slide Gates group
      if (individualProduct.name.includes('Slide Gate')) {
        return products.filter(p => p.name.includes('Slide Gate'))
          .sort((a, b) => {
            const getWidth = (name: string) => {
              const match = name.match(/(\d+)mm/);
              return match ? parseInt(match[1]) : 0;
            };
            return getWidth(a.name) - getWidth(b.name);
          });
      }
      
      return [];
    };

    const variants = getProductVariants();
    const isGroupedProduct = variants.length > 1;
    const displayName = isGroupedProduct ? 
      (individualProduct.name.includes('Slide Gate') ? 'Slide Gates' : 
       ['Car Stop', 'Coach Stop', 'Truck Stop'].includes(individualProduct.name) ? 'Vehicle Stops' : 
       individualProduct.name) : 
      individualProduct.name;

    // Enhanced Product Detail View
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Navigation */}
          <div className="flex items-center gap-4 mb-6">
            <Button variant="outline" size="sm" onClick={() => window.history.back()}>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back to Products
            </Button>
            {isFromCalculator && (
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                Recommended by Impact Calculator
              </Badge>
            )}
          </div>

          {/* Hero Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="aspect-square bg-white rounded-lg shadow-md overflow-hidden border">
                {individualProduct.imageUrl ? (
                  <img 
                    src={individualProduct.imageUrl} 
                    alt={individualProduct.name}
                    className="w-full h-full object-contain p-4 hover:scale-105 transition-transform duration-300"
                    data-testid="product-detail-image"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    <Camera className="h-16 w-16 mr-4" />
                    <span className="text-lg">No image available</span>
                  </div>
                )}
              </div>
              
              {/* Media Actions */}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="h-12">
                  <Play className="h-4 w-4 mr-2" />
                  Installation Video
                </Button>
                <Button variant="outline" size="sm" className="h-12">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  3D View
                </Button>
              </div>
            </div>

            {/* Product Information */}
            <div className="space-y-6">
              <div>
                <Badge variant="outline" className="mb-2 bg-yellow-50 text-yellow-800 border-yellow-200">
                  {individualProduct.category?.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Badge>
                <h1 className="text-3xl font-bold text-black mb-4" data-testid="product-title">
                  {displayName}
                </h1>
                <p className="text-gray-600 text-lg mb-6">
                  {individualProduct.description}
                </p>
              </div>

              {/* Key Specifications */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5" />
                    Key Specifications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {individualProduct.specifications?.code && (
                      <div>
                        <p className="text-sm text-gray-500">Product Code</p>
                        <p className="font-semibold">{individualProduct.specifications.code}</p>
                      </div>
                    )}
                    {individualProduct.specifications?.height_mm && (
                      <div>
                        <p className="text-sm text-gray-500">Height</p>
                        <p className="font-semibold">{individualProduct.specifications.height_mm}mm</p>
                      </div>
                    )}
                    {individualProduct.specifications?.length_mm && (
                      <div>
                        <p className="text-sm text-gray-500">Length</p>
                        <p className="font-semibold">{individualProduct.specifications.length_mm}mm</p>
                      </div>
                    )}
                    {individualProduct.impactRating && (
                      <div>
                        <p className="text-sm text-gray-500">Impact Rating</p>
                        <p className="font-semibold flex items-center gap-1">
                          <Zap className="h-4 w-4 text-yellow-500" />
                          {individualProduct.impactRating}J
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Pricing & Actions */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Price</p>
                      <p className="text-3xl font-bold text-green-600">
                        {(() => {
                          if (isGroupedProduct && variants.length > 1) {
                            const prices = variants.map(v => parseFloat(String(v.price || '0'))).filter(p => p > 0).sort((a, b) => a - b);
                            if (prices.length === 0) return 'Contact for pricing';
                            if (prices.length === 1) return formatPrice(prices[0]);
                            return `${formatPrice(prices[0])} - ${formatPrice(prices[prices.length - 1])}`;
                          }
                          return individualProduct.price ? formatPrice(parseFloat(String(individualProduct.price))) : 'Contact for pricing';
                        })()
                        }
                      </p>
                      {individualProduct.specifications?.pricing_type === 'per_item' && (
                        <p className="text-sm text-gray-500">per item</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button size="lg" className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-black" data-testid="add-to-cart">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Add to Cart
                    </Button>
                    <Button variant="outline" size="lg" className="flex-1" data-testid="request-quote">
                      <FileText className="h-4 w-4 mr-2" />
                      Request Quote
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Links */}
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" className="h-8">
                  <Download className="h-3 w-3 mr-2" />
                  Technical Sheet
                </Button>
                <Button variant="ghost" size="sm" className="h-8">
                  <FileText className="h-3 w-3 mr-2" />
                  Installation Guide
                </Button>
                <Button variant="ghost" size="sm" className="h-8">
                  <Shield className="h-3 w-3 mr-2" />
                  Certifications
                </Button>
              </div>
            </div>
          </div>

          {/* Detailed Information Tabs */}
          <Tabs defaultValue="specifications" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="specifications">Specifications</TabsTrigger>
              <TabsTrigger value="compatibility">Vehicle Compatibility</TabsTrigger>
              <TabsTrigger value="resources">Resources</TabsTrigger>
              <TabsTrigger value="applications">Applications</TabsTrigger>
            </TabsList>
            
            <TabsContent value="specifications" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Complete Technical Specifications</CardTitle>
                  <CardDescription>
                    Detailed product specifications and performance data
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {individualProduct.specifications && typeof individualProduct.specifications === 'object' && 
                      Object.entries(individualProduct.specifications as Record<string, any>)
                        .filter(([key, value]) => value !== null && value !== undefined && String(value).trim() !== '')
                        .map(([key, value]) => (
                          <div key={key} className="border-l-4 border-yellow-400 pl-4">
                            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).replace(/_/g, ' ')}
                            </p>
                            <p className="text-lg font-semibold text-black">
                              {Array.isArray(value) ? value.join(', ') : String(value)}
                            </p>
                          </div>
                        ))
                    }
                  </div>
                  
                  {/* PAS 13 Certification Badge */}
                  <Separator className="my-6" />
                  <div className="flex items-center justify-center p-4 bg-green-50 rounded-lg">
                    <Shield className="h-8 w-8 text-green-600 mr-3" />
                    <div className="text-center">
                      <p className="font-bold text-green-800">PAS 13 Certified</p>
                      <p className="text-sm text-green-600">Independently tested by TÜV Nord</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="compatibility" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Vehicle Compatibility Matrix
                  </CardTitle>
                  <CardDescription>
                    Recommended vehicle types and safety margins for this product
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {/* Placeholder vehicle compatibility - would be populated from API */}
                      {[
                        { type: 'Forklift Trucks', rating: 'optimal', margin: '15%' },
                        { type: 'Pedestrian Trucks', rating: 'suitable', margin: '25%' },
                        { type: 'Manual Pallet Trucks', rating: 'suitable', margin: '30%' },
                        { type: 'Delivery Vehicles', rating: 'acceptable', margin: '20%' }
                      ].map((vehicle, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-medium">{vehicle.type}</p>
                            <Badge 
                              variant={vehicle.rating === 'optimal' ? 'default' : vehicle.rating === 'suitable' ? 'secondary' : 'outline'}
                              className={vehicle.rating === 'optimal' ? 'bg-green-500' : vehicle.rating === 'suitable' ? 'bg-yellow-500' : 'bg-orange-500'}
                            >
                              {vehicle.rating}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">Safety margin: {vehicle.margin}</p>
                        </div>
                      ))}
                    </div>
                    
                    <Button className="w-full mt-4" variant="outline">
                      Open Impact Calculator for This Product
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="resources" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Technical Resources & Downloads</CardTitle>
                  <CardDescription>
                    Access comprehensive technical documentation and resources
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold text-lg">Documentation</h4>
                      {[
                        { name: 'Technical Data Sheet', type: 'PDF', size: '1.2 MB' },
                        { name: 'Installation Guide', type: 'PDF', size: '2.8 MB' },
                        { name: 'Maintenance Manual', type: 'PDF', size: '1.5 MB' },
                        { name: 'Certification Documents', type: 'PDF', size: '3.2 MB' }
                      ].map((doc, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-red-500" />
                            <div>
                              <p className="font-medium">{doc.name}</p>
                              <p className="text-sm text-gray-500">{doc.type} • {doc.size}</p>
                            </div>
                          </div>
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="font-semibold text-lg">CAD Files & Models</h4>
                      {[
                        { name: 'AutoCAD Drawing', type: 'DWG', size: '450 KB' },
                        { name: 'Revit Family', type: 'RFA', size: '2.1 MB' },
                        { name: '3D Model', type: 'STEP', size: '1.8 MB' },
                        { name: 'SketchUp Model', type: 'SKP', size: '920 KB' }
                      ].map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-blue-500" />
                            <div>
                              <p className="font-medium">{file.name}</p>
                              <p className="text-sm text-gray-500">{file.type} • {file.size}</p>
                            </div>
                          </div>
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="applications" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Real-World Applications</CardTitle>
                  <CardDescription>
                    See how this product is used across different industries
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                      { industry: 'Warehousing', description: 'Protecting loading bay areas and vehicle paths', image: '/placeholder-warehouse.jpg' },
                      { industry: 'Manufacturing', description: 'Safeguarding production lines and equipment', image: '/placeholder-factory.jpg' },
                      { industry: 'Retail', description: 'Securing customer areas and delivery zones', image: '/placeholder-retail.jpg' }
                    ].map((app, index) => (
                      <div key={index} className="border rounded-lg overflow-hidden">
                        <div className="aspect-video bg-gray-100 flex items-center justify-center">
                          <Camera className="h-8 w-8 text-gray-400" />
                        </div>
                        <div className="p-4">
                          <h5 className="font-semibold mb-2">{app.industry}</h5>
                          <p className="text-sm text-gray-600">{app.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
                  Back to Calculator
                </Button>
              </Link>
            ) : (
              <Link href="/products">
                <Button variant="outline" className="mb-4">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Products
                </Button>
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
            {/* Product Image */}
            <div className="space-y-4">
              <Card>
                <CardContent className="p-3 sm:p-6">
                  <img
                    src={individualProduct.imageUrl || ''}
                    alt={individualProduct.name}
                    className="w-full h-48 sm:h-64 md:h-80 lg:h-96 object-contain rounded-lg bg-gray-50"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Product Information */}
            <div className="space-y-4 sm:space-y-6">
              <div>
                <Badge className="bg-yellow-400 text-black mb-2 text-xs sm:text-sm">{individualProduct.category.replace('-', ' ').toUpperCase()}</Badge>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-black mb-3 sm:mb-4">{displayName}</h1>
                <p className="text-gray-600 text-sm sm:text-base lg:text-lg mb-4 sm:mb-6">{individualProduct.description}</p>
              </div>

              {/* Specifications */}
              <Card>
                <CardHeader>
                  <CardTitle>Specifications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="font-semibold">Height (Impact Zone):</p>
                      <p className="text-blue-600 font-bold">
                        {individualProduct.heightMax 
                          ? `${individualProduct.heightMax}mm`
                          : 'Not specified'
                        }
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold">Impact Rating:</p>
                      <p className="text-yellow-600 font-bold">{individualProduct.impactRating?.toLocaleString()}J</p>
                    </div>
                    <div>
                      <p className="font-semibold">Price:</p>
                      <p className="text-green-600 font-bold">
                        {(() => {
                          // Handle price display for variants
                          if (isGroupedProduct && variants.length > 1) {
                            const prices = variants
                              .map(v => parseFloat(String(v.price || '0')))
                              .filter(p => p > 0)
                              .sort((a, b) => a - b);
                            
                            if (prices.length === 0) return 'Contact for pricing';
                            if (prices.length === 1) return formatPrice(prices[0]);
                            return `${formatPrice(prices[0])} - ${formatPrice(prices[prices.length - 1])}`;
                          }
                          
                          return individualProduct.price ? formatPrice(parseFloat(String(individualProduct.price))) : 'Contact for pricing';
                        })()}
                      </p>
                    </div>
                    {individualProduct.specifications && typeof individualProduct.specifications === 'object' && Object.entries(individualProduct.specifications as Record<string, any>)
                      .filter(([key, value]) => !['minPrice', 'maxPrice', 'min_price', 'max_price'].includes(key.toLowerCase()) && value !== null && value !== undefined && String(value).trim() !== '')
                      .map(([key, value]) => (
                      <div key={key}>
                        <p className="font-semibold">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</p>
                        <p>{Array.isArray(value) ? value.join(', ') : String(value)}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Available Variants */}
              {isGroupedProduct && variants.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Available Variants</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-3">
                      {variants.map((variant, index) => (
                        <div key={variant.id} className="p-3 border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors touch-manipulation">
                          <div className="flex justify-between items-start">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-sm text-black truncate">{variant.name}</h4>
                              {variant.price && (
                                <p className="text-yellow-600 font-bold text-sm mt-1">
                                  {formatPrice(parseFloat(String(variant.price)))}
                                </p>
                              )}
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => window.location.href = `/products/${variant.id}`}
                              className="ml-2 text-xs flex-shrink-0"
                            >
                              View
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Features */}
              {individualProduct.features && Array.isArray(individualProduct.features) && (
                <Card>
                  <CardHeader>
                    <CardTitle>Key Features</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {(individualProduct.features as string[]).map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                          {String(feature)}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 sticky bottom-0 bg-gray-50 p-2 sm:p-0 -mx-2 sm:mx-0 sm:bg-transparent sm:relative">
                <AddToCartModal product={individualProduct as any}>
                  <Button 
                    className="bg-green-600 hover:bg-green-700 text-white flex-1 w-full sm:w-auto touch-manipulation h-12 sm:h-10"
                    data-testid="add-to-cart-button"
                  >
                    Add to Cart
                  </Button>
                </AddToCartModal>

                {individualProduct.technicalSheetUrl && (
                  <Button variant="outline" onClick={() => window.open(individualProduct.technicalSheetUrl!, '_blank')} className="w-full sm:w-auto h-12 sm:h-10 touch-manipulation">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Technical Sheet
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <Package className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-black mb-2">Error Loading Products</h2>
              <p className="text-gray-600">
                Unable to load the product catalog. Please try again later.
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
          <h1 className="text-2xl sm:text-3xl font-bold text-black mb-2 sm:mb-3" data-testid="products-title">
            A-SAFE Product Catalog
          </h1>
          <p className="text-gray-600 text-sm sm:text-base lg:text-lg max-w-3xl mx-auto px-2">
            Explore our complete range of industrial safety solutions. All products are PAS 13 certified and independently tested by TÜV Nord.
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-4 sm:mb-6">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Filter className="h-4 w-4 sm:h-5 sm:w-5" />
              Filter Products
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search products..."
                  value={tempSearchTerm}
                  onChange={(e) => setTempSearchTerm(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="pl-10 focus:ring-yellow-400 focus:border-yellow-400"
                  data-testid="search-products"
                />
              </div>

              <Button
                onClick={handleSearch}
                className="bg-yellow-400 hover:bg-yellow-500 text-black w-full sm:w-auto"
                data-testid="search-button"
              >
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger data-testid="filter-category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>


              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setTempSearchTerm("");
                  setSelectedCategory("all");
                }}
                data-testid="clear-filters"
                className="w-full sm:w-auto"
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>



        {/* Products Grid with Skeleton Loading */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products && Array.isArray(products) && products.length > 0 ? (
          <>
            {(() => {
              const groupedProducts = groupProducts(products);
              return (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                      <h2 className="text-lg sm:text-xl font-bold text-black">
                        Products ({groupedProducts.length})
                      </h2>
                      {(searchTerm || selectedCategory) && (
                        <div className="flex flex-wrap gap-2">
                          {searchTerm && (
                            <Badge variant="secondary" className="text-xs">
                              Search: "{searchTerm}"
                            </Badge>
                          )}
                          {selectedCategory && (
                            <Badge variant="secondary" className="text-xs">
                              Category: {categories.find(c => c.value === selectedCategory)?.label}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 auto-rows-fr" data-testid="products-grid">
                    {groupedProducts.map((item, index) => {
                      // For products with variants from server, ensure proper data structure
                      const productData = item.product as any;
                      const hasServerVariants = productData.hasVariants && productData.productVariants;
                      
                      return (
                        <div key={item.product.id} className="min-w-0">
                          <GroupedProductCard
                            product={item.product}
                            variants={hasServerVariants ? productData.productVariants : item.variants}
                            onViewDetails={handleProductDetails}
                          />
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-black mb-2">No Products Found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedCategory
                  ? "No products match your current filters. Try adjusting your search criteria."
                  : "No products are currently available. Please check back later."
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
                  Clear All Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* PAS 13 Information */}
        <Card className="mt-6 sm:mt-8 bg-card dark:bg-card text-card-foreground">
          <CardContent className="p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-bold mb-4 text-yellow-400">PAS 13 Certified Products</h3>
                <p className="mb-4">
                  All A-SAFE products are tested to the rigorous standards of BSI PAS 13, the global code of practice for testing the impact resilience of workplace safety barriers.
                </p>
                <p className="text-sm text-gray-300">
                  Independent certification by TÜV Nord ensures you can trust the performance ratings when it matters most.
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-4 text-yellow-400">Key Benefits:</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                    Scientifically tested impact ratings
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                    No maintenance required - won't rust or fade
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                    Memaplex™ material bounces back after impact
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                    Trusted by global industry leaders
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Order Form Request Modal */}
      {selectedProduct && (
        <EnhancedQuoteRequestModal
          isOpen={quoteModalOpen}
          onClose={() => setQuoteModalOpen(false)}
          product={selectedProduct}
          user={user as any}
        />
      )}
    </div>
  );
}
