import jsPDF from 'jspdf';

interface SignatureField {
  name: string;
  jobTitle: string;
  mobile: string;
  signedAt?: string;
  signed?: boolean;
}

interface OrderItem {
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  impactRating?: number;
  pricingType?: string;
  imageUrl?: string;
  category?: string;
  applicationArea?: string;
}

interface OrderFormPdfData {
  orderNumber: string;
  customerName?: string;
  customerJobTitle?: string;
  customerCompany?: string;
  customerMobile?: string;
  customerEmail?: string;
  orderDate: string;
  items: OrderItem[];
  servicePackage?: string;
  discountOptions?: string[];
  totalAmount: number;
  currency: string;
  technicalSignature?: SignatureField;
  commercialSignature?: SignatureField;
  impactCalculation?: any;
  subtotal: number;
  discountAmount: number;
  servicePackageCost: number;
  deliveryCharge: number;
  installationCharge: number;
  grandTotal: number;
}

// Helper to load image as base64
async function loadImageAsBase64(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0);
      const dataURL = canvas.toDataURL('image/jpeg');
      resolve(dataURL);
    };
    img.onerror = () => resolve(''); // Return empty string if image fails
    img.src = url;
  });
}

export async function generateOrderFormPDF(orderData: OrderFormPdfData, formatPrice: (value: number) => string) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  }) as any; // Type assertion to access extended methods

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  let yPos = margin;
  let currentPage = 1;

  // A-SAFE Brand Colors
  const asafeYellow = { r: 255, g: 199, b: 44 };
  const asafeBlack = { r: 0, g: 0, b: 0 };
  const asafeGray = { r: 100, g: 100, b: 100 };
  const asafeLightGray = { r: 245, g: 245, b: 245 };

  // Determine company name based on currency
  const getCompanyName = () => {
    if (orderData.currency === 'SAR') {
      return 'A-SAFE KSA';
    } else if (orderData.currency === 'AED') {
      return 'A-SAFE UAE';
    }
    return 'A-SAFE MIDDLE EAST';
  };

  const divisionName = getCompanyName();

  // Load logo image
  const logoBase64 = await loadImageAsBase64('/attached_assets/A-SAFE_Logo_Strapline_Secondary_Version_1756418903354.jpg');

  // Load product images
  const productImages: { [key: string]: string } = {};
  for (const item of orderData.items) {
    if (item.imageUrl) {
      productImages[item.productName] = await loadImageAsBase64(item.imageUrl);
    }
  }

  // Helper function to add page number
  const addPageNumber = () => {
    pdf.setFontSize(8);
    pdf.setTextColor(150, 150, 150);
    pdf.text(`Page ${currentPage}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  };

  // Helper function to check page overflow
  const checkPageOverflow = (requiredSpace: number) => {
    if (yPos + requiredSpace > pageHeight - 25) {
      addPageNumber();
      addFooter();
      pdf.addPage();
      currentPage++;
      yPos = margin;
      addHeader();
      return true;
    }
    return false;
  };

  // Helper function to add footer - simplified as requested
  const addFooter = () => {
    const footerY = pageHeight - 15;
    pdf.setFontSize(10);
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text('www.asafe.ae | sales@asafe.ae | +971 4 884 2422', pageWidth / 2, footerY, { align: 'center' });
  };

  // Helper function to add A-SAFE header to each page
  const addHeader = () => {
    // Yellow header bar
    pdf.setFillColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
    pdf.rect(0, 0, pageWidth, 35, 'F');
    
    // Add actual A-SAFE logo image
    if (logoBase64) {
      try {
        pdf.addImage(logoBase64, 'JPEG', margin - 5, 5, 80, 25);
      } catch (e) {
        // Fallback to text if image fails
        pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
        pdf.setFontSize(20);
        pdf.setFont('helvetica', 'bold');
        pdf.text('A-SAFE', margin, 18);
        pdf.setFontSize(7);
        pdf.setFont('helvetica', 'normal');
        pdf.text('PIONEERING WORKPLACE SAFETY', margin, 24);
      }
    } else {
      // Fallback text logo
      pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('A-SAFE', margin, 18);
      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'normal');
      pdf.text('PIONEERING WORKPLACE SAFETY', margin, 24);
    }
    
    // Order Form text on right
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text('ORDER FORM', pageWidth - margin, 20, { align: 'right' });
    
    yPos = 45;
  };

  // Helper function to add section header with clean underline
  const addSectionHeader = (title: string) => {
    checkPageOverflow(20);
    
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(title.toUpperCase(), margin, yPos);
    
    // Yellow underline
    pdf.setDrawColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
    pdf.setLineWidth(2);
    pdf.line(margin, yPos + 2, pageWidth - margin, yPos + 2);
    yPos += 12;
  };

  // Start document with header
  addHeader();

  // Project Reference Box - Clean layout without overlapping
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(220, 220, 220);
  pdf.setLineWidth(0.3);
  pdf.rect(margin, yPos, contentWidth, 30, 'FD');
  
  // Project details in clean two-column format
  const leftCol = margin + 5;
  const rightCol = margin + contentWidth / 2;
  const labelWidth = 28;
  
  pdf.setFontSize(9);
  
  // Left column
  let detailY = yPos + 7;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Project Ref:', leftCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  const projectRef = (orderData.customerCompany || 'N/A').substring(0, 25);
  pdf.text(projectRef, leftCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Date:', leftCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text(new Date(orderData.orderDate).toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  }), leftCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Rev:', leftCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('1', leftCol + labelWidth, detailY);
  
  // Right column
  detailY = yPos + 7;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Quote Ref:', rightCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text(orderData.orderNumber, rightCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Drawing Ref:', rightCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('N/A', rightCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Option:', rightCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('1', rightCol + labelWidth, detailY);
  
  yPos += 35;

  // Customer Information Section - Clean layout
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(220, 220, 220);
  pdf.setLineWidth(0.3);
  pdf.rect(margin, yPos, contentWidth, 45, 'FD');
  
  // Client details - clean two-column layout
  detailY = yPos + 7;
  
  // Left column - Client info
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Client Name:', leftCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  const clientCompany = (orderData.customerCompany || 'N/A').substring(0, 25);
  pdf.text(clientCompany, leftCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Attention:', leftCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text(orderData.customerName || 'N/A', leftCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Email:', leftCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.setFontSize(8);
  const email = (orderData.customerEmail || 'N/A').substring(0, 28);
  pdf.text(email, leftCol + labelWidth, detailY);
  
  pdf.setFontSize(9);
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Mobile:', leftCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text(orderData.customerMobile || 'N/A', leftCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Tel:', leftCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('N/A', leftCol + labelWidth, detailY);
  
  // Right column - A-SAFE representative
  detailY = yPos + 7;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Division:', rightCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text(divisionName, rightCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Representative:', rightCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Sales Team', rightCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Email:', rightCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.setFontSize(8);
  pdf.text('sales@asafe.ae', rightCol + labelWidth, detailY);
  
  pdf.setFontSize(9);
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Mobile:', rightCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('+971 4 884 2422', rightCol + labelWidth, detailY);
  
  detailY += 6;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Tel:', rightCol, detailY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('+971 4 884 2422', rightCol + labelWidth, detailY);
  
  yPos += 50;

  // PROPOSED SOLUTIONS header
  checkPageOverflow(30);
  addSectionHeader('PROPOSED SOLUTIONS');

  // Group items by application area/category
  const groupedItems: { [key: string]: OrderItem[] } = {};
  orderData.items.forEach(item => {
    const key = item.applicationArea || item.category || 'Rack Protection';
    const formattedKey = key.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
    if (!groupedItems[formattedKey]) {
      groupedItems[formattedKey] = [];
    }
    groupedItems[formattedKey].push(item);
  });

  // Display items by group with clean layout
  let groupLetter = 65; // ASCII for 'A'
  Object.entries(groupedItems).forEach(([groupName, items]) => {
    checkPageOverflow(30);
    
    // Group header with letter designation
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(`${String.fromCharCode(groupLetter++)}: ${groupName}`, margin, yPos);
    yPos += 10;
    
    items.forEach((item) => {
      checkPageOverflow(35);
      
      // Product box with actual image
      pdf.setFillColor(255, 255, 255);
      pdf.setDrawColor(220, 220, 220);
      pdf.setLineWidth(0.3);
      
      // Main product container
      pdf.rect(margin, yPos, contentWidth, 25, 'FD');
      
      // Add actual product image if available
      if (productImages[item.productName]) {
        try {
          pdf.addImage(productImages[item.productName], 'JPEG', margin + 2, yPos + 2, 21, 21);
        } catch (e) {
          // If image fails, show placeholder
          pdf.setFillColor(250, 250, 250);
          pdf.rect(margin + 2, yPos + 2, 21, 21, 'FD');
        }
      }
      
      // Product details
      const textX = margin + 27;
      
      // Solution name
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
      pdf.text('Solution:', textX, yPos + 6);
      
      pdf.setFont('helvetica', 'normal');
      const productName = item.productName;
      const maxProductLength = 45;
      const displayName = productName.length > maxProductLength 
        ? productName.substring(0, maxProductLength) + '...'
        : productName;
      pdf.text(displayName, textX + 18, yPos + 6);
      
      // Product Details link
      pdf.setTextColor(0, 100, 200);
      pdf.setFontSize(8);
      pdf.text('Product Details', pageWidth - margin - 3, yPos + 6, { align: 'right' });
      
      // Impact rating if available
      if (item.impactRating) {
        pdf.setFillColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
        pdf.roundedRect(textX, yPos + 10, 25, 6, 1, 1, 'F');
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
        pdf.text(`${item.impactRating}J`, textX + 12.5, yPos + 14, { align: 'center' });
      }
      
      // Quantity and pricing
      const priceY = yPos + 14;
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
      
      const qtyText = `Qty: ${item.quantity} ${item.pricingType === 'linear_meter' ? 'meters' : 'units'}`;
      pdf.text(qtyText, textX + 30, priceY);
      
      pdf.text(`Unit: ${formatPrice(item.unitPrice)}`, textX + 70, priceY);
      
      // Total price
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
      pdf.text(`Total: ${formatPrice(item.totalPrice)}`, pageWidth - margin - 3, priceY, { align: 'right' });
      
      yPos += 30;
    });
    
    yPos += 5;
  });

  // QUOTE TO SUPPLY section on new page
  pdf.addPage();
  currentPage++;
  addHeader();
  addSectionHeader('QUOTE TO SUPPLY');

  // Table header with clean design
  pdf.setFillColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.rect(margin, yPos, contentWidth, 8, 'F');
  
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 255, 255);
  pdf.text('Item Description', margin + 2, yPos + 5);
  pdf.text('Length (m)', margin + 100, yPos + 5, { align: 'center' });
  pdf.text('Qty.', margin + 120, yPos + 5, { align: 'center' });
  pdf.text('Unit Price', margin + 140, yPos + 5, { align: 'center' });
  pdf.text(`Total (${orderData.currency})`, pageWidth - margin - 2, yPos + 5, { align: 'right' });
  yPos += 10;

  // Table rows with alternating colors
  orderData.items.forEach((item, index) => {
    checkPageOverflow(8);
    
    // Alternate row colors for better readability
    if (index % 2 === 0) {
      pdf.setFillColor(250, 250, 250);
      pdf.rect(margin, yPos - 1, contentWidth, 7, 'F');
    }
    
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    
    // Item name with truncation
    const maxNameLength = 50;
    const itemName = item.productName.length > maxNameLength 
      ? item.productName.substring(0, maxNameLength - 3) + '...' 
      : item.productName;
    
    pdf.text(itemName, margin + 2, yPos + 3);
    pdf.text(item.pricingType === 'linear_meter' ? item.quantity.toString() : '-', margin + 100, yPos + 3, { align: 'center' });
    pdf.text(item.quantity.toString(), margin + 120, yPos + 3, { align: 'center' });
    pdf.text(`${orderData.currency} ${formatPrice(item.unitPrice).replace(orderData.currency, '').trim()}`, margin + 140, yPos + 3, { align: 'center' });
    pdf.text(`${orderData.currency} ${formatPrice(item.totalPrice).replace(orderData.currency, '').trim()}`, pageWidth - margin - 2, yPos + 3, { align: 'right' });
    
    yPos += 7;
  });

  // Summary section with clean layout
  yPos += 10;
  checkPageOverflow(90);
  
  // Divider line
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.5);
  pdf.line(margin + 80, yPos, pageWidth - margin, yPos);
  yPos += 7;
  
  // Summary items with proper spacing and no overflow
  pdf.setFontSize(10);
  
  // Goods Total
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Goods Total', margin + 80, yPos);
  pdf.text(`${orderData.currency}`, pageWidth - margin - 45, yPos, { align: 'right' });
  pdf.text(formatPrice(orderData.subtotal).replace(orderData.currency, '').trim(), pageWidth - margin - 2, yPos, { align: 'right' });
  yPos += 10;
  
  // Discount if applicable
  if (orderData.discountAmount > 0) {
    pdf.setFont('helvetica', 'normal');
    pdf.text('Special Project Discount', margin + 80, yPos);
    pdf.text(`${orderData.currency}`, pageWidth - margin - 45, yPos, { align: 'right' });
    pdf.setTextColor(34, 197, 94);
    pdf.text('-' + formatPrice(orderData.discountAmount).replace(orderData.currency, '').trim(), pageWidth - margin - 2, yPos, { align: 'right' });
    yPos += 10;
    
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Goods Total after Discount', margin + 80, yPos);
    pdf.text(`${orderData.currency}`, pageWidth - margin - 45, yPos, { align: 'right' });
    pdf.text(formatPrice(orderData.subtotal - orderData.discountAmount).replace(orderData.currency, '').trim(), pageWidth - margin - 2, yPos, { align: 'right' });
    yPos += 10;
  }
  
  // Service Package
  if (orderData.servicePackageCost > 0) {
    pdf.setFont('helvetica', 'normal');
    pdf.text(orderData.servicePackage || 'Service Package', margin + 80, yPos);
    pdf.text(`${orderData.currency}`, pageWidth - margin - 45, yPos, { align: 'right' });
    pdf.text(formatPrice(orderData.servicePackageCost).replace(orderData.currency, '').trim(), pageWidth - margin - 2, yPos, { align: 'right' });
    yPos += 10;
  }
  
  // Delivery and Installation - split into two lines properly
  pdf.setFont('helvetica', 'normal');
  pdf.text('Material Packing, Customs Documentation', margin + 50, yPos);
  pdf.text(`${orderData.currency}`, pageWidth - margin - 45, yPos + 3, { align: 'right' });
  yPos += 6;
  pdf.text('And Door to Door Delivery + Installation', margin + 50, yPos);
  const deliveryInstallTotal = orderData.deliveryCharge + orderData.installationCharge;
  pdf.text(formatPrice(deliveryInstallTotal).replace(orderData.currency, '').trim(), pageWidth - margin - 2, yPos - 3, { align: 'right' });
  yPos += 12;
  
  // Grand Total with highlighted background
  pdf.setFillColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
  pdf.rect(margin + 45, yPos - 3, contentWidth - 45, 10, 'F');
  
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Grand Total (Ex. VAT)', margin + 50, yPos + 3);
  pdf.text(`${orderData.currency}`, pageWidth - margin - 45, yPos + 3, { align: 'right' });
  pdf.text(formatPrice(orderData.grandTotal).replace(orderData.currency, '').trim(), pageWidth - margin - 2, yPos + 3, { align: 'right' });
  
  // TERMS & CONDITIONS on new page
  pdf.addPage();
  currentPage++;
  addHeader();
  addSectionHeader('TERMS & CONDITIONS');
  
  // Terms table with proper text wrapping
  const terms = [
    { label: 'Quotation Validity:', value: '30 Days', note: 'From date of quotation' },
    { label: 'Lead time:', value: '10-12 weeks', note: 'Subject to availability' },
    { label: 'Payment terms:', value: '50% pre-payment upon order confirmation', note: '' }
  ];
  
  // Draw terms table with proper formatting
  pdf.setFillColor(asafeLightGray.r, asafeLightGray.g, asafeLightGray.b);
  pdf.rect(margin, yPos, contentWidth, 40, 'F');
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.3);
  pdf.rect(margin, yPos, contentWidth, 40, 'S');
  
  let termY = yPos + 8;
  terms.forEach(term => {
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(term.label, margin + 5, termY);
    
    pdf.setFont('helvetica', 'normal');
    pdf.text(term.value, margin + 45, termY);
    
    if (term.note) {
      pdf.setFontSize(8);
      pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
      pdf.text(term.note, margin + 140, termY);
    }
    
    termY += 8;
  });
  
  // Additional payment terms  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Balance payment for material & carriage cost 30 days from date of', margin + 5, termY);
  termY += 5;
  pdf.text('material delivery', margin + 5, termY);
  termY += 5;
  pdf.text('100% installation due 30 days from installation completion', margin + 5, termY);
  
  yPos += 45;
  
  // Warranty
  pdf.setFillColor(asafeLightGray.r, asafeLightGray.g, asafeLightGray.b);
  pdf.rect(margin, yPos, contentWidth, 10, 'F');
  pdf.setDrawColor(200, 200, 200);
  pdf.rect(margin, yPos, contentWidth, 10, 'S');
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Warranty:', margin + 5, yPos + 7);
  pdf.setFont('helvetica', 'normal');
  pdf.text('24 Months', margin + 45, yPos + 7);
  pdf.setFontSize(8);
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('Against manufacturing defects', margin + 140, yPos + 7);
  
  yPos += 15;
  
  // Standard conditions text
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  
  const conditions = [
    'Concrete bases are required where a suitable concrete floor slab is not available. This is not included in the above quote unless listed.',
    '',
    'It is the clients responsibility to offload the materials/pallets from the delivery vehicle at the destination unless specifically mentioned above. It is the clients responsibility to store the materials in a suitable location at the site prior to installation unless otherwise stated above.',
    '',
    'Images as depicted on the product details are for representational purposes only, and may not picture the actual product quoted for.',
    '',
    'Our standard products are produced with yellow impact rails and black posts units to provide hazard warning colouring (unless otherwise specified) within typical working environments.',
    '',
    'Please note that although all of our products are UV stabilised for impact performance, the yellow colour is primarily intended for internal use as direct sunlight may cause some degree of bleaching effect over a period of time.',
    '',
    'If the quoted barrier is for external application likely to be in direct sunlight, consideration should be given to accepting the impact rails in either a grey or black colour.',
    '',
    'The above prices include the supply of all standard zinc galvanized post floor-fixing bolts, unless specified otherwise as stainless steel/ countersunk/ chemical fixings, etc.',
    '',
    'Please note we do not accept retention deductions or any contractor discounts.'
  ];
  
  conditions.forEach(condition => {
    if (condition) {
      checkPageOverflow(10);
      const lines = pdf.splitTextToSize(condition, contentWidth - 10);
      pdf.text(lines, margin + 5, yPos);
      yPos += lines.length * 3.5;
    } else {
      yPos += 2;
    }
  });
  
  // Additional conditions at bottom
  checkPageOverflow(20);
  const additionalConditions = [
    'In the case where installation is unreasonably delayed by Client after delivery of products (>10days), A-Safe reserves the right to issue the final invoice for 100% of the order value.',
    '',
    'All products remain the property of A-Safe until final invoice payment is received.',
    '',
    'A-Safe is not responsible for the removal of any existing barriers, bollards or floor repair works unless specifically listed in the quotation.'
  ];
  
  additionalConditions.forEach(condition => {
    if (condition) {
      const lines = pdf.splitTextToSize(condition, contentWidth - 10);
      pdf.text(lines, margin + 5, yPos);
      yPos += lines.length * 3.5;
    } else {
      yPos += 2;
    }
  });
  
  // Signature Section on new page
  pdf.addPage();
  currentPage++;
  addHeader();
  addSectionHeader('AUTHORIZATION & SIGN-OFF');
  
  // Technical Approval Section with fillable fields
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
  pdf.setLineWidth(1);
  pdf.rect(margin, yPos, contentWidth, 45, 'FD');
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Technical Approval', margin + 5, yPos + 8);
  
  yPos += 15;
  
  // Add editable form fields for Technical Approval
  pdf.setFontSize(9);
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  
  // Name field
  pdf.text('Name:', margin + 5, yPos);
  const techNameField = pdf.textField({
    fieldName: 'tech_name',
    x: margin + 20,
    y: yPos - 5,
    width: 60,
    height: 7,
    fontSize: 9
  });
  
  // Job Title field
  pdf.text('Job Title:', margin + 95, yPos);
  const techJobField = pdf.textField({
    fieldName: 'tech_job',
    x: margin + 115,
    y: yPos - 5,
    width: 60,
    height: 7,
    fontSize: 9
  });
  yPos += 10;
  
  // Mobile field
  pdf.text('Mobile:', margin + 5, yPos);
  const techMobileField = pdf.textField({
    fieldName: 'tech_mobile',
    x: margin + 20,
    y: yPos - 5,
    width: 60,
    height: 7,
    fontSize: 9
  });
  
  // Date field
  pdf.text('Date:', margin + 95, yPos);
  const techDateField = pdf.textField({
    fieldName: 'tech_date',
    x: margin + 115,
    y: yPos - 5,
    width: 60,
    height: 7,
    fontSize: 9
  });
  yPos += 10;
  
  // Signature field
  pdf.text('Signature:', margin + 5, yPos);
  const techSignField = pdf.textField({
    fieldName: 'tech_signature',
    x: margin + 25,
    y: yPos - 5,
    width: 145,
    height: 9,
    fontSize: 9
  });
  
  yPos += 20;
  
  // Commercial Approval Section with fillable fields
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
  pdf.setLineWidth(1);
  pdf.rect(margin, yPos, contentWidth, 45, 'FD');
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Commercial Approval', margin + 5, yPos + 8);
  
  yPos += 15;
  
  // Add editable form fields for Commercial Approval
  pdf.setFontSize(9);
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  
  // Name field
  pdf.text('Name:', margin + 5, yPos);
  const commNameField = pdf.textField({
    fieldName: 'comm_name',
    x: margin + 20,
    y: yPos - 5,
    width: 60,
    height: 7,
    fontSize: 9
  });
  
  // Job Title field
  pdf.text('Job Title:', margin + 95, yPos);
  const commJobField = pdf.textField({
    fieldName: 'comm_job',
    x: margin + 115,
    y: yPos - 5,
    width: 60,
    height: 7,
    fontSize: 9
  });
  yPos += 10;
  
  // Mobile field
  pdf.text('Mobile:', margin + 5, yPos);
  const commMobileField = pdf.textField({
    fieldName: 'comm_mobile',
    x: margin + 20,
    y: yPos - 5,
    width: 60,
    height: 7,
    fontSize: 9
  });
  
  // Date field
  pdf.text('Date:', margin + 95, yPos);
  const commDateField = pdf.textField({
    fieldName: 'comm_date',
    x: margin + 115,
    y: yPos - 5,
    width: 60,
    height: 7,
    fontSize: 9
  });
  yPos += 10;
  
  // Signature field
  pdf.text('Signature:', margin + 5, yPos);
  const commSignField = pdf.textField({
    fieldName: 'comm_signature',
    x: margin + 25,
    y: yPos - 5,
    width: 145,
    height: 9,
    fontSize: 9
  });
  
  // Add footer and page number on last page
  addPageNumber();
  addFooter();

  // Save the PDF with company-specific naming
  const companyPrefix = orderData.currency === 'SAR' ? 'A-SAFE-KSA' : orderData.currency === 'AED' ? 'A-SAFE-UAE' : 'A-SAFE';
  pdf.save(`${companyPrefix}_Order_${orderData.orderNumber}_${new Date().toISOString().split('T')[0]}.pdf`);
}