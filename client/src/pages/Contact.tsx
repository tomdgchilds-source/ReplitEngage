import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { 
  MapPin, 
  Mail, 
  Phone, 
  MessageCircle, 
  Clock, 
  Globe,
  Send,
  Building,
  Star,
  ExternalLink
} from "lucide-react";
import { InfoPopover } from "@/components/ui/info-popover";
import { SiFacebook, SiLinkedin, SiX, SiYoutube, SiTiktok } from "react-icons/si";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // In a real application, this would send the form data to your backend
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      toast({
        title: "Message Sent",
        description: "Thank you for contacting us. We'll respond within 24 hours.",
      });

      // Reset form
      setFormData({
        name: "",
        email: "",
        company: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again or contact us directly.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 flex items-center justify-center" data-testid="contact-title">
            Contact A-SAFE Middle East
            <InfoPopover 
              content="Get in touch with our Dubai-based team for expert safety solutions, technical support, and consultation services."
              iconClassName="h-5 w-5 ml-2 text-gray-400 hover:text-gray-600 cursor-help"
            />
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Our Dubai Office
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Google Maps Profile & Rating - Now at top */}
                <div className="flex items-start gap-4">
                  <Star className="h-6 w-6 text-yellow-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Visit Us on Google Maps</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <span className="text-sm font-medium text-gray-700">5.0</span>
                      <span className="text-sm text-gray-500">• Written Testimonials</span>
                    </div>
                    <a 
                      href="https://maps.app.goo.gl/55wf4FPkAe2NfKDHA?g_st=ipc" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      <span>View on Google Maps</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <p className="text-sm text-gray-600 mt-1">
                      See our location, reviews, and get directions
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <MessageCircle className="h-6 w-6 text-green-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-black mb-1">WhatsApp</h3>
                    <a 
                      href="https://wa.me/971503881285" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-green-600 hover:text-green-700 transition-colors"
                    >
                      +971 503881285
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <MapPin className="h-6 w-6 text-yellow-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-black mb-1">Address</h3>
                    <p className="text-gray-600">
                      A-SAFE Middle East<br />
                      Office 220, Dubai South Business Park<br />
                      Dubai, United Arab Emirates
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Mail className="h-6 w-6 text-yellow-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-black mb-1">Email</h3>
                    <a 
                      href="mailto:support@asafe.ae" 
                      className="text-yellow-600 hover:text-yellow-700 transition-colors"
                    >
                      support@asafe.ae
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone className="h-6 w-6 text-yellow-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-black mb-1">Phone</h3>
                    <a 
                      href="tel:+97148842422" 
                      className="text-yellow-600 hover:text-yellow-700 transition-colors"
                    >
                      +971 4884 2422
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Clock className="h-6 w-6 text-yellow-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-black mb-1">Business Hours</h3>
                    <div className="text-gray-600 text-sm space-y-1">
                      <p>Monday - Friday: 8:30 AM - 5:30 PM</p>
                      <p>Saturday - Sunday: Closed</p>
                      <p className="text-xs text-gray-500 mt-2">Gulf Standard Time (GST)</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Globe className="h-6 w-6 text-yellow-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-black mb-2">Follow Us</h3>
                    <div className="flex items-center gap-3">
                      <a 
                        href="https://m.facebook.com/ASAFEUK/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                        title="Follow us on Facebook"
                        data-testid="link-facebook"
                      >
                        <SiFacebook className="h-4 w-4" />
                      </a>
                      <a 
                        href="https://ae.linkedin.com/company/a-safe-uae" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 rounded-full bg-blue-700 text-white hover:bg-blue-800 transition-colors"
                        title="Connect with us on LinkedIn"
                        data-testid="link-linkedin"
                      >
                        <SiLinkedin className="h-4 w-4" />
                      </a>
                      <a 
                        href="http://www.x.com/ASAFE_UK" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 rounded-full bg-black text-white hover:bg-gray-800 transition-colors"
                        title="Follow us on X (Twitter)"
                        data-testid="link-twitter"
                      >
                        <SiX className="h-4 w-4" />
                      </a>
                      <a 
                        href="https://www.youtube.com/asafebarrier" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors"
                        title="Subscribe to our YouTube channel"
                        data-testid="link-youtube"
                      >
                        <SiYoutube className="h-4 w-4" />
                      </a>
                      <a 
                        href="https://www.tiktok.com/@asafegroup?_t=ZS-8z9OURLnDzo&_r=1" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 rounded-full bg-black text-white hover:bg-gray-800 transition-colors"
                        title="Follow us on TikTok"
                        data-testid="link-tiktok"
                      >
                        <SiTiktok className="h-4 w-4" />
                      </a>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Stay updated with our latest products, case studies, and safety insights
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Contact Options */}
            <Card className="bg-yellow-50 border-yellow-200">
              <CardHeader>
                <CardTitle>Quick Contact Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  asChild 
                  className="w-full bg-green-500 hover:bg-green-600 text-white"
                  data-testid="whatsapp-contact"
                >
                  <a 
                    href="https://wa.me/971503881285" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                </Button>

                <Button 
                  asChild 
                  variant="outline" 
                  className="w-full"
                  data-testid="email-contact"
                >
                  <a 
                    href="mailto:support@asafe.ae"
                    className="flex items-center justify-center gap-2"
                  >
                    <Mail className="h-4 w-4" />
                    Send Email
                  </a>
                </Button>

                <Button 
                  asChild 
                  variant="outline" 
                  className="w-full"
                  data-testid="phone-contact"
                >
                  <a 
                    href="tel:+97148842422"
                    className="flex items-center justify-center gap-2"
                  >
                    <Phone className="h-4 w-4" />
                    Call Us
                  </a>
                </Button>
              </CardContent>
            </Card>

            {/* Service Areas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Service Areas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  A-SAFE provides comprehensive safety solutions around the world:
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                    United Arab Emirates
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                    Saudi Arabia
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                    Qatar
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                    Kuwait
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                    Bahrain
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                    Oman
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5" />
                Send us a Message
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      required
                      className="focus:ring-yellow-400 focus:border-yellow-400"
                      data-testid="input-name"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      required
                      className="focus:ring-yellow-400 focus:border-yellow-400"
                      data-testid="input-email"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name
                  </label>
                  <Input
                    id="company"
                    type="text"
                    value={formData.company}
                    onChange={(e) => handleInputChange("company", e.target.value)}
                    className="focus:ring-yellow-400 focus:border-yellow-400"
                    data-testid="input-company"
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                    Subject *
                  </label>
                  <Input
                    id="subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) => handleInputChange("subject", e.target.value)}
                    required
                    className="focus:ring-yellow-400 focus:border-yellow-400"
                    data-testid="input-subject"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                    Message *
                  </label>
                  <Textarea
                    id="message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => handleInputChange("message", e.target.value)}
                    required
                    className="focus:ring-yellow-400 focus:border-yellow-400"
                    placeholder="Please describe your inquiry, project requirements, or any questions you have about A-SAFE products and services..."
                    data-testid="input-message"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
                  disabled={isSubmitting}
                  data-testid="submit-form"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-black border-t-transparent rounded-full mr-2"></div>
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Message
                    </>
                  )}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  We typically respond within 24 hours during business days. 
                  For urgent inquiries, please call or use WhatsApp.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Emergency Contact */}
        <Card className="mt-12 bg-red-50 border-red-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Phone className="h-6 w-6 text-red-600 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-black mb-2">Emergency Installation Support</h3>
                <p className="text-sm text-gray-700 mb-3">
                  For urgent safety installations or emergency repairs, our 24/7 support team is available:
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button asChild size="sm" variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                    <a href="tel:+971503881285">Call Emergency Line</a>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                    <a href="https://wa.me/971503881285" target="_blank" rel="noopener noreferrer">
                      Emergency WhatsApp
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
