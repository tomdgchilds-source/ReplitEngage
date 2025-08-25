import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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
  FileText,
  Info,
  Bot
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { isUnauthorizedError } from "../lib/authUtils";
import { Cart } from "@/components/Cart";
import { DraftProjects } from "@/components/DraftProjects";
import { EnhancedQuoteRequestModal } from "@/components/EnhancedQuoteRequestModal";
import { QuoteListModal } from "@/components/QuoteListModal";
import { OrderListModal } from "@/components/OrderListModal";
import { AIChat } from "@/components/AIChat";
import type { Order, QuoteRequest } from "@shared/schema";

export default function Dashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  // Simple currency formatter
  const formatCurrencyValue = (amount: number, currency: string = 'AED') => {
    return `${amount.toLocaleString()} ${currency}`;
  };
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteListModalOpen, setQuoteListModalOpen] = useState(false);
  const [orderListModalOpen, setOrderListModalOpen] = useState(false);
  const [, setLocation] = useLocation();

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
      case 'fulfilled':
        return 'bg-green-500 text-white';
      case 'installation_in_progress':
        return 'bg-blue-500 text-white';
      case 'shipped':
        return 'bg-blue-400 text-white';
      case 'submitted_for_review':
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
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="welcome-title">
              Welcome back, {(user as any)?.firstName || 'User'}!
            </h1>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-5 w-5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 cursor-pointer" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Here's an overview of your A-SAFE account and recent activity.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        {/* 1. Draft Projects - Separate from cart */}
        <DraftProjects />

        {/* 2. Project Cart */}
        <div className="mb-6">
          <Cart />
        </div>

        {/* 3. Quick Actions - Useful links boxes */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button asChild className="h-20 flex-col bg-yellow-400 text-black hover:bg-yellow-500 w-full p-3">
                <Link href="/calculator">
                  <Calculator className="h-5 w-5 mb-2" />
                  <span className="text-xs sm:text-sm text-center font-medium leading-tight">Impact Calculator</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-20 flex-col hover:bg-gray-50 dark:hover:bg-gray-800 w-full p-3">
                <Link href="/products">
                  <Package className="h-5 w-5 mb-2" />
                  <span className="text-xs sm:text-sm text-center font-medium leading-tight">Browse Products</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-20 flex-col hover:bg-gray-50 dark:hover:bg-gray-800 w-full p-3">
                <Link href="/resources">
                  <Download className="h-5 w-5 mb-2" />
                  <span className="text-xs sm:text-sm text-center font-medium leading-tight">Download Resources</span>
                </Link>
              </Button>
              <Button 
                asChild
                variant="outline" 
                className="h-20 flex-col hover:bg-gray-50 dark:hover:bg-gray-800 w-full p-3"
                data-testid="button-virtual-tour"
              >
                <a href="https://virtualtour.asafe.com/" target="_blank" rel="noopener noreferrer">
                  <svg className="h-5 w-5 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                    <path d="M2 17l10 5 10-5"/>
                    <path d="M2 12l10 5 10-5"/>
                  </svg>
                  <span className="text-xs sm:text-sm text-center font-medium leading-tight">Virtual Tour</span>
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 4. Submitted Order Form Requests */}
        {Array.isArray(orders) && orders.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Submitted Order Form Requests
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setOrderListModalOpen(true)}
                  data-testid="button-view-all-orders"
                >
                  View All ({Array.isArray(orders) ? orders.length : 0})
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-64 overflow-y-auto space-y-3">
                {(Array.isArray(orders) ? orders : []).slice(0, 3).map((order: any) => (
                  <div key={order.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        Order #{order.orderNumber}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Total Value: {formatCurrencyValue(parseFloat(order.totalAmount), order.currency)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Submitted: {order.orderDate ? new Date(order.orderDate).toLocaleString() : 'N/A'}
                      </p>
                    </div>
                    <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 sm:gap-1">
                      <Badge className={getStatusColor(order.status)}>
                        {order.status.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                      </Badge>
                      <Button variant="outline" size="sm" asChild className="w-full sm:w-auto">
                        <Link href={`/orders/${order.id}`}>View</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 4. Recent Impact Calculations */}
        {Array.isArray(calculations) && calculations.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Recent Impact Calculations
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setLocation('/calculations-history')}
                  data-testid="button-view-all-calculations"
                >
                  View All ({Array.isArray(calculations) ? calculations.length : 0})
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-64 overflow-y-auto space-y-3">
                {calculations.slice(0, 3).map((calc: any) => (
                  <div key={calc.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 p-3 border rounded-lg">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {Math.round(calc.kineticEnergy).toLocaleString()} J
                      </p>
                      {calc.operatingZone && (
                        <p className="text-sm text-blue-700 font-medium mb-1">
                          📍 {calc.operatingZone}
                        </p>
                      )}
                      <p className="text-sm text-gray-600">
                        {Math.round(parseFloat(calc.vehicleMass) + parseFloat(calc.loadMass)).toLocaleString()}kg total mass @ {calc.speed} {calc.speedUnit} ({calc.impactAngle}°)
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(calc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild className="w-full sm:w-auto">
                      <Link href="/calculator">Recalculate</Link>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI Chat Assistant */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Assistant
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-96">
              <AIChat />
            </div>
          </CardContent>
        </Card>
        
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

      {/* Order List Modal */}
      <OrderListModal
        isOpen={orderListModalOpen}
        onClose={() => setOrderListModalOpen(false)}
      />
    </div>
  );
}
