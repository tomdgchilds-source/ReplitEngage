import type { Order, QuoteRequest, User } from '@shared/schema';

// WhatsApp Business API configuration
interface WhatsAppConfig {
  apiUrl: string;
  phoneNumberId: string;
  accessToken: string;
  businessPhoneNumber: string;
}

// Message template types
interface WhatsAppMessage {
  to: string;
  template?: {
    name: string;
    language: {
      code: string;
    };
    components?: any[];
  };
  text?: {
    body: string;
  };
  type: 'template' | 'text';
}

// WhatsApp templates for different scenarios
const WHATSAPP_TEMPLATES = {
  QUOTE_REQUEST: {
    name: 'quote_request_confirmation',
    defaultMessage: (data: any) => `
🏗️ *A-SAFE ENGAGE - Quote Request Received*

Dear ${data.contactPerson},

Thank you for your quote request! We've received your inquiry and our team will review it promptly.

📋 *Request Details:*
• Request #: ${data.requestNumber}
• Company: ${data.company || 'Not specified'}
• Location: ${data.projectLocation || 'Not specified'}
• Products: ${data.products?.length || 0} items

⏱️ *Next Steps:*
1. Our sales team will review your requirements
2. We'll prepare a detailed quotation within 24-48 hours
3. A representative will contact you to discuss your needs

For urgent inquiries, call us at +971 4 123 4567

Best regards,
A-SAFE ENGAGE Team
    `
  },
  
  ORDER_CONFIRMATION: {
    name: 'order_confirmation',
    defaultMessage: (data: any) => `
✅ *A-SAFE ENGAGE - Order Confirmed*

Order #${data.orderNumber} has been successfully placed!

📦 *Order Summary:*
• Items: ${data.items?.length || 0} products
• Total: ${data.currency} ${data.grandTotal?.toFixed(2)}
• Status: ${data.status}

🚚 *What happens next:*
• Order review within 24 hours
• Delivery arrangement contact
• Installation scheduling (if applicable)

Track your order: ${process.env.REPLIT_DOMAINS?.split(',')[0] || 'https://asafe-engage.replit.app'}/orders/${data.id}

Thank you for your business!
A-SAFE ENGAGE Team
    `
  },
  
  QUOTE_READY: {
    name: 'quote_ready',
    defaultMessage: (data: any) => `
📊 *Your A-SAFE Quote is Ready!*

Hi ${data.contactPerson},

Great news! Your customized safety barrier quote is now ready for review.

💰 *Quote Summary:*
• Quote #: ${data.quoteNumber}
• Total Value: ${data.currency} ${data.totalValue}
• Valid Until: ${data.validUntil}

📱 *View Your Quote:*
${data.quoteLink}

Have questions? Reply to this message or call our sales team.

Best regards,
${data.salesRepName || 'A-SAFE Sales Team'}
    `
  },
  
  FOLLOW_UP: {
    name: 'follow_up',
    defaultMessage: (data: any) => `
👋 *Following Up - A-SAFE Safety Solutions*

Hi ${data.contactPerson},

I wanted to check in regarding your recent inquiry about our safety barrier solutions for ${data.projectLocation || 'your facility'}.

${data.customMessage || 'Are you still evaluating options for your safety barrier needs? I\'m here to help answer any questions or provide additional information.'}

Would you prefer a quick call or WhatsApp chat to discuss?

Best regards,
${data.salesRepName || 'A-SAFE Sales Team'}
    `
  }
};

// WhatsApp service class
export class WhatsAppService {
  private config: WhatsAppConfig | null = null;
  private isEnabled: boolean = false;
  
  constructor() {
    // Check if WhatsApp credentials are configured
    if (process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
      this.config = {
        apiUrl: process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v17.0',
        phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
        accessToken: process.env.WHATSAPP_ACCESS_TOKEN,
        businessPhoneNumber: process.env.WHATSAPP_BUSINESS_NUMBER || '+971412345678'
      };
      this.isEnabled = true;
      console.log('✅ WhatsApp Business API configured');
    } else {
      console.warn('⚠️ WhatsApp credentials not configured. WhatsApp notifications disabled.');
    }
  }
  
