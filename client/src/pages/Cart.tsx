import { Layout } from "@/components/Layout";
import { Cart } from "@/components/Cart";
import { Button } from "@/components/ui/button";
import { Calculator, RotateCcw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";

export default function CartPage() {
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch user's calculations to get the latest one
  const { data: calculations = [] } = useQuery<any[]>({
    queryKey: ["/api/calculations"],
    enabled: !!user,
  });

  const latestCalculation = calculations.length > 0 ? calculations[0] : null;

  const handleReopenLastReport = () => {
    if (!latestCalculation) {
      toast({
        title: "No Impact Reports Found", 
        description: "You haven't created any impact calculations yet. Please create one first.",
        variant: "destructive",
      });
      return;
    }
    
    // Navigate to calculator with the latest calculation ID as a query parameter
    window.location.href = `/calculator?calculationId=${latestCalculation.id}`;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-black mb-2">Project Cart</h1>
                <p className="text-gray-600">Review your selected safety barrier solutions</p>
              </div>
              
              {user ? (
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href="/calculator">
                    <Button 
                      variant="outline" 
                      className="flex items-center gap-2 w-full sm:w-auto"
                      data-testid="button-new-calculation"
                    >
                      <Calculator className="h-4 w-4" />
                      New Impact Report
                    </Button>
                  </Link>
                  
                  <Button 
                    onClick={handleReopenLastReport}
                    disabled={!latestCalculation}
                    className="flex items-center gap-2 bg-yellow-400 text-black hover:bg-yellow-500 w-full sm:w-auto"
                    data-testid="button-reopen-last-report"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reopen Last Impact Report
                  </Button>
                </div>
              ) : null}
            </div>
          </div>

          <Cart />
        </div>
      </div>
    </Layout>
  );
}