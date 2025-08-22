import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, MapPin, Save, Trash2, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Document, Page, pdfjs } from 'react-pdf';
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { LayoutDrawing, LayoutMarkup } from "@shared/schema";

// Set PDF.js worker to use local static file served from public directory
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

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

  // Color coordination system for products
  const productColors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', 
    '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1',
    '#14B8A6', '#F43F5E', '#A855F7', '#22C55E', '#EAB308'
  ];

  const getProductColor = (cartItemId: string) => {
    const index = cartItems.findIndex(item => item.id === cartItemId);
    return index !== -1 ? productColors[index % productColors.length] : '#6B7280';
  };
  
  const [selectedCartItem, setSelectedCartItem] = useState<string>("");
  const [comment, setComment] = useState("");
  const [zoomLevel, setZoomLevel] = useState(1);
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, clientX: 0, clientY: 0 });
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [unlockingMarkupId, setUnlockingMarkupId] = useState<string | null>(null);
  const [hoveredMarkupId, setHoveredMarkupId] = useState<string | null>(null);
  const [pdfNumPages, setPdfNumPages] = useState<number>(1);
  const [pdfPageNumber, setPdfPageNumber] = useState<number>(1);
  const [pdfScale, setPdfScale] = useState<number>(1);
  const [isImageLoading, setIsImageLoading] = useState<boolean>(true);
  const [isPdfLoading, setIsPdfLoading] = useState<boolean>(true);
  const [confirmedMarkups, setConfirmedMarkups] = useState<Set<string>>(new Set());
  const [lastPinchDistance, setLastPinchDistance] = useState<number>(0);
  const [isPinching, setIsPinching] = useState<boolean>(false);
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

  // Reset loading states only when drawing changes, not on every effect run
  useEffect(() => {
    if (isOpen && drawing?.id) {
      const isImageType = drawing.fileType === 'image' || 
        drawing.fileName.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/);
      
      if (isImageType) {
        setIsImageLoading(true);
        setIsPdfLoading(false);
      } else {
        setIsPdfLoading(true);
        setIsImageLoading(false);
      }
    }
  }, [drawing?.id, drawing?.fileType, drawing?.fileName, isOpen]);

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
      
      // Check how many products still need to be marked
      const markedProducts = [...markups, newMarkupData].map(m => m.cartItemId).filter(Boolean);
      const unmarkedCount = cartItems.length - markedProducts.length;
      
      toast({
        title: "Pin Placed & Locked!",
        description: unmarkedCount > 0 
          ? `Product locked in position with colored pin. ${unmarkedCount} more product${unmarkedCount > 1 ? 's' : ''} to mark - click anywhere on the drawing to place another pin.`
          : "All products have been locked in position! Click 'Save All' to finish.",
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

  const handleImageClick = (event: React.MouseEvent<HTMLImageElement> | React.TouchEvent<HTMLImageElement>) => {
    // Only handle clicks if we're in marking mode
    if (!isAddingMarkup || !imageRef.current || !containerRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in event) {
      // Touch event
      const touch = event.touches[0] || event.changedTouches[0];
      clientX = touch.clientX;
      clientY = touch.clientY;
    } else {
      // Mouse event
      clientX = event.clientX;
      clientY = event.clientY;
    }
    
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    setNewMarkup({ x, y });
  };

  const handlePdfClick = (event: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    // Only handle clicks if we're in marking mode
    if (!isAddingMarkup || !pdfContainerRef.current) return;

    const rect = pdfContainerRef.current.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in event) {
      // Touch event
      const touch = event.touches[0] || event.changedTouches[0];
      clientX = touch.clientX;
      clientY = touch.clientY;
    } else {
      // Mouse event
      clientX = event.clientX;
      clientY = event.clientY;
    }
    
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    setNewMarkup({ x, y });
  };

  const onPdfLoadSuccess = ({ numPages }: { numPages: number }) => {
    setPdfNumPages(numPages);
    setPdfPageNumber(1);
    setIsPdfLoading(false);
  };

  const handleImageLoad = () => {
    console.log('Image loaded successfully');
    setIsImageLoading(false);
  };

  const handleImageError = (error: any) => {
    console.error('Image load error:', error);
    setIsImageLoading(false);
  };

  const handlePdfError = (error: any) => {
    console.error('PDF load error:', error);
    setIsPdfLoading(false);
  };


  const handleMouseDown = (event: React.MouseEvent) => {
    // Immediate drag start for touch-like experience
    setIsDragging(true);
    setDragStart({
      x: event.clientX - imagePosition.x,
      y: event.clientY - imagePosition.y,
      clientX: event.clientX,
      clientY: event.clientY
    });
  };

  const getDistance = (touch1: React.Touch, touch2: React.Touch) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    event.preventDefault(); // Prevent default touch behavior
    
    if (event.touches.length === 1) {
      // Single touch - start dragging
      const touch = event.touches[0];
      setIsDragging(true);
      setIsPinching(false);
      setDragStart({
        x: touch.clientX - imagePosition.x,
        y: touch.clientY - imagePosition.y,
        clientX: touch.clientX,
        clientY: touch.clientY
      });
    } else if (event.touches.length === 2) {
      // Two finger pinch - start zooming
      event.stopPropagation(); // Prevent other touch handlers
      setIsPinching(true);
      setIsDragging(false);
      const distance = getDistance(event.touches[0], event.touches[1]);
      setLastPinchDistance(distance);
    }
  };

  // Function to constrain image position to prevent it from going completely off screen
  const constrainPosition = (newX: number, newY: number, currentScale: number) => {
    if (!containerRef.current) return { x: newX, y: newY };

    const containerRect = containerRef.current.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;

    // Calculate scaled content dimensions (assuming content fills container initially)
    const scaledWidth = containerWidth * currentScale;
    const scaledHeight = containerHeight * currentScale;

    // Define minimum visible area (20% of content should remain visible)
    const minVisible = 0.2;
    const minVisibleWidth = scaledWidth * minVisible;
    const minVisibleHeight = scaledHeight * minVisible;

    // Calculate boundaries
    const maxX = containerWidth - minVisibleWidth;
    const minX = -(scaledWidth - minVisibleWidth);
    const maxY = containerHeight - minVisibleHeight;
    const minY = -(scaledHeight - minVisibleHeight);

    return {
      x: Math.max(minX, Math.min(maxX, newX)),
      y: Math.max(minY, Math.min(maxY, newY))
    };
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDragging) return;
    
    // Calculate new position
    const newPosition = {
      x: event.clientX - dragStart.x,
      y: event.clientY - dragStart.y,
    };

    // Apply boundary constraints
    const currentScale = isImageFile ? zoomLevel : pdfScale;
    const constrainedPosition = constrainPosition(newPosition.x, newPosition.y, currentScale);
    setImagePosition(constrainedPosition);
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    event.preventDefault(); // Prevent scrolling
    
    if (event.touches.length === 1 && isDragging && !isPinching) {
      // Single touch drag
      const touch = event.touches[0];
      const newPosition = {
        x: touch.clientX - dragStart.x,
        y: touch.clientY - dragStart.y,
      };

      // Apply boundary constraints
      const currentScale = isImageFile ? zoomLevel : pdfScale;
      const constrainedPosition = constrainPosition(newPosition.x, newPosition.y, currentScale);
      setImagePosition(constrainedPosition);
    } else if (event.touches.length === 2 && isPinching && containerRef.current) {
      // Two finger pinch zoom
      const distance = getDistance(event.touches[0], event.touches[1]);
      if (lastPinchDistance > 0) {
        const scale = distance / lastPinchDistance;
        
        // Calculate pinch center in screen coordinates relative to container
        const containerRect = containerRef.current.getBoundingClientRect();
        const pinchCenterX = (event.touches[0].clientX + event.touches[1].clientX) / 2 - containerRect.left;
        const pinchCenterY = (event.touches[0].clientY + event.touches[1].clientY) / 2 - containerRect.top;
        
        if (isImageFile) {
          const newZoom = Math.min(Math.max(zoomLevel * scale, 0.25), 4);
          if (newZoom !== zoomLevel) {
            // CSS transform: scale(zoomLevel) translate(imagePosition.x/zoomLevel, imagePosition.y/zoomLevel)
            // This is equivalent to: translate(imagePosition.x, imagePosition.y) scale(zoomLevel)
            
            // Find the point in unscaled image coordinates that corresponds to pinch center
            // screen_point = unscaled_point * current_scale + current_position
            // unscaled_point = (screen_point - current_position) / current_scale
            const unscaledX = (pinchCenterX - imagePosition.x) / zoomLevel;
            const unscaledY = (pinchCenterY - imagePosition.y) / zoomLevel;
            
            // Calculate new position to keep the same unscaled point at pinch center
            // screen_point = unscaled_point * new_scale + new_position
            // new_position = screen_point - unscaled_point * new_scale
            const newPosition = {
              x: pinchCenterX - (unscaledX * newZoom),
              y: pinchCenterY - (unscaledY * newZoom)
            };

            // Apply boundary constraints
            const constrainedPosition = constrainPosition(newPosition.x, newPosition.y, newZoom);
            setImagePosition(constrainedPosition);
            setZoomLevel(newZoom);
          }
        } else {
          const newScale = Math.min(Math.max(pdfScale * scale, 0.25), 4);
          if (newScale !== pdfScale) {
            // Same logic for PDF
            const unscaledX = (pinchCenterX - imagePosition.x) / pdfScale;
            const unscaledY = (pinchCenterY - imagePosition.y) / pdfScale;
            
            const newPosition = {
              x: pinchCenterX - (unscaledX * newScale),
              y: pinchCenterY - (unscaledY * newScale)
            };

            // Apply boundary constraints
            const constrainedPosition = constrainPosition(newPosition.x, newPosition.y, newScale);
            setImagePosition(constrainedPosition);
            setPdfScale(newScale);
          }
        }
      }
      setLastPinchDistance(distance);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragStart({ x: 0, y: 0, clientX: 0, clientY: 0 });
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    // Only reset states when all touches are gone
    if (event.touches.length === 0) {
      setIsDragging(false);
      setIsPinching(false);
      setLastPinchDistance(0);
      setDragStart({ x: 0, y: 0, clientX: 0, clientY: 0 });
    } else if (event.touches.length === 1 && isPinching) {
      // Switch from pinch to drag
      const touch = event.touches[0];
      setIsPinching(false);
      setIsDragging(true);
      setLastPinchDistance(0);
      setDragStart({
        x: touch.clientX - imagePosition.x,
        y: touch.clientY - imagePosition.y,
        clientX: touch.clientX,
        clientY: touch.clientY
      });
    }
  };

  // Single tap/click for pin placement
  const handleSingleClick = (event: React.MouseEvent | React.TouchEvent) => {
    if (!isAddingMarkup) return;

    // Prevent during drag operations or pinch
    if (isDragging || isPinching) return;

    // Only handle single touch taps
    if ('touches' in event && event.touches.length > 1) return;
    
    if (isImageFile) {
      handleImageClick(event as any);
    } else {
      handlePdfClick(event as any);
    }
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

  const handleMarkupClick = (markup: LayoutMarkup, event?: React.MouseEvent) => {
    event?.stopPropagation();
    
    if (isUnlocking && unlockingMarkupId === markup.id) {
      // User clicked to unlock and move this markup
      setSelectedMarkup(markup);
      setSelectedCartItem(markup.cartItemId || "");
      setComment(markup.comment || "");
      setNewMarkup({ x: markup.xPosition, y: markup.yPosition });
      setIsUnlocking(false);
      setUnlockingMarkupId(null);
      setHoveredMarkupId(null);
      
      // Delete the current markup so it can be repositioned
      deleteMarkupMutation.mutate(markup.id);
    } else {
      // Regular click - show details
      setSelectedMarkup(markup);
      setSelectedCartItem(markup.cartItemId || "");
      setComment(markup.comment || "");
      setNewMarkup(null);
    }
  };

  const handleMarkupHover = (markupId: string | null) => {
    if (!isDragging) {
      setHoveredMarkupId(markupId);
    }
  };

  const handleConfirmClick = (markupId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmedMarkups(prev => new Set(Array.from(prev).concat([markupId])));
    setHoveredMarkupId(null);
    toast({
      title: "Pin Confirmed!",
      description: "Pin is now locked to the layout and will move with navigation.",
    });
  };

  const handleUnlockClick = (markupId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setIsUnlocking(true);
    setUnlockingMarkupId(markupId);
    setIsAddingMarkup(true); // Enter marking mode for repositioning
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

  // Save all markups function
  const handleSaveAllMarkups = async () => {
    try {
      toast({
        title: "Saving markups...",
        description: "Please wait while we save your product placements.",
      });
      
      // Markups are already saved individually, so we just show confirmation
      toast({
        title: "Success!",
        description: `Successfully saved ${markups.length} product placement${markups.length !== 1 ? 's' : ''}.`,
      });
    } catch (error) {
      console.error('Error saving markups:', error);
      toast({
        title: "Save failed",
        description: "There was an error saving your markups. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-[98vw] w-full max-h-[98vh] h-full flex flex-col p-2 sm:p-4 overflow-hidden" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader className="pb-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
              <DialogTitle className="text-sm sm:text-base truncate">
                Layout Markup Editor - {drawing.fileName}
              </DialogTitle>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-pointer flex-shrink-0" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>Touch and drag to navigate the drawing. Use pinch gestures to zoom in and out. Tap on the drawing to mark product placement locations, then select products from your cart and add comments.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </DialogHeader>

        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Touch Controls and Save Button - Always visible at top */}
          <div className="flex items-center justify-between bg-white border rounded-lg p-2 shadow-sm flex-shrink-0 mb-3">
            {/* Left side - Touch Instructions */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className="hidden sm:inline">📱 Touch: Drag to move • Pinch to zoom • Tap to place pins</span>
              <span className="sm:hidden">📱 Drag • Pinch • Tap</span>
            </div>

            {/* Center - PDF Page Navigation */}
            {!isImageFile && pdfNumPages > 1 && (
              <div className="flex items-center gap-1 sm:gap-2">
                <div className="border-l border-gray-300 h-6 mx-2"></div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPdfPageNumber(prev => Math.max(prev - 1, 1))}
                  disabled={pdfPageNumber <= 1}
                  className="h-8 w-8 sm:h-9 sm:w-auto sm:px-3"
                >
                  ←
                </Button>
                <span className="text-xs sm:text-sm font-medium min-w-[60px] sm:min-w-[80px] text-center px-1 sm:px-2">
                  <span className="hidden sm:inline">Page </span>{pdfPageNumber}<span className="hidden sm:inline"> of {pdfNumPages}</span>
                  <span className="sm:hidden">/{pdfNumPages}</span>
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPdfPageNumber(prev => Math.min(prev + 1, pdfNumPages))}
                  disabled={pdfPageNumber >= pdfNumPages}
                  className="h-8 w-8 sm:h-9 sm:w-auto sm:px-3"
                >
                  →
                </Button>
              </div>
            )}

            {/* Right side - Save Button */}
            <Button
              onClick={handleSaveAllMarkups}
              className="h-8 sm:h-9 bg-green-600 hover:bg-green-700 text-white font-medium px-3 sm:px-4"
              size="sm"
            >
              <Save className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Save All</span>
              <span className="sm:hidden">Save</span>
            </Button>
          </div>

          {/* Main Content Area - Responsive layout with more space for drawing */}
          <div className="flex-1 flex flex-col xl:flex-row gap-3 min-h-0">
            {/* Drawing Display - Takes more space */}
            <div className="flex-1 xl:flex-[2] flex flex-col min-h-0">
              <div 
                className="relative border rounded-lg overflow-hidden bg-gray-50 flex-1 min-h-[400px] sm:min-h-[500px] xl:min-h-[600px] touch-manipulation"
                ref={containerRef}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
              {isImageFile ? (
                <div className="relative w-full h-full overflow-hidden">
                  {/* Loading indicator for images */}
                  {isImageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4 mx-auto"></div>
                        <p className="text-gray-600 font-medium">Loading image...</p>
                        <p className="text-gray-400 text-sm mt-1">Please wait while the drawing loads</p>
                      </div>
                    </div>
                  )}
                  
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
                      opacity: isImageLoading ? 0.1 : 1,
                      transition: 'opacity 0.2s ease-in-out',
                    }}
                    onLoad={handleImageLoad}
                    onError={handleImageError}
                    onMouseDown={handleMouseDown}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    onClick={handleSingleClick}
                    data-testid="markup-image"
                    draggable={false}
                  />
                  
                  {/* Existing Markups - Color Coordinated with Hover to Move */}
                  {markups.map((markup) => (
                    <div
                      key={markup.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
                      style={{
                        left: `${markup.xPosition}%`,
                        top: `${markup.yPosition}%`,
                        transform: `translate(-50%, -50%)`,
                      }}
                      onClick={(e) => handleMarkupClick(markup, e)}
                      onMouseEnter={() => handleMarkupHover(markup.id)}
                      onMouseLeave={() => handleMarkupHover(null)}
                      data-testid={`markup-${markup.id}`}
                    >
                      <div 
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold text-white ${
                          selectedMarkup?.id === markup.id
                            ? 'border-white shadow-lg ring-2 ring-yellow-400'
                            : confirmedMarkups.has(markup.id) 
                              ? 'border-white shadow-lg ring-2 ring-green-400' 
                              : 'border-white shadow-md'
                        }`}
                        style={{
                          backgroundColor: markup.cartItemId ? getProductColor(markup.cartItemId) : '#6B7280'
                        }}
                      >
                        <MapPin className="h-4 w-4" />
                      </div>
                      
                      {/* Show product name on hover */}
                      {markup.productName && (
                        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap max-w-40 truncate">
                          {markup.productName}
                        </div>
                      )}
                      
                      {/* Show "Confirm" and "Move" options on hover */}
                      {hoveredMarkupId === markup.id && !isUnlocking && (
                        <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded shadow-lg whitespace-nowrap flex">
                          {!confirmedMarkups.has(markup.id) && (
                            <button
                              onClick={(e) => handleConfirmClick(markup.id, e)}
                              className="px-3 py-2 hover:bg-green-600 bg-green-500 rounded-l transition-colors"
                            >
                              Confirm
                            </button>
                          )}
                          <button
                            onClick={(e) => handleUnlockClick(markup.id, e)}
                            className={`px-3 py-2 hover:bg-blue-600 bg-blue-500 transition-colors ${
                              confirmedMarkups.has(markup.id) ? 'rounded' : 'rounded-r'
                            }`}
                          >
                            Move
                          </button>
                        </div>
                      )}
                      
                      {/* Show repositioning instruction when unlocking */}
                      {isUnlocking && unlockingMarkupId === markup.id && (
                        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-orange-600 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap animate-pulse">
                          Click to unlock & move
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
                        transform: `translate(-50%, -50%)`,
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
                  onMouseDown={handleMouseDown}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  onClick={handleSingleClick}
                  style={{
                    cursor: isDragging ? 'grabbing' : (isAddingMarkup ? 'crosshair' : 'grab')
                  }}
                >
                  {/* Loading indicator for PDFs */}
                  {isPdfLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white z-20">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4 mx-auto"></div>
                        <p className="text-gray-600 font-medium">Loading PDF...</p>
                        <p className="text-gray-400 text-sm mt-1">Please wait while the document loads</p>
                      </div>
                    </div>
                  )}
                  
                  <div
                    style={{
                      transform: `scale(${pdfScale}) translate(${imagePosition.x / pdfScale}px, ${imagePosition.y / pdfScale}px)`,
                      transformOrigin: 'center center',
                      opacity: isPdfLoading ? 0.1 : 1,
                      transition: 'opacity 0.2s ease-in-out',
                    }}
                  >
                    <Document
                      file={drawing.fileUrl}
                      onLoadSuccess={onPdfLoadSuccess}
                      onLoadError={handlePdfError}
                      loading={null}
                      error={<div className="text-red-500 bg-white p-4 rounded">Failed to load PDF. Please try refreshing the page.</div>}
                    >
                      <Page
                        pageNumber={pdfPageNumber}
                        scale={1}
                        loading={null}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                    </Document>
                  </div>

                  {/* PDF Markups - Color Coordinated with Hover to Move */}
                  {markups.map((markup) => (
                    <div
                      key={markup.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
                      style={{
                        left: `${markup.xPosition}%`,
                        top: `${markup.yPosition}%`,
                        transform: `translate(-50%, -50%)`,
                      }}
                      onClick={(e) => handleMarkupClick(markup, e)}
                      onMouseEnter={() => handleMarkupHover(markup.id)}
                      onMouseLeave={() => handleMarkupHover(null)}
                      data-testid={`markup-${markup.id}`}
                    >
                      <div 
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold text-white ${
                          selectedMarkup?.id === markup.id
                            ? 'border-white shadow-lg ring-2 ring-yellow-400'
                            : confirmedMarkups.has(markup.id) 
                              ? 'border-white shadow-lg ring-2 ring-green-400' 
                              : 'border-white shadow-md'
                        }`}
                        style={{
                          backgroundColor: markup.cartItemId ? getProductColor(markup.cartItemId) : '#6B7280'
                        }}
                      >
                        <MapPin className="h-4 w-4" />
                      </div>
                      
                      {/* Show product name on hover */}
                      {markup.productName && (
                        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap max-w-40 truncate">
                          {markup.productName}
                        </div>
                      )}
                      
                      {/* Show "Confirm" and "Move" options on hover */}
                      {hoveredMarkupId === markup.id && !isUnlocking && (
                        <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded shadow-lg whitespace-nowrap flex">
                          {!confirmedMarkups.has(markup.id) && (
                            <button
                              onClick={(e) => handleConfirmClick(markup.id, e)}
                              className="px-3 py-2 hover:bg-green-600 bg-green-500 rounded-l transition-colors"
                            >
                              Confirm
                            </button>
                          )}
                          <button
                            onClick={(e) => handleUnlockClick(markup.id, e)}
                            className={`px-3 py-2 hover:bg-blue-600 bg-blue-500 transition-colors ${
                              confirmedMarkups.has(markup.id) ? 'rounded' : 'rounded-r'
                            }`}
                          >
                            Move
                          </button>
                        </div>
                      )}
                      
                      {/* Show repositioning instruction when unlocking */}
                      {isUnlocking && unlockingMarkupId === markup.id && (
                        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-orange-600 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap animate-pulse">
                          Click to unlock & move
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
                        transform: `translate(-50%, -50%)`,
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

            {/* Controls Panel - Responsive sidebar with better scrolling */}
            <div className="w-full xl:w-80 flex-shrink-0 flex flex-col min-h-0 max-h-full">
              <div className="flex-1 overflow-y-auto space-y-3 sm:space-y-4 pr-2 pb-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
                {/* Add Markup Control */}
                <div className="space-y-3">
                  <Button
                    onClick={() => setIsAddingMarkup(!isAddingMarkup)}
                    variant={isAddingMarkup ? "default" : "outline"}
                    className="w-full touch-manipulation h-10 sm:h-11 font-medium"
                    data-testid="button-toggle-add-markup"
                  >
                    <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                    {isAddingMarkup ? "Finish Marking" : "Start Marking Products"}
                  </Button>

                  {isAddingMarkup && (
                    <div className="p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="text-sm text-green-700 font-medium text-center space-y-1">
                        <p>
                          <span className="hidden sm:inline">Single click to place pins • Click-hold-drag to navigate</span>
                          <span className="sm:hidden">Tap to place pins • Hold-drag to move drawing</span>
                        </p>
                        {/* Show progress of marking products */}
                        {cartItems.length > 0 && (
                          <p className="text-xs text-green-600">
                            Products locked: {markups.length} of {cartItems.length}
                            {markups.length < cartItems.length && " - Keep placing pins for each product"}
                          </p>
                        )}
                        {isUnlocking && (
                          <p className="text-xs text-orange-600 animate-pulse">
                            Click the orange pin to unlock and reposition it
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* New Markup Form */}
                {newMarkup && (
                  <div className="space-y-4 p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <div className="flex items-center gap-3">
                      <h4 className="font-semibold text-sm sm:text-base text-gray-900">New Product Placement</h4>
                      {selectedCartItem && (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <span>Pin color:</span>
                          <div 
                            className="w-4 h-4 rounded-full border border-gray-300"
                            style={{ backgroundColor: getProductColor(selectedCartItem) }}
                          ></div>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="product-select" className="text-sm font-medium text-gray-700">Product *</Label>
                        <Select value={selectedCartItem} onValueChange={setSelectedCartItem}>
                          <SelectTrigger data-testid="select-cart-item" className="h-11 touch-manipulation border-gray-300 focus:border-blue-500">
                            <SelectValue placeholder="Select product from cart">
                              {selectedCartItem && (
                                <div className="flex items-center gap-3">
                                  <div 
                                    className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0"
                                    style={{ backgroundColor: getProductColor(selectedCartItem) }}
                                  ></div>
                                  <span className="text-sm">
                                    {cartItems.find(item => item.id === selectedCartItem)?.productName}
                                  </span>
                                </div>
                              )}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {cartItems
                              .filter(item => !markups.some(m => m.cartItemId === item.id)) // Only show unmarked products
                              .map((item) => (
                              <SelectItem key={item.id} value={item.id} className="touch-manipulation">
                                <div className="flex items-start gap-3 py-1">
                                  <div 
                                    className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0 mt-0.5"
                                    style={{ backgroundColor: getProductColor(item.id) }}
                                  ></div>
                                  <div className="flex flex-col items-start">
                                    <span className="text-sm font-medium">{item.productName} (Qty: {item.quantity})</span>
                                    {(item as any).applicationArea && (
                                      <span className="text-xs text-gray-500">{(item as any).applicationArea}</span>
                                    )}
                                  </div>
                                </div>
                              </SelectItem>
                            ))}
                            {cartItems.filter(item => !markups.some(m => m.cartItemId === item.id)).length === 0 && (
                              <div className="p-3 text-center text-gray-500 text-sm">
                                All products have been marked!
                              </div>
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="comment" className="text-sm font-medium text-gray-700">Comment</Label>
                        <Textarea
                          id="comment"
                          placeholder="e.g., tarmac floor, replace existing steel barrier"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          rows={3}
                          data-testid="textarea-comment"
                          className="touch-manipulation resize-none border-gray-300 focus:border-blue-500"
                        />
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button 
                          onClick={handleSaveNewMarkup} 
                          disabled={!selectedCartItem} 
                          className="flex-1 h-11 touch-manipulation font-medium bg-blue-600 hover:bg-blue-700"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          Save
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setNewMarkup(null)}
                          className="h-11 px-4 touch-manipulation border-gray-300"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Selected Markup Editor */}
                {selectedMarkup && (
                  <div className="space-y-4 p-4 bg-blue-50 border border-blue-200 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold text-sm sm:text-base text-gray-900">Edit Placement</h4>
                        {selectedCartItem && (
                          <div className="flex items-center gap-2 text-xs text-gray-600">
                            <span>Pin color:</span>
                            <div 
                              className="w-4 h-4 rounded-full border border-gray-300"
                              style={{ backgroundColor: getProductColor(selectedCartItem) }}
                            ></div>
                          </div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMarkupMutation.mutate(selectedMarkup.id)}
                        className="text-red-600 hover:bg-red-100 h-9 w-9 touch-manipulation"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-gray-700">Product</Label>
                        <Select value={selectedCartItem} onValueChange={setSelectedCartItem}>
                          <SelectTrigger className="h-11 touch-manipulation border-gray-300 focus:border-blue-500">
                            <SelectValue placeholder="Select product from cart">
                              {selectedCartItem && (
                                <div className="flex items-center gap-3">
                                  <div 
                                    className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0"
                                    style={{ backgroundColor: getProductColor(selectedCartItem) }}
                                  ></div>
                                  <span className="text-sm">
                                    {cartItems.find(item => item.id === selectedCartItem)?.productName}
                                  </span>
                                </div>
                              )}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {cartItems.map((item) => (
                              <SelectItem key={item.id} value={item.id} className="touch-manipulation">
                                <div className="flex items-start gap-3 py-1">
                                  <div 
                                    className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0 mt-0.5"
                                    style={{ backgroundColor: getProductColor(item.id) }}
                                  ></div>
                                  <div className="flex flex-col items-start">
                                    <span className="text-sm font-medium">{item.productName} (Qty: {item.quantity})</span>
                                    {(item as any).applicationArea && (
                                      <span className="text-xs text-gray-500">{(item as any).applicationArea}</span>
                                    )}
                                  </div>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="edit-comment" className="text-sm font-medium text-gray-700">Comment</Label>
                        <Textarea
                          id="edit-comment"
                          placeholder="e.g., tarmac floor, replace existing steel barrier"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          rows={3}
                          className="touch-manipulation resize-none border-gray-300 focus:border-blue-500"
                        />
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button 
                          onClick={handleUpdateMarkup} 
                          className="flex-1 h-11 touch-manipulation font-medium bg-blue-600 hover:bg-blue-700"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          Update
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setSelectedMarkup(null)}
                          className="h-11 px-4 touch-manipulation border-gray-300"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Existing Placements List */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm sm:text-base text-gray-900 pb-1 border-b border-gray-200">
                    Existing Placements ({markups.length})
                  </h4>
                  
                  {markups.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                        <MapPin className="h-6 w-6 text-gray-400" />
                      </div>
                      <p className="text-xs sm:text-sm text-gray-500">
                        No product placements yet.
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Click "Add Markup" to get started.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {markups.map((markup, index) => (
                        <div
                          key={markup.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-all duration-200 touch-manipulation ${
                            selectedMarkup?.id === markup.id
                              ? 'border-blue-500 bg-blue-50 shadow-sm'
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                          onClick={() => handleMarkupClick(markup)}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3">
                                <div 
                                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white border border-gray-300 flex-shrink-0"
                                  style={{ backgroundColor: markup.cartItemId ? getProductColor(markup.cartItemId) : '#6B7280' }}
                                >
                                  {index + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <span className="font-medium text-xs sm:text-sm truncate text-gray-900 block">
                                    {markup.productName || 'No product selected'}
                                  </span>
                                  {/* Show application area if available from the cart item */}
                                  {(cartItems.find(item => item.id === markup.cartItemId) as any)?.applicationArea && (
                                    <span className="text-xs text-gray-500 block truncate">
                                      {(cartItems.find(item => item.id === markup.cartItemId) as any)?.applicationArea}
                                    </span>
                                  )}
                                </div>
                              </div>
                              {markup.comment && (
                                <p className="text-xs text-gray-600 mt-2 ml-9 line-clamp-2">
                                  {markup.comment}
                                </p>
                              )}
                            </div>
                            <Badge variant="secondary" className="text-xs flex-shrink-0 bg-gray-100 text-gray-600">
                              {Math.round(markup.xPosition)}%, {Math.round(markup.yPosition)}%
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}