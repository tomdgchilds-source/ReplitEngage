import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  HelpCircle
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { CurrencySelector } from "@/components/CurrencySelector";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // Fetch cart data to show item count
  const { data: cartData } = useQuery({
    queryKey: ["/api/cart"],
    enabled: isAuthenticated,
  });

  const cartItemCount = (cartData && Array.isArray(cartData)) 
    ? cartData.reduce((total: number, item: any) => total + item.quantity, 0) 
    : 0;

  const navigation = [
    { name: "Profile", href: "/profile", icon: User },
    { name: "Cart", href: "/cart", icon: ShoppingCart },
    { name: "Dashboard", href: "/", icon: Home },
    { name: "Calculator", href: "/calculator", icon: Calculator },
    { name: "Products", href: "/products", icon: Package },
    { name: "Case Studies", href: "/case-studies", icon: FileText },
    { name: "Resources", href: "/resources", icon: Download },
    { name: "FAQs", href: "/faqs", icon: HelpCircle },
    { name: "About", href: "/about", icon: Info },
    { name: "PAS 13 Videos", href: "https://youtube.com/playlist?list=PL0sD7WA0DgAPFKBTUeHfMIIWYI0z6KEXn&si=RII3MzaXu-0or1f9", icon: Eye, external: true },
    { name: "Discovery Videos", href: "https://youtube.com/playlist?list=PL0sD7WA0DgAMH7v-4ujH3m9CABJvNYRCS&si=AYb8PIxWxd3TcvIL", icon: Eye, external: true },
    { name: "Virtual Application Space", href: "https://www.asafe.com/ar-ae/virtual-a-safe/product-application-space/?utm_term=Vitual&utm_campaign=UK%20Marketing&utm_content=367233215&utm_medium=social&utm_source=linkedin&hss_channel=lcp-2416321", icon: Eye, external: true },
    { name: "Virtual Factory Tour", href: "https://www.asafe.com/ar-ae/virtual-a-safe/", icon: Eye, external: true },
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
                className="w-full justify-start text-black hover:bg-gray-100 hover:text-yellow-400 h-auto py-2 px-3 text-left whitespace-normal"
                data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                onClick={onItemClick}
              >
                <Icon className="mr-2 h-4 w-4 flex-shrink-0" />
                <span className="text-sm break-words">{item.name}</span>
              </Button>
            </a>
          );
        }
        return (
          <Link key={item.name} href={item.href}>
            <Button
              variant={isActive ? "default" : "ghost"}
              className={`w-full justify-start transition-colors duration-100 h-auto py-2 px-3 text-left whitespace-normal ${
                isActive 
                  ? "bg-yellow-400 text-black hover:bg-yellow-500" 
                  : "text-black hover:bg-gray-100 hover:text-yellow-400"
              }`}
              data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
              onClick={onItemClick}
            >
              <Icon className="mr-2 h-4 w-4 flex-shrink-0" />
              <span className="text-sm break-words">{item.name}</span>
            </Button>
          </Link>
        );
      })}
    </>
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white text-black shadow-lg fixed top-0 left-0 right-0 z-40">

        <div className="container mx-auto px-2 sm:px-4">
          <div className="flex items-center justify-between h-16 w-full">
            {/* Logo and Menu - Left Section */}
            <div className="flex items-center flex-shrink-0 min-w-0">
              <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="p-0 hover:bg-transparent flex items-center space-x-2 sm:space-x-4"
                    data-testid="logo-menu-trigger"
                  >
                    <img 
                      src="/asafe-logo.jpeg" 
                      alt="A-SAFE Logo - Click to open menu" 
                      className="h-6 sm:h-9 md:h-10 w-auto cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
                    />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="bg-white text-black w-80 max-w-[85vw]">
                  <div className="flex flex-col space-y-1 mt-4">
                    <div className="flex items-center justify-center mb-4 pb-3 border-b border-gray-200">
                      <img 
                        src="/asafe-logo.jpeg" 
                        alt="A-SAFE Logo" 
                        className="h-10 w-auto"
                      />
                    </div>
                    <div className="flex-1 overflow-y-auto overflow-x-hidden px-2 space-y-1 max-h-[calc(100vh-8rem)]">
                      <NavItems onItemClick={() => setIsSheetOpen(false)} />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Center Section - ENGAGE Title (hidden on mobile) */}
            <div className="hidden sm:flex justify-center flex-1">
              <h1 className="text-lg sm:text-2xl md:text-3xl font-bold text-gray-600" data-testid="brand-title-center">ENGAGE</h1>
            </div>

            {/* Mobile ENGAGE Title - Show only on small screens with proper centering */}
            <div className="flex justify-center sm:hidden flex-1 mx-2">
              <h1 className="text-base font-bold text-gray-600" data-testid="brand-title-mobile">ENGAGE</h1>
            </div>

            {/* Right Section - User Menu */}
            <div className="flex items-center space-x-1 sm:space-x-4 flex-shrink-0">
              {/* Cart Icon with Badge */}
              <Link href="/cart">
                <Button
                  variant="ghost"
                  size="sm"
                  className="relative text-black hover:text-yellow-400 px-1 sm:px-2 py-1 sm:py-2 flex items-center"
                  data-testid="cart-icon-button"
                >
                  <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                  {cartItemCount > 0 && (
                    <Badge 
                      className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-yellow-400 text-black hover:bg-yellow-500 border-2 border-white"
                      data-testid="cart-badge"
                    >
                      {cartItemCount > 99 ? '99+' : cartItemCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {/* Currency Selector */}
              <div className="z-30">
                <CurrencySelector />
              </div>

              {/* User Info - responsive display */}
              <div className="hidden md:flex items-center space-x-2 px-1 sm:px-2">
                <User className="h-4 w-4" />
                <span className="text-sm whitespace-nowrap font-medium" data-testid="user-name">
                  {(user as any)?.firstName} {(user as any)?.lastName}
                </span>
              </div>

              {/* User icon for smaller screens */}
              <div className="flex md:hidden items-center px-0.5">
                <User className="h-3 w-3 text-gray-600" />
              </div>

              {/* Logout Button - responsive */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-black hover:text-yellow-400 px-0.5 sm:px-2 py-1 sm:py-2 flex items-center"
                data-testid="logout-button"
              >
                <LogOut className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                <span className="hidden lg:inline ml-1">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-16">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-600 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold mb-4 text-yellow-400">A-SAFE ENGAGE</h3>
              <p className="text-sm text-gray-300">
                Pioneering workplace safety around the world with industry-leading polymer safety solutions.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                {navigation.map((item) => (
                  <li key={item.name}>
                    <Link href={item.href}>
                      <Button
                        variant="ghost"
                        className="text-gray-300 hover:text-yellow-400 p-0 h-auto font-normal"
                      >
                        {item.name}
                      </Button>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/resources">
                    <Button variant="ghost" className="text-gray-300 hover:text-yellow-400 p-0 h-auto font-normal">
                      Installation Guides
                    </Button>
                  </Link>
                </li>
                <li>
                  <Button 
                    asChild
                    variant="ghost" 
                    className="text-gray-300 hover:text-yellow-400 p-0 h-auto font-normal"
                  >
                    <a 
                      href="https://wa.me/971503881285?text=Hello%20A-SAFE%20team%2C%0A%0AI%20need%20technical%20support%20regarding%20A-SAFE%20products.%20Could%20you%20please%20assist%20me%20with%20the%20following%3A%0A%0A-%20Product%20installation%20guidance%0A-%20Technical%20specifications%0A-%20Troubleshooting%20assistance%0A%0AThank%20you%20for%20your%20support."
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Technical Support
                    </a>
                  </Button>
                </li>
                <li>
                  <Button 
                    asChild
                    variant="ghost" 
                    className="text-gray-300 hover:text-yellow-400 p-0 h-auto font-normal"
                  >
                    <a 
                      href="https://wa.me/971503881285?text=Hello%20A-SAFE%20team%2C%0A%0AI%20am%20interested%20in%20training%20opportunities%20for%20A-SAFE%20products.%20Please%20provide%20information%20about%3A%0A%0A-%20Product%20installation%20training%0A-%20Safety%20training%20programs%0A-%20Certification%20courses%0A-%20On-site%20training%20options%0A%0AThank%20you%20for%20your%20assistance."
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Training
                    </a>
                  </Button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/privacy-policy">
                    <Button variant="ghost" className="text-gray-300 hover:text-yellow-400 p-0 h-auto font-normal">
                      Privacy Policy
                    </Button>
                  </Link>
                </li>
                <li>
                  <Link href="/terms-of-service">
                    <Button variant="ghost" className="text-gray-300 hover:text-yellow-400 p-0 h-auto font-normal">
                      Terms of Service
                    </Button>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-500 mt-8 pt-8 text-center text-sm text-gray-300">
            <p>&copy; 2025 A-SAFE Middle East. All rights reserved. | Pioneering Workplace Safety</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
