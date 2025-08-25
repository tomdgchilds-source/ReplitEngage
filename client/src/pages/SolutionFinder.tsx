import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Link } from "wouter";
import { 
  Search, 
  Lightbulb, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  ArrowRight,
  Star,
  Shield,
  Zap,
  FileText,
  ExternalLink
} from "lucide-react";

import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const solutionRequestSchema = z.object({
  problemTitle: z.string().min(5, "Title must be at least 5 characters"),
  problemDescription: z.string().min(20, "Description must be at least 20 characters"),
  industry: z.string().min(1, "Please select an industry"),
  workplaceType: z.string().min(1, "Please select a workplace type"),
  vehicleTypes: z.array(z.string()).optional(),
  impactRequirement: z.number().min(0).optional(),
  urgency: z.enum(["low", "medium", "high"])
});

type SolutionRequestForm = z.infer<typeof solutionRequestSchema>;

const industries = [
  "automotive",
  "logistics",
  "manufacturing",
  "retail",
  "healthcare",
  "food-beverage",
  "aerospace",
  "oil-gas",
  "construction",
  "mining",
  "public-sector",
  "education"
];

const workplaceTypes = [
  "warehouse",
  "manufacturing",
  "office",
  "outdoor",
  "loading-dock",
  "parking",
  "corridor",
  "production-line"
];

const vehicleTypes = [
  "forklift",
  "truck",
  "van",
  "car",
  "pedestrian",
  "trolley",
  "conveyor"
];

