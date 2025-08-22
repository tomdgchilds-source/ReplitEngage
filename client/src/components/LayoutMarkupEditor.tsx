import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, MapPin, Save, Trash2, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { LayoutDrawing, LayoutMarkup } from "@shared/schema";

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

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
  const [zoomLevel, setZoomLevel] = useState(1);
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [pdfNumPages, setPdfNumPages] = useState<number>(1);
  const [pdfPageNumber, setPdfPageNumber] = useState<number>(1);
  const [pdfScale, setPdfScale] = useState<number>(1);
  const pdfContainerRef = useRef<HTMLDivElement>(null);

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
    if (!isAddingMarkup || !imageRef.current || !containerRef.current || isDragging) return;

    const rect = imageRef.current.getBoundingClientRect();
    
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    setNewMarkup({ x, y });
  };

  const handlePdfClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isAddingMarkup || !pdfContainerRef.current || isDragging) return;

    const rect = pdfContainerRef.current.getBoundingClientRect();
    
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    setNewMarkup({ x, y });
  };

  const onPdfLoadSuccess = ({ numPages }: { numPages: number }) => {
    setPdfNumPages(numPages);
    setPdfPageNumber(1);
  };

  const handleZoomIn = () => {
    if (isImageFile) {
      setZoomLevel(prev => Math.min(prev * 1.2, 3));
    } else {
      setPdfScale(prev => Math.min(prev * 1.2, 3));
    }
  };

  const handleZoomOut = () => {
    if (isImageFile) {
      setZoomLevel(prev => Math.max(prev / 1.2, 0.5));
    } else {
      setPdfScale(prev => Math.max(prev / 1.2, 0.5));
    }
  };

  const handleResetZoom = () => {
    if (isImageFile) {
      setZoomLevel(1);
      setImagePosition({ x: 0, y: 0 });
    } else {
      setPdfScale(1);
      setImagePosition({ x: 0, y: 0 });
    }
  };

  const handleMouseDown = (event: React.MouseEvent) => {
    if (isAddingMarkup) return;
    setIsDragging(true);
    setDragStart({
      x: event.clientX - imagePosition.x,
      y: event.clientY - imagePosition.y
    });
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDragging) return;
    setImagePosition({
      x: event.clientX - dragStart.x,
      y: event.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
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
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Layout Markup Editor - {drawing.fileName}
          </DialogTitle>
          <DialogDescription>
            Click on the drawing to mark product placement locations. Use zoom controls to get a better view, then select products from your cart and add comments.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Image Display Section */}
          <div className="space-y-2">
            {/* Zoom Controls */}
            <div className="flex items-center gap-2 justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomOut}
                disabled={(isImageFile ? zoomLevel : pdfScale) <= 0.5}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium min-w-[60px] text-center">
                {Math.round((isImageFile ? zoomLevel : pdfScale) * 100)}%
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomIn}
                disabled={(isImageFile ? zoomLevel : pdfScale) >= 3}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetZoom}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              
              {/* PDF Page Navigation */}
              {!isImageFile && pdfNumPages > 1 && (
                <>
                  <div className="border-l border-gray-300 h-6 mx-2"></div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPdfPageNumber(prev => Math.max(prev - 1, 1))}
                    disabled={pdfPageNumber <= 1}
                  >
                    ←
                  </Button>
                  <span className="text-sm font-medium min-w-[80px] text-center">
                    Page {pdfPageNumber} of {pdfNumPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPdfPageNumber(prev => Math.min(prev + 1, pdfNumPages))}
                    disabled={pdfPageNumber >= pdfNumPages}
                  >
                    →
                  </Button>
                </>
              )}
            </div>

            {/* Drawing Display */}
            <div 
              className="relative border rounded-lg overflow-hidden bg-gray-50 h-[60vh]"
              ref={containerRef}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {isImageFile ? (
                <div className="relative w-full h-full overflow-hidden">
                  <img
                    ref={imageRef}
                    src={drawing.fileUrl}
                    alt={drawing.fileName}
                    className={`object-contain transition-transform duration-200 ${
                      isAddingMarkup ? 'cursor-crosshair' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
                    }`}
                    style={{
                      transform: `scale(${zoomLevel}) translate(${imagePosition.x / zoomLevel}px, ${imagePosition.y / zoomLevel}px)`,
                      width: '100%',
                      height: '100%',
                    }}
                    onClick={handleImageClick}
                    onMouseDown={handleMouseDown}
                    data-testid="markup-image"
                    draggable={false}
                  />
                  
                  {/* Existing Markups */}
                  {markups.map((markup) => (
                    <div
                      key={markup.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
                      style={{
                        left: `${markup.xPosition}%`,
                        top: `${markup.yPosition}%`,
                        transform: `translate(-50%, -50%) scale(${1 / zoomLevel})`,
                      }}
                      onClick={() => handleMarkupClick(markup)}
                      data-testid={`markup-${markup.id}`}
                    >
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                        selectedMarkup?.id === markup.id
                          ? 'bg-red-500 border-red-700 text-white'
                          : 'bg-blue-500 border-blue-700 text-white'
                      }`}>
                        <MapPin className="h-5 w-5" />
                      </div>
                      {markup.productName && (
                        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap max-w-40 truncate">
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
                        transform: `translate(-50%, -50%) scale(${1 / zoomLevel})`,
                      }}
                    >
                      <div className="w-8 h-8 bg-green-500 border-2 border-green-700 rounded-full flex items-center justify-center animate-pulse">
                        <MapPin className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div 
                  className="relative w-full h-full overflow-hidden flex items-center justify-center bg-white"
                  ref={pdfContainerRef}
                  onClick={handlePdfClick}
                  onMouseDown={handleMouseDown}
                  style={{
                    cursor: isAddingMarkup ? 'crosshair' : isDragging ? 'grabbing' : 'grab'
                  }}
                >
                  <div
                    style={{
                      transform: `scale(${pdfScale}) translate(${imagePosition.x / pdfScale}px, ${imagePosition.y / pdfScale}px)`,
                      transformOrigin: 'center center',
                    }}
                  >
                    <Document
                      file={drawing.fileUrl}
                      onLoadSuccess={onPdfLoadSuccess}
                      loading={<div className="text-gray-500">Loading PDF...</div>}
                      error={<div className="text-red-500">Failed to load PDF</div>}
                    >
                      <Page
                        pageNumber={pdfPageNumber}
                        scale={1}
                        loading={<div className="text-gray-500">Loading page...</div>}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                    </Document>
                  </div>

                  {/* PDF Markups */}
                  {markups.map((markup) => (
                    <div
                      key={markup.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
                      style={{
                        left: `${markup.xPosition}%`,
                        top: `${markup.yPosition}%`,
                        transform: `translate(-50%, -50%) scale(${1 / pdfScale})`,
                      }}
                      onClick={() => handleMarkupClick(markup)}
                      data-testid={`markup-${markup.id}`}
                    >
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                        selectedMarkup?.id === markup.id
                          ? 'bg-red-500 border-red-700 text-white'
                          : 'bg-blue-500 border-blue-700 text-white'
                      }`}>
                        <MapPin className="h-5 w-5" />
                      </div>
                      {markup.productName && (
                        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap max-w-40 truncate">
                          {markup.productName}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* New PDF Markup */}
                  {newMarkup && (
                    <div
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
                      style={{
                        left: `${newMarkup.x}%`,
                        top: `${newMarkup.y}%`,
                        transform: `translate(-50%, -50%) scale(${1 / pdfScale})`,
                      }}
                    >
                      <div className="w-8 h-8 bg-green-500 border-2 border-green-700 rounded-full flex items-center justify-center animate-pulse">
                        <MapPin className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Controls Panel - Below the image */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Add Markup Control */}
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button
                  onClick={() => setIsAddingMarkup(!isAddingMarkup)}
                  variant={isAddingMarkup ? "default" : "outline"}
                  className="flex-1"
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
            </div>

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
                    rows={2}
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
                    rows={2}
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
                <div className="space-y-2 max-h-40 overflow-y-auto">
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
      </DialogContent>
    </Dialog>
  );
}