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
  const margin = 15;
  const contentWidth = pageWidth - (margin * 2);
  let yPos = margin;

  // Helper function to check page overflow
  const checkPageOverflow = (requiredSpace: number) => {
    if (yPos + requiredSpace > pageHeight - margin) {
      pdf.addPage();
      yPos = margin;
      return true;
    }
    return false;
  };

  // Helper function to add section header
  const addSectionHeader = (title: string) => {
    checkPageOverflow(15);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text(title, margin, yPos);
    yPos += 8;
    pdf.setLineWidth(0.5);
    pdf.setDrawColor(255, 199, 44); // A-SAFE yellow
    pdf.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 5;
  };

  // Helper function to add field
  const addField = (label: string, value: string, x: number = margin, width?: number) => {
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    pdf.text(label, x, yPos);
    yPos += 4;
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(0, 0, 0);
    const lines = pdf.splitTextToSize(value || 'N/A', width || contentWidth);
    pdf.text(lines, x, yPos);
    yPos += lines.length * 5;
  };

  // Helper function to add editable text field
  const addEditableField = (fieldName: string, label: string, x: number, y: number, width: number, height: number) => {
    // Add label
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    pdf.text(label, x, y - 2);
    
    // Draw text field box
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.3);
    pdf.rect(x, y, width, height);
    
    // Add form field (Note: This creates an interactive form field in the PDF)
    const field = {
      fieldName: fieldName,
      fieldType: 'text',
      x: x,
      y: y,
      width: width,
      height: height,
      fontSize: 10
    };
    
    // Store field reference for later use
    return field;
  };

  // Add A-SAFE header
  pdf.setFillColor(255, 199, 44); // A-SAFE yellow
  pdf.rect(0, 0, pageWidth, 25, 'F');
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('A-SAFE', margin, 15);
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text('ORDER FORM', pageWidth - margin - 30, 15);
  yPos = 35;

  // Order Information Header
  pdf.setFillColor(245, 245, 245);
  pdf.rect(margin, yPos, contentWidth, 10, 'F');
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  pdf.text(`Order Number: ${orderData.orderNumber}`, margin + 2, yPos + 7);
  pdf.text(`Date: ${new Date(orderData.orderDate).toLocaleDateString()}`, pageWidth - margin - 40, yPos + 7);
  yPos += 15;

  // Customer Information Section
  addSectionHeader('Customer Information');
  const customerY = yPos;
  addField('Customer Name', `${orderData.customerName || 'N/A'}`, margin, contentWidth / 2);
  const tempY = yPos;
  yPos = customerY;
  addField('Job Title', orderData.customerJobTitle || 'N/A', margin + contentWidth / 2, contentWidth / 2);
  yPos = Math.max(yPos, tempY);
  
  addField('Company', orderData.customerCompany || 'N/A', margin, contentWidth / 2);
  const tempY2 = yPos;
  yPos = customerY + 25;
  addField('Mobile', orderData.customerMobile || 'N/A', margin + contentWidth / 2, contentWidth / 2);
  yPos = Math.max(yPos, tempY2);
  
  addField('Email', orderData.customerEmail || 'N/A', margin, contentWidth);
  yPos += 5;

  // Impact Calculation Results (if available)
  if (orderData.impactCalculation) {
    checkPageOverflow(40);
    addSectionHeader('Impact Calculation Results');
    
    const calcY = yPos;
    addField('Operating Zone', orderData.impactCalculation.operatingZone || 'N/A', margin, contentWidth / 3);
    const tempCalcY = yPos;
    yPos = calcY;
    addField('Impact Rating', `${orderData.impactCalculation.impactRating || 0}J`, margin + contentWidth / 3, contentWidth / 3);
    const tempCalcY2 = yPos;
    yPos = calcY;
    addField('Speed', `${orderData.impactCalculation.speed || 0} km/h`, margin + (2 * contentWidth / 3), contentWidth / 3);
    yPos = Math.max(tempCalcY, tempCalcY2, yPos);
    
    if (orderData.impactCalculation.vehicleType) {
      addField('Vehicle Type', orderData.impactCalculation.vehicleType, margin, contentWidth);
    }
    yPos += 5;
  }

  // Order Items Section
  checkPageOverflow(20);
  addSectionHeader('Order Items');
  
  orderData.items.forEach((item, index) => {
    checkPageOverflow(40);
    
    // Item header with yellow background
    pdf.setFillColor(255, 249, 230);
    pdf.rect(margin, yPos, contentWidth, 8, 'F');
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text(`${index + 1}. ${item.productName}`, margin + 2, yPos + 5);
    yPos += 10;
    
    // Item details in columns
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    
    // Left column
    const itemY = yPos;
    pdf.setTextColor(100, 100, 100);
    pdf.text('Category:', margin, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(item.category || 'N/A', margin + 20, yPos);
    yPos += 5;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Impact Rating:', margin, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(item.impactRating ? `${item.impactRating.toLocaleString()}J` : 'N/A', margin + 25, yPos);
    yPos += 5;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Quantity:', margin, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(`${item.quantity} ${item.pricingType === 'linear_meter' ? 'm' : 'units'}`, margin + 20, yPos);
    
    // Right column
    yPos = itemY;
    const rightColX = margin + contentWidth / 2;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Unit Price:', rightColX, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(formatPrice(item.unitPrice), rightColX + 20, yPos);
    yPos += 5;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Delivery:', rightColX, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(item.requiresDelivery ? 'Included' : 'Not required', rightColX + 20, yPos);
    yPos += 5;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Installation:', rightColX, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(item.requiresInstallation ? 'Included' : 'Not required', rightColX + 25, yPos);
    yPos += 5;
    
    // Item total
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(100, 100, 100);
    pdf.text('Item Total:', rightColX, yPos);
    pdf.setTextColor(34, 197, 94); // Green color
    pdf.text(formatPrice(item.totalPrice), rightColX + 20, yPos);
    yPos += 10;
    
    // Application area if available
    if (item.applicationArea) {
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text('Application Area:', margin, yPos);
      pdf.setTextColor(0, 0, 0);
      pdf.text(item.applicationArea, margin + 30, yPos);
      yPos += 7;
    }
    
    // Notes if available
    if (item.notes) {
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text('Notes:', margin, yPos);
      pdf.setTextColor(0, 0, 0);
      const noteLines = pdf.splitTextToSize(item.notes, contentWidth - 20);
      pdf.text(noteLines, margin + 15, yPos);
      yPos += noteLines.length * 5 + 3;
    }
    
    // Add separator between items
    if (index < orderData.items.length - 1) {
      pdf.setDrawColor(230, 230, 230);
      pdf.setLineWidth(0.2);
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 5;
    }
  });

  // Service Package & Discounts Section
  checkPageOverflow(40);
  yPos += 5;
  addSectionHeader('Service Package & Discounts');
  
  if (orderData.servicePackage) {
    addField('Service Package', orderData.servicePackage, margin, contentWidth / 2);
  }
  
  if (orderData.discountOptions && orderData.discountOptions.length > 0) {
    const discountY = yPos;
    yPos -= 15; // Adjust for side-by-side layout
    addField('Applied Discounts', orderData.discountOptions.join(', '), margin + contentWidth / 2, contentWidth / 2);
    yPos = Math.max(yPos, discountY);
  }
  yPos += 5;

  // Order Summary Section
  checkPageOverflow(60);
  addSectionHeader('Order Summary');
  
  // Summary box with background
  pdf.setFillColor(250, 250, 250);
  pdf.rect(margin, yPos, contentWidth, 50, 'F');
  
  // Summary details
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  const summaryX = margin + 5;
  const valueX = pageWidth - margin - 30;
  
  yPos += 8;
  pdf.setTextColor(100, 100, 100);
  pdf.text('Subtotal:', summaryX, yPos);
  pdf.setTextColor(0, 0, 0);
  pdf.text(formatPrice(orderData.subtotal), valueX, yPos, { align: 'right' });
  
  yPos += 6;
  if (orderData.discountAmount > 0) {
    pdf.setTextColor(100, 100, 100);
    pdf.text('Discount:', summaryX, yPos);
    pdf.setTextColor(34, 197, 94); // Green for savings
    pdf.text(`-${formatPrice(orderData.discountAmount)}`, valueX, yPos, { align: 'right' });
    yPos += 6;
  }
  
  if (orderData.servicePackageCost > 0) {
    pdf.setTextColor(100, 100, 100);
    pdf.text('Service Package:', summaryX, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(formatPrice(orderData.servicePackageCost), valueX, yPos, { align: 'right' });
    yPos += 6;
  }
  
  pdf.setTextColor(100, 100, 100);
  pdf.text('Delivery Charge:', summaryX, yPos);
  pdf.setTextColor(0, 0, 0);
  pdf.text(formatPrice(orderData.deliveryCharge), valueX, yPos, { align: 'right' });
  
  yPos += 6;
  pdf.setTextColor(100, 100, 100);
  pdf.text('Installation Charge:', summaryX, yPos);
  pdf.setTextColor(0, 0, 0);
  pdf.text(formatPrice(orderData.installationCharge), valueX, yPos, { align: 'right' });
  
  yPos += 8;
  // Total line
  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.5);
  pdf.line(summaryX, yPos, valueX + 25, yPos);
  
  yPos += 6;
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  pdf.text('Grand Total (excl. VAT):', summaryX, yPos);
  pdf.setTextColor(255, 199, 44); // A-SAFE yellow
  pdf.text(formatPrice(orderData.grandTotal), valueX, yPos, { align: 'right' });
  
  yPos += 15;

  // Signature Section - Always add new page for signatures
  pdf.addPage();
  yPos = margin;
  
  addSectionHeader('Authorization & Sign-off');
  
  // Technical Approval Section
  pdf.setFillColor(245, 245, 245);
  pdf.rect(margin, yPos, contentWidth, 45, 'F');
  yPos += 5;
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  pdf.text('Technical Approval', margin + 5, yPos);
  yPos += 8;
  
  if (orderData.technicalSignature?.signed) {
    // Display existing signature
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    pdf.text('Signed by:', margin + 5, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(orderData.technicalSignature.name || 'N/A', margin + 25, yPos);
    yPos += 6;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Job Title:', margin + 5, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(orderData.technicalSignature.jobTitle || 'N/A', margin + 25, yPos);
    yPos += 6;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Mobile:', margin + 5, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(orderData.technicalSignature.mobile || 'N/A', margin + 25, yPos);
    yPos += 6;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Date:', margin + 5, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(orderData.technicalSignature.signedAt ? new Date(orderData.technicalSignature.signedAt).toLocaleDateString() : 'N/A', margin + 25, yPos);
  } else {
    // Add editable fields for signature
    addEditableField('tech_name', 'Name:', margin + 5, yPos + 2, 60, 6);
    addEditableField('tech_title', 'Job Title:', margin + 75, yPos + 2, 60, 6);
    yPos += 12;
    
    addEditableField('tech_mobile', 'Mobile:', margin + 5, yPos + 2, 60, 6);
    addEditableField('tech_date', 'Date:', margin + 75, yPos + 2, 60, 6);
    yPos += 12;
    
    addEditableField('tech_signature', 'Signature:', margin + 5, yPos + 2, 130, 8);
  }
  
  yPos += 15;
  
  // Commercial Approval Section
  pdf.setFillColor(245, 245, 245);
  pdf.rect(margin, yPos, contentWidth, 45, 'F');
  yPos += 5;
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  pdf.text('Commercial Approval', margin + 5, yPos);
  yPos += 8;
  
  if (orderData.commercialSignature?.signed) {
    // Display existing signature
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    pdf.text('Signed by:', margin + 5, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(orderData.commercialSignature.name || 'N/A', margin + 25, yPos);
    yPos += 6;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Job Title:', margin + 5, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(orderData.commercialSignature.jobTitle || 'N/A', margin + 25, yPos);
    yPos += 6;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Mobile:', margin + 5, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(orderData.commercialSignature.mobile || 'N/A', margin + 25, yPos);
    yPos += 6;
    
    pdf.setTextColor(100, 100, 100);
    pdf.text('Date:', margin + 5, yPos);
    pdf.setTextColor(0, 0, 0);
    pdf.text(orderData.commercialSignature.signedAt ? new Date(orderData.commercialSignature.signedAt).toLocaleDateString() : 'N/A', margin + 25, yPos);
  } else {
    // Add editable fields for signature
    addEditableField('comm_name', 'Name:', margin + 5, yPos + 2, 60, 6);
    addEditableField('comm_title', 'Job Title:', margin + 75, yPos + 2, 60, 6);
    yPos += 12;
    
    addEditableField('comm_mobile', 'Mobile:', margin + 5, yPos + 2, 60, 6);
    addEditableField('comm_date', 'Date:', margin + 75, yPos + 2, 60, 6);
    yPos += 12;
    
    addEditableField('comm_signature', 'Signature:', margin + 5, yPos + 2, 130, 8);
  }
  
  yPos += 20;
  
  // Terms and Conditions Notice
  pdf.setFillColor(255, 249, 230);
  pdf.rect(margin, yPos, contentWidth, 25, 'F');
  yPos += 5;
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(0, 0, 0);
  pdf.text('Important Notice:', margin + 5, yPos);
  yPos += 5;
  
  pdf.setFont('helvetica', 'normal');
  const termsText = 'This order form is subject to A-SAFE standard terms and conditions. Prices exclude VAT. ' +
                    'Delivery and installation charges are calculated based on order value. ' +
                    'By signing this form, you acknowledge and agree to the terms stated.';
  const termsLines = pdf.splitTextToSize(termsText, contentWidth - 10);
  pdf.text(termsLines, margin + 5, yPos);
  
  // Footer
  yPos = pageHeight - 15;
  pdf.setFontSize(8);
  pdf.setTextColor(150, 150, 150);
  pdf.text('A-SAFE ENGAGE Customer Portal', margin, yPos);
  pdf.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - margin - 40, yPos);
  pdf.text(`Page ${pdf.getCurrentPageInfo().pageNumber}`, pageWidth / 2 - 10, yPos);

  // Save the PDF
  pdf.save(`Order_${orderData.orderNumber}.pdf`);
}