import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { 
  ShoppingCart, 
  CheckCircle, 
  Download, 
  Calculator,
  TrendingUp,
  Clock,
  Package,
  FileText
} from "lucide-react";
import { Link } from "wouter";
import { isUnauthorizedError } from "../lib/authUtils";
import { Cart } from "@/components/Cart";
import { EnhancedQuoteRequestModal } from "@/components/EnhancedQuoteRequestModal";
import { QuoteListModal } from "@/components/QuoteListModal";
import type { Order, QuoteRequest } from "@shared/schema";

export default function Dashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteListModalOpen, setQuoteListModalOpen] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: orders, isLoading: ordersLoading, error: ordersError } = useQuery({
    queryKey: ["/api/orders"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: calculations, isLoading: calculationsLoading } = useQuery({
    queryKey: ["/api/calculations"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: resources } = useQuery({
    queryKey: ["/api/resources"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: quoteRequests } = useQuery({
    queryKey: ["/api/quote-requests"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: quoteStats } = useQuery({
    queryKey: ["/api/quote-requests/stats"],
    retry: false,
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (ordersError && isUnauthorizedError(ordersError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [ordersError, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-yellow-400 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-500 text-white';
      case 'shipped':
        return 'bg-blue-500 text-white';
      case 'processing':
        return 'bg-yellow-400 text-black';
      case 'pending':
        return 'bg-orange-500 text-white';
      case 'cancelled':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const activeOrders = Array.isArray(orders) ? orders.filter((order: Order) => 
    ['pending', 'processing', 'shipped'].includes(order.status)
  ) : [];

  const completedOrders = Array.isArray(orders) ? orders.filter((order: Order) => 
    order.status === 'delivered'
  ) : [];

  const recentOrders = Array.isArray(orders) ? orders.slice(0, 5) : [];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-black mb-2" data-testid="welcome-title">
            Welcome back, {user?.firstName} {user?.lastName}!
          </h1>
          <p className="text-gray-600">
            Here's an overview of your A-SAFE account and recent activity.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-yellow-400 rounded-full">
                  <ShoppingCart className="h-6 w-6 text-black" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-600 text-sm">Active Orders</p>
                  <p className="text-2xl font-bold text-black" data-testid="stat-active-orders">
                    {activeOrders.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-500 rounded-full">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-600 text-sm">Completed Orders</p>
                  <p className="text-2xl font-bold text-black" data-testid="stat-completed-orders">
                    {completedOrders.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-500 rounded-full">
                  <Download className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-600 text-sm">Resource Downloads</p>
                  <p className="text-2xl font-bold text-black" data-testid="stat-downloads">
                    {Array.isArray(resources) ? resources.reduce((total: number, r: any) => total + (r.downloadCount || 0), 0) : 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-purple-500 rounded-full">
                  <Calculator className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-600 text-sm">Impact Calculations</p>
                  <p className="text-2xl font-bold text-black" data-testid="stat-calculations">
                    {Array.isArray(calculations) ? calculations.length : 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setQuoteListModalOpen(true)}
            data-testid="card-quote-requests"
          >
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-orange-500 rounded-full">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-600 text-sm">Quote Requests</p>
                  <p className="text-2xl font-bold text-black" data-testid="stat-quote-requests">
                    {(quoteStats as any)?.total || 0}
                  </p>
                  <p className="text-xs text-orange-600">Click to view details</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Shopping Cart */}
          <Cart className="lg:col-span-1" />
          
          {/* Recent Orders */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Recent Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin h-6 w-6 border-2 border-yellow-400 border-t-transparent rounded-full mx-auto"></div>
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No orders yet</p>
                  <p className="text-sm">Your orders will appear here once you make a purchase</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentOrders.map((order: Order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <p className="font-semibold text-black" data-testid={`order-number-${order.id}`}>
                            #{order.orderNumber}
                          </p>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          {order.currency} {parseFloat(order.totalAmount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(order.orderDate).toLocaleDateString()}
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  ))}
                  <div className="pt-2">
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/dashboard">View All Orders</Link>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quote Requests & Quick Actions */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Button asChild className="h-20 flex-col bg-yellow-400 text-black hover:bg-yellow-500">
                  <Link href="/calculator">
                    <Calculator className="h-6 w-6 mb-2" />
                    Impact Calculator
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-20 flex-col hover:bg-gray-50">
                  <Link href="/products">
                    <Package className="h-6 w-6 mb-2" />
                    Browse Products
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-20 flex-col hover:bg-gray-50">
                  <Link href="/resources">
                    <Download className="h-6 w-6 mb-2" />
                    Download Resources
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex-col hover:bg-gray-50"
                  onClick={() => setQuoteModalOpen(true)}
                  data-testid="button-request-quote"
                >
                  <FileText className="h-6 w-6 mb-2" />
                  Request Quote
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Calculations */}
        {calculations && calculations.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Recent Impact Calculations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {calculations.slice(0, 3).map((calc: any) => (
                  <div key={calc.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-semibold text-black">
                        {Math.round(calc.kineticEnergy).toLocaleString()} J
                      </p>
                      <p className="text-sm text-gray-600">
                        {calc.vehicleMass + calc.loadMass}kg vehicle @ {calc.speed} {calc.speedUnit} ({calc.impactAngle}°)
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(calc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/calculator">Recalculate</Link>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Quote Requests */}
        {Array.isArray(quoteRequests) && quoteRequests.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Recent Quote Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(Array.isArray(quoteRequests) ? quoteRequests : []).slice(0, 5).map((quote: QuoteRequest) => (
                  <div key={quote.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-semibold text-black">
                        {quote.productName}
                      </p>
                      <p className="text-sm text-gray-600">
                        Quantity: {quote.quantity} • Method: {quote.requestMethod}
                      </p>
                      <p className="text-xs text-gray-500">
                        {quote.createdAt ? new Date(quote.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {quote.requestMethod === 'whatsapp' ? 'WhatsApp' : 'Email'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Quote Request Modal */}
      <EnhancedQuoteRequestModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        user={user as any}
      />
      
      {/* Quote List Modal */}
      <QuoteListModal
        isOpen={quoteListModalOpen}
        onClose={() => setQuoteListModalOpen(false)}
      />
    </div>
  );
}