export function SolutionFinder() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recommendations, setRecommendations] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<SolutionRequestForm>({
    resolver: zodResolver(solutionRequestSchema),
    defaultValues: {
      problemTitle: "",
      problemDescription: "",
      industry: "",
      workplaceType: "",
      vehicleTypes: [],
      urgency: "medium"
    }
  });

  // Get user's previous solution requests
  const { data: previousRequests } = useQuery({
    queryKey: ["/api/solution-requests"],
    enabled: true
  });

  const submitProblem = useMutation({
    mutationFn: async (data: SolutionRequestForm) => {
      const response = await fetch("/api/solution-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return response.json();
    },
    onSuccess: (data: any) => {
      setRecommendations(data);
      queryClient.invalidateQueries({ queryKey: ["/api/solution-requests"] });
      toast({
        title: "Analysis Complete!",
        description: `Found ${data.recommendedProducts?.length || 0} product matches and ${data.recommendedCaseStudies?.length || 0} relevant case studies.`
      });
      form.reset();
    },
    onError: (error) => {
      console.error("Error submitting problem:", error);
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "Please try again or contact support."
      });
    }
  });

  const onSubmit = async (data: SolutionRequestForm) => {
    setIsSubmitting(true);
    try {
      await submitProblem.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mr-4">
              <Lightbulb className="h-8 w-8 text-black" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Solution Finder</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Describe your workplace safety challenge and get intelligent recommendations 
            for A-SAFE products and proven case studies from similar situations.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Problem Submission Form */}
          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="h-5 w-5 mr-2 text-primary" />
                  Describe Your Safety Challenge
                </CardTitle>
                <CardDescription>
                  Provide details about your workplace safety problem for personalized recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="form-solution-finder">
                    {/* Problem Title */}
                    <FormField
                      control={form.control}
                      name="problemTitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Problem Title *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Forklift collisions in warehouse loading area"
                              {...field}
                              data-testid="input-problem-title"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Problem Description */}
                    <FormField
                      control={form.control}
                      name="problemDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Detailed Description *</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe the safety challenge, current situation, vehicles involved, frequency of incidents, and specific concerns..."
                              className="min-h-32"
                              {...field}
                              data-testid="textarea-problem-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Industry & Workplace Type */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="industry"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Industry *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-industry">
                                  <SelectValue placeholder="Select industry" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {industries.map((industry) => (
                                  <SelectItem key={industry} value={industry}>
                                    {industry.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase())}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="workplaceType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Workplace Type *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-workplace-type">
                                  <SelectValue placeholder="Select workplace type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {workplaceTypes.map((type) => (
                                  <SelectItem key={type} value={type}>
                                    {type.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase())}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Vehicle Types */}
                    <FormField
                      control={form.control}
                      name="vehicleTypes"
                      render={() => (
                        <FormItem>
                          <FormLabel>Vehicle Types Involved (Optional)</FormLabel>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                            {vehicleTypes.map((vehicle) => (
                              <FormField
                                key={vehicle}
                                control={form.control}
                                name="vehicleTypes"
                                render={({ field }) => {
                                  return (
                                    <FormItem
                                      key={vehicle}
                                      className="flex items-center space-x-3 space-y-0"
                                    >
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(vehicle)}
                                          onCheckedChange={(checked) => {
                                            return checked
                                              ? field.onChange([...(field.value || []), vehicle])
                                              : field.onChange(
                                                  field.value?.filter((value) => value !== vehicle)
                                                );
                                          }}
                                          data-testid={`checkbox-vehicle-${vehicle}`}
                                        />
                                      </FormControl>
                                      <FormLabel className="text-sm font-normal">
                                        {vehicle.replace(/\b\w/g, (l: string) => l.toUpperCase())}
                                      </FormLabel>
                                    </FormItem>
                                  );
                                }}
                              />
                            ))} 
                          </div>
                        </FormItem>
                      )}
                    />

                    {/* Impact Requirement & Urgency */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="impactRequirement"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Impact Requirement (Joules)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                placeholder="e.g., 10000"
                                {...field}
                                onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                                data-testid="input-impact-requirement"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="urgency"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Urgency Level</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-urgency">
                                  <SelectValue placeholder="Select urgency" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="low">Low - Planning Phase</SelectItem>
                                <SelectItem value="medium">Medium - Need Solution Soon</SelectItem>
                                <SelectItem value="high">High - Urgent Safety Concern</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={isSubmitting}
                      data-testid="button-submit-problem"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin mr-2" />
                          Analyzing Problem...
                        </>
                      ) : (
                        <>
                          <Target className="h-4 w-4 mr-2" />
                          Find Solutions
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* How It Works & Previous Requests */}
          <div className="space-y-6">
            {/* How It Works */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How It Works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-black font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-medium">Describe Your Challenge</h4>
                    <p className="text-sm text-gray-600">Tell us about your workplace safety problem</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-black font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-medium">Intelligent Analysis</h4>
                    <p className="text-sm text-gray-600">Our system matches your needs with our product database</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-black font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-medium">Get Recommendations</h4>
                    <p className="text-sm text-gray-600">Receive tailored product and case study suggestions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Previous Requests */}
            {previousRequests && Array.isArray(previousRequests) && previousRequests.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Your Previous Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {previousRequests.slice(0, 3).map((request: any) => (
                      <div key={request.id} className="p-3 border rounded-lg">
                        <h4 className="font-medium text-sm">{request.problemTitle}</h4>
                        <p className="text-xs text-gray-600 mt-1">
                          {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                        <div className="flex items-center mt-2 space-x-2">
                          <Badge variant="secondary" className="text-xs">
                            Score: {request.matchScore || 0}%
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {request.recommendedProducts?.length || 0} products
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Recommendations Results */}
        {recommendations && (
          <div className="mt-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Your Personalized Recommendations</h2>
              <div className="flex items-center justify-center space-x-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{recommendations.matchScore}%</div>
                  <div className="text-sm text-gray-600">Match Score</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{recommendations.recommendedProducts?.length || 0}</div>
                  <div className="text-sm text-gray-600">Products</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{recommendations.recommendedCaseStudies?.length || 0}</div>
                  <div className="text-sm text-gray-600">Case Studies</div>
                </div>
              </div>
            </div>

            {/* Product Recommendations */}
            {recommendations.recommendedProducts && Array.isArray(recommendations.recommendedProducts) && recommendations.recommendedProducts.length > 0 && (
              <div className="mb-12">
                <h3 className="text-2xl font-bold mb-6 flex items-center">
                  <Shield className="h-6 w-6 mr-2 text-primary" />
                  Recommended Products
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendations.recommendedProducts.map((rec: any, index: number) => (
                    <Card key={rec.product.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{rec.product.name}</CardTitle>
                            <div className="flex items-center mt-2">
                              <Star className="h-4 w-4 text-primary mr-1" />
                              <span className="font-medium text-sm">Score: {rec.score}</span>
                            </div>
                          </div>
                          <Badge variant="secondary">{index + 1}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 mb-4 line-clamp-3">{rec.product.description}</p>
                        
                        {rec.matchingReasons && rec.matchingReasons.length > 0 && (
                          <div className="mb-4">
                            <h5 className="font-medium text-sm mb-2">Why this matches:</h5>
                            <ul className="space-y-1">
                              {rec.matchingReasons.map((reason: string, idx: number) => (
                                <li key={idx} className="flex items-center text-xs">
                                  <CheckCircle className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                                  {reason}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex items-center justify-between mt-4">
                          <div className="text-sm">
                            <span className="font-medium">Impact: </span>
                            <span className="text-primary font-bold">{rec.product.impactRating?.toLocaleString()} J</span>
                          </div>
                          <Link href={`/products/${rec.product.id}`}>
                            <Button size="sm" variant="outline" data-testid={`button-view-product-${rec.product.id}`}>
                              View Details
                              <ArrowRight className="h-3 w-3 ml-1" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Case Study Recommendations */}
            {recommendations.recommendedCaseStudies && Array.isArray(recommendations.recommendedCaseStudies) && recommendations.recommendedCaseStudies.length > 0 && (
              <div>
                <h3 className="text-2xl font-bold mb-6 flex items-center">
                  <FileText className="h-6 w-6 mr-2 text-primary" />
                  Relevant Case Studies
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recommendations.recommendedCaseStudies.map((rec: any, index: number) => (
                    <Card key={rec.caseStudy.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-lg">{rec.caseStudy.title}</CardTitle>
                          <Badge variant="secondary">{index + 1}</Badge>
                        </div>
                        <CardDescription className="line-clamp-2">{rec.caseStudy.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {rec.matchingReasons && rec.matchingReasons.length > 0 && (
                          <div className="mb-4">
                            <h5 className="font-medium text-sm mb-2">Relevance:</h5>
                            <ul className="space-y-1">
                              {rec.matchingReasons.map((reason: string, idx: number) => (
                                <li key={idx} className="flex items-center text-xs">
                                  <CheckCircle className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                                  {reason}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">
                            {rec.caseStudy.industry?.replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase())}
                          </Badge>
                          <Link href={`/case-studies/${rec.caseStudy.id}`}>
                            <Button size="sm" variant="outline" data-testid={`button-view-case-study-${rec.caseStudy.id}`}>
                              Read Case Study
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Keywords Extracted */}
            {recommendations.keywords && Array.isArray(recommendations.keywords) && recommendations.keywords.length > 0 && (
              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Analysis Keywords:</h4>
                <div className="flex flex-wrap gap-2">
                  {(recommendations.keywords as string[]).map((keyword: string, index: number) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}