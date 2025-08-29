import { useAuth } from "../hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Package, 
  FileText, 
  BookOpen, 
  Calculator,
  TrendingUp,
  Activity,
  Download,
  Shield 
} from "lucide-react";
import { InfoPopover } from "@/components/ui/info-popover";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "../lib/authUtils";
import AdminOrdersTable from "@/components/AdminOrdersTable";

export default function Admin() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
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

  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: !!user,
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["/api/admin/users"],
    enabled: !!user,
  });

  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ["/api/admin/products"],
    enabled: !!user,
  });

  const { data: calculations, isLoading: calculationsLoading } = useQuery({
    queryKey: ["/api/admin/calculations"],
    enabled: !!user,
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-red-500" />
              Access Denied
              <InfoPopover 
                content="You don't have administrator permissions to access this area."
                iconClassName="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-help"
              />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = "/"} className="w-full">
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Shield className="h-8 w-8 text-yellow-500" />
          Admin Dashboard
        </h1>
        <p className="text-gray-600 mt-2">Manage A-SAFE ENGAGE system and content</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid grid-cols-7 w-full">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
          <TabsTrigger value="orders" data-testid="tab-orders">Orders</TabsTrigger>
          <TabsTrigger value="products" data-testid="tab-products">Products</TabsTrigger>
          <TabsTrigger value="calculations" data-testid="tab-calculations">Calculations</TabsTrigger>
          <TabsTrigger value="content" data-testid="tab-content">Content</TabsTrigger>
          <TabsTrigger value="reports" data-testid="tab-reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-users">
                  {(adminStats as any)?.totalUsers || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  +{(adminStats as any)?.newUsersThisMonth || 0} this month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-products">
                  {(adminStats as any)?.totalProducts || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Across {(adminStats as any)?.productCategories || 0} categories
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Calculations</CardTitle>
                <Calculator className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-calculations">
                  {(adminStats as any)?.totalCalculations || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  +{(adminStats as any)?.calculationsThisMonth || 0} this month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Health</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600" data-testid="stat-system-health">
                  Active
                </div>
                <p className="text-xs text-muted-foreground">
                  All systems operational
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
              User Management
              <InfoPopover 
                content="Manage user accounts and permissions"
                iconClassName="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-help"
              />
            </CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div>Loading users...</div>
              ) : (
                <div className="space-y-4">
                  {(users as any)?.map((user: any) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`user-${user.id}`}>
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium" data-testid={`user-name-${user.id}`}>
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-sm text-gray-600" data-testid={`user-email-${user.id}`}>
                            {user.email}
                          </p>
                          <p className="text-sm text-gray-500" data-testid={`user-company-${user.id}`}>
                            {user.company}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={user.role === "admin" ? "destructive" : "secondary"} data-testid={`user-role-${user.id}`}>
                          {user.role}
                        </Badge>
                        <Button variant="outline" size="sm" data-testid={`button-edit-user-${user.id}`}>
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
              Product Management
              <InfoPopover 
                content="Manage A-SAFE product catalog with authentic products and impact ratings"
                iconClassName="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-help"
              />
            </CardTitle>
            </CardHeader>
            <CardContent>
              {productsLoading ? (
                <div>Loading products...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(products as any)?.slice(0, 9).map((product: any) => (
                    <div key={product.id} className="border rounded-lg p-4" data-testid={`product-${product.id}`}>
                      <div className="aspect-video bg-gray-100 rounded-md mb-3 overflow-hidden">
                        {product.imageUrl && (
                          <img 
                            src={product.imageUrl} 
                            alt={product.name}
                            className="w-full h-full object-cover"
                            data-testid={`product-image-${product.id}`}
                          />
                        )}
                      </div>
                      <h4 className="font-medium text-sm mb-1" data-testid={`product-name-${product.id}`}>
                        {product.name}
                      </h4>
                      <p className="text-xs text-gray-600 mb-2" data-testid={`product-category-${product.id}`}>
                        {product.category}
                      </p>
                      <div className="flex justify-between items-center">
                        <Badge variant="outline" data-testid={`product-rating-${product.id}`}>
                          {product.impactRating}J
                        </Badge>
                        <Button variant="outline" size="sm" data-testid={`button-edit-product-${product.id}`}>
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Management
                <InfoPopover 
                  content="View and manage customer orders with signature status"
                  iconClassName="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-help"
                />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AdminOrdersTable />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
              Impact Calculations
              <InfoPopover 
                content="View and analyze customer impact calculations with exact recommendations (no safety factor)"
                iconClassName="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-help"
              />
            </CardTitle>
            </CardHeader>
            <CardContent>
              {calculationsLoading ? (
                <div>Loading calculations...</div>
              ) : (
                <div className="space-y-4">
                  {(calculations as any)?.slice(0, 10).map((calc: any) => (
                    <div key={calc.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`calculation-${calc.id}`}>
                      <div>
                        <p className="font-medium" data-testid={`calc-vehicle-${calc.id}`}>
                          Vehicle: {calc.vehicleType}
                        </p>
                        <p className="text-sm text-gray-600" data-testid={`calc-params-${calc.id}`}>
                          Weight: {calc.vehicleWeight}kg, Speed: {calc.vehicleSpeed}km/h
                        </p>
                        <p className="text-sm text-gray-500" data-testid={`calc-result-${calc.id}`}>
                          Result: {Math.round(calc.kineticEnergy)}J (exact recommendation)
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500" data-testid={`calc-date-${calc.id}`}>
                          {new Date(calc.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
              Content Management
              <InfoPopover 
                content="Manage case studies, resources, and FAQs"
                iconClassName="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-help"
              />
            </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Case Studies</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full mb-4" data-testid="button-add-case-study">
                      Add New Case Study
                    </Button>
                    <p className="text-sm text-gray-600">Manage industry case studies and success stories</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Resources</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full mb-4" data-testid="button-add-resource">
                      Add New Resource
                    </Button>
                    <p className="text-sm text-gray-600">Manage technical documentation and guides</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">FAQs</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full mb-4" data-testid="button-add-faq">
                      Add New FAQ
                    </Button>
                    <p className="text-sm text-gray-600">Manage frequently asked questions</p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
              Reports & Analytics
              <InfoPopover 
                content="Generate comprehensive reports and view system analytics"
                iconClassName="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-help"
              />
            </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">User Activity Report</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full mb-4" variant="outline" data-testid="button-download-user-report">
                      <Download className="h-4 w-4 mr-2" />
                      Download CSV
                    </Button>
                    <p className="text-sm text-gray-600">User login activity and engagement metrics</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Calculation Analytics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full mb-4" variant="outline" data-testid="button-download-calc-report">
                      <Download className="h-4 w-4 mr-2" />
                      Download CSV
                    </Button>
                    <p className="text-sm text-gray-600">Impact calculation trends and exact recommendations without safety margins</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Product Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full mb-4" variant="outline" data-testid="button-download-product-report">
                      <Download className="h-4 w-4 mr-2" />
                      Download CSV
                    </Button>
                    <p className="text-sm text-gray-600">Most recommended products and usage statistics from A-SAFE catalog</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">System Health</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full mb-4" variant="outline" data-testid="button-download-health-report">
                      <Download className="h-4 w-4 mr-2" />
                      Download JSON
                    </Button>
                    <p className="text-sm text-gray-600">System performance and error logs</p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}