import { ReactNode, useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "./Breadcrumbs";
import { 
  Home, 
  Package, 
  Calculator, 
  FileText, 
  Download, 
  Phone, 
  User, 
  Settings,
  LogOut,
  Menu,
  Eye,
  Shield,
  ShoppingCart,
  Info,
  HelpCircle,
  Lightbulb,
  BarChart3,
  Target,
  FileCheck,
  Compass,
  Building,
  Factory,
  ClipboardCheck,
  ChevronRight,
  X,
  Bell
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { CurrencySelector } from "@/components/CurrencySelector";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationCenter } from "@/components/NotificationCenter";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  
  // Track scroll position for header effects
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Close mobile menu on route change
  useEffect(() => {
    setIsSheetOpen(false);
  }, [location]);

  // Fetch cart data to show item count
  const { data: cartData } = useQuery({
    queryKey: ["/api/cart"],
    enabled: isAuthenticated,
  });

  const cartItemCount = (cartData && Array.isArray(cartData)) 
    ? cartData.length 
    : 0;

  const navigation = [
    { name: "Profile", href: "/profile", icon: User },
    { name: "Project Cart", href: "/cart", icon: ShoppingCart },
    { name: "Dashboard", href: "/", icon: Home },
    { name: "Start New Project", href: "/start-new-project", icon: Target },
    { name: "Solution Finder", href: "/solution-finder", icon: Lightbulb },
    { name: "Site Survey", href: "/site-survey", icon: ClipboardCheck },
    { name: "Calculator", href: "/calculator", icon: Calculator },
    { name: "Products", href: "/products", icon: Package },
    { name: "Case Studies", href: "/case-studies", icon: FileText },
    { name: "Resources", href: "/resources", icon: Download },
    { name: "PAS 13 Videos", href: "https://youtube.com/playlist?list=PL0sD7WA0DgAPFKBTUeHfMIIWYI0z6KEXn&si=RII3MzaXu-0or1f9", icon: FileCheck, external: true },
    { name: "Discovery Videos", href: "https://youtube.com/playlist?list=PL0sD7WA0DgAMH7v-4ujH3m9CABJvNYRCS&si=AYb8PIxWxd3TcvIL", icon: Compass, external: true },
    { name: "Virtual Application Space", href: "https://www.asafe.com/ar-ae/virtual-a-safe/product-application-space/?utm_term=Vitual&utm_campaign=UK%20Marketing&utm_content=367233215&utm_medium=social&utm_source=linkedin&hss_channel=lcp-2416321", icon: Building, external: true },
    { name: "Virtual Factory Tour", href: "https://www.asafe.com/ar-ae/virtual-a-safe/", icon: Factory, external: true },
    { name: "FAQs", href: "/faqs", icon: HelpCircle },
    { name: "About", href: "/about", icon: Info },
    { name: "Contact", href: "/contact", icon: Phone },
    { name: "Admin", href: "/admin", icon: Shield },
  ];

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const NavItems = ({ onItemClick }: { onItemClick?: () => void }) => (
    <>
      {navigation.map((item) => {
        const Icon = item.icon;
        const isActive = location === item.href;
        if (item.external) {
          return (
            <a key={item.name} href={item.href} target="_blank" rel="noopener noreferrer">
              <Button
                variant="ghost"
                className="w-full justify-start text-foreground hover:bg-muted hover:text-primary h-auto py-2 px-3 text-left whitespace-normal transition-colors text-sm"
                data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                onClick={onItemClick}
              >
                <Icon className="mr-2 h-4 w-4 flex-shrink-0" />
                <span className="text-xs break-words leading-tight">{item.name}</span>
              </Button>
            </a>
          );
        }
        return (
          <Link key={item.name} href={item.href}>
            <Button
              variant={isActive ? "default" : "ghost"}
              className={`w-full justify-start transition-colors duration-100 h-auto py-2 px-3 text-left whitespace-normal text-sm ${
                isActive 
                  ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                  : "text-foreground hover:bg-muted hover:text-primary"
              }`}
              data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
              onClick={onItemClick}
            >
              <Icon className="mr-2 h-4 w-4 flex-shrink-0" />
              <span className="text-xs break-words leading-tight">{item.name}</span>
            </Button>
          </Link>
        );
      })}
    </>
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background transition-colors">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background transition-colors">
      {/* Enhanced Sticky Header with Scroll Effects */}
      <header className={cn(
        "bg-card text-foreground fixed top-0 left-0 right-0 z-40 border-b border-border transition-all duration-300",
        scrolled ? "shadow-lg backdrop-blur-md bg-card/95" : "shadow-sm"
      )}>
        <div className="container mx-auto px-1 sm:px-2 md:px-4">
          <div className="flex items-center justify-between h-14 sm:h-16 w-full">
            {/* Logo and Menu - Left Section */}
            <div className="flex items-center flex-shrink-0 min-w-0">
              {/* Mobile Menu Trigger */}
              <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="md:hidden mr-1 p-2" data-testid="mobile-menu-trigger">
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 p-0 transition-transform duration-300 ease-out">
                  <div className="flex flex-col h-full">
                    {/* Enhanced Mobile Header */}
                    <div className="p-4 border-b border-border bg-gradient-to-r from-primary/10 to-transparent">
                      <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-foreground">Navigation</h2>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsSheetOpen(false)}
                          className="p-1"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Navigation Items */}
                    <nav className="flex-1 p-6 overflow-y-auto">
                      <div className="space-y-1">
                        <NavItems onItemClick={() => setIsSheetOpen(false)} />
                      </div>
                    </nav>
                    
                    {/* Footer with Logout */}
                    <div className="border-t border-border p-6">
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          handleLogout();
                          setIsSheetOpen(false);
                        }}
                        className="w-full"
                        data-testid="mobile-logout"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>

              {/* A-SAFE Logo */}
              <Link href="/" className="flex items-center space-x-1 sm:space-x-2 text-foreground hover:text-primary transition-colors" data-testid="logo">
                <img 
                  src="/assets/A-SAFE_Logo_Primary_Version.png" 
                  alt="A-SAFE"
                  className="h-6 sm:h-8 w-auto"
                />
                <span className="font-bold text-sm sm:text-base md:text-lg hidden xs:block text-primary">ENGAGE</span>
              </Link>
            </div>

            {/* Center Section - Currency Selector & Theme Toggle for desktop */}
            <div className="hidden md:flex items-center justify-center space-x-4">
              <CurrencySelector />
              <ThemeToggle />
            </div>

            {/* Right Section - User Info & Cart */}
            <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
              {/* Currency Selector - Mobile (always visible) */}
              <div className="md:hidden">
                <CurrencySelector />
              </div>

              {/* Cart Icon with Badge - Mobile */}
              <Link href="/cart" className="md:hidden relative">
                <Button variant="ghost" size="sm" className="relative hover:bg-muted hover:text-primary p-2" data-testid="mobile-cart">
                  <ShoppingCart className="h-4 w-4" />
                  {cartItemCount > 0 && (
                    <Badge 
                      variant="secondary" 
                      className="absolute -top-1 -right-1 bg-primary text-primary-foreground border-0 min-w-[1rem] h-4 flex items-center justify-center p-0 text-xs font-bold"
                    >
                      {cartItemCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {/* User Welcome & Settings - Desktop */}
              <div className="hidden md:flex items-center space-x-4">
                <span className="text-sm text-foreground font-medium" data-testid="user-welcome">
                  Welcome, {(user as any)?.name || (user as any)?.email?.split('@')[0] || 'User'}
                </span>
                
                {/* Notification Center */}
                <NotificationCenter />

                <Link href="/cart" className="relative">
                  <Button variant="ghost" size="sm" className="relative hover:bg-muted hover:text-primary" data-testid="desktop-cart">
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && (
                      <Badge 
                        variant="secondary" 
                        className="absolute -top-2 -right-2 bg-primary text-primary-foreground border-0 min-w-[1.25rem] h-5 flex items-center justify-center p-0 text-xs font-bold"
                      >
                        {cartItemCount}
                      </Badge>
                    )}
                  </Button>
                </Link>

                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  data-testid="desktop-logout"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>

              {/* Mobile Theme Toggle */}
              <div className="md:hidden">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Sidebar - Desktop */}
      <div className="hidden md:block fixed left-0 top-16 bottom-0 w-56 lg:w-64 bg-card shadow-lg border-r border-border z-30 overflow-y-auto">
        <nav className="p-3">
          <div className="space-y-1">
            <NavItems />
          </div>
        </nav>
      </div>

      {/* Breadcrumb Navigation */}
      <Breadcrumbs />
      
      {/* Main Content Area */}
      <main className="md:ml-56 lg:ml-64 pt-16 min-h-screen bg-background transition-colors">
        {children}
      </main>
    </div>
  );
}