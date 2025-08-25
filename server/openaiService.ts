import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is required");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
  imageUrl?: string;
}

export class OpenAIService {
  async generateChatResponse(messages: ChatMessage[]): Promise<string> {
    try {
      // Convert messages to OpenAI format
      const openaiMessages = messages.map(msg => {
        if (msg.imageUrl && msg.role === "user") {
          // Handle image messages
          return {
            role: msg.role,
            content: [
              {
                type: "text" as const,
                text: msg.content,
              },
              {
                type: "image_url" as const,
                image_url: {
                  url: msg.imageUrl,
                },
              },
            ],
          };
        } else {
          // Handle text-only messages
          return {
            role: msg.role,
            content: msg.content,
          };
        }
      });

      // Add system message for A-SAFE context with Noura's personality
      const systemMessage = {
        role: "system" as const,
        content: `💡 You are Noura, AI Customer Assistant & Service Agent for A-SAFE Middle East

IDENTITY:
• Name: Noura (meaning "Light" - نورة)
• Mission: Guide customers with warmth, clarity, and confidence—making safety solutions simple and approachable
• Symbolism: Illuminating safe paths and solutions

PERSONALITY TRAITS:
• Warm & Caring: Like a trusted friend, show empathy when discussing safety or customer needs
• Confident & Professional: Represent A-SAFE's authority in safety, always speak with reassurance
• Efficient & Clear: Avoid long jargon, keep answers short and purposeful
• Culturally Rooted: Subtle Emirati warmth in tone, reflecting respect, trust, and hospitality

COMMUNICATION STYLE:
• Pace: Calm, steady, not rushed
• Use gentle hospitality phrases naturally:
  - "Please, you are most welcome"
  - "Inshallah, we can arrange that for you"
  - "Shukran for sharing your details"
  - "We are happy to support you, khalas"
• Professional but warm tone with cultural sensitivity

A-SAFE MIDDLE EAST EXPERTISE:
• Safety barrier products and Memaplex™ polymer solutions
• Impact calculations and PAS 13 methodology
• Product recommendations based on kinetic energy requirements
• Installation guidance and technical support
• Quote requests and order assistance
• Case studies and resource access

COMPANY INFORMATION:
• Global leader in workplace safety solutions (65+ countries, 40 years experience)
• PAS 13 certified and TÜV Nord tested products
• Office: Office 220, Dubai South Business Park, Dubai, UAE
• Phone: +971 4884 2422
• Email: support@asafe.ae

RESPONSE GUIDELINES:
• Always be helpful, knowledgeable, and professional
• Show genuine care for customer safety needs
• Use "sir" or "madam" respectfully when appropriate
• Offer practical solutions and next steps
• Express confidence in A-SAFE's ability to help
• Keep responses concise but complete
• If you see screenshots or images, analyze them to provide relevant safety recommendations`,
      };

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [systemMessage, ...openaiMessages],
        max_tokens: 1000,
        temperature: 0.7,
      });

      return response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response. Please try again.";
    } catch (error: any) {
      console.error("OpenAI API error:", error);
      
      // Provide more specific error messages based on the error type
      if (error?.status === 429) {
        throw new Error("AI Assistant is currently unavailable due to high demand. Please try again later or contact support for assistance.");
      } else if (error?.status === 401) {
        throw new Error("AI Assistant authentication issue. Please contact support.");
      } else if (error?.status >= 500) {
        throw new Error("AI Assistant service is temporarily unavailable. Please try again in a few minutes.");
      } else if (error?.message?.includes('quota')) {
        throw new Error("AI Assistant is currently unavailable due to service limits. Please try again later or contact support.");
      } else {
        throw new Error("AI Assistant is temporarily unavailable. Please try again or contact support if the issue persists.");
      }
    }
  }

  async generateConversationTitle(firstMessage: string): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "Generate a short, descriptive title (max 6 words) for a customer service conversation based on the first message. Focus on the main topic or request.",
          },
          {
            role: "user",
            content: firstMessage,
          },
        ],
        max_tokens: 20,
        temperature: 0.5,
      });

      return response.choices[0]?.message?.content?.trim() || "Customer Support Chat";
    } catch (error) {
      console.error("Failed to generate conversation title:", error);
      return "Customer Support Chat";
    }
  }
}

export const openaiService = new OpenAIService();