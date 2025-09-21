import axios from 'axios';
import crypto from 'crypto';
import { Order, Product } from '@shared/schema';

interface SlackConfig {
  webhookUrl?: string;
  botToken?: string;
  signingSecret?: string;
  channelId?: string;
  notificationChannelId?: string;
}

interface SlackMessage {
  text?: string;
  blocks?: any[];
  channel?: string;
  thread_ts?: string;
  attachments?: any[];
}

interface SlackEvent {
  type: string;
  user?: string;
  channel?: string;
  text?: string;
  ts?: string;
  thread_ts?: string;
  actions?: any[];
  callback_id?: string;
  response_url?: string;
}

class SlackService {
  private config: SlackConfig = {};
  private isConfigured: boolean = false;

  constructor() {
    this.config = {
      webhookUrl: process.env.SLACK_WEBHOOK_URL,
      botToken: process.env.SLACK_BOT_TOKEN,
      signingSecret: process.env.SLACK_SIGNING_SECRET,
      channelId: process.env.SLACK_CHANNEL_ID || 'orders',
      notificationChannelId: process.env.SLACK_NOTIFICATION_CHANNEL_ID || 'order-notifications'
    };

    this.isConfigured = !!(this.config.webhookUrl || this.config.botToken);

    if (!this.isConfigured) {
      console.log('⚠️ Slack integration not configured. Notifications disabled.');
    } else {
      console.log('✅ Slack integration configured successfully');
    }
  }

  // Verify Slack request signature for security
  verifySlackRequest(req: any): boolean {
    if (!this.config.signingSecret) return false;

    const signature = req.headers['x-slack-signature'];
    const timestamp = req.headers['x-slack-request-timestamp'];
    const body = JSON.stringify(req.body);

    // Check if request is too old (prevent replay attacks)
    const fiveMinutesAgo = Math.floor(Date.now() / 1000) - (60 * 5);
    if (parseInt(timestamp) < fiveMinutesAgo) {
      return false;
    }

    const hmac = crypto.createHmac('sha256', this.config.signingSecret);
    const [version, hash] = signature.split('=');
    hmac.update(`${version}:${timestamp}:${body}`);

    return crypto.timingSafeEqual(
      Buffer.from(hmac.digest('hex')),
      Buffer.from(hash)
    );
  }

  // Send order creation notification to Slack
  async sendOrderNotification(order: any, products: Product[], user: any) {
    if (!this.isConfigured) return;

    try {
      const orderUrl = `${process.env.VITE_REPLIT_URL || 'https://your-app.replit.app'}/orders/${order.id}`;
      const totalAmount = order.grandTotal || order.totalAmount || 0;
      const currency = order.currency || 'AED';

      const message: SlackMessage = {
        text: `New Order Created: ${order.orderNumber}`,
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: '🛒 New Order Received',
              emoji: true
            }
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Order Number:*\n${order.orderNumber}`
              },
              {
                type: 'mrkdwn',
                text: `*Total Value:*\n${currency} ${totalAmount.toFixed(2)}`
              },
              {
                type: 'mrkdwn',
                text: `*Customer:*\n${order.customerName || user.name || 'N/A'}`
              },
              {
                type: 'mrkdwn',
                text: `*Company:*\n${order.customerCompany || user.company || 'N/A'}`
              },
              {
                type: 'mrkdwn',
                text: `*Email:*\n${order.customerEmail || user.email || 'N/A'}`
              },
              {
                type: 'mrkdwn',
                text: `*Mobile:*\n${order.customerMobile || user.mobile || 'N/A'}`
              }
            ]
          },
          {
            type: 'divider'
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: '*📦 Order Items:*'
            }
          }
        ]
      };

      // Add product items
      if (products && products.length > 0) {
        const itemsList = products.map((product: any, index: number) => {
          const item = order.items?.[index] || {};
          return `${index + 1}. *${product.name}* - Qty: ${item.quantity || 1} - ${currency} ${(item.totalPrice || product.price || 0).toFixed(2)}`;
        }).join('\n');

        message.blocks!.push({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: itemsList
          }
        });
      }

      // Add project details if available
      if (order.projectName || order.projectLocation) {
        message.blocks!.push(
          {
            type: 'divider'
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Project Name:*\n${order.projectName || 'N/A'}`
              },
              {
                type: 'mrkdwn',
                text: `*Project Location:*\n${order.projectLocation || 'N/A'}`
              }
            ]
          }
        );
      }

      // Add delivery and installation info
      message.blocks!.push(
        {
          type: 'divider'
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Delivery Required:*\n${order.deliveryTotal > 0 ? 'Yes' : 'No'}`
            },
            {
              type: 'mrkdwn',
              text: `*Installation Required:*\n${order.installationTotal > 0 ? 'Yes' : 'No'}`
            }
          ]
        }
      );

      // Add interactive buttons for actions
      message.blocks!.push(
        {
          type: 'divider'
        },
        {
          type: 'actions',
          elements: [
            {
              type: 'button',
              text: {
                type: 'plain_text',
                text: '📋 View Order',
                emoji: true
              },
              style: 'primary',
              url: orderUrl,
              action_id: 'view_order'
            },
            {
              type: 'button',
              text: {
                type: 'plain_text',
                text: '✅ Confirm Order',
                emoji: true
              },
              style: 'primary',
              value: order.id,
              action_id: 'confirm_order'
            },
            {
              type: 'button',
              text: {
                type: 'plain_text',
                text: '📅 Schedule Delivery',
                emoji: true
              },
              value: order.id,
              action_id: 'schedule_delivery'
            },
            {
              type: 'button',
              text: {
                type: 'plain_text',
                text: '🔧 Plan Installation',
                emoji: true
              },
              value: order.id,
              action_id: 'plan_installation'
            }
          ]
        }
      );

      // Send to Slack
      if (this.config.webhookUrl) {
        await axios.post(this.config.webhookUrl, message);
      } else if (this.config.botToken) {
        await axios.post('https://slack.com/api/chat.postMessage', 
          {
            ...message,
            channel: this.config.notificationChannelId
          },
          {
            headers: {
              'Authorization': `Bearer ${this.config.botToken}`,
              'Content-Type': 'application/json'
            }
          }
        );
      }

      console.log(`✅ Slack notification sent for order ${order.orderNumber}`);
    } catch (error) {
      console.error('❌ Failed to send Slack notification:', error);
    }
  }

  // Send order status update to Slack
  async sendOrderStatusUpdate(orderId: string, status: string, details?: any) {
    if (!this.isConfigured) return;

    try {
      const message: SlackMessage = {
        text: `Order Status Update: ${status}`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*Order ${details?.orderNumber || orderId} Status Updated*`
            }
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*New Status:*\n${status}`
              },
              {
                type: 'mrkdwn',
                text: `*Updated At:*\n${new Date().toLocaleString()}`
              }
            ]
          }
        ]
      };

      // Add specific details based on status
      if (status === 'confirmed' && details?.confirmedBy) {
        message.blocks!.push({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `✅ Order confirmed by *${details.confirmedBy}*`
          }
        });
      } else if (status === 'shipped' && details?.trackingNumber) {
        message.blocks!.push({
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Tracking Number:*\n${details.trackingNumber}`
            },
            {
              type: 'mrkdwn',
              text: `*Estimated Delivery:*\n${details.estimatedDelivery || 'TBD'}`
            }
          ]
        });
      } else if (status === 'delivered') {
        message.blocks!.push({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `📦 Order has been delivered successfully!`
          }
        });
      } else if (status === 'installation_scheduled' && details?.installationDate) {
        message.blocks!.push({
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Installation Date:*\n${details.installationDate}`
            },
            {
              type: 'mrkdwn',
              text: `*Installation Team:*\n${details.installationTeam || 'TBD'}`
            }
          ]
        });
      }

      // Send to Slack
      if (this.config.webhookUrl) {
        await axios.post(this.config.webhookUrl, message);
      } else if (this.config.botToken) {
        await axios.post('https://slack.com/api/chat.postMessage',
          {
            ...message,
            channel: this.config.notificationChannelId
          },
          {
            headers: {
              'Authorization': `Bearer ${this.config.botToken}`,
              'Content-Type': 'application/json'
            }
          }
        );
      }

      console.log(`✅ Slack status update sent for order ${orderId}`);
    } catch (error) {
      console.error('❌ Failed to send Slack status update:', error);
    }
  }

  // Handle interactive messages from Slack
  async handleInteractiveMessage(payload: any) {
    const action = payload.actions?.[0];
    if (!action) return;

    const orderId = action.value;
    const actionId = action.action_id;

    switch (actionId) {
      case 'confirm_order':
        await this.handleOrderConfirmation(orderId, payload.user);
        break;
      case 'schedule_delivery':
        await this.handleDeliveryScheduling(orderId, payload.user);
        break;
      case 'plan_installation':
        await this.handleInstallationPlanning(orderId, payload.user);
        break;
      default:
        break;
    }

    // Send acknowledgment
    if (payload.response_url) {
      await axios.post(payload.response_url, {
        text: `Action '${actionId}' processed for order ${orderId}`
      });
    }
  }

  // Handle order confirmation from Slack
  private async handleOrderConfirmation(orderId: string, slackUser: any) {
    try {
      // This will be connected to your order update logic
      await this.sendOrderStatusUpdate(orderId, 'confirmed', {
        confirmedBy: slackUser.name || slackUser.username
      });
    } catch (error) {
      console.error('Error confirming order:', error);
    }
  }

  // Handle delivery scheduling from Slack
  private async handleDeliveryScheduling(orderId: string, slackUser: any) {
    try {
      // Send a message asking for delivery details
      const message = {
        text: `Please provide delivery details for order ${orderId}`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*Scheduling Delivery for Order ${orderId}*\n\nPlease reply with:\n• Delivery date\n• Time window\n• Special instructions (if any)`
            }
          }
        ]
      };

      // This would trigger a workflow for collecting delivery info
      console.log('Delivery scheduling initiated for order:', orderId);
    } catch (error) {
      console.error('Error scheduling delivery:', error);
    }
  }

  // Handle installation planning from Slack
  private async handleInstallationPlanning(orderId: string, slackUser: any) {
    try {
      // Send a message asking for installation details
      const message = {
        text: `Please provide installation details for order ${orderId}`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*Planning Installation for Order ${orderId}*\n\nPlease reply with:\n• Preferred installation date\n• Site contact person\n• Access requirements\n• Equipment needed`
            }
          }
        ]
      };

      // This would trigger a workflow for collecting installation info
      console.log('Installation planning initiated for order:', orderId);
    } catch (error) {
      console.error('Error planning installation:', error);
    }
  }

  // Parse commands from Slack messages
  async handleSlackCommand(text: string, orderId?: string): Promise<any> {
    const lowerText = text.toLowerCase();

    // Parse different command patterns
    if (lowerText.includes('status update')) {
      const statusMatch = lowerText.match(/status:\s*(\w+)/);
      if (statusMatch) {
        return {
          action: 'update_status',
          status: statusMatch[1],
          orderId
        };
      }
    }

    if (lowerText.includes('tracking')) {
      const trackingMatch = text.match(/tracking:\s*([\w\d]+)/i);
      if (trackingMatch) {
        return {
          action: 'add_tracking',
          trackingNumber: trackingMatch[1],
          orderId
        };
      }
    }

    if (lowerText.includes('eta') || lowerText.includes('delivery date')) {
      const dateMatch = text.match(/(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})/);
      if (dateMatch) {
        return {
          action: 'update_eta',
          deliveryDate: dateMatch[1],
          orderId
        };
      }
    }

    if (lowerText.includes('install') && lowerText.includes('date')) {
      const dateMatch = text.match(/(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})/);
      if (dateMatch) {
        return {
          action: 'schedule_installation',
          installationDate: dateMatch[1],
          orderId
        };
      }
    }

    return null;
  }
}

// Export singleton instance
export const slackService = new SlackService();