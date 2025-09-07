// Consultative partnership-focused message templates for each stage of the sales process

export const consultativeTemplates = {
  // Stage 1: Initial Discovery (Day 1-2)
  initial_discovery: {
    first_contact: {
      email: {
        subject: "Safety Partnership Opportunity for {{companyName}}",
        content: `Dear {{contactName}},

I noticed {{companyName}} operates in the {{industry}} sector, where workplace safety directly impacts operational efficiency. 

Rather than a sales pitch, I'd like to understand your current safety challenges and share insights from similar facilities we've partnered with.

Many {{industry}} operations have found that addressing safety proactively can:
• Reduce operational disruptions by 40-60%
• Lower insurance premiums significantly
• Improve workforce morale and retention

Would you be open to a brief 15-minute conversation about your facility's specific safety priorities? I can share relevant case studies from your industry.

Best regards,
{{salesRepName}}
Safety Consultant, A-SAFE ENGAGE`,
      },
      whatsapp: `Hi {{contactName}} 👋

I'm {{salesRepName}}, a safety consultant with A-SAFE. 

I help {{industry}} companies improve workplace safety while reducing costs. 

Quick question: What's your biggest safety concern at {{companyName}} right now?

I have some insights from similar operations that might be helpful.`,
    },
    
    warm_introduction: {
      email: {
        subject: "Safety Insights for {{industry}} Operations",
        content: `Hi {{contactName}},

Following up on our initial contact. I've been analyzing safety trends in the {{industry}} sector and thought you'd find these insights valuable:

Recent Industry Data:
• 73% of workplace incidents involve vehicle-pedestrian interactions
• Average incident costs {{industry}} companies {{averageIncidentCost}} annually
• Simple infrastructure changes reduce incidents by up to 85%

I'm not here to sell you products – I'm interested in understanding if these challenges resonate with your experience at {{companyName}}.

Could we schedule a brief call to discuss your specific operational environment? I can share practical solutions that have worked for similar facilities.

Looking forward to your thoughts,
{{salesRepName}}`,
      },
      whatsapp: `Hi {{contactName}},

Quick safety insight for {{companyName}}:

Did you know {{industry}} facilities typically see 85% fewer incidents after implementing proper safety infrastructure?

I'd love to understand your current challenges and share what's worked for others.

Free 15-min consultation call? No sales pressure - just helpful insights.`,
    },
  },

  // Stage 2: Needs Assessment (Day 3-5)
  needs_assessment: {
    discovery_call_prep: {
      email: {
        subject: "Preparing for Our Safety Discussion - {{companyName}}",
        content: `Hi {{contactName}},

Looking forward to our conversation {{meetingTime}}. To make our time most valuable, I've prepared:

1. Industry benchmarks for {{industry}} safety performance
2. Case studies from facilities similar to yours
3. Common challenge areas and proven solutions

Areas we might explore:
• Current incident rates and types
• High-risk zones in your facility
• Previous safety investments and outcomes
• Compliance requirements you're facing
• Budget considerations and ROI expectations

No need to prepare anything formal – just bring your experience and challenges.

See you {{meetingTime}},
{{salesRepName}}`,
      },
    },
    
    post_discovery: {
      email: {
        subject: "Thank You - Safety Roadmap Ideas for {{companyName}}",
        content: `{{contactName}},

Thank you for sharing your safety challenges today. Your insights about {{specificChallenge}} really resonated.

Based on our discussion, I see three priority areas where we could make immediate impact:

1. {{priorityArea1}}
   - Current risk level: {{riskLevel1}}
   - Potential solution: {{solution1}}
   - Expected outcome: {{outcome1}}

2. {{priorityArea2}}
   - Current risk level: {{riskLevel2}}
   - Potential solution: {{solution2}}
   - Expected outcome: {{outcome2}}

3. {{priorityArea3}}
   - Current risk level: {{riskLevel3}}
   - Potential solution: {{solution3}}
   - Expected outcome: {{outcome3}}

I'll prepare a detailed assessment with specific recommendations and investment options. No obligation – just practical guidance based on what's worked for similar operations.

When would be good to review this together?

Best regards,
{{salesRepName}}`,
      },
      whatsapp: `Thanks for the great conversation {{contactName}}! 

Key takeaways from our call:
✓ Main concern: {{mainConcern}}
✓ Priority area: {{priorityArea}}
✓ Budget range: {{budgetRange}}

I'll prepare a customized safety plan addressing these points.

Can we review it together {{suggestedDate}}?`,
    },
  },

  // Stage 3: Solution Development (Day 6-10)
  solution_development: {
    value_demonstration: {
      email: {
        subject: "Your Safety Investment Analysis - {{companyName}}",
        content: `{{contactName}},

I've completed the safety analysis for {{companyName}}. The findings are encouraging:

Current Situation:
• Annual incident-related costs: {{currentCosts}}
• Productivity loss from incidents: {{productivityLoss}}
• Risk exposure level: {{riskLevel}}

Proposed Solution Impact:
• Projected incident reduction: {{incidentReduction}}%
• Annual savings potential: {{annualSavings}}
• ROI timeline: {{roiMonths}} months
• Compliance improvements: {{complianceGains}}

I've documented everything in a comprehensive proposal that includes:
- Detailed site assessment with risk mapping
- Phased implementation approach
- Multiple investment options to fit your budget
- Success metrics and tracking methods

This isn't just about barriers – it's about transforming {{companyName}}'s safety culture while improving operational efficiency.

Can we schedule 30 minutes to walk through this together? I want to ensure it aligns with your priorities.

Best regards,
{{salesRepName}}`,
      },
    },
    
    proposal_presentation: {
      email: {
        subject: "Your Customized Safety Partnership Proposal",
        content: `Dear {{contactName}},

As promised, here's your tailored safety partnership proposal for {{companyName}}.

Investment Summary:
• Option A (Comprehensive): {{optionAPrice}} - Full facility protection
• Option B (Priority Areas): {{optionBPrice}} - High-risk zones only
• Option C (Phased Approach): {{optionCPrice}} - Gradual implementation

Partnership Benefits:
✓ 10-year product guarantee
✓ Free safety audit and consultation
✓ Installation supervision included
✓ Ongoing safety performance tracking
✓ Priority support and maintenance

Special Consideration:
As we discussed, I've included a {{discountPercent}}% partnership discount, bringing significant additional value to your investment.

View your interactive proposal: {{proposalLink}}

I'm here to answer questions and can adjust the proposal to better fit your needs. When can we connect to discuss?

Looking forward to partnering with you,
{{salesRepName}}`,
      },
      whatsapp: `{{contactName}}, your safety proposal is ready! 📊

Investment options:
💎 Comprehensive: {{optionAPrice}}
⭐ Priority Areas: {{optionBPrice}}
📈 Phased: {{optionCPrice}}

All include:
✓ 10-year guarantee
✓ Free consultation
✓ Installation support
✓ {{discountPercent}}% partner discount

View proposal: {{proposalLink}}

Questions? Let's talk!`,
    },
  },

  // Stage 4: Partnership Negotiation (Day 11-15)
  partnership_negotiation: {
    addressing_concerns: {
      email: {
        subject: "Addressing Your Questions - {{companyName}} Safety Partnership",
        content: `{{contactName}},

Thank you for reviewing the proposal. I understand you have concerns about {{primaryConcern}}. Let me address this directly:

Your Concern: {{primaryConcern}}
Our Approach: {{concernSolution}}

Additional Reassurances:
• Flexible payment terms available
• Satisfaction guarantee with our products
• Proven track record in {{industry}}
• Local support team for ongoing assistance

I'd like to share how {{similarCompany}} had similar concerns and how we addressed them successfully. They're now seeing {{similarCompanyResult}}.

What if we could:
1. Start with a smaller pilot area to prove value?
2. Adjust payment terms to align with your budget cycle?
3. Include additional training and support at no cost?

I'm committed to making this work for {{companyName}}. What would make you feel completely confident moving forward?

Best regards,
{{salesRepName}}`,
      },
    },
    
    final_partnership_offer: {
      email: {
        subject: "Exclusive Partnership Terms for {{companyName}} - Limited Time",
        content: `{{contactName}},

I've spoken with our partnership team, and because I believe strongly in the value we can bring to {{companyName}}, I've secured exclusive terms:

Enhanced Partnership Offer:
• Additional {{extraDiscount}}% discount (Total: {{totalDiscount}}%)
• Extended warranty to 12 years (vs standard 10)
• Free quarterly safety assessments for year one
• Complimentary staff safety training program
• Flexible payment terms: {{paymentTerms}}

Total Value of Additional Benefits: {{additionalValue}}
Your Investment: {{finalPrice}} (Original: {{originalPrice}})

This represents our best possible partnership terms and is available until {{expiryDate}}.

The decision ultimately comes down to this: Is improving safety and operational efficiency a priority for {{companyName}} right now?

If yes, I'm here to make this partnership as valuable and easy as possible.

Shall we move forward together?

{{salesRepName}}
Your Safety Partnership Consultant`,
      },
      whatsapp: `{{contactName}}, I've secured something special for {{companyName}}:

🎯 EXCLUSIVE PARTNERSHIP TERMS:
• {{totalDiscount}}% total discount
• 12-year warranty (vs 10)
• FREE quarterly assessments
• FREE safety training
• Flexible payments

Your price: {{finalPrice}}
You save: {{totalSavings}}

Valid until: {{expiryDate}}

This is our absolute best partnership offer.

Ready to improve safety together? Reply YES to proceed!`,
    },
  },

  // Stage 5: Long-term Partnership (Day 16+)
  long_term_partnership: {
    check_in: {
      email: {
        subject: "Checking In - Your Safety Priorities at {{companyName}}",
        content: `Hi {{contactName}},

I wanted to circle back on our safety discussions for {{companyName}}.

Since we last spoke:
• New safety regulations in {{industry}} sector
• Updated product innovations that might interest you
• Success story from {{recentClient}} achieving {{achievement}}

I'm not reaching out to pressure you – rather to ensure you have the latest information for when the timing is right for {{companyName}}.

Quick question: Have your safety priorities or challenges changed since we last connected?

Always here as your safety resource,
{{salesRepName}}`,
      },
    },
    
    value_reminder: {
      email: {
        subject: "Safety Insights Update for {{companyName}}",
        content: `{{contactName}},

Hope you're well. Sharing a quick industry update that might be relevant:

Recent {{industry}} Safety Trends:
• New compliance requirements effective {{complianceDate}}
• Average incident costs increased {{costIncrease}}% this quarter
• Insurance providers now offering {{insuranceDiscount}}% discounts for certified safety infrastructure

The proposal we discussed would position {{companyName}} ahead of these changes.

If priorities have shifted or budget has become available, I'm here to help. Our partnership terms remain flexible.

No response needed – just keeping you informed.

Best regards,
{{salesRepName}}
Your Safety Consultant`,
      },
      whatsapp: `Hi {{contactName}}, quick safety update:

📊 Industry news:
• New regulations starting {{date}}
• Incident costs up {{percent}}%
• Competitors investing heavily in safety

Your proposal is still available with all partnership benefits.

Priorities changed? Let's talk!`,
    },
    
    re_engagement: {
      email: {
        subject: "New Opportunity for {{companyName}} - Safety Innovation",
        content: `{{contactName}},

Exciting news that could benefit {{companyName}}:

We've just launched a new partnership program specifically for {{industry}} operations, based on learnings from facilities like yours.

New Program Benefits:
• Try-before-you-buy pilot program
• Success-based pricing options
• Guaranteed ROI within 12 months
• Dedicated partnership success manager

I remember your concern about {{previousConcern}}. This program directly addresses that.

Worth a brief conversation to explore?

Looking forward to reconnecting,
{{salesRepName}}`,
      },
    },
  },

  // Special Circumstances Templates
  special_circumstances: {
    urgent_response: {
      email: {
        subject: "Urgent: Safety Compliance Support for {{companyName}}",
        content: `{{contactName}},

I understand you're facing an urgent compliance deadline. We can help immediately.

Fast-Track Partnership Options:
• Expedited installation within {{timeline}}
• Compliance documentation provided
• Temporary solutions while permanent ones are installed
• Direct coordination with your compliance team

We've helped {{similarCompany}} meet similar deadlines successfully.

Can we speak today? I'm available at {{availability}}.

Here to help,
{{salesRepName}}`,
      },
    },
    
    incident_response: {
      email: {
        subject: "Supporting {{companyName}} After Recent Incident",
        content: `{{contactName}},

I heard about the recent incident at your facility. First and foremost, I hope everyone involved is okay.

When you're ready, I'd like to offer our expertise in preventing similar incidents. We can:
• Conduct a free incident analysis
• Identify immediate risk mitigation steps
• Propose long-term prevention solutions
• Share lessons learned from similar situations

No sales pressure – just genuine support from one safety professional to another.

When would be appropriate to discuss?

With concern,
{{salesRepName}}`,
      },
    },
  },
};