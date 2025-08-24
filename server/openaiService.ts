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

      // Add system message for A-SAFE context
      const systemMessage = {
        role: "system" as const,
        content: `You are an AI customer service assistant for A-SAFE, a leading manufacturer of industrial safety barriers and workplace protection solutions. 

A-SAFE specializes in:
- Traffic barriers and pedestrian safety systems
- Warehouse protection (rack guards, bollards, column guards)
- Industrial safety barriers
- Impact-resistant barrier solutions

Your role is to help customers with:
- Product inquiries and recommendations
- Technical specifications and guidance
- Installation and application advice
- Safety compliance information
- Order and quote assistance
- General customer support

Always be helpful, professional, and knowledgeable about safety barrier solutions. If you see screenshots or images, analyze them to provide relevant safety recommendations. When uncertain about specific technical details, suggest contacting A-SAFE's technical team for detailed specifications.`,
      };

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [systemMessage, ...openaiMessages],
        max_tokens: 1000,
        temperature: 0.7,
      });

      return response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response. Please try again.";
    } catch (error) {
      console.error("OpenAI API error:", error);
      throw new Error("Failed to generate AI response");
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