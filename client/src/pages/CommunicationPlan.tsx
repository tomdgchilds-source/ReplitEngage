import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, MessageCircle, Mail, Phone, Send, Users, Calendar, Target, TrendingUp, Clock, CheckCircle, XCircle, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { consultativeTemplates } from "@/data/consultativeTemplates";

interface MessageTemplate {
  id: string;
  name: string;
  type: 'email' | 'whatsapp' | 'sms';
  category: string;
  subject?: string;
  content: string;
  variables?: any;
  isActive: boolean;
}

interface CommunicationStage {
  name: string;
  description: string;
  timing: string;
  channels: string[];
  templateId?: string;
}

interface SalesEngagement {
  id: string;
  customerName: string;
  customerCompany?: string;
  customerEmail?: string;
  customerPhone?: string;
  currentStage: string;
  status: string;
  nextActionDate?: string;
  nextActionType?: string;
  notes?: string;
}

const LEGACY_TEMPLATES = {
  initialContact: {
    email: `Subject: Transform Your Workplace Safety with A-SAFE Barriers

Dear {{contactName}},

I hope this message finds you well. I'm reaching out from A-SAFE ENGAGE to discuss how our safety barrier solutions can protect your workforce and assets at {{companyName}}.

With over 30 years of expertise in workplace safety, we've helped companies like yours:
• Reduce workplace accidents by up to 90%
• Lower maintenance costs by 80%
• Achieve ROI within 12 months

I'd love to schedule a brief 15-minute call to understand your specific safety challenges and share how we can help.

Would {{suggestedTime}} work for a quick discussion?

Best regards,
{{salesRepName}}
A-SAFE Sales Team`,
    whatsapp: `Hi {{contactName}} 👋

I'm {{salesRepName}} from A-SAFE ENGAGE. We specialize in workplace safety barriers that have helped companies reduce accidents by 90%.

I noticed {{companyName}} operates in {{industry}}. We've had great success helping similar businesses improve safety while reducing costs.

Can we schedule a quick 15-min call to discuss your safety needs?

Reply with a time that works for you, or I can call now if convenient.`,
  },
  
  followUp: {
    email: `Subject: Following Up - Safety Solutions for {{companyName}}

Hi {{contactName}},

I wanted to follow up on my previous message about safety barrier solutions for {{companyName}}.

Since we last spoke, we've:
• Launched new impact-resistant barriers rated up to {{impactRating}}
• Completed projects for {{similarCompany}} with excellent results
• Introduced flexible payment options

I've prepared a customized safety assessment for your facility that could identify potential cost savings of {{estimatedSavings}}.

Are you available for a brief call this week to review it?

Best regards,
{{salesRepName}}`,
    whatsapp: `Hi {{contactName}} 🏗️

Quick follow-up on our safety barrier discussion for {{companyName}}.

✅ I've prepared a customized assessment showing:
• Potential accident reduction: {{accidentReduction}}%
• Estimated annual savings: {{estimatedSavings}}
• ROI timeline: {{roiTimeline}} months

Worth a 10-minute review?

Reply YES and I'll send the details, or suggest a call time that works.`,
  },
  
  proposal: {
    email: `Subject: Your Customized Safety Solution Proposal - {{companyName}}

Dear {{contactName}},

Thank you for taking the time to discuss your safety requirements. Based on our conversation, I've prepared a comprehensive proposal tailored to {{companyName}}'s needs.

Proposal Highlights:
• Total Investment: {{totalInvestment}}
• Products: {{productList}}
• Installation Timeline: {{timeline}}
• Warranty: 10-year guarantee
• Special Discount: {{discountPercent}}% (valid until {{validUntil}})

The proposal includes:
✓ Detailed product specifications
✓ 3D facility layout with barrier placement
✓ Impact calculations per PAS 13:2017
✓ ROI analysis and cost breakdown

View your proposal here: {{proposalLink}}

I'm available to walk through this proposal at your convenience. When would be a good time for a call?

Best regards,
{{salesRepName}}`,
    whatsapp: `🎯 *Your Safety Proposal is Ready!*

Hi {{contactName}},

Your customized proposal for {{companyName}} is complete:

💰 Investment: {{totalInvestment}}
📦 Products: {{productCount}} safety barriers
⏱️ Installation: {{timeline}}
🎁 Special: {{discountPercent}}% discount

📊 *Quick Stats:*
• Accident reduction: {{accidentReduction}}%
• Annual savings: {{estimatedSavings}}
• ROI: {{roiTimeline}} months

View proposal: {{proposalLink}}

Ready to proceed? Reply with any questions!`,
  },
  
  negotiation: {
    email: `Subject: Special Offer - Limited Time for {{companyName}}

Hi {{contactName}},

I appreciate your interest in our safety solutions and understand budget considerations are important.

To help make this work for {{companyName}}, I can offer:

🎁 **Exclusive Benefits:**
• Additional {{extraDiscount}}% discount (total {{totalDiscount}}%)
• Free installation supervision (value: {{installationValue}})
• Extended warranty to 12 years
• Complimentary safety audit (value: {{auditValue}})

This brings your investment to:
Original: {{originalPrice}}
Your Price: {{finalPrice}}
Total Savings: {{totalSavings}}

This special pricing is available until {{expiryDate}}.

Shall we proceed with securing these benefits for you?

Best regards,
{{salesRepName}}`,
    whatsapp: `💥 *SPECIAL OFFER for {{companyName}}*

{{contactName}}, I've secured exclusive pricing for you:

Original: {{originalPrice}}
🎯 Your Price: {{finalPrice}}
💰 You Save: {{totalSavings}}

✅ Includes:
• {{totalDiscount}}% discount
• FREE installation support
• 12-year warranty
• FREE safety audit

⏰ Valid until: {{expiryDate}}

Ready to proceed? Reply YES to lock in these savings!`,
  },
};

