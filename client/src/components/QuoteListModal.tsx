import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar, 
  Clock, 
  Package, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  Building2,
  FileText,
  MessageCircle
} from "lucide-react";
import { format } from "date-fns";
import type { QuoteRequest } from "@shared/schema";

interface QuoteListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QuoteListModal({ isOpen, onClose }: QuoteListModalProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  const { data: quoteRequests = [], isLoading } = useQuery<QuoteRequest[]>({
    queryKey: ["/api/quote-requests"],
    enabled: isOpen,
  });

  const filteredQuotes = selectedStatus === "all" 
    ? quoteRequests 
    : quoteRequests.filter(quote => quote.status === selectedStatus);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending Review';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden" data-testid="dialog-quote-list">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Quote Request History
          </DialogTitle>
          <DialogDescription>
            View all your submitted quote requests and their current status
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Status Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedStatus === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedStatus("all")}
              data-testid="filter-all"
            >
              All ({quoteRequests.length})
            </Button>
            <Button
              variant={selectedStatus === "pending" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedStatus("pending")}
              data-testid="filter-pending"
            >
              Pending ({quoteRequests.filter(q => q.status === 'pending').length})
            </Button>
            <Button
              variant={selectedStatus === "in_progress" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedStatus("in_progress")}
              data-testid="filter-in-progress"
            >
              In Progress ({quoteRequests.filter(q => q.status === 'in_progress').length})
            </Button>
            <Button
              variant={selectedStatus === "completed" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedStatus("completed")}
              data-testid="filter-completed"
            >
              Completed ({quoteRequests.filter(q => q.status === 'completed').length})
            </Button>
          </div>

          <Separator />

          {/* Quote List */}
          <ScrollArea className="h-[500px] pr-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin h-8 w-8 border-2 border-yellow-400 border-t-transparent rounded-full"></div>
              </div>
            ) : filteredQuotes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {selectedStatus === "all" 
                  ? "No quote requests found. Start by adding products to your cart and requesting a quote."
                  : `No ${selectedStatus} quote requests found.`
                }
              </div>
            ) : (
              <div className="space-y-4">
                {filteredQuotes.map((quote) => (
                  <Card key={quote.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Package className="h-4 w-4" />
                            Quote Request #{quote.id.slice(-8)}
                          </CardTitle>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {quote.createdAt ? format(new Date(quote.createdAt), 'MMM dd, yyyy') : 'N/A'}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {quote.createdAt ? format(new Date(quote.createdAt), 'hh:mm a') : 'N/A'}
                            </div>
                          </div>
                        </div>
                        <Badge className={getStatusColor(quote.status)} data-testid={`status-${quote.id}`}>
                          {getStatusLabel(quote.status)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {/* Contact Information */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3 text-muted-foreground" />
                          <span>{quote.contactPerson}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span>{quote.phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span>{quote.contactEmail}</span>
                        </div>
                        {quote.company && (
                          <div className="flex items-center gap-2">
                            <Building2 className="h-3 w-3 text-muted-foreground" />
                            <span>{quote.company}</span>
                          </div>
                        )}
                      </div>

                      <Separator />

                      {/* Project Details */}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-3 w-3 text-muted-foreground mt-0.5" />
                          <div>
                            <span className="font-medium">Location:</span> {quote.projectLocation}
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Clock className="h-3 w-3 text-muted-foreground mt-0.5" />
                          <div>
                            <span className="font-medium">Timeline:</span> {quote.timeline}
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Package className="h-3 w-3 text-muted-foreground mt-0.5" />
                          <div>
                            <span className="font-medium">Application:</span> {quote.specificApplication}
                          </div>
                        </div>
                        {quote.additionalRequirements && (
                          <div className="flex items-start gap-2">
                            <MessageCircle className="h-3 w-3 text-muted-foreground mt-0.5" />
                            <div>
                              <span className="font-medium">Additional Notes:</span> {quote.additionalRequirements}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Request Method */}
                      <div className="flex items-center gap-2 text-xs">
                        {quote.requestMethod === 'email' ? (
                          <>
                            <Mail className="h-3 w-3 text-blue-600" />
                            <span className="text-blue-600">Email Request</span>
                          </>
                        ) : (
                          <>
                            <MessageCircle className="h-3 w-3 text-green-600" />
                            <span className="text-green-600">WhatsApp Request</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={onClose} data-testid="button-close">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}