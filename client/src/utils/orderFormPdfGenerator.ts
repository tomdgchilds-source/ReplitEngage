import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface SignatureField {
  name: string;
  jobTitle: string;
  mobile: string;
  signedAt?: string;
  signed?: boolean;
}

interface OrderFormPdfData {
  orderNumber: string;
  customerName?: string;
  customerJobTitle?: string;
  customerCompany?: string;
  customerMobile?: string;
  customerEmail?: string;
  orderDate: string;
  items: any[];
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

export async function generateOrderFormPDF(orderData: OrderFormPdfData, formatPrice: (value: number) => string) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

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
      pdf.addPage();
      currentPage++;
      yPos = margin;
      addHeader();
      return true;
    }
    return false;
  };

  // Helper function to add A-SAFE header to each page
  const addHeader = () => {
    // Yellow header bar
    pdf.setFillColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
    pdf.rect(0, 0, pageWidth, 30, 'F');
    
    // A-SAFE Logo text
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('A-SAFE', margin, 20);
    
    // Division text
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('MIDDLE EAST & AFRICA', margin, 26);
    
    // Order Form text on right
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('ORDER FORM', pageWidth - margin, 20, { align: 'right' });
    
    yPos = 40;
  };

  // Helper function to add section header with underline
  const addSectionHeader = (title: string, icon?: string) => {
    checkPageOverflow(20);
    
    // Section background
    pdf.setFillColor(asafeLightGray.r, asafeLightGray.g, asafeLightGray.b);
    pdf.rect(margin - 5, yPos - 5, contentWidth + 10, 12, 'F');
    
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(title.toUpperCase(), margin, yPos + 3);
    yPos += 10;
    
    // Yellow underline
    pdf.setDrawColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
    pdf.setLineWidth(2);
    pdf.line(margin, yPos, margin + 40, yPos);
    yPos += 8;
  };

  // Helper function to add a two-column field
  const addTwoColumnField = (label1: string, value1: string, label2: string, value2: string) => {
    const colWidth = contentWidth / 2 - 5;
    
    // Left column
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text(label1, margin, yPos);
    
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    const lines1 = pdf.splitTextToSize(value1 || 'N/A', colWidth);
    pdf.text(lines1, margin, yPos + 5);
    
    // Right column
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text(label2, margin + contentWidth / 2, yPos);
    
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    const lines2 = pdf.splitTextToSize(value2 || 'N/A', colWidth);
    pdf.text(lines2, margin + contentWidth / 2, yPos + 5);
    
    yPos += Math.max(lines1.length, lines2.length) * 5 + 8;
  };

  // Start document with header
  addHeader();

  // Project Reference Box
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.5);
  pdf.rect(margin, yPos, contentWidth, 45, 'FD');
  
  // Project details in structured format
  const projectY = yPos + 8;
  
  // Left side project details
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Project Ref:', margin + 5, projectY);
  pdf.setFont('helvetica', 'normal');
  pdf.text(orderData.customerCompany || 'N/A', margin + 30, projectY);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Date:', margin + 5, projectY + 7);
  pdf.setFont('helvetica', 'normal');
  pdf.text(new Date(orderData.orderDate).toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  }), margin + 30, projectY + 7);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Rev:', margin + 5, projectY + 14);
  pdf.setFont('helvetica', 'normal');
  pdf.text('1', margin + 30, projectY + 14);
  
  // Right side project details
  const rightX = margin + contentWidth / 2;
  pdf.setFont('helvetica', 'bold');
  pdf.text('Quote Ref:', rightX, projectY);
  pdf.setFont('helvetica', 'normal');
  pdf.text(orderData.orderNumber, rightX + 25, projectY);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Drawing Ref:', rightX, projectY + 7);
  pdf.setFont('helvetica', 'normal');
  pdf.text('N/A', rightX + 30, projectY + 7);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Option:', rightX, projectY + 14);
  pdf.setFont('helvetica', 'normal');
  pdf.text('1', rightX + 20, projectY + 14);
  
  yPos += 50;

  // Customer Information Section
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(200, 200, 200);
  pdf.rect(margin, yPos, contentWidth, 55, 'FD');
  
  const custY = yPos + 8;
  
  // Client details - left column
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Client Name:', margin + 5, custY);
  pdf.setFont('helvetica', 'normal');
  pdf.text(orderData.customerCompany || 'N/A', margin + 35, custY);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Attention:', margin + 5, custY + 7);
  pdf.setFont('helvetica', 'normal');
  pdf.text(orderData.customerName || 'N/A', margin + 35, custY + 7);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Email:', margin + 5, custY + 14);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text(orderData.customerEmail || 'N/A', margin + 35, custY + 14);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Mobile:', margin + 5, custY + 21);
  pdf.setFont('helvetica', 'normal');
  pdf.text(orderData.customerMobile || 'N/A', margin + 35, custY + 21);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Tel:', margin + 5, custY + 28);
  pdf.setFont('helvetica', 'normal');
  pdf.text('N/A', margin + 35, custY + 28);
  
  // A-SAFE representative details - right column
  pdf.setFont('helvetica', 'bold');
  pdf.text('Division:', rightX, custY);
  pdf.setFont('helvetica', 'normal');
  pdf.text('A-SAFE Middle East', rightX + 35, custY);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Representative:', rightX, custY + 7);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Sales Team', rightX + 35, custY + 7);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Email:', rightX, custY + 14);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text('sales@asafe.ae', rightX + 35, custY + 14);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Mobile:', rightX, custY + 21);
  pdf.setFont('helvetica', 'normal');
  pdf.text('+971 4 884 2422', rightX + 35, custY + 21);
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Tel:', rightX, custY + 28);
  pdf.setFont('helvetica', 'normal');
  pdf.text('+971 4 884 2422', rightX + 35, custY + 28);
  
  yPos += 60;

  // PROPOSED SOLUTIONS header
  checkPageOverflow(30);
  addSectionHeader('PROPOSED SOLUTIONS');

  // Group items by application area/category
  const groupedItems: { [key: string]: any[] } = {};
  orderData.items.forEach(item => {
    const key = item.applicationArea || item.category || 'General Protection';
    if (!groupedItems[key]) {
      groupedItems[key] = [];
    }
    groupedItems[key].push(item);
  });

  // Display items by group
  Object.entries(groupedItems).forEach(([groupName, items], groupIndex) => {
    checkPageOverflow(30);
    
    // Group header
    pdf.setFillColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
    pdf.rect(margin, yPos, contentWidth, 8, 'F');
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(`${String.fromCharCode(65 + groupIndex)}: ${groupName}`, margin + 2, yPos + 5);
    yPos += 12;
    
    items.forEach((item, itemIndex) => {
      checkPageOverflow(25);
      
      // Item box
      pdf.setFillColor(255, 255, 255);
      pdf.setDrawColor(220, 220, 220);
      pdf.setLineWidth(0.3);
      pdf.rect(margin, yPos, contentWidth, 20, 'FD');
      
      // Solution name
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
      pdf.text('Solution:', margin + 2, yPos + 5);
      pdf.setFont('helvetica', 'normal');
      pdf.text(item.productName, margin + 20, yPos + 5);
      
      // Product Details link-style text
      pdf.setTextColor(0, 100, 200);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Product Details', pageWidth - margin - 25, yPos + 5);
      
      // Impact rating badge
      if (item.impactRating) {
        pdf.setFillColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
        pdf.rect(margin + 2, yPos + 8, 30, 6, 'F');
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
        pdf.text(`${item.impactRating}J`, margin + 17, yPos + 12, { align: 'center' });
      }
      
      // Quantity and pricing info
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
      pdf.text(`Qty: ${item.quantity} ${item.pricingType === 'linear_meter' ? 'm' : 'units'}`, margin + 40, yPos + 12);
      pdf.text(`Unit: ${formatPrice(item.unitPrice)}`, margin + 80, yPos + 12);
      
      // Total price
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
      pdf.text(`Total: ${formatPrice(item.totalPrice)}`, pageWidth - margin - 25, yPos + 12);
      
      yPos += 25;
    });
    
    yPos += 5;
  });

  // QUOTE TO SUPPLY section on new page
  pdf.addPage();
  currentPage++;
  addHeader();
  addSectionHeader('QUOTE TO SUPPLY');

  // Table header
  pdf.setFillColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.rect(margin, yPos, contentWidth, 8, 'F');
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 255, 255);
  pdf.text('Item Description', margin + 2, yPos + 5);
  pdf.text('Length (m)', margin + 90, yPos + 5);
  pdf.text('Qty.', margin + 115, yPos + 5);
  pdf.text('Unit Price', margin + 130, yPos + 5);
  pdf.text('Total (' + orderData.currency + ')', margin + 155, yPos + 5);
  yPos += 10;

  // Table rows
  orderData.items.forEach((item, index) => {
    checkPageOverflow(8);
    
    // Alternate row colors
    if (index % 2 === 0) {
      pdf.setFillColor(250, 250, 250);
      pdf.rect(margin, yPos, contentWidth, 7, 'F');
    }
    
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    
    // Truncate long product names
    const maxNameLength = 45;
    const itemName = item.productName.length > maxNameLength 
      ? item.productName.substring(0, maxNameLength) + '...' 
      : item.productName;
    
    pdf.text(itemName, margin + 2, yPos + 4);
    pdf.text(item.pricingType === 'linear_meter' ? item.quantity.toString() : '-', margin + 90, yPos + 4);
    pdf.text(item.quantity.toString(), margin + 115, yPos + 4);
    pdf.text(formatPrice(item.unitPrice), margin + 130, yPos + 4);
    pdf.text(formatPrice(item.totalPrice), margin + 155, yPos + 4);
    
    yPos += 7;
  });

  // Summary section
  yPos += 10;
  checkPageOverflow(80);
  
  // Goods Total
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.5);
  pdf.line(margin + 100, yPos, pageWidth - margin, yPos);
  yPos += 5;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Goods Total', margin + 100, yPos);
  pdf.text(orderData.currency, margin + 145, yPos);
  pdf.text(formatPrice(orderData.subtotal), pageWidth - margin - 5, yPos, { align: 'right' });
  yPos += 8;
  
  // Discount if applicable
  if (orderData.discountAmount > 0) {
    pdf.setFont('helvetica', 'normal');
    pdf.text('Special Project Discount', margin + 100, yPos);
    pdf.text(orderData.currency, margin + 145, yPos);
    pdf.setTextColor(34, 197, 94);
    pdf.text('-' + formatPrice(orderData.discountAmount), pageWidth - margin - 5, yPos, { align: 'right' });
    yPos += 8;
    
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Goods Total after Discount', margin + 100, yPos);
    pdf.text(orderData.currency, margin + 145, yPos);
    pdf.text(formatPrice(orderData.subtotal - orderData.discountAmount), pageWidth - margin - 5, yPos, { align: 'right' });
    yPos += 8;
  }
  
  // Service Package
  if (orderData.servicePackageCost > 0) {
    pdf.setFont('helvetica', 'normal');
    pdf.text(orderData.servicePackage || 'Service Package', margin + 100, yPos);
    pdf.text(orderData.currency, margin + 145, yPos);
    pdf.text(formatPrice(orderData.servicePackageCost), pageWidth - margin - 5, yPos, { align: 'right' });
    yPos += 8;
  }
  
  // Delivery and Installation
  pdf.setFont('helvetica', 'normal');
  pdf.text('Material Packing, Customs Documentation', margin + 60, yPos);
  pdf.text(orderData.currency, margin + 145, yPos);
  const deliveryInstallTotal = orderData.deliveryCharge + orderData.installationCharge;
  pdf.text(formatPrice(deliveryInstallTotal), pageWidth - margin - 5, yPos, { align: 'right' });
  yPos += 5;
  pdf.text('And Door to Door Delivery + Installation', margin + 60, yPos);
  yPos += 10;
  
  // Grand Total
  pdf.setFillColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
  pdf.rect(margin + 55, yPos - 2, contentWidth - 55, 10, 'F');
  
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Grand Total (Ex. VAT)', margin + 60, yPos + 4);
  pdf.text(orderData.currency, margin + 145, yPos + 4);
  pdf.text(formatPrice(orderData.grandTotal), pageWidth - margin - 5, yPos + 4, { align: 'right' });
  
  // TERMS & CONDITIONS on new page
  pdf.addPage();
  currentPage++;
  addHeader();
  addSectionHeader('TERMS & CONDITIONS');
  
  // Terms table
  const terms = [
    { label: 'Quotation Validity:', value: '30 Days', note: 'From date of quotation' },
    { label: 'Lead time:', value: '10-12 weeks', note: 'Subject to availability' },
    { label: 'Payment terms:', value: '50% pre-payment upon order confirmation', note: '' },
    { label: '', value: 'Balance payment for material & carriage cost 30 days from date of material delivery', note: '' },
    { label: '', value: '100% installation due 30 days from installation completion', note: '' },
    { label: 'Warranty:', value: '24 Months', note: 'Against manufacturing defects' }
  ];
  
  // Draw terms table
  pdf.setFillColor(asafeLightGray.r, asafeLightGray.g, asafeLightGray.b);
  pdf.rect(margin, yPos, contentWidth, 60, 'F');
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.3);
  pdf.rect(margin, yPos, contentWidth, 60, 'S');
  
  let termY = yPos + 8;
  terms.forEach(term => {
    if (term.label) {
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
      pdf.text(term.label, margin + 5, termY);
    }
    
    pdf.setFont('helvetica', 'normal');
    pdf.text(term.value, margin + 45, termY);
    
    if (term.note) {
      pdf.setFontSize(9);
      pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
      pdf.text(term.note, margin + 120, termY);
    }
    
    termY += 8;
  });
  
  yPos += 65;
  
  // Standard conditions text
  pdf.setFontSize(9);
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
    'Please note we do not accept retention deductions or any contractor discounts.',
    '',
    'In the case where installation is unreasonably delayed by Client after delivery of products (>10days), A-Safe reserves the right to issue the final invoice for 100% of the order value.',
    '',
    'All products remain the property of A-Safe until final invoice payment is received.',
    '',
    'A-Safe is not responsible for the removal of any existing barriers, bollards or floor repair works unless specifically listed in the quotation.'
  ];
  
  conditions.forEach(condition => {
    if (condition) {
      checkPageOverflow(10);
      const lines = pdf.splitTextToSize(condition, contentWidth - 10);
      pdf.text(lines, margin + 5, yPos);
      yPos += lines.length * 4;
    } else {
      yPos += 2;
    }
  });
  
  // Signature Section on new page
  pdf.addPage();
  currentPage++;
  addHeader();
  addSectionHeader('AUTHORIZATION & SIGN-OFF');
  
  // Technical Approval Section
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
  pdf.setLineWidth(2);
  pdf.rect(margin, yPos, contentWidth, 50, 'FD');
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Technical Approval', margin + 5, yPos + 8);
  
  yPos += 15;
  
  if (orderData.technicalSignature?.signed) {
    // Display existing signature
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text('Signed by:', margin + 5, yPos);
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(orderData.technicalSignature.name || 'N/A', margin + 30, yPos);
    
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text('Job Title:', margin + 90, yPos);
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(orderData.technicalSignature.jobTitle || 'N/A', margin + 115, yPos);
    yPos += 8;
    
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text('Mobile:', margin + 5, yPos);
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(orderData.technicalSignature.mobile || 'N/A', margin + 30, yPos);
    
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text('Date:', margin + 90, yPos);
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(orderData.technicalSignature.signedAt ? new Date(orderData.technicalSignature.signedAt).toLocaleDateString() : 'N/A', margin + 115, yPos);
  } else {
    // Add fillable fields
    pdf.setFontSize(9);
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    
    // Name field
    pdf.text('Name:', margin + 5, yPos);
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.3);
    pdf.rect(margin + 20, yPos - 4, 60, 6);
    
    // Job Title field
    pdf.text('Job Title:', margin + 90, yPos);
    pdf.rect(margin + 110, yPos - 4, 60, 6);
    yPos += 10;
    
    // Mobile field
    pdf.text('Mobile:', margin + 5, yPos);
    pdf.rect(margin + 20, yPos - 4, 60, 6);
    
    // Date field
    pdf.text('Date:', margin + 90, yPos);
    pdf.rect(margin + 110, yPos - 4, 60, 6);
    yPos += 10;
    
    // Signature field
    pdf.text('Signature:', margin + 5, yPos);
    pdf.rect(margin + 25, yPos - 4, 145, 8);
  }
  
  yPos += 20;
  
  // Commercial Approval Section
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(asafeYellow.r, asafeYellow.g, asafeYellow.b);
  pdf.setLineWidth(2);
  pdf.rect(margin, yPos, contentWidth, 50, 'FD');
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
  pdf.text('Commercial Approval', margin + 5, yPos + 8);
  
  yPos += 15;
  
  if (orderData.commercialSignature?.signed) {
    // Display existing signature
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text('Signed by:', margin + 5, yPos);
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(orderData.commercialSignature.name || 'N/A', margin + 30, yPos);
    
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text('Job Title:', margin + 90, yPos);
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(orderData.commercialSignature.jobTitle || 'N/A', margin + 115, yPos);
    yPos += 8;
    
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text('Mobile:', margin + 5, yPos);
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(orderData.commercialSignature.mobile || 'N/A', margin + 30, yPos);
    
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    pdf.text('Date:', margin + 90, yPos);
    pdf.setTextColor(asafeBlack.r, asafeBlack.g, asafeBlack.b);
    pdf.text(orderData.commercialSignature.signedAt ? new Date(orderData.commercialSignature.signedAt).toLocaleDateString() : 'N/A', margin + 115, yPos);
  } else {
    // Add fillable fields
    pdf.setFontSize(9);
    pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
    
    // Name field
    pdf.text('Name:', margin + 5, yPos);
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.3);
    pdf.rect(margin + 20, yPos - 4, 60, 6);
    
    // Job Title field
    pdf.text('Job Title:', margin + 90, yPos);
    pdf.rect(margin + 110, yPos - 4, 60, 6);
    yPos += 10;
    
    // Mobile field
    pdf.text('Mobile:', margin + 5, yPos);
    pdf.rect(margin + 20, yPos - 4, 60, 6);
    
    // Date field
    pdf.text('Date:', margin + 90, yPos);
    pdf.rect(margin + 110, yPos - 4, 60, 6);
    yPos += 10;
    
    // Signature field
    pdf.text('Signature:', margin + 5, yPos);
    pdf.rect(margin + 25, yPos - 4, 145, 8);
  }
  
  // Footer on all pages
  addPageNumber();
  
  // Add A-SAFE footer info
  yPos = pageHeight - 20;
  pdf.setFontSize(8);
  pdf.setTextColor(asafeGray.r, asafeGray.g, asafeGray.b);
  pdf.text('A-SAFE MIDDLE EAST | www.asafe.ae | sales@asafe.ae | +971 4 884 2422', pageWidth / 2, yPos, { align: 'center' });
  pdf.text('Leading the world in workplace safety barrier systems', pageWidth / 2, yPos + 4, { align: 'center' });

  // Save the PDF
  pdf.save(`A-SAFE_Order_${orderData.orderNumber}_${new Date().toISOString().split('T')[0]}.pdf`);
}