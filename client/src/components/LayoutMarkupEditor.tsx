import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Pen, Save, Trash2, Info, Plus, ShoppingCart } from "lucide-react";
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

interface DrawingPoint {
  x: number;
  y: number;
}

interface MarkupPath {
  id?: string;
  points: DrawingPoint[];
  cartItemId?: string;
  productName?: string;
  comment?: string;
  color?: string;
}

export function LayoutMarkupEditor({ isOpen, onClose, drawing, cartItems }: LayoutMarkupEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [markups, setMarkups] = useState<LayoutMarkup[]>([]);
  const [selectedMarkup, setSelectedMarkup] = useState<LayoutMarkup | null>(null);
  const [currentPath, setCurrentPath] = useState<MarkupPath | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isInDrawMode, setIsInDrawMode] = useState(false);
  const [showProductSelector, setShowProductSelector] = useState(false);
  const [pendingPath, setPendingPath] = useState<MarkupPath | null>(null);
  const [showAddProductModal, setShowAddProductModal] = useState(false);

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
  const [hoveredMarkupId, setHoveredMarkupId] = useState<string | null>(null);
  const [pdfNumPages, setPdfNumPages] = useState<number>(1);
  const [pdfPageNumber, setPdfPageNumber] = useState<number>(1);
  const [pdfScale, setPdfScale] = useState<number>(1);
  const [isImageLoading, setIsImageLoading] = useState<boolean>(true);
  const [isPdfLoading, setIsPdfLoading] = useState<boolean>(true);
  const [lastPinchDistance, setLastPinchDistance] = useState<number>(0);
  const [isPinching, setIsPinching] = useState<boolean>(false);
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  const [touchStartPos, setTouchStartPos] = useState<{ x: number; y: number } | null>(null);
  const pdfContainerRef = useRef<HTMLDivElement>(null);

  // New product form states
  const [newProductName, setNewProductName] = useState("");
  const [newProductQuantity, setNewProductQuantity] = useState("1");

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
      endX?: number;
      endY?: number;
      pathData?: string;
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
      setCurrentPath(null);
      setPendingPath(null);
      setSelectedCartItem("");
      setComment("");
      setShowProductSelector(false);
      
      toast({
        title: "Drawing Saved!",
        description: "Barrier placement marking has been saved to the layout.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save drawing. Please try again.",
        variant: "destructive",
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
        title: "Drawing Deleted",
        description: "Barrier placement marking has been removed.",
      });
    },
  });

  // Function to add new product to cart
  const addProductToCartMutation = useMutation({
    mutationFn: async (productData: { productName: string; quantity: number }) => {
      return apiRequest("/api/cart", "POST", productData);
    },
    onSuccess: (newProduct) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      setNewProductName("");
      setNewProductQuantity("1");
      setShowAddProductModal(false);
      
      // Auto-select the new product for the current path
      if (pendingPath) {
        setSelectedCartItem(newProduct.id);
      }
      
      toast({
        title: "Product Added",
        description: "New product has been added to your cart and can now be linked to barriers.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add product to cart.",
        variant: "destructive",
      });
    },
  });

  // Convert coordinates relative to the image/PDF container
  const getRelativeCoordinates = (clientX: number, clientY: number) => {
    const rect = (imageRef.current || pdfContainerRef.current)?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };

    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    return { x, y };
  };

  // Long press detection for starting draw mode
  const handleTouchStart = (event: React.TouchEvent) => {
    if (event.touches.length === 1 && !isInDrawMode && !isDrawing) {
      const touch = event.touches[0];
      setTouchStartPos({ x: touch.clientX, y: touch.clientY });
      
      const timer = setTimeout(() => {
        setIsInDrawMode(true);
        setTouchStartPos(null);
        toast({
          title: "Draw Mode Activated",
          description: "Draw freely to mark barrier placements. Tap outside to finish.",
        });
      }, 800); // 800ms long press
      
      setLongPressTimer(timer);
    } else if (event.touches.length === 2) {
      // Pinch gesture handling
      setIsPinching(true);
      setIsDragging(false);
      const distance = getDistance(event.touches[0], event.touches[1]);
      setLastPinchDistance(distance);
    } else if (event.touches.length === 1 && isInDrawMode) {
      // Start drawing if in draw mode
      const touch = event.touches[0];
      const coords = getRelativeCoordinates(touch.clientX, touch.clientY);
      startDrawing(coords);
    }
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    event.preventDefault(); // Prevent scrolling while drawing

    if (longPressTimer && touchStartPos && event.touches.length === 1) {
      const touch = event.touches[0];
      const deltaX = Math.abs(touch.clientX - touchStartPos.x);
      const deltaY = Math.abs(touch.clientY - touchStartPos.y);
      
      // Cancel long press if touch moved too much
      if (deltaX > 10 || deltaY > 10) {
        clearTimeout(longPressTimer);
        setLongPressTimer(null);
        setTouchStartPos(null);
      }
    }

    if (isDrawing && event.touches.length === 1) {
      // Continue drawing
      const touch = event.touches[0];
      const coords = getRelativeCoordinates(touch.clientX, touch.clientY);
      continueDrawing(coords);
    } else if (event.touches.length === 1 && isDragging && !isPinching && !isDrawing) {
      // Handle pan gestures
      const touch = event.touches[0];
      const newPosition = {
        x: touch.clientX - dragStart.x,
        y: touch.clientY - dragStart.y,
      };
      const currentScale = isImageFile ? zoomLevel : pdfScale;
      const constrainedPosition = constrainPosition(newPosition.x, newPosition.y, currentScale);
      setImagePosition(constrainedPosition);
    } else if (event.touches.length === 2 && isPinching && containerRef.current) {
      // Pinch zoom
      const distance = getDistance(event.touches[0], event.touches[1]);
      if (lastPinchDistance > 0) {
        const scale = distance / lastPinchDistance;
        const containerRect = containerRef.current.getBoundingClientRect();
        const pinchCenterX = (event.touches[0].clientX + event.touches[1].clientX) / 2 - containerRect.left;
        const pinchCenterY = (event.touches[0].clientY + event.touches[1].clientY) / 2 - containerRect.top;
        
        if (isImageFile) {
          const newZoom = Math.min(Math.max(zoomLevel * scale, 0.25), 4);
          if (newZoom !== zoomLevel) {
            const unscaledX = (pinchCenterX - imagePosition.x) / zoomLevel;
            const unscaledY = (pinchCenterY - imagePosition.y) / zoomLevel;
            
            const newPosition = {
              x: pinchCenterX - (unscaledX * newZoom),
              y: pinchCenterY - (unscaledY * newZoom)
            };

            const constrainedPosition = constrainPosition(newPosition.x, newPosition.y, newZoom);
            setImagePosition(constrainedPosition);
            setZoomLevel(newZoom);
          }
        } else {
          const newScale = Math.min(Math.max(pdfScale * scale, 0.25), 4);
          if (newScale !== pdfScale) {
            const unscaledX = (pinchCenterX - imagePosition.x) / pdfScale;
            const unscaledY = (pinchCenterY - imagePosition.y) / pdfScale;
            
            const newPosition = {
              x: pinchCenterX - (unscaledX * newScale),
              y: pinchCenterY - (unscaledY * newScale)
            };

            const constrainedPosition = constrainPosition(newPosition.x, newPosition.y, newScale);
            setImagePosition(constrainedPosition);
            setPdfScale(newScale);
          }
        }
      }
      setLastPinchDistance(distance);
    }
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
      setTouchStartPos(null);
    }

    if (isDrawing && event.touches.length === 0) {
      // Finish drawing
      finishDrawing();
    } else if (event.touches.length === 0) {
      setIsDragging(false);
      setIsPinching(false);
      setLastPinchDistance(0);
      setDragStart({ x: 0, y: 0, clientX: 0, clientY: 0 });
    } else if (event.touches.length === 1 && isPinching) {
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

  // Mouse drawing functionality
  const handleMouseDown = (event: React.MouseEvent) => {
    if (isInDrawMode) {
      const coords = getRelativeCoordinates(event.clientX, event.clientY);
      startDrawing(coords);
    } else if (!isPinching) {
      setIsDragging(true);
      setDragStart({
        x: event.clientX - imagePosition.x,
        y: event.clientY - imagePosition.y,
        clientX: event.clientX,
        clientY: event.clientY
      });
    }
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (isDrawing) {
      const coords = getRelativeCoordinates(event.clientX, event.clientY);
      continueDrawing(coords);
    } else if (isDragging && !isDrawing) {
      const newPosition = {
        x: event.clientX - dragStart.x,
        y: event.clientY - dragStart.y,
      };
      const currentScale = isImageFile ? zoomLevel : pdfScale;
      const constrainedPosition = constrainPosition(newPosition.x, newPosition.y, currentScale);
      setImagePosition(constrainedPosition);
    }
  };

  const handleMouseUp = () => {
    if (isDrawing) {
      finishDrawing();
    } else {
      setIsDragging(false);
      setDragStart({ x: 0, y: 0, clientX: 0, clientY: 0 });
    }
  };

  // Drawing path functionality
  const startDrawing = (coords: DrawingPoint) => {
    setIsDrawing(true);
    setCurrentPath({
      points: [coords],
      color: '#3B82F6' // Default drawing color
    });
  };

  const continueDrawing = (coords: DrawingPoint) => {
    if (!currentPath || !isDrawing) return;

    // Add point to current path if it's far enough from the last point (smooth drawing)
    const lastPoint = currentPath.points[currentPath.points.length - 1];
    const distance = Math.sqrt(
      Math.pow(coords.x - lastPoint.x, 2) + Math.pow(coords.y - lastPoint.y, 2)
    );
    
    if (distance > 0.5) { // Minimum distance threshold for smoother lines
      setCurrentPath(prev => prev ? {
        ...prev,
        points: [...prev.points, coords]
      } : null);
    }
  };

  const finishDrawing = () => {
    if (!currentPath || currentPath.points.length < 2) {
      setIsDrawing(false);
      setCurrentPath(null);
      return;
    }

    setIsDrawing(false);
    setIsInDrawMode(false);
    setPendingPath(currentPath);
    setShowProductSelector(true);
    setCurrentPath(null);
  };

  // Generate SVG path string from points
  const generatePathString = (points: DrawingPoint[]) => {
    if (points.length < 2) return '';
    
    let pathString = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 1; i < points.length; i++) {
      pathString += ` L ${points[i].x} ${points[i].y}`;
    }
    
    return pathString;
  };

  // Parse stored path data back to points (for existing markups)
  const parsePathData = (markup: LayoutMarkup): DrawingPoint[] => {
    try {
      if (markup.pathData) {
        return JSON.parse(markup.pathData);
      } else {
        // Fallback for old line markups
        return [
          { x: markup.xPosition, y: markup.yPosition },
          { x: markup.endX || markup.xPosition, y: markup.endY || markup.yPosition }
        ];
      }
    } catch {
      return [
        { x: markup.xPosition, y: markup.yPosition },
        { x: markup.endX || markup.xPosition, y: markup.endY || markup.yPosition }
      ];
    }
  };

  const getDistance = (touch1: React.Touch, touch2: React.Touch) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const constrainPosition = (newX: number, newY: number, currentScale: number) => {
    if (!containerRef.current) return { x: newX, y: newY };

    const containerRect = containerRef.current.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;

    const scaledWidth = containerWidth * currentScale;
    const scaledHeight = containerHeight * currentScale;

    const minVisible = 0.2;
    const minVisibleWidth = scaledWidth * minVisible;
    const minVisibleHeight = scaledHeight * minVisible;

    const maxX = containerWidth - minVisibleWidth;
    const minX = -(scaledWidth - minVisibleWidth);
    const maxY = containerHeight - minVisibleHeight;
    const minY = -(scaledHeight - minVisibleHeight);

    return {
      x: Math.max(minX, Math.min(maxX, newX)),
      y: Math.max(minY, Math.min(maxY, newY))
    };
  };

  const onPdfLoadSuccess = ({ numPages }: { numPages: number }) => {
    setPdfNumPages(numPages);
    setPdfPageNumber(1);
    setIsPdfLoading(false);
  };

  const handleImageLoad = () => {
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

  const handleSavePathMarkup = () => {
    if (!pendingPath || !selectedCartItem || pendingPath.points.length < 2) {
      toast({
        title: "Missing Information",
        description: "Please select a product from your cart.",
        variant: "destructive",
      });
      return;
    }

    const cartItem = cartItems.find(item => item.id === selectedCartItem);
    if (!cartItem) return;

    // Use first point as primary position, store full path as JSON
    const firstPoint = pendingPath.points[0];
    
    createMarkupMutation.mutate({
      cartItemId: selectedCartItem,
      productName: cartItem.productName,
      xPosition: firstPoint.x,
      yPosition: firstPoint.y,
      pathData: JSON.stringify(pendingPath.points),
      comment: comment.trim() || undefined,
    });
  };

  const handleAddNewProduct = () => {
    if (!newProductName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter a product name.",
        variant: "destructive",
      });
      return;
    }

    addProductToCartMutation.mutate({
      productName: newProductName.trim(),
      quantity: parseInt(newProductQuantity) || 1,
    });
  };

  const handleClose = () => {
    setCurrentPath(null);
    setPendingPath(null);
    setSelectedMarkup(null);
    setSelectedCartItem("");
    setComment("");
    setIsInDrawMode(false);
    setIsDrawing(false);
    setShowProductSelector(false);
    setShowAddProductModal(false);
    onClose();
  };

  const handleMarkupClick = (markup: LayoutMarkup) => {
    setSelectedMarkup(markup);
    setSelectedCartItem(markup.cartItemId || "");
    setComment(markup.comment || "");
  };

  if (!drawing) return null;

  const isImageFile = drawing.fileType === 'image' || 
    drawing.fileName.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-[98vw] w-full max-h-[98vh] h-full flex flex-col p-2 sm:p-4 overflow-hidden" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader className="pb-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Pen className="h-4 w-4 sm:h-5 sm:w-5" />
              <DialogTitle className="text-sm sm:text-base truncate">
                Barrier Layout Designer - {drawing.fileName}
              </DialogTitle>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-gray-400 hover:text-gray-600 cursor-pointer flex-shrink-0" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>Long press to activate drawing mode, then draw freely like pen and paper to mark barrier placements. Link each drawing to products.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </DialogHeader>

        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Touch Controls */}
          <div className="flex items-center justify-between bg-white border rounded-lg p-2 shadow-sm flex-shrink-0 mb-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className="hidden sm:inline">✋ Long press to start • Draw freely like pen & paper • Pinch to zoom</span>
              <span className="sm:hidden">✋ Long press • Draw • Pinch</span>
            </div>

            {/* PDF Page Navigation */}
            {!isImageFile && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPdfPageNumber(Math.max(1, pdfPageNumber - 1))}
                  disabled={pdfPageNumber <= 1}
                  className="h-8 w-8 p-0"
                >
                  ←
                </Button>
                <span className="text-xs sm:text-sm font-medium min-w-[60px] sm:min-w-[80px] text-center px-1 sm:px-2">
                  {pdfPageNumber} / {pdfNumPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPdfPageNumber(Math.min(pdfNumPages, pdfPageNumber + 1))}
                  disabled={pdfPageNumber >= pdfNumPages}
                  className="h-8 w-8 p-0"
                >
                  →
                </Button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Badge variant={isInDrawMode ? "default" : "outline"} className="text-xs">
                {isInDrawMode ? "Drawing Mode" : "Navigation Mode"}
              </Badge>
              {isDrawing && (
                <Badge variant="secondary" className="text-xs animate-pulse">
                  Drawing...
                </Badge>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col xl:flex-row gap-3 min-h-0">
            {/* Drawing Area */}
            <div className="flex-1 relative bg-gray-100 rounded-lg overflow-hidden touch-manipulation min-h-0 border-2 border-dashed border-gray-300">
              <div 
                ref={containerRef}
                className="w-full h-full relative overflow-hidden cursor-crosshair"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                style={{ cursor: isInDrawMode ? 'crosshair' : isDragging ? 'grabbing' : 'grab' }}
              >
                {isImageFile ? (
                  <img
                    ref={imageRef}
                    src={drawing.fileUrl}
                    alt={drawing.fileName}
                    className="max-w-none select-none pointer-events-none"
                    style={{
                      transform: `translate(${imagePosition.x}px, ${imagePosition.y}px) scale(${zoomLevel})`,
                      transformOrigin: '0 0',
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                    onLoad={handleImageLoad}
                    onError={handleImageError}
                    draggable={false}
                  />
                ) : (
                  <div
                    ref={pdfContainerRef}
                    className="w-full h-full relative"
                    style={{
                      transform: `translate(${imagePosition.x}px, ${imagePosition.y}px) scale(${pdfScale})`,
                      transformOrigin: '0 0',
                    }}
                  >
                    <Document file={drawing.fileUrl} onLoadSuccess={onPdfLoadSuccess} onLoadError={handlePdfError}>
                      <Page
                        pageNumber={pdfPageNumber}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                        width={containerRef.current?.offsetWidth || 800}
                      />
                    </Document>
                  </div>
                )}

                {/* SVG overlay for drawings */}
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  style={{ 
                    transform: `translate(${imagePosition.x}px, ${imagePosition.y}px) scale(${isImageFile ? zoomLevel : pdfScale})`,
                    transformOrigin: '0 0'
                  }}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  {/* Render existing markup paths */}
                  {markups.map((markup, index) => {
                    const points = parsePathData(markup);
                    const color = markup.cartItemId ? getProductColor(markup.cartItemId) : '#6B7280';
                    const pathString = generatePathString(points);
                    
                    return (
                      <g key={markup.id}>
                        <path
                          d={pathString}
                          stroke={color}
                          strokeWidth="0.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                          style={{ filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.3))' }}
                        />
                        {/* Label near the start of the path */}
                        {points.length > 0 && (
                          <g>
                            <circle
                              cx={points[0].x}
                              cy={points[0].y}
                              r="1.5"
                              fill={color}
                              stroke="white"
                              strokeWidth="0.3"
                            />
                            <text
                              x={points[0].x}
                              y={points[0].y}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fill="white"
                              fontSize="1"
                              fontWeight="bold"
                            >
                              {index + 1}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Render current drawing path */}
                  {currentPath && currentPath.points.length > 1 && (
                    <path
                      d={generatePathString(currentPath.points)}
                      stroke={currentPath.color}
                      strokeWidth="0.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                      strokeDasharray="2,1"
                      style={{ filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.3))' }}
                    />
                  )}

                  {/* Render pending path */}
                  {pendingPath && pendingPath.points.length > 1 && (
                    <path
                      d={generatePathString(pendingPath.points)}
                      stroke="#F59E0B"
                      strokeWidth="0.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                      strokeDasharray="3,2"
                      style={{ filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.3))' }}
                    />
                  )}
                </svg>

                {/* Loading states */}
                {isImageLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <div className="text-center">
                      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                      <p className="text-sm text-gray-600">Loading image...</p>
                    </div>
                  </div>
                )}

                {isPdfLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <div className="text-center">
                      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                      <p className="text-sm text-gray-600">Loading PDF...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Controls Panel */}
            <div className="w-full xl:w-80 flex-shrink-0 flex flex-col min-h-0 max-h-full">
              <div className="flex-1 overflow-y-auto space-y-3 sm:space-y-4 pr-2 pb-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
                {/* Drawing Instructions */}
                <div className="p-3 sm:p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-sm text-blue-700 font-medium text-center space-y-1">
                    <p>✋ Long press to start drawing</p>
                    <p>✏️ Draw freely like pen and paper</p>
                    <p>🔗 Link drawings to products</p>
                  </div>
                </div>

                {/* Existing Drawings */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm sm:text-base text-gray-900 pb-1 border-b border-gray-200">
                    Barrier Markings ({markups.length})
                  </h4>
                  
                  {markups.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                        <Pen className="h-6 w-6 text-gray-400" />
                      </div>
                      <p className="text-xs sm:text-sm text-gray-500">
                        No barrier markings yet.
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Long press to start drawing.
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
                                  {markup.comment && (
                                    <p className="text-xs text-gray-500 mt-1 truncate">
                                      {markup.comment}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteMarkupMutation.mutate(markup.id);
                              }}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 h-6 w-6 p-0"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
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

        {/* Product Selector Modal */}
        <Dialog open={showProductSelector} onOpenChange={setShowProductSelector}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Link Drawing to Product</DialogTitle>
              <DialogDescription>
                Select which product this drawing represents
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="product-select">Select Product</Label>
                <Select value={selectedCartItem} onValueChange={setSelectedCartItem}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a product from your cart" />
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

              <div className="text-center">
                <p className="text-sm text-gray-500 mb-2">Or</p>
                <Button
                  variant="outline"
                  onClick={() => setShowAddProductModal(true)}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Product
                </Button>
              </div>

              <div>
                <Label htmlFor="comment">Comment (Optional)</Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add any notes about this barrier placement..."
                  className="resize-none"
                  rows={2}
                />
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowProductSelector(false);
                    setPendingPath(null);
                    setSelectedCartItem("");
                    setComment("");
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSavePathMarkup}
                  disabled={!selectedCartItem}
                  className="flex-1"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Drawing
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add New Product Modal */}
        <Dialog open={showAddProductModal} onOpenChange={setShowAddProductModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
              <DialogDescription>
                Create a new product to link with this drawing
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="product-name">Product Name</Label>
                <Input
                  id="product-name"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  placeholder="Enter product name..."
                />
              </div>

              <div>
                <Label htmlFor="product-quantity">Quantity</Label>
                <Input
                  id="product-quantity"
                  type="number"
                  min="1"
                  value={newProductQuantity}
                  onChange={(e) => setNewProductQuantity(e.target.value)}
                />
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddProductModal(false);
                    setNewProductName("");
                    setNewProductQuantity("1");
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddNewProduct}
                  disabled={!newProductName.trim()}
                  className="flex-1"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Add to Cart
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}