export default function CommunicationPlan() {
  const { toast } = useToast();
  const [useConsultativeApproach, setUseConsultativeApproach] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('initial_discovery.first_contact');
  const [customMessage, setCustomMessage] = useState("");
  const [selectedChannel, setSelectedChannel] = useState<'email' | 'whatsapp'>('email');
  const [selectedStage, setSelectedStage] = useState<string>('initial_discovery');
  const [recipientDetails, setRecipientDetails] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
  });
  const [templateVariables, setTemplateVariables] = useState<Record<string, string>>({});

  // Get available templates based on channel
  const getAvailableTemplates = () => {
    const templatesList: { value: string; label: string; content: string; subject?: string }[] = [];
    
    Object.entries(consultativeTemplates).forEach(([stageName, stage]) => {
      Object.entries(stage).forEach(([templateName, template]) => {
        if (template[selectedChannel]) {
          const templateData = template[selectedChannel];
          templatesList.push({
            value: `${stageName}.${templateName}`,
            label: `${stageName.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} - ${templateName.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}`,
            content: typeof templateData === 'string' ? templateData : templateData.content,
            subject: typeof templateData === 'object' ? templateData.subject : undefined
          });
        }
      });
    });
    
    return templatesList;
  };

  // Extract variables from template
  const extractVariables = (template: string) => {
    const regex = /\{\{(\w+)\}\}/g;
    const variables = new Set<string>();
    let match;
    while ((match = regex.exec(template)) !== null) {
      variables.add(match[1]);
    }
    return Array.from(variables);
  };

  // Replace variables in template
  const replaceVariables = (template: string, variables: Record<string, string>) => {
    let result = template;
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      result = result.replace(regex, value || `{{${key}}}`);
    });
    return result;
  };

  // Update custom message when template changes
  useEffect(() => {
    const templates = getAvailableTemplates();
    const selected = templates.find((t: any) => t.value === selectedTemplate);
    if (selected) {
      const variables = extractVariables(selected.content);
      const initialVars: Record<string, string> = {};
      variables.forEach((v: string) => {
        initialVars[v] = templateVariables[v] || '';
      });
      setTemplateVariables(initialVars);
      setCustomMessage(replaceVariables(selected.content, initialVars));
    }
  }, [selectedTemplate, selectedChannel]);

  // Update message when variables change
  useEffect(() => {
    const templates = getAvailableTemplates();
    const selected = templates.find((t: any) => t.value === selectedTemplate);
    if (selected) {
      setCustomMessage(replaceVariables(selected.content, templateVariables));
    }
  }, [templateVariables]);

  // Simulated data for demo
  const [templates] = useState<MessageTemplate[]>([
    {
      id: '1',
      name: 'Initial Contact Email',
      type: 'email',
      category: 'initial_contact',
      subject: 'Transform Your Workplace Safety',
      content: LEGACY_TEMPLATES.initialContact.email,
      variables: ['contactName', 'companyName', 'salesRepName'],
      isActive: true,
    },
    {
      id: '2',
      name: 'WhatsApp Introduction',
      type: 'whatsapp',
      category: 'initial_contact',
      content: LEGACY_TEMPLATES.initialContact.whatsapp,
      variables: ['contactName', 'companyName', 'industry', 'salesRepName'],
      isActive: true,
    },
    {
      id: '3',
      name: 'Follow-up Email',
      type: 'email',
      category: 'follow_up',
      subject: 'Following Up - Safety Solutions',
      content: LEGACY_TEMPLATES.followUp.email,
      variables: ['contactName', 'companyName', 'estimatedSavings'],
      isActive: true,
    },
    {
      id: '4',
      name: 'Proposal Email',
      type: 'email',
      category: 'proposal',
      subject: 'Your Customized Safety Solution Proposal',
      content: LEGACY_TEMPLATES.proposal.email,
      variables: ['contactName', 'companyName', 'totalInvestment', 'proposalLink'],
      isActive: true,
    },
  ]);

  const [engagements] = useState<SalesEngagement[]>([
    {
      id: '1',
      customerName: 'Ahmed Al Rashid',
      customerCompany: 'Dubai Logistics Hub',
      customerEmail: 'ahmed@dubailogistics.ae',
      customerPhone: '+971501234567',
      currentStage: 'proposal',
      status: 'active',
      nextActionDate: new Date(Date.now() + 86400000).toISOString(),
      nextActionType: 'Follow up on proposal',
    },
    {
      id: '2',
      customerName: 'Sarah Johnson',
      customerCompany: 'Global Warehousing Solutions',
      customerEmail: 'sarah.j@gws.com',
      customerPhone: '+971502345678',
      currentStage: 'negotiation',
      status: 'active',
      nextActionDate: new Date(Date.now() + 172800000).toISOString(),
      nextActionType: 'Send revised quote',
    },
    {
      id: '3',
      customerName: 'Mohammed Hassan',
      customerCompany: 'Emirates Manufacturing',
      customerEmail: 'mhassan@emiratesmnfg.ae',
      customerPhone: '+971503456789',
      currentStage: 'initial_contact',
      status: 'active',
      nextActionDate: new Date().toISOString(),
      nextActionType: 'Initial call',
    },
  ]);

  const handleSendMessage = () => {
    if (!recipientDetails.email && !recipientDetails.phone) {
      toast({
        title: "Error",
        description: "Please provide either email or phone number",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Message Sent",
      description: `${selectedChannel === 'email' ? 'Email' : 'WhatsApp'} message sent to ${recipientDetails.name || 'recipient'}`,
    });

    // Reset form
    setCustomMessage("");
    setRecipientDetails({ name: '', email: '', phone: '', company: '' });
    setTemplateVariables({});
  };

  const communicationStages: CommunicationStage[] = [
    {
      name: 'Initial Contact',
      description: 'First touchpoint with potential customer',
      timing: 'Day 1',
      channels: ['email', 'whatsapp', 'phone'],
    },
    {
      name: 'Discovery',
      description: 'Understanding customer needs and pain points',
      timing: 'Day 2-5',
      channels: ['phone', 'email'],
    },
    {
      name: 'Proposal',
      description: 'Present customized solution and quote',
      timing: 'Day 6-10',
      channels: ['email', 'whatsapp'],
    },
    {
      name: 'Negotiation',
      description: 'Address concerns and finalize terms',
      timing: 'Day 11-15',
      channels: ['phone', 'email', 'whatsapp'],
    },
    {
      name: 'Closure',
      description: 'Finalize order and next steps',
      timing: 'Day 16-20',
      channels: ['email', 'phone'],
    },
  ];

  const getStageColor = (stage: string) => {
    const colors: Record<string, string> = {
      initial_contact: 'bg-blue-100 text-blue-800',
      discovery: 'bg-purple-100 text-purple-800',
      proposal: 'bg-yellow-100 text-yellow-800',
      negotiation: 'bg-orange-100 text-orange-800',
      closure: 'bg-green-100 text-green-800',
    };
    return colors[stage] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'paused':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'lost':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Communication Plan</h1>
        <p className="text-muted-foreground">
          Manage sales messaging, templates, and customer engagement workflows
        </p>
      </div>

      <Tabs defaultValue="templates" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="engagements">Active Engagements</TabsTrigger>
          <TabsTrigger value="workflow">Sales Workflow</TabsTrigger>
          <TabsTrigger value="compose">Send Message</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Message Templates</CardTitle>
                  <CardDescription>
                    Pre-configured templates for different stages of the sales process
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-[#FFC72C] text-black">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Consultative Approach
                  </Badge>
                  <Button variant="outline" size="sm" asChild>
                    <a href="#" onClick={(e) => { e.preventDefault(); toast({ title: "Template Editor", description: "Consultative templates are now active for a partnership-focused approach" }); }}>
                      View All Templates
                    </a>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {templates.map((template) => (
                <div key={template.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{template.name}</h3>
                      <Badge variant="outline">
                        {template.type === 'email' ? <Mail className="h-3 w-3 mr-1" /> : <MessageCircle className="h-3 w-3 mr-1" />}
                        {template.type}
                      </Badge>
                      <Badge className={getStageColor(template.category)}>
                        {template.category.replace('_', ' ')}
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </div>
                  {template.subject && (
                    <p className="text-sm text-muted-foreground">
                      <strong>Subject:</strong> {template.subject}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {template.content}
                  </p>
                  <div className="flex gap-2 mt-2">
                    {template.variables?.map((variable: string) => (
                      <Badge key={variable} variant="secondary" className="text-xs">
                        {`{{${variable}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Sales Engagements</CardTitle>
              <CardDescription>
                Track ongoing customer conversations and next actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {engagements.map((engagement) => (
                  <div key={engagement.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{engagement.customerName}</h3>
                          {getStatusIcon(engagement.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {engagement.customerCompany}
                        </p>
                        <div className="flex gap-4 text-sm">
                          {engagement.customerEmail && (
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {engagement.customerEmail}
                            </span>
                          )}
                          {engagement.customerPhone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {engagement.customerPhone}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <Badge className={getStageColor(engagement.currentStage)}>
                          {engagement.currentStage.replace('_', ' ')}
                        </Badge>
                        {engagement.nextActionDate && (
                          <div className="text-sm">
                            <p className="text-muted-foreground">Next Action:</p>
                            <p className="font-medium">{engagement.nextActionType}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(engagement.nextActionDate).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button size="sm" variant="outline">
                        <Mail className="h-4 w-4 mr-1" />
                        Email
                      </Button>
                      <Button size="sm" variant="outline">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        WhatsApp
                      </Button>
                      <Button size="sm" variant="outline">
                        <Phone className="h-4 w-4 mr-1" />
                        Call
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflow" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sales Communication Workflow</CardTitle>
              <CardDescription>
                Recommended messaging sequence for converting leads to orders
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {communicationStages.map((stage, index) => (
                  <div key={stage.name} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-[#FFC72C] text-black flex items-center justify-center font-semibold">
                        {index + 1}
                      </div>
                      {index < communicationStages.length - 1 && (
                        <div className="w-0.5 h-20 bg-gray-300 mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-8">
                      <h3 className="font-semibold mb-1">{stage.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{stage.description}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {stage.timing}
                        </span>
                        <div className="flex gap-2">
                          {stage.channels.map((channel) => (
                            <Badge key={channel} variant="secondary">
                              {channel}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compose" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Send Message</CardTitle>
              <CardDescription>
                Compose and send a message to a customer
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="recipient-name">Recipient Name</Label>
                  <Input
                    id="recipient-name"
                    value={recipientDetails.name}
                    onChange={(e) => setRecipientDetails({ ...recipientDetails, name: e.target.value })}
                    placeholder="Enter recipient name"
                  />
                </div>
                <div>
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={recipientDetails.company}
                    onChange={(e) => setRecipientDetails({ ...recipientDetails, company: e.target.value })}
                    placeholder="Enter company name"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={recipientDetails.email}
                    onChange={(e) => setRecipientDetails({ ...recipientDetails, email: e.target.value })}
                    placeholder="Enter email address"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={recipientDetails.phone}
                    onChange={(e) => setRecipientDetails({ ...recipientDetails, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Channel</Label>
                <Select value={selectedChannel} onValueChange={(value: any) => setSelectedChannel(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email
                      </div>
                    </SelectItem>
                    <SelectItem value="whatsapp">
                      <div className="flex items-center gap-2">
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Message Template</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a template" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[400px]">
                    {getAvailableTemplates().map((template) => (
                      <SelectItem key={template.value} value={template.value}>
                        <div className="flex flex-col">
                          <span className="font-medium text-sm">{template.label}</span>
                          {template.subject && (
                            <span className="text-xs text-muted-foreground">Subject: {template.subject.substring(0, 50)}...</span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Template Variables */}
              {Object.keys(templateVariables).length > 0 && (
                <div className="space-y-2">
                  <Label>Template Variables</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(templateVariables).map(([key, value]) => (
                      <div key={key}>
                        <Label className="text-xs">{key.replace(/([A-Z])/g, ' $1').trim()}</Label>
                        <Input
                          placeholder={`Enter ${key}`}
                          value={value}
                          onChange={(e) => setTemplateVariables({ ...templateVariables, [key]: e.target.value })}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="message">Message Preview</Label>
                <Textarea
                  id="message"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Type your message here..."
                  rows={10}
                  className="font-mono text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline">
                  Save as Draft
                </Button>
                <Button onClick={handleSendMessage} className="bg-[#FFC72C] hover:bg-[#FFB300] text-black">
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}