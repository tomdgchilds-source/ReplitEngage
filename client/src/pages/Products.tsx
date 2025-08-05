import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Package, Zap, ArrowLeft, ExternalLink } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useAuth } from "../hooks/useAuth";
import type { Product } from "@shared/schema";

export default function Products() {
  const params = useParams();
  const productId = params.id;
  const [searchTerm, setSearchTerm] = useState("");
  const [tempSearchTerm, setTempSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  
  // Get authenticated user data for quote requests
  const { user } = useAuth();

  // If we have a product ID, fetch individual product, otherwise fetch all products
  const { data: products, isLoading, error } = useQuery({
    queryKey: productId ? ["/api/products", productId] : ["/api/products", selectedCategory, selectedIndustry, searchTerm],
    queryFn: async () => {
      if (productId) {
        const response = await fetch(`/api/products/${productId}`);
        if (!response.ok) throw new Error('Failed to fetch product');
        return response.json();
      } else {
        const params = new URLSearchParams();
        if (selectedCategory !== 'all') params.append('category', selectedCategory);
        if (selectedIndustry !== 'all') params.append('industry', selectedIndustry);
        if (searchTerm) params.append('search', searchTerm);
        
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
    { value: "pedestrian-guardrails", label: "Pedestrian Guardrails" },
    { value: "pedestrian-barriers", label: "Pedestrian Barriers" },
    { value: "traffic-guardrails", label: "Traffic Guardrails" },
    { value: "column-protection", label: "Column Protection" },
    { value: "kerb-guardrails", label: "Kerb Guardrails" },
    { value: "gates", label: "Gates & Access Control" },
    { value: "bollards", label: "Bollards" },
    { value: "wall-guards", label: "Wall Guards" },
    { value: "rack-protection", label: "Rack Protection" },
  ];

  const industries = [
    { value: "warehousing", label: "Warehousing & Distribution" },
    { value: "manufacturing", label: "Manufacturing" },
    { value: "automotive", label: "Automotive" },
    { value: "airports", label: "Airports" },
    { value: "chemical", label: "Chemical & Power" },
    { value: "food-beverage", label: "Food & Beverage" },
    { value: "cold storage", label: "Cold Storage" },
    { value: "parking", label: "Parking Lots" },
  ];

  const handleProductDetails = (product: Product) => {
    window.location.href = `/products/${product.id}`;
  };

  const handleRequestQuote = (product: Product) => {
    const supportEmail = "support@asafe.ae";
    const subject = `Quote Request: ${product.name} - A-SAFE Product Inquiry`;
    
    // Extract user information from authenticated user
    const userFirstName = user?.firstName || '[First Name]';
    const userLastName = user?.lastName || '[Last Name]';
    const userEmail = user?.email || '[Email Address]';
    const userFullName = `${userFirstName} ${userLastName}`.trim();
    
    const emailBody = `Dear A-SAFE Sales Team,

I am interested in requesting a quote for the following product:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PRODUCT DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Product Name: ${product.name}
Product ID: ${product.id}
Category: ${product.category.replace('-', ' ').toUpperCase()}
${product.subcategory ? `Subcategory: ${product.subcategory.replace('-', ' ').toUpperCase()}` : ''}

Impact Rating: ${product.impactRating.toLocaleString()}J
Listed Price: ${product.currency} ${product.price}

${product.specifications ? `
SPECIFICATIONS:
${Object.entries(product.specifications).map(([key, value]) => 
  `• ${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: ${value}`
).join('\n')}` : ''}

${product.features && product.features.length > 0 ? `
KEY FEATURES:
${product.features.map(feature => `• ${feature}`).join('\n')}` : ''}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PROJECT REQUIREMENTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Quantity Required: [Please specify]
Project Location: [Please specify]
Installation Timeline: [Please specify]
Specific Application: [Please describe your safety requirements]

Additional Requirements or Questions:
[Please add any specific questions or requirements here]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONTACT INFORMATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Contact Person: ${userFullName}
Email: ${userEmail}
Company: ${user?.company || '[Your Company Name]'}
Phone: [Your Phone Number]
Preferred Contact Method: [Email/Phone]

I would appreciate receiving:
☐ Detailed quotation with pricing tiers
☐ Technical specifications and installation guide
☐ Case studies for similar applications
☐ Site visit for assessment (if applicable)
☐ Training information for installation team

Thank you for your time and I look forward to hearing from you soon.

Best regards,
${userFullName}

────────────────────────────────────────────────────────
This inquiry was generated from A-SAFE ENGAGE Customer Portal
Customer ID: ${user?.id || 'N/A'}
Product Link: ${window.location.origin}/products/${product.id}
Inquiry Date: ${new Date().toLocaleDateString('en-GB', { 
  weekday: 'long', 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
})}`;

    const mailtoUrl = `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailtoUrl;
  };

  const handleSearch = () => {
    setSearchTerm(tempSearchTerm);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // If viewing individual product
  if (productId) {
    if (isLoadingProduct) {
      return (
        <div className="min-h-screen bg-gray-50 py-8">
          <div className="container mx-auto px-4">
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
          <div className="container mx-auto px-4">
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

    // Individual Product Detail View
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <Link href="/products">
              <Button variant="outline" className="mb-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Products
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Product Image */}
            <div className="space-y-4">
              <Card>
                <CardContent className="p-6">
                  <img
                    src={individualProduct.imageUrl}
                    alt={individualProduct.name}
                    className="w-full h-96 object-cover rounded-lg"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Product Information */}
            <div className="space-y-6">
              <div>
                <Badge className="bg-yellow-400 text-black mb-2">{individualProduct.category.replace('-', ' ').toUpperCase()}</Badge>
                <h1 className="text-3xl font-bold text-black mb-4">{individualProduct.name}</h1>
                <p className="text-gray-600 text-lg mb-6">{individualProduct.description}</p>
              </div>

              {/* Specifications */}
              <Card>
                <CardHeader>
                  <CardTitle>Specifications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-semibold">Impact Rating:</p>
                      <p className="text-yellow-600 font-bold">{individualProduct.impactRating.toLocaleString()}J</p>
                    </div>
                    <div>
                      <p className="font-semibold">Price:</p>
                      <p className="text-green-600 font-bold">{individualProduct.currency} {individualProduct.price}</p>
                    </div>
                    {individualProduct.specifications && Object.entries(individualProduct.specifications).map(([key, value]) => (
                      <div key={key}>
                        <p className="font-semibold">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</p>
                        <p>{value}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Features */}
              {individualProduct.features && (
                <Card>
                  <CardHeader>
                    <CardTitle>Key Features</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {individualProduct.features.map((feature, index) => (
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
              <div className="flex gap-4">
                <Button 
                  className="bg-yellow-400 hover:bg-yellow-500 text-black flex-1"
                  onClick={() => handleRequestQuote(individualProduct)}
                  data-testid="request-quote-button"
                >
                  Request Quote
                </Button>
                {individualProduct.technicalSheetUrl && (
                  <Button variant="outline" onClick={() => window.open(individualProduct.technicalSheetUrl!, '_blank')}>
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
        <div className="container mx-auto px-4">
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-black mb-4" data-testid="products-title">
            A-SAFE Product Catalog
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Explore our complete range of industrial safety solutions. All products are PAS 13 certified and independently tested by TÜV Nord.
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
                className="bg-yellow-400 hover:bg-yellow-500 text-black"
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

              <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                <SelectTrigger data-testid="filter-industry">
                  <SelectValue placeholder="All Industries" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Industries</SelectItem>
                  {industries.map((industry) => (
                    <SelectItem key={industry.value} value={industry.value}>
                      {industry.label}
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
                  setSelectedIndustry("all");
                }}
                data-testid="clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Product Categories Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedCategory("traffic-guardrails")}>
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-black" />
              </div>
              <h3 className="font-bold text-black mb-2">Traffic Guardrails</h3>
              <p className="text-sm text-gray-600">Protect machinery and equipment from vehicle impacts</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedCategory("pedestrian-barriers")}>
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-black mb-2">Pedestrian Barriers</h3>
              <p className="text-sm text-gray-600">Dual-purpose protection for pedestrians and traffic</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedCategory("bollards")}>
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-black mb-2">Bollards</h3>
              <p className="text-sm text-gray-600">Flexible impact-absorbing protection</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedCategory("column-protection")}>
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-black mb-2">Column Protection</h3>
              <p className="text-sm text-gray-600">Protect vulnerable building supports</p>
            </CardContent>
          </Card>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin h-8 w-8 border-2 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500">Loading products...</p>
          </div>
        ) : products && Array.isArray(products) && products.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-black">
                  Products ({Array.isArray(products) ? products.length : 0})
                </h2>
                {(searchTerm || selectedCategory || selectedIndustry) && (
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
                    {selectedIndustry && (
                      <Badge variant="secondary">
                        Industry: {industries.find(i => i.value === selectedIndustry)?.label}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="products-grid">
              {Array.isArray(products) && products.map((product: Product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={handleProductDetails}
                  onRequestQuote={handleRequestQuote}
                />
              ))}
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-black mb-2">No Products Found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedCategory || selectedIndustry
                  ? "No products match your current filters. Try adjusting your search criteria."
                  : "No products are currently available. Please check back later."
                }
              </p>
              {(searchTerm || selectedCategory || selectedIndustry) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("");
                    setSelectedIndustry("");
                  }}
                >
                  Clear All Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* PAS 13 Information */}
        <Card className="mt-12 bg-black text-white">
          <CardContent className="p-8">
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
    </div>
  );
}