  // Format phone number to WhatsApp format
  private formatPhoneNumber(phone: string): string {
    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, '');
    
    // Add country code if not present (default to UAE +971)
    if (!cleaned.startsWith('971') && cleaned.length === 9) {
      cleaned = '971' + cleaned;
    }
    
    return cleaned;
  }
  
  // Send WhatsApp message via API
  private async sendMessage(message: WhatsAppMessage): Promise<boolean> {
    if (!this.isEnabled || !this.config) {
      console.log('📱 WhatsApp disabled - Would send to:', message.to);
      return false;
    }
    
    try {
      const response = await fetch(
        `${this.config.apiUrl}/${this.config.phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.config.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: message.to,
            type: message.type,
            ...(message.type === 'template' ? { template: message.template } : { text: message.text })
          })
        }
      );
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ WhatsApp message sent:', result.messages?.[0]?.id);
        return true;
      } else {
        const error = await response.text();
        console.error('❌ WhatsApp API error:', error);
        return false;
      }
    } catch (error) {
      console.error('❌ Failed to send WhatsApp message:', error);
      return false;
    }
  }
  
  // Send quote request confirmation
  async sendQuoteRequestConfirmation(data: {
    contactPerson: string;
    phone?: string;
    company?: string;
    projectLocation?: string;
    products?: any[];
    requestNumber: string;
  }) {
    if (!data.phone) return;
    
    const formattedPhone = this.formatPhoneNumber(data.phone);
    const message: WhatsAppMessage = {
      to: formattedPhone,
      type: 'text',
      text: {
        body: WHATSAPP_TEMPLATES.QUOTE_REQUEST.defaultMessage(data)
      }
    };
    
    await this.sendMessage(message);
  }
  
  // Send order confirmation
  async sendOrderConfirmation(order: Order & {
    items: any[];
    currency: string;
    grandTotal: number;
    customerPhone?: string;
  }) {
    if (!order.customerPhone) return;
    
    const formattedPhone = this.formatPhoneNumber(order.customerPhone);
    const message: WhatsAppMessage = {
      to: formattedPhone,
      type: 'text',
      text: {
        body: WHATSAPP_TEMPLATES.ORDER_CONFIRMATION.defaultMessage(order)
      }
    };
    
    await this.sendMessage(message);
  }
  
  // Send quote ready notification
  async sendQuoteReady(data: {
    contactPerson: string;
    phone: string;
    quoteNumber: string;
    currency: string;
    totalValue: number;
    validUntil: string;
    quoteLink: string;
    salesRepName?: string;
  }) {
    const formattedPhone = this.formatPhoneNumber(data.phone);
    const message: WhatsAppMessage = {
      to: formattedPhone,
      type: 'text',
      text: {
        body: WHATSAPP_TEMPLATES.QUOTE_READY.defaultMessage(data)
      }
    };
    
    await this.sendMessage(message);
  }
  
  // Send follow-up message
  async sendFollowUp(data: {
    contactPerson: string;
    phone: string;
    projectLocation?: string;
    customMessage?: string;
    salesRepName?: string;
  }) {
    const formattedPhone = this.formatPhoneNumber(data.phone);
    const message: WhatsAppMessage = {
      to: formattedPhone,
      type: 'text',
      text: {
        body: WHATSAPP_TEMPLATES.FOLLOW_UP.defaultMessage(data)
      }
    };
    
    await this.sendMessage(message);
  }
  
  // Send custom message
  async sendCustomMessage(phone: string, messageText: string) {
    const formattedPhone = this.formatPhoneNumber(phone);
    const message: WhatsAppMessage = {
      to: formattedPhone,
      type: 'text',
      text: {
        body: messageText
      }
    };
    
    await this.sendMessage(message);
  }
  
  // Check if WhatsApp is enabled
  isServiceEnabled(): boolean {
    return this.isEnabled;
  }
}

// Export singleton instance
export const whatsappService = new WhatsAppService();