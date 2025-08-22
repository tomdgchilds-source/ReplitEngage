import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../hooks/useAuth";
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
  ShoppingCart
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { WhatsAppButton } from "./WhatsAppButton";
import { CurrencySelector } from "@/components/CurrencySelector";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const navigation = [
    { name: "Profile", href: "/profile", icon: User },
    { name: "Cart", href: "/cart", icon: ShoppingCart },
    { name: "Dashboard", href: "/", icon: Home },
    { name: "Calculator", href: "/calculator", icon: Calculator },
    { name: "Products", href: "/products", icon: Package },
    { name: "Case Studies", href: "/case-studies", icon: FileText },
    { name: "Resources", href: "/resources", icon: Download },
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
                className="w-full justify-start text-black hover:bg-gray-100 hover:text-yellow-400"
                data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                onClick={onItemClick}
              >
                <Icon className="mr-2 h-4 w-4" />
                {item.name}
              </Button>
            </a>
          );
        }
        return (
          <Link key={item.name} href={item.href}>
            <Button
              variant={isActive ? "default" : "ghost"}
              className={`w-full justify-start transition-colors duration-100 ${
                isActive 
                  ? "bg-yellow-400 text-black hover:bg-yellow-500" 
                  : "text-black hover:bg-gray-100 hover:text-yellow-400"
              }`}
              data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
              onClick={onItemClick}
            >
              <Icon className="mr-2 h-4 w-4" />
              {item.name}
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
        <WhatsAppButton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white text-black shadow-lg fixed top-0 left-0 right-0 z-40">
        {/* Desktop Navigation - positioned above main header on laptop and larger screens */}
        <div className="hidden md:flex justify-center bg-gray-100 px-4 py-1 shadow-sm">
          <nav className="flex space-x-1">
            {navigation.map((item) => {
              const isActive = location === item.href;
              if (item.external) {
                return (
                  <a key={item.name} href={item.href} target="_blank" rel="noopener noreferrer">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-black hover:text-yellow-400 whitespace-nowrap text-xs transition-colors duration-100"
                      data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                    >
                      {item.name}
                    </Button>
                  </a>
                );
              }
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`transition-colors duration-100 ${
                      isActive 
                        ? "text-yellow-400" 
                        : "text-black hover:text-yellow-400"
                    } whitespace-nowrap text-xs`}
                    data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                  >
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="container mx-auto px-4">
          <div className="flex items-center h-16 w-full relative">
            {/* Logo - Clickable to open menu */}
            <div className="flex items-center flex-shrink-0">
              <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="p-0 hover:bg-transparent"
                    data-testid="logo-menu-trigger"
                  >
                    <img 
                      src="/asafe-logo.jpeg" 
                      alt="A-SAFE Logo - Click to open menu" 
                      className="h-10 w-auto cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="bg-white text-black w-64">
                  <div className="flex flex-col space-y-1 mt-4">
                    <div className="flex items-center justify-center mb-4 pb-3 border-b border-gray-200">
                      <img 
                        src="/asafe-logo.jpeg" 
                        alt="A-SAFE Logo" 
                        className="h-10 w-auto"
                      />
                    </div>
                    <div className="flex-1 overflow-y-auto px-2 space-y-1 max-h-[calc(100vh-8rem)]">
                      <NavItems onItemClick={() => setIsSheetOpen(false)} />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Centered ENGAGE Title - Responsive sizing */}
            <div className="flex-1 flex justify-center">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-4xl xl:text-5xl font-bold leading-tight text-gray-600 ml-4" data-testid="brand-title">ENGAGE</h1>
            </div>


            {/* User Menu */}
            <div className="flex items-center space-x-2 flex-shrink-0 mr-2">
              {/* Mobile Menu Button - show only on small screens */}
              <Button 
                variant="ghost" 
                size="sm" 
                className="sm:hidden"
                onClick={() => setIsSheetOpen(true)}
                data-testid="mobile-menu-trigger"
              >
                <Menu className="h-5 w-5" />
              </Button>

              <div className="z-30">
                <CurrencySelector />
              </div>

              <div className="hidden sm:flex items-center space-x-2">
                <User className="h-4 w-4" />
                <span className="text-sm whitespace-nowrap" data-testid="user-name">
                  {(user as any)?.firstName} {(user as any)?.lastName}
                </span>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-black hover:text-yellow-400 whitespace-nowrap"
                data-testid="logout-button"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline ml-1">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-16 md:pt-20">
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

      <WhatsAppButton />
    </div>
  );
}
