import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import { 
  TrendingUp, 
  Shield, 
  DollarSign, 
  Users, 
  Clock,
  AlertTriangle,
  CheckCircle,
  Target,
  Activity,
  BarChart3
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

interface SafetyMetric {
  id: string;
  metricType: string;
  value: string;
  unit: string;
  periodStart: string;
  periodEnd: string;
  metadata?: any;
  createdAt: string;
}

interface AnalyticsEvent {
  id: string;
  eventType: string;
  eventData?: any;
  sessionId: string;
  timestamp: string;
}

interface ComplianceCheck {
  id: string;
  region: string;
  complianceStatus: string;
  findings?: any;
  recommendations?: any;
  lastChecked: string;
}

export function Analytics() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState('30d');

  // Fetch safety metrics
  const { data: safetyMetrics = [] } = useQuery<SafetyMetric[]>({
    queryKey: ['/api/safety-metrics'],
  });

  // Fetch analytics data  
  const { data: analyticsData = [] } = useQuery<AnalyticsEvent[]>({
    queryKey: ['/api/analytics'],
  });

  // Fetch compliance checks
  const { data: complianceChecks = [] } = useQuery<ComplianceCheck[]>({
    queryKey: ['/api/compliance-checks'],
  });

  // Process safety metrics for display
  const incidentReduction = safetyMetrics.find(m => m.metricType === 'incident_reduction');
  const costSavings = safetyMetrics.find(m => m.metricType === 'cost_savings');
  const complianceScore = safetyMetrics.find(m => m.metricType === 'compliance_score');

  // Process analytics data for charts
  const eventsByType = analyticsData.reduce((acc, event) => {
    acc[event.eventType] = (acc[event.eventType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(eventsByType).map(([type, count]) => ({
    name: type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
    value: count,
    count
  }));

  // Sample ROI calculation data
  const roiData = [
    { month: 'Jan', investment: 45000, savings: 12000, roi: 27 },
    { month: 'Feb', investment: 48000, savings: 15000, roi: 31 },
    { month: 'Mar', investment: 52000, savings: 18000, roi: 35 },
    { month: 'Apr', investment: 55000, savings: 22000, roi: 40 },
    { month: 'May', investment: 58000, savings: 26000, roi: 45 },
    { month: 'Jun', investment: 60000, savings: 30000, roi: 50 },
  ];

  // Compliance trend data
  const complianceData = [
    { month: 'Jan', score: 92 },
    { month: 'Feb', score: 94 },
    { month: 'Mar', score: 96 },
    { month: 'Apr', score: 95 },
    { month: 'May', score: 97 },
    { month: 'Jun', score: 98 },
  ];

  const seedDemoData = async () => {
    try {
      const response = await fetch('/api/demo/seed-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        window.location.reload();
      }
    } catch (error) {
      console.error('Error seeding demo data:', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8" data-testid="analytics-dashboard">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Safety Analytics Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Comprehensive insights into your safety performance and ROI
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={seedDemoData} variant="outline" data-testid="seed-demo-data">
            Load Demo Data
          </Button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Incident Reduction</CardTitle>
            <Shield className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {incidentReduction?.value || '0'}%
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Year-to-date improvement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cost Savings</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {costSavings ? `${parseInt(costSavings.value).toLocaleString()} AED` : '0 AED'}
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Insurance & operational savings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {complianceScore?.value || '0'}%
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Regulatory compliance rating
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Usage</CardTitle>
            <Activity className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {analyticsData.length}
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Total interactions
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="roi">ROI Analysis</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="usage">Usage Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Safety ROI Trend</CardTitle>
                <CardDescription>Monthly return on safety investment</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={roiData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value, name) => [`${value}%`, 'ROI']} />
                    <Area 
                      type="monotone" 
                      dataKey="roi" 
                      stroke="#8884d8" 
                      fill="#8884d8" 
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Investment vs Savings</CardTitle>
                <CardDescription>Cumulative safety investment and cost savings</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={roiData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value, name) => [`${value.toLocaleString()} AED`, name]} />
                    <Line 
                      type="monotone" 
                      dataKey="investment" 
                      stroke="#ff7300" 
                      strokeWidth={2}
                      name="Investment"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="savings" 
                      stroke="#00C49F" 
                      strokeWidth={2}
                      name="Savings"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Compliance Checks</CardTitle>
              <CardDescription>Latest regulatory compliance assessments</CardDescription>
            </CardHeader>
            <CardContent>
              {complianceChecks.length > 0 ? (
                <div className="space-y-4">
                  {complianceChecks.slice(0, 3).map((check) => (
                    <div key={check.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          check.complianceStatus === 'compliant' ? 'bg-green-500' : 
                          check.complianceStatus === 'partial' ? 'bg-yellow-500' : 'bg-red-500'
                        }`} />
                        <div>
                          <p className="font-medium">{check.region} Compliance Check</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(check.lastChecked).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant={
                        check.complianceStatus === 'compliant' ? 'default' : 
                        check.complianceStatus === 'partial' ? 'secondary' : 'destructive'
                      }>
                        {check.complianceStatus}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No compliance checks available. Click "Load Demo Data" to see sample data.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roi" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>ROI Calculator</CardTitle>
                <CardDescription>Calculate your safety investment returns</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={roiData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="investment" fill="#ff7300" name="Investment (AED)" />
                    <Bar dataKey="savings" fill="#00C49F" name="Savings (AED)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>ROI Metrics</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total Investment</span>
                  <span className="text-lg font-bold text-blue-600">
                    {roiData.reduce((sum, item) => sum + item.investment, 0).toLocaleString()} AED
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total Savings</span>
                  <span className="text-lg font-bold text-green-600">
                    {roiData.reduce((sum, item) => sum + item.savings, 0).toLocaleString()} AED
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Average ROI</span>
                  <span className="text-lg font-bold text-purple-600">
                    {Math.round(roiData.reduce((sum, item) => sum + item.roi, 0) / roiData.length)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Payback Period</span>
                  <span className="text-lg font-bold text-orange-600">
                    8.5 months
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Compliance Trend</CardTitle>
                <CardDescription>Monthly compliance score progression</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={complianceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis domain={[80, 100]} />
                    <Tooltip formatter={(value) => [`${value}%`, 'Compliance Score']} />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#00C49F" 
                      strokeWidth={3}
                      dot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Status</CardTitle>
                <CardDescription>Current regulatory standing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium">OSHA Standards</span>
                  </div>
                  <Badge variant="default">Compliant</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium">ISO 45001</span>
                  </div>
                  <Badge variant="default">Compliant</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <span className="font-medium">UAE Fire Code</span>
                  </div>
                  <Badge variant="secondary">Review Needed</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="usage" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Platform Usage by Type</CardTitle>
                <CardDescription>Distribution of user interactions</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Usage Statistics</CardTitle>
                <CardDescription>Platform engagement metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}