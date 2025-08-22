import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, MapPin, Save, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { LayoutDrawing, LayoutMarkup } from "@shared/schema";

interface CartItem {
  id: string;
  productName: string;
  quantity: number;
}

interface LayoutMarkupEditorProps {
  isOpen: boolean;
  onClose: () => void;
  drawing: LayoutDrawing | null;
  cartItems: CartItem[];
}

interface MarkupPosition {
  x: number;
  y: number;
  cartItemId?: string;
  productName?: string;
  comment?: string;
}

export function LayoutMarkupEditor({ isOpen, onClose, drawing, cartItems }: LayoutMarkupEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [markups, setMarkups] = useState<LayoutMarkup[]>([]);
  const [selectedMarkup, setSelectedMarkup] = useState<LayoutMarkup | null>(null);
  const [newMarkup, setNewMarkup] = useState<MarkupPosition | null>(null);
  const [isAddingMarkup, setIsAddingMarkup] = useState(false);
  
  const [selectedCartItem, setSelectedCartItem] = useState<string>("");
  const [comment, setComment] = useState("");

  const { data: existingMarkups = [] } = useQuery<LayoutMarkup[]>({
    queryKey: ["/api/layout-drawings", drawing?.id, "markups"],
    enabled: !!drawing?.id && isOpen,
  });

  useEffect(() => {
    if (isOpen && drawing?.id) {
      setMarkups(existingMarkups);
    }
  }, [existingMarkups, isOpen, drawing?.id]);

  const createMarkupMutation = useMutation({
    mutationFn: async (markupData: {
      cartItemId?: string;
      productName?: string;
      xPosition: number;
      yPosition: number;
      comment?: string;
    }) => {
      const response = await fetch(`/api/layout-drawings/${drawing?.id}/markups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(markupData),
      });
      if (!response.ok) throw new Error('Failed to create markup');
      return response.json() as Promise<LayoutMarkup>;
    },
    onSuccess: (newMarkupData: LayoutMarkup) => {
      queryClient.invalidateQueries({ queryKey: ["/api/layout-drawings", drawing?.id, "markups"] });
      setMarkups([...markups, newMarkupData]);
      setNewMarkup(null);
      setSelectedCartItem("");
      setComment("");
      toast({
        title: "Markup Added",
        description: "Product placement marker has been added to the drawing.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add markup. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMarkupMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<LayoutMarkup> }) => {
      const response = await fetch(`/api/layout-markups/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update markup');
      return response.json() as Promise<LayoutMarkup>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/layout-drawings", drawing?.id, "markups"] });
      setSelectedMarkup(null);
      toast({
        title: "Markup Updated",
        description: "Product placement has been updated.",
      });
    },
  });

  const deleteMarkupMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/layout-markups/${id}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/layout-drawings", drawing?.id, "markups"] });
      toast({
        title: "Markup Deleted",
        description: "Product placement marker has been removed.",
      });
    },
  });

  const handleImageClick = (event: React.MouseEvent<HTMLImageElement>) => {
    if (!isAddingMarkup || !imageRef.current || !containerRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const containerRect = containerRef.current.getBoundingClientRect();
    
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    setNewMarkup({ x, y });
  };

  const handleSaveNewMarkup = () => {
    if (!newMarkup || !selectedCartItem) {
      toast({
        title: "Missing Information",
        description: "Please select a product from your cart.",
        variant: "destructive",
      });
      return;
    }

    const cartItem = cartItems.find(item => item.id === selectedCartItem);
    if (!cartItem) return;

    createMarkupMutation.mutate({
      cartItemId: selectedCartItem,
      productName: cartItem.productName,
      xPosition: newMarkup.x,
      yPosition: newMarkup.y,
      comment: comment.trim() || undefined,
    });
  };

  const handleUpdateMarkup = () => {
    if (!selectedMarkup) return;

    const cartItem = cartItems.find(item => item.id === selectedCartItem);
    
    updateMarkupMutation.mutate({
      id: selectedMarkup.id,
      updates: {
        cartItemId: selectedCartItem || undefined,
        productName: cartItem?.productName || selectedMarkup.productName,
        comment: comment.trim() || undefined,
      },
    });
  };

  const handleMarkupClick = (markup: LayoutMarkup) => {
    setSelectedMarkup(markup);
    setSelectedCartItem(markup.cartItemId || "");
    setComment(markup.comment || "");
    setNewMarkup(null);
  };

  const handleClose = () => {
    setNewMarkup(null);
    setSelectedMarkup(null);
    setSelectedCartItem("");
    setComment("");
    setIsAddingMarkup(false);
    onClose();
  };

  if (!drawing) return null;

  const isImageFile = drawing.fileType === 'image' || 
    drawing.fileName.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Layout Markup Editor - {drawing.fileName}
          </DialogTitle>
          <DialogDescription>
            Click on the drawing to mark product placement locations. Select products from your cart and add comments.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-4 h-[70vh]">
          {/* Drawing Display */}
          <div className="flex-1 relative border rounded-lg overflow-hidden bg-gray-50" ref={containerRef}>
            {isImageFile ? (
              <div className="relative w-full h-full">
                <img
                  ref={imageRef}
                  src={drawing.fileUrl}
                  alt={drawing.fileName}
                  className="w-full h-full object-contain cursor-crosshair"
                  onClick={handleImageClick}
                  data-testid="markup-image"
                />
                
                {/* Existing Markups */}
                {markups.map((markup) => (
                  <div
                    key={markup.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
                    style={{
                      left: `${markup.xPosition}%`,
                      top: `${markup.yPosition}%`,
                    }}
                    onClick={() => handleMarkupClick(markup)}
                    data-testid={`markup-${markup.id}`}
                  >
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                      selectedMarkup?.id === markup.id
                        ? 'bg-red-500 border-red-700 text-white'
                        : 'bg-blue-500 border-blue-700 text-white'
                    }`}>
                      <MapPin className="h-4 w-4" />
                    </div>
                    {markup.productName && (
                      <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                        {markup.productName}
                      </div>
                    )}
                  </div>
                ))}

                {/* New Markup */}
                {newMarkup && (
                  <div
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
                    style={{
                      left: `${newMarkup.x}%`,
                      top: `${newMarkup.y}%`,
                    }}
                  >
                    <div className="w-6 h-6 bg-green-500 border-2 border-green-700 rounded-full flex items-center justify-center animate-pulse">
                      <MapPin className="h-4 w-4 text-white" />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <p className="text-gray-500 mb-4">PDF files cannot be marked up in this editor.</p>
                  <a
                    href={drawing.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View PDF in new tab
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Controls Panel */}
          <div className="w-80 space-y-4 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button
                  onClick={() => setIsAddingMarkup(!isAddingMarkup)}
                  variant={isAddingMarkup ? "default" : "outline"}
                  className="flex-1"
                  disabled={!isImageFile}
                  data-testid="button-toggle-add-markup"
                >
                  {isAddingMarkup ? "Cancel Adding" : "Add Markup"}
                </Button>
              </div>

              {isAddingMarkup && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700 font-medium mb-2">
                    Click on the drawing to place a marker
                  </p>
                </div>
              )}

              {/* New Markup Form */}
              {newMarkup && (
                <div className="space-y-3 p-3 bg-gray-50 border rounded-lg">
                  <h4 className="font-medium">New Product Placement</h4>
                  
                  <div className="space-y-2">
                    <Label htmlFor="product-select">Product *</Label>
                    <Select value={selectedCartItem} onValueChange={setSelectedCartItem}>
                      <SelectTrigger data-testid="select-cart-item">
                        <SelectValue placeholder="Select product from cart" />
                      </SelectTrigger>
                      <SelectContent>
                        {cartItems.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.productName} (Qty: {item.quantity})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="comment">Comment</Label>
                    <Textarea
                      id="comment"
                      placeholder="e.g., tarmac floor, replace existing steel barrier"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={3}
                      data-testid="textarea-comment"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={handleSaveNewMarkup} disabled={!selectedCartItem} className="flex-1">
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                    <Button variant="outline" onClick={() => setNewMarkup(null)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Selected Markup Editor */}
              {selectedMarkup && (
                <div className="space-y-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Edit Placement</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMarkupMutation.mutate(selectedMarkup.id)}
                      className="text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Product</Label>
                    <Select value={selectedCartItem} onValueChange={setSelectedCartItem}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select product from cart" />
                      </SelectTrigger>
                      <SelectContent>
                        {cartItems.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.productName} (Qty: {item.quantity})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Comment</Label>
                    <Textarea
                      placeholder="e.g., tarmac floor, replace existing steel barrier"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <Button onClick={handleUpdateMarkup} className="w-full">
                    <Save className="h-4 w-4 mr-2" />
                    Update Placement
                  </Button>
                </div>
              )}

              {/* Markups List */}
              <div className="space-y-2">
                <h4 className="font-medium">Existing Placements ({markups.length})</h4>
                {markups.length === 0 ? (
                  <p className="text-sm text-gray-500">No product placements yet</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {markups.map((markup) => (
                      <div
                        key={markup.id}
                        className={`p-2 border rounded cursor-pointer transition-colors ${
                          selectedMarkup?.id === markup.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                        onClick={() => handleMarkupClick(markup)}
                      >
                        <p className="font-medium text-sm">{markup.productName || "No product selected"}</p>
                        {markup.comment && (
                          <p className="text-xs text-gray-600 mt-1">{markup.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}