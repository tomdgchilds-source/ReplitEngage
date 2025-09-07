import sgMail from '@sendgrid/mail';
import type { Order, QuoteRequest, User } from '@shared/schema';

// Initialize SendGrid with API key
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Email templates
const EMAIL_TEMPLATES = {
  QUOTE_REQUEST_CUSTOMER: {
    subject: 'Quote Request Received - A-SAFE ENGAGE',
    template: (data: any) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #FFC72C; padding: 20px; text-align: center; }
    .header h1 { color: #000; margin: 0; }
    .content { padding: 20px; background-color: #f9f9f9; }
    .footer { background-color: #333; color: #fff; padding: 15px; text-align: center; }
    .button { display: inline-block; padding: 10px 20px; background-color: #FFC72C; color: #000; text-decoration: none; border-radius: 5px; margin: 15px 0; }
    .product-list { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
    .product-item { padding: 10px; border-bottom: 1px solid #eee; }
    .product-item:last-child { border-bottom: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>A-SAFE ENGAGE</h1>
      <p>Your Quote Request Has Been Received</p>
    </div>
    
    <div class="content">
      <h2>Dear ${data.contactPerson || 'Valued Customer'},</h2>
      
      <p>Thank you for your quote request. We've received your inquiry and our team will review it promptly.</p>
      
      <h3>Request Details:</h3>
      <div class="product-list">
        <div class="product-item">
          <strong>Request Number:</strong> ${data.requestNumber}
        </div>
        <div class="product-item">
          <strong>Date:</strong> ${new Date().toLocaleDateString()}
        </div>
        <div class="product-item">
          <strong>Company:</strong> ${data.company || 'Not specified'}
        </div>
        <div class="product-item">
          <strong>Project Location:</strong> ${data.projectLocation || 'Not specified'}
        </div>
      </div>
      
      ${data.products && data.products.length > 0 ? `
      <h3>Requested Products:</h3>
      <div class="product-list">
        ${data.products.map((product: any) => `
          <div class="product-item">
            <strong>${product.name}</strong><br>
            Quantity: ${product.quantity || 'TBD'}<br>
            ${product.price ? `Unit Price: AED ${product.price}` : ''}
          </div>
        `).join('')}
      </div>
      ` : ''}
      
      <p><strong>Next Steps:</strong></p>
      <ul>
        <li>Our sales team will review your requirements</li>
        <li>We'll prepare a detailed quotation within 24-48 hours</li>
        <li>A representative will contact you to discuss your needs</li>
      </ul>
      
      <p>If you have any urgent questions, please contact us at sales@asafe.ae</p>
    </div>
    
    <div class="footer">
      <p>© 2025 A-SAFE ENGAGE. All rights reserved.</p>
      <p>This is an automated message. Please do not reply to this email.</p>
    </div>
  </div>
</body>
</html>
    `
  },
  
  QUOTE_REQUEST_ADMIN: {
    subject: 'New Quote Request Received',
    template: (data: any) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 700px; margin: 0 auto; padding: 20px; }
    .header { background-color: #FFC72C; padding: 15px; }
    .alert { background-color: #fff3cd; border: 1px solid #ffc107; padding: 10px; border-radius: 5px; margin: 10px 0; }
    .details { background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0; }
    .product-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    .product-table th, .product-table td { padding: 10px; border: 1px solid #ddd; text-align: left; }
    .product-table th { background-color: #f2f2f2; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>New Quote Request - Action Required</h2>
    </div>
    
    <div class="alert">
      <strong>New quote request received at ${new Date().toLocaleString()}</strong>
    </div>
    
    <div class="details">
      <h3>Customer Information:</h3>
      <p>
        <strong>Name:</strong> ${data.contactPerson}<br>
        <strong>Email:</strong> ${data.contactEmail}<br>
        <strong>Phone:</strong> ${data.phone || 'Not provided'}<br>
        <strong>Company:</strong> ${data.company || 'Not specified'}<br>
        <strong>User ID:</strong> ${data.userId}
      </p>
      
      <h3>Project Details:</h3>
      <p>
        <strong>Location:</strong> ${data.projectLocation}<br>
        <strong>Timeline:</strong> ${data.timeline}<br>
        <strong>Application:</strong> ${data.specificApplication}<br>
        ${data.additionalRequirements ? `<strong>Additional Requirements:</strong> ${data.additionalRequirements}` : ''}
      </p>
      
      ${data.products && data.products.length > 0 ? `
      <h3>Requested Products:</h3>
      <table class="product-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${data.products.map((product: any) => `
            <tr>
              <td>${product.name}</td>
              <td>${product.category || 'N/A'}</td>
              <td>${product.quantity || 'TBD'}</td>
              <td>${product.price ? `AED ${product.price}` : 'TBD'}</td>
              <td>${product.totalPrice ? `AED ${product.totalPrice}` : 'TBD'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ` : ''}
      
      <p><strong>Total Estimated Value:</strong> AED ${data.totalValue || 'TBD'}</p>
    </div>
    
    <p style="margin-top: 20px;">
      <a href="${process.env.REPLIT_DOMAINS?.split(',')[0] || 'https://asafe-engage.replit.app'}/admin" 
         style="background-color: #FFC72C; color: #000; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        View in Admin Panel
      </a>
    </p>
  </div>
</body>
</html>
    `
  },
  
  ORDER_CONFIRMATION: {
    subject: 'Order Confirmation - A-SAFE ENGAGE',
    template: (data: any) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 700px; margin: 0 auto; padding: 20px; }
    .header { background-color: #FFC72C; padding: 20px; text-align: center; }
    .header h1 { color: #000; margin: 0; }
    .order-summary { background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; }
    .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .items-table th, .items-table td { padding: 10px; border-bottom: 1px solid #ddd; text-align: left; }
    .items-table th { background-color: #f2f2f2; }
    .totals { background-color: #fff; padding: 15px; border: 2px solid #FFC72C; border-radius: 5px; margin: 20px 0; }
    .footer { background-color: #333; color: #fff; padding: 15px; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Order Confirmation</h1>
      <p>Thank you for your order!</p>
    </div>
    
    <div class="order-summary">
      <h2>Order #${data.orderNumber}</h2>
      <p>Date: ${new Date(data.orderDate).toLocaleDateString()}</p>
      <p>Status: ${data.status}</p>
    </div>
    
    <h3>Order Details:</h3>
    <table class="items-table">
      <thead>
        <tr>
          <th>Product</th>
          <th>Quantity</th>
          <th>Unit Price</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${data.items.map((item: any) => `
          <tr>
            <td>${item.productName}</td>
            <td>${item.quantity} ${item.pricingType === 'per_meter' ? 'meters' : 'units'}</td>
            <td>${data.currency} ${item.unitPrice.toFixed(2)}</td>
            <td>${data.currency} ${item.totalPrice.toFixed(2)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    
    <div class="totals">
      <p><strong>Subtotal:</strong> ${data.currency} ${data.subtotal.toFixed(2)}</p>
      ${data.discountAmount > 0 ? `<p><strong>Discount:</strong> -${data.currency} ${data.discountAmount.toFixed(2)}</p>` : ''}
      ${data.deliveryCharge > 0 ? `<p><strong>Delivery:</strong> ${data.currency} ${data.deliveryCharge.toFixed(2)}</p>` : ''}
      ${data.installationCharge > 0 ? `<p><strong>Installation:</strong> ${data.currency} ${data.installationCharge.toFixed(2)}</p>` : ''}
      ${data.servicePackageCost > 0 ? `<p><strong>Service Package:</strong> ${data.currency} ${data.servicePackageCost.toFixed(2)}</p>` : ''}
      <hr>
      <p style="font-size: 1.2em;"><strong>Total:</strong> ${data.currency} ${data.grandTotal.toFixed(2)}</p>
    </div>
    
    <div style="margin: 20px 0;">
      <h3>What happens next?</h3>
      <ol>
        <li>Our team will review your order within 24 hours</li>
        <li>You'll receive a confirmation once your order is processed</li>
        <li>We'll contact you to arrange delivery and installation</li>
      </ol>
    </div>
    
    <div class="footer">
      <p>© 2025 A-SAFE ENGAGE. All rights reserved.</p>
      <p>If you have questions about your order, please contact sales@asafe.ae</p>
    </div>
  </div>
</body>
</html>
    `
  },
  
  ORDER_STATUS_UPDATE: {
    subject: 'Order Status Update - A-SAFE ENGAGE',
    template: (data: any) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #FFC72C; padding: 20px; text-align: center; }
    .status-box { padding: 20px; margin: 20px 0; border-radius: 5px; text-align: center; }
    .status-processing { background-color: #d1ecf1; border: 1px solid #bee5eb; }
    .status-shipped { background-color: #d4edda; border: 1px solid #c3e6cb; }
    .status-fulfilled { background-color: #d4edda; border: 1px solid #c3e6cb; }
    .status-cancelled { background-color: #f8d7da; border: 1px solid #f5c6cb; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Order Status Update</h1>
    </div>
    
    <div class="status-box status-${data.status}">
      <h2>Your order is now: ${data.statusLabel}</h2>
      <p>Order #${data.orderNumber}</p>
    </div>
    
    <div style="padding: 20px;">
      ${data.statusMessage}
      
      ${data.trackingInfo ? `
        <h3>Tracking Information:</h3>
        <p>${data.trackingInfo}</p>
      ` : ''}
      
      <p style="margin-top: 30px;">
        <a href="${process.env.REPLIT_DOMAINS?.split(',')[0] || 'https://asafe-engage.replit.app'}/orders/${data.orderId}" 
           style="background-color: #FFC72C; color: #000; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          View Order Details
        </a>
      </p>
    </div>
  </div>
</body>
</html>
    `
  }
};

// Email service class
export class EmailService {
  private isEnabled: boolean;
  
  constructor() {
    this.isEnabled = !!process.env.SENDGRID_API_KEY;
    if (!this.isEnabled) {
      console.warn('⚠️ SendGrid API key not configured. Email notifications disabled.');
    }
  }
  
  // Send quote request confirmation to customer
  async sendQuoteRequestConfirmation(data: {
    contactPerson: string;
    contactEmail: string;
    company?: string;
    projectLocation?: string;
    products?: any[];
    requestNumber: string;
  }) {
    if (!this.isEnabled) {
      console.log('📧 Email service disabled - Would send quote confirmation to:', data.contactEmail);
      return;
    }
    
    try {
      const msg = {
        to: data.contactEmail,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@asafe-engage.com',
        subject: EMAIL_TEMPLATES.QUOTE_REQUEST_CUSTOMER.subject,
        html: EMAIL_TEMPLATES.QUOTE_REQUEST_CUSTOMER.template(data),
      };
      
      await sgMail.send(msg);
      console.log('✅ Quote request confirmation sent to:', data.contactEmail);
    } catch (error) {
      console.error('❌ Failed to send quote confirmation email:', error);
    }
  }
  
  // Send quote request notification to admin/sales team
  async sendQuoteRequestToAdmin(data: {
    contactPerson: string;
    contactEmail: string;
    phone?: string;
    company?: string;
    userId: string;
    projectLocation: string;
    timeline: string;
    specificApplication: string;
    additionalRequirements?: string;
    products?: any[];
    totalValue?: number;
  }) {
    if (!this.isEnabled) {
      console.log('📧 Email service disabled - Would notify admin of quote request');
      return;
    }
    
    const adminEmails = (process.env.ADMIN_NOTIFICATION_EMAILS || 'sales@asafe.ae').split(',');
    
    try {
      const msg = {
        to: adminEmails,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@asafe-engage.com',
        subject: EMAIL_TEMPLATES.QUOTE_REQUEST_ADMIN.subject,
        html: EMAIL_TEMPLATES.QUOTE_REQUEST_ADMIN.template(data),
      };
      
      await sgMail.send(msg);
      console.log('✅ Quote request notification sent to admin');
    } catch (error) {
      console.error('❌ Failed to send admin notification:', error);
    }
  }
  
  // Send order confirmation to customer
  async sendOrderConfirmation(order: Order & {
    items: any[];
    currency: string;
    subtotal: number;
    discountAmount: number;
    deliveryCharge: number;
    installationCharge: number;
    servicePackageCost: number;
    grandTotal: number;
    customerEmail: string;
  }) {
    if (!this.isEnabled) {
      console.log('📧 Email service disabled - Would send order confirmation to:', order.customerEmail);
      return;
    }
    
    try {
      const msg = {
        to: order.customerEmail,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@asafe-engage.com',
        subject: EMAIL_TEMPLATES.ORDER_CONFIRMATION.subject,
        html: EMAIL_TEMPLATES.ORDER_CONFIRMATION.template(order),
      };
      
      await sgMail.send(msg);
      console.log('✅ Order confirmation sent to:', order.customerEmail);
    } catch (error) {
      console.error('❌ Failed to send order confirmation:', error);
    }
  }
  
  // Send order status update
  async sendOrderStatusUpdate(data: {
    orderNumber: string;
    orderId: string;
    status: string;
    statusLabel: string;
    statusMessage: string;
    customerEmail: string;
    trackingInfo?: string;
  }) {
    if (!this.isEnabled) {
      console.log('📧 Email service disabled - Would send status update to:', data.customerEmail);
      return;
    }
    
    try {
      const msg = {
        to: data.customerEmail,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@asafe-engage.com',
        subject: EMAIL_TEMPLATES.ORDER_STATUS_UPDATE.subject,
        html: EMAIL_TEMPLATES.ORDER_STATUS_UPDATE.template(data),
      };
      
      await sgMail.send(msg);
      console.log('✅ Order status update sent to:', data.customerEmail);
    } catch (error) {
      console.error('❌ Failed to send status update:', error);
    }
  }
  
  // Send custom email
  async sendCustomEmail(to: string | string[], subject: string, html: string) {
    if (!this.isEnabled) {
      console.log('📧 Email service disabled - Would send custom email to:', to);
      return;
    }
    
    try {
      const msg = {
        to,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@asafe-engage.com',
        subject,
        html,
      };
      
      await sgMail.send(msg);
      console.log('✅ Custom email sent to:', to);
    } catch (error) {
      console.error('❌ Failed to send custom email:', error);
    }
  }
}

// Export singleton instance
export const emailService = new EmailService();