import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { useAuth } from "@/hooks/useAuth";
import { useScrollToTop } from "@/hooks/useScrollToTop";

// Pages
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Products from "@/pages/Products";
import Calculator from "@/pages/Calculator";
import CaseStudies from "@/pages/CaseStudies";
import Resources from "@/pages/Resources";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Profile from "@/pages/Profile";
import FAQs from "@/pages/FAQs";
import Admin from "@/pages/Admin";
import Cart from "@/pages/Cart";
import CalculationsHistory from "@/pages/CalculationsHistory";
import { OrderForm } from "@/pages/OrderForm";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import IndustryCaseStudies from "@/pages/IndustryCaseStudies";
import { SolutionFinder } from "@/pages/SolutionFinder";
import StartNewProject from "@/pages/StartNewProject";
import SiteSurvey from "@/pages/SiteSurvey";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  useScrollToTop(); // Scroll to top on route changes

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/calculator" component={Calculator} />
          <Route path="/products" component={Products} />
          <Route path="/industry-case-studies/:industry" component={IndustryCaseStudies} />
          <Route path="/privacy-policy" component={PrivacyPolicy} />
          <Route path="/terms-of-service" component={TermsOfService} />
        </>
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/products" component={Products} />
          <Route path="/products/:id" component={Products} />
          <Route path="/calculator" component={Calculator} />
          <Route path="/calculations-history" component={CalculationsHistory} />
          <Route path="/solution-finder" component={SolutionFinder} />
          <Route path="/start-new-project" component={StartNewProject} />
          <Route path="/site-survey" component={SiteSurvey} />
          <Route path="/case-studies" component={CaseStudies} />
          <Route path="/resources" component={Resources} />
          <Route path="/faqs" component={FAQs} />
          <Route path="/about" component={About} />
          <Route path="/cart" component={Cart} />
          <Route path="/order-form/:id" component={OrderForm} />
          <Route path="/contact" component={Contact} />
          <Route path="/profile" component={Profile} />
          <Route path="/admin" component={Admin} />
          <Route path="/privacy-policy" component={PrivacyPolicy} />
          <Route path="/terms-of-service" component={TermsOfService} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading || !isAuthenticated) {
    return <Router />;
  }

  return (
    <Layout>
      <Router />
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <CurrencyProvider>
          <TooltipProvider>
            <Toaster />
            <AppContent />
          </TooltipProvider>
        </CurrencyProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
