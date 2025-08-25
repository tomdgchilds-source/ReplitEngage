import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import path from "path";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { CurrencyService } from "./currencyService";
import { 
  insertOrderSchema,
  insertProductSchema,
  insertCaseStudySchema,
  insertResourceSchema,
  insertFaqSchema,
  insertImpactCalculationSchema,
  insertQuoteRequestSchema,
  insertDraftProjectSchema,
  insertChatConversationSchema,
  insertChatMessageSchema,
  insertSolutionRequestSchema,
  // New advanced feature schemas
  insertNotificationSchema,
  insertConversationSchema,
  insertMessageSchema,
  insertSafetyMetricsSchema,
  insertComplianceCheckSchema,
  insertSmartReorderSchema,
  insertTrainingModuleSchema,
  insertForumTopicSchema,
  insertMarketTrendSchema,
  insertContractSchema,
} from "@shared/schema";
import {
  ObjectStorageService,
  ObjectNotFoundError,
} from "./objectStorage";
import { openaiService } from "./openaiService";
import { z } from "zod";
import multer from "multer";
import fs from "fs";

// =============================================
// INTELLIGENT MATCHING ALGORITHM
// =============================================

async function performIntelligentMatching(problemData: any) {
  try {
    // Extract keywords from problem description and title
    const extractedKeywords = extractKeywords(problemData.problemTitle + " " + problemData.problemDescription);
    
    // Get all products and case studies for matching
    const [allProducts, allCaseStudies] = await Promise.all([
      storage.getProducts(),
      storage.getCaseStudies()
    ]);

    // Match products based on multiple criteria
    const productMatches = matchProducts(problemData, allProducts, extractedKeywords);
    
    // Match case studies based on industry and problem type
    const caseStudyMatches = matchCaseStudies(problemData, allCaseStudies, extractedKeywords);
    
    // Calculate overall match score
    const matchScore = calculateMatchScore(productMatches, caseStudyMatches);
    
    return {
      recommendedProducts: productMatches.slice(0, 6), // Top 6 product recommendations
      recommendedCaseStudies: caseStudyMatches.slice(0, 4), // Top 4 case studies
      extractedKeywords,
      matchScore
    };
  } catch (error) {
    console.error("Error in intelligent matching:", error);
    return {
      recommendedProducts: [],
      recommendedCaseStudies: [],
      extractedKeywords: [],
      matchScore: 0
    };
  }
}

function extractKeywords(text: string): string[] {
  const commonWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'will', 'would', 'could', 'should', 'have', 'has', 'had', 'a', 'an'];
  
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !commonWords.includes(word))
    .filter((word, index, arr) => arr.indexOf(word) === index) // Remove duplicates
    .slice(0, 20); // Limit to top 20 keywords
}

function matchProducts(problemData: any, products: any[], keywords: string[]) {
  const matches = products.map(product => {
    let score = 0;
    
    // Industry matching (high weight)
    if (problemData.industry && product.industries) {
      const productIndustries = Array.isArray(product.industries) ? product.industries : [];
      if (productIndustries.includes(problemData.industry)) {
        score += 40;
      }
    }
    
    // Application matching (high weight)
    if (product.applications) {
      const productApplications = Array.isArray(product.applications) ? product.applications : [];
      const matchingApps = productApplications.filter((app: string) => 
        keywords.some(keyword => app.toLowerCase().includes(keyword))
      );
      score += matchingApps.length * 15;
    }
    
    // Features matching (medium weight)
    if (product.features) {
      const productFeatures = Array.isArray(product.features) ? product.features : [];
      const matchingFeatures = productFeatures.filter((feature: string) => 
        keywords.some(keyword => feature.toLowerCase().includes(keyword))
      );
      score += matchingFeatures.length * 10;
    }
    
    // Category matching (medium weight)
    if (problemData.workplaceType) {
      const categoryMapping: { [key: string]: string[] } = {
        'warehouse': ['traffic-barriers', 'pedestrian-barriers'],
        'manufacturing': ['traffic-barriers', 'pedestrian-barriers', 'bollards'],
        'office': ['pedestrian-barriers'],
        'outdoor': ['traffic-barriers', 'bollards']
      };
      
      const relevantCategories = categoryMapping[problemData.workplaceType] || [];
      if (relevantCategories.includes(product.category)) {
        score += 25;
      }
    }
    
    // Impact requirement matching (medium weight)
    if (problemData.impactRequirement && product.impactRating) {
      const ratingDiff = Math.abs(product.impactRating - problemData.impactRequirement);
      if (ratingDiff <= 5000) { // Within 5,000 Joules is good match
        score += 30 - (ratingDiff / 1000) * 5; // Closer = higher score
      }
    }
    
    // Vehicle type matching (medium weight)
    if (problemData.vehicleTypes && product.applications) {
      const productApplications = Array.isArray(product.applications) ? product.applications : [];
      const vehicleTypes = Array.isArray(problemData.vehicleTypes) ? problemData.vehicleTypes : [];
      
      vehicleTypes.forEach((vehicleType: string) => {
        if (productApplications.some((app: string) => 
          app.toLowerCase().includes(vehicleType.toLowerCase())
        )) {
          score += 20;
        }
      });
    }
    
    // Keyword matching in name and description (low weight)
    const productText = (product.name + " " + product.description).toLowerCase();
    const matchingKeywords = keywords.filter(keyword => productText.includes(keyword));
    score += matchingKeywords.length * 5;
    
    return {
      product,
      score,
      matchingReasons: generateMatchingReasons(product, problemData, keywords)
    };
  });
  
  return matches
    .filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score);
}

function matchCaseStudies(problemData: any, caseStudies: any[], keywords: string[]) {
  const matches = caseStudies.map(caseStudy => {
    let score = 0;
    
    // Industry matching (highest weight for case studies)
    if (problemData.industry && caseStudy.industry === problemData.industry) {
      score += 50;
    }
    
    // Challenge/problem description matching (high weight)
    if (caseStudy.challenge) {
      const challengeText = caseStudy.challenge.toLowerCase();
      const matchingKeywords = keywords.filter(keyword => challengeText.includes(keyword));
      score += matchingKeywords.length * 15;
    }
    
    // Solution matching (medium weight)
    if (caseStudy.solution) {
      const solutionText = caseStudy.solution.toLowerCase();
      const matchingKeywords = keywords.filter(keyword => solutionText.includes(keyword));
      score += matchingKeywords.length * 10;
    }
    
    // Title and description matching (low weight)
    const caseStudyText = (caseStudy.title + " " + caseStudy.description).toLowerCase();
    const matchingKeywords = keywords.filter(keyword => caseStudyText.includes(keyword));
    score += matchingKeywords.length * 5;
    
    return {
      caseStudy,
      score,
      matchingReasons: generateCaseStudyMatchingReasons(caseStudy, problemData, keywords)
    };
  });
  
  return matches
    .filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score);
}

function generateMatchingReasons(product: any, problemData: any, keywords: string[]): string[] {
  const reasons = [];
  
  if (problemData.industry && product.industries?.includes(problemData.industry)) {
    reasons.push(`Perfect for ${problemData.industry} industry`);
  }
  
  if (product.applications) {
    const matchingApps = product.applications.filter((app: string) => 
      keywords.some(keyword => app.toLowerCase().includes(keyword))
    );
    if (matchingApps.length > 0) {
      reasons.push(`Designed for ${matchingApps[0]}`);
    }
  }
  
  if (problemData.impactRequirement && product.impactRating) {
    if (product.impactRating >= problemData.impactRequirement) {
      reasons.push(`Exceeds your impact requirement (${product.impactRating} J)`);
    }
  }
  
  return reasons.slice(0, 3); // Top 3 reasons
}

function generateCaseStudyMatchingReasons(caseStudy: any, problemData: any, keywords: string[]): string[] {
  const reasons = [];
  
  if (problemData.industry && caseStudy.industry === problemData.industry) {
    reasons.push(`Same industry: ${problemData.industry}`);
  }
  
  if (caseStudy.challenge) {
    const matchingKeywords = keywords.filter(keyword => 
      caseStudy.challenge.toLowerCase().includes(keyword)
    );
    if (matchingKeywords.length > 0) {
      reasons.push(`Similar challenge involving ${matchingKeywords[0]}`);
    }
  }
  
  return reasons.slice(0, 2); // Top 2 reasons
}

function calculateMatchScore(productMatches: any[], caseStudyMatches: any[]): number {
  const avgProductScore = productMatches.length > 0 ? 
    productMatches.reduce((sum, match) => sum + match.score, 0) / productMatches.length : 0;
  const avgCaseStudyScore = caseStudyMatches.length > 0 ? 
    caseStudyMatches.reduce((sum, match) => sum + match.score, 0) / caseStudyMatches.length : 0;
  
  return Math.round((avgProductScore + avgCaseStudyScore) / 2);
}

async function getDetailedRecommendations(solutionRequest: any) {
  try {
    const [productDetails, caseStudyDetails] = await Promise.all([
      Promise.all((solutionRequest.recommendedProducts || []).map(async (rec: any) => {
        const product = await storage.getProduct(rec.product.id);
        return { ...rec, product };
      })),
      Promise.all((solutionRequest.recommendedCaseStudies || []).map(async (rec: any) => {
        const caseStudy = await storage.getCaseStudy(rec.caseStudy.id);
        return { ...rec, caseStudy };
      }))
    ]);
    
    return {
      products: productDetails,
      caseStudies: caseStudyDetails
    };
  } catch (error) {
    console.error("Error getting detailed recommendations:", error);
    return {
      products: [],
      caseStudies: []
    };
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Static file serving for attached assets (PDFs, etc.)
  app.use('/attached_assets', express.static(path.join(process.cwd(), 'attached_assets'), {
    setHeaders: (res, path) => {
      if (path.endsWith('.pdf')) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline');
      }
    }
  }));

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Map database columns to camelCase for frontend
      const userData = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        company: user.company,
        phone: user.phone,
        jobTitle: user.jobTitle,
        department: user.department,
        address: user.address,
        city: user.city,
        country: user.country,
        profileImageUrl: user.profileImageUrl,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
      
      res.json(userData);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Profile routes
  app.get('/api/auth/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Map database columns to camelCase for frontend
      const profileData = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        company: user.company,
        phone: user.phone,
        jobTitle: user.jobTitle,
        department: user.department,
        address: user.address,
        city: user.city,
        country: user.country,
        profileImageUrl: user.profileImageUrl,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
      
      res.json(profileData);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.put('/api/auth/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const requestData = req.body;
      
      // Validate profile data
      const profileSchema = z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        company: z.string().min(1),
        jobTitle: z.string().optional(),
        department: z.string().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
      });

      const validatedData = profileSchema.parse(requestData);
      
      console.log('Updating profile for user:', userId, 'with data:', validatedData);
      
      const updatedUser = await storage.updateUser(userId, validatedData);
      
      console.log('Profile updated successfully:', updatedUser);
      
      // Map database columns to camelCase for frontend
      const profileData = {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        company: updatedUser.company,
        phone: updatedUser.phone,
        jobTitle: updatedUser.jobTitle,
        department: updatedUser.department,
        address: updatedUser.address,
        city: updatedUser.city,
        country: updatedUser.country,
        profileImageUrl: updatedUser.profileImageUrl,
        role: updatedUser.role,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      };
      
      res.json(profileData);
    } catch (error) {
      console.error("Error updating profile:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update profile" });
      }
    }
  });

  // Profile image upload endpoint
  app.post('/api/auth/profile/image', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Parse the multipart form data manually
      const contentType = req.headers['content-type'];
      if (!contentType || !contentType.includes('multipart/form-data')) {
        return res.status(400).json({ message: 'Invalid content type' });
      }
      
      let body = '';
      req.setEncoding('binary');
      
      req.on('data', (chunk: string) => {
        body += chunk;
      });
      
      req.on('end', async () => {
        try {
          // Extract the boundary from content-type header
          const boundary = contentType.split('boundary=')[1];
          const parts = body.split(`--${boundary}`);
          
          // Find the image part
          let imageBuffer: Buffer | null = null;
          for (const part of parts) {
            if (part.includes('Content-Disposition: form-data') && part.includes('name="image"')) {
              // Extract the binary data after the headers
              const headerEnd = part.indexOf('\r\n\r\n');
              if (headerEnd !== -1) {
                const binaryData = part.substring(headerEnd + 4);
                // Remove the trailing boundary and convert to buffer
                const cleanData = binaryData.substring(0, binaryData.lastIndexOf('\r\n'));
                imageBuffer = Buffer.from(cleanData, 'binary');
                break;
              }
            }
          }
          
          if (!imageBuffer) {
            return res.status(400).json({ message: 'No image found in upload' });
          }
          
          // Convert to base64 data URL for direct storage
          const base64Data = imageBuffer.toString('base64');
          const imageUrl = `data:image/jpeg;base64,${base64Data}`;
          
          // Update user profile with the base64 image data
          await storage.updateUser(userId, { profileImageUrl: imageUrl });
          
          res.json({ imageUrl });
        } catch (error) {
          console.error("Error processing image:", error);
          res.status(500).json({ message: "Failed to process image" });
        }
      });
      
    } catch (error) {
      console.error("Error uploading profile image:", error);
      res.status(500).json({ message: "Failed to upload profile image" });
    }
  });

  // Admin routes require admin role
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      if (req.user?.claims?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      // Get admin statistics - using placeholder values for now
      res.json({
        totalUsers: 1,
        totalProducts: 40,
        totalCalculations: 5,
        productCategories: 8,
        newUsersThisMonth: 1,
        calculationsThisMonth: 3
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      if (req.user?.claims?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const users = [req.user.claims]; // For now, just return current user
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/admin/products', isAuthenticated, async (req: any, res) => {
    try {
      if (req.user?.claims?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching admin products:", error);
      res.status(500).json({ message: "Failed to fetch admin products" });
    }
  });

  app.get('/api/admin/calculations', isAuthenticated, async (req: any, res) => {
    try {
      if (req.user?.claims?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const calculations = await storage.getUserCalculations(req.user.claims.sub);
      res.json(calculations);
    } catch (error) {
      console.error("Error fetching admin calculations:", error);
      res.status(500).json({ message: "Failed to fetch admin calculations" });
    }
  });

  // Order routes
  app.get('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orders = await storage.getUserOrders(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Create order form route
  app.post('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { 
        cartItems, 
        isForUser, 
        servicePackage, 
        discountOptions, 
        impactCalculationId,
        customerName,
        customerJobTitle,
        customerCompany,
        customerMobile,
        customerEmail
      } = req.body;

      // Generate order number
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

      // Calculate total amount
      const productTotal = cartItems.reduce((sum: number, item: any) => sum + item.totalPrice, 0);
      
      // Calculate delivery costs
      const deliveryTotal = cartItems
        .filter((item: any) => item.requiresDelivery)
        .reduce((sum: number, item: any) => sum + (item.totalPrice * 0.096271916), 0);
      
      // Calculate installation costs
      const installationTotal = cartItems
        .filter((item: any) => item.requiresInstallation)
        .reduce((sum: number, item: any) => sum + (item.totalPrice * 0.235679237), 0);
      
      // Calculate service package cost
      let servicePackageCost = 0;
      if (servicePackage && servicePackage.chargeable && servicePackage.value) {
        const percentageMatch = servicePackage.value.match(/(\d+(?:\.\d+)?)%/);
        if (percentageMatch) {
          const percentage = parseFloat(percentageMatch[1]);
          servicePackageCost = productTotal * (percentage / 100);
        }
      }

      // Calculate discount amount
      const totalDiscountPercent = discountOptions.reduce((sum: number, discount: any) => {
        return sum + (discount.discountPercent || 0);
      }, 0);
      
      const appliedDiscountPercent = Math.min(totalDiscountPercent, 20);
      const subtotal = productTotal + deliveryTotal + installationTotal + servicePackageCost;
      const discountAmount = subtotal * (appliedDiscountPercent / 100);
      const totalAmount = Math.max(subtotal - discountAmount, 0);

      // Enrich cart items with product details including images
      const enrichedCartItems = await Promise.all(cartItems.map(async (item: any) => {
        const product = await storage.getProductByName(item.productName);
        return {
          ...item,
          imageUrl: product?.imageUrl || null,
          impactRating: product?.impactRating || null,
          category: product?.category || 'safety-barriers'
        };
      }));

      const orderData = {
        userId,
        orderNumber,
        totalAmount: totalAmount.toString(),
        currency: 'AED',
        items: enrichedCartItems,
        isForUser,
        servicePackage,
        discountOptions,
        impactCalculationId,
        ...(isForUser ? {} : {
          customerName,
          customerJobTitle,
          customerCompany,
          customerMobile,
          customerEmail
        })
      };

      const order = await storage.createOrder(orderData);
      console.log('Created order:', order);
      res.json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Sign order route
  app.post('/api/orders/:id/sign', async (req: any, res) => {
    try {
      const { signatureType, signature, signerJobTitle, signerMobile, signedAt } = req.body;
      const orderId = req.params.id;

      const signatureData = {
        signed: true,
        signature,
        signerJobTitle,
        signerMobile,
        signedAt
      };

      // Update the signature
      if (signatureType === 'technical') {
        await storage.updateOrder(orderId, { technicalSignature: signatureData });
      } else if (signatureType === 'commercial') {
        await storage.updateOrder(orderId, { commercialSignature: signatureData });
      } else {
        return res.status(400).json({ message: "Invalid signature type" });
      }

      // Check if both signatures are now completed and auto-advance to next stage
      const updatedOrder = await storage.getOrder(orderId);
      if (updatedOrder) {
        const techSig = updatedOrder.technicalSignature as any;
        const commSig = updatedOrder.commercialSignature as any;
        
        // If both signatures are completed and status is still pending, advance to submitted_for_review
        if (techSig?.signed && commSig?.signed && updatedOrder.status === 'pending') {
          await storage.updateOrder(orderId, { 
            status: 'submitted_for_review'
          });
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error signing order:", error);
      res.status(500).json({ message: "Failed to sign order" });
    }
  });

  // Submit order for admin review when both signatures completed
  app.post('/api/orders/:id/submit-for-review', async (req: any, res) => {
    try {
      const orderId = req.params.id;
      const order = await storage.getOrder(orderId);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Check if both signatures are completed
      const techSig = order.technicalSignature as any;
      const commSig = order.commercialSignature as any;
      
      if (techSig?.signed && commSig?.signed) {
        // Update order status to indicate it's ready for admin review
        await storage.updateOrder(orderId, { 
          status: 'submitted_for_review'
        });
        
        res.json({ success: true, message: "Order submitted for admin review" });
      } else {
        res.status(400).json({ message: "Both signatures required before submission" });
      }
    } catch (error) {
      console.error("Error submitting order for review:", error);
      res.status(500).json({ message: "Failed to submit order for review" });
    }
  });

  // Quote request management routes
  app.delete('/api/quote-requests/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quoteRequestId = req.params.id;
      
      // Get the quote request first to check ownership
      const quoteRequest = await storage.getQuoteRequest(quoteRequestId);
      if (!quoteRequest) {
        return res.status(404).json({ message: "Quote request not found" });
      }
      
      // Check if user owns this quote request
      if (quoteRequest.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteQuoteRequest(quoteRequestId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting quote request:", error);
      res.status(500).json({ message: "Failed to delete quote request" });
    }
  });

  app.delete('/api/quote-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Clear all quote requests for the current user
      await storage.clearUserQuoteRequests(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error clearing quote requests:", error);
      res.status(500).json({ message: "Failed to clear quote requests" });
    }
  });

  app.get('/api/quote-requests/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quoteRequestId = req.params.id;
      
      // Get the quote request first to check ownership
      const quoteRequest = await storage.getQuoteRequest(quoteRequestId);
      if (!quoteRequest) {
        return res.status(404).json({ message: "Quote request not found" });
      }
      
      // Check if user owns this quote request
      if (quoteRequest.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(quoteRequest);
    } catch (error) {
      console.error("Error fetching quote request:", error);
      res.status(500).json({ message: "Failed to fetch quote request" });
    }
  });

  app.get('/api/orders/:id', async (req: any, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Include related data for order form display
      const orderWithDetails = {
        ...order,
        user: order.isForUser ? await storage.getUser(order.userId) : null,
        impactCalculation: order.impactCalculationId 
          ? await storage.getImpactCalculation(order.impactCalculationId)
          : null
      };
      
      res.json(orderWithDetails);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  // Product routes
  app.get('/api/products', async (req, res) => {
    try {
      const { category, industry, search, grouped = 'true' } = req.query;
      const allProducts = await storage.getProducts({
        category: category === 'all' ? undefined : category as string,
        industry: industry === 'all' ? undefined : industry as string,
        search: search as string,
      });

      // Products are already consolidated by family during import
      // Fetch pricing tier data and add variations based on pricing tiers
      const productsWithVariants = await Promise.all(allProducts.map(async product => {
        let variants = [];
        let specifications = product.specifications;
        
        // Parse existing variants from specifications JSON if available
        if (product.specifications) {
          try {
            const specs = typeof product.specifications === 'string' 
              ? JSON.parse(product.specifications)
              : product.specifications;
            
            if (specs.variants && Array.isArray(specs.variants)) {
              variants = specs.variants;
            }
            specifications = specs;
          } catch (parseError) {
            console.warn(`Failed to parse specifications for product ${product.id}:`, parseError);
          }
        }
        
        // Fetch pricing tier data for this product
        try {
          const allPricingData = await storage.getProductPricing();
          const pricingData = allPricingData.find(p => p.productName === product.name);
          
          if (pricingData) {
            // Create variations based on pricing tiers
            const pricingVariations = [];
            
            // Add tier-based variations
            if (pricingData.tier1Price && pricingData.tier1Min && pricingData.tier1Max) {
              pricingVariations.push({
                measurement: `${pricingData.tier1Min}-${pricingData.tier1Max} ${pricingData.pricingType === 'linear_meter' ? 'meters' : pricingData.pricingType === 'per_meter' ? 'meters' : 'units'}`,
                price: parseFloat(pricingData.tier1Price),
                minQuantity: parseFloat(pricingData.tier1Min),
                maxQuantity: parseFloat(pricingData.tier1Max),
                tier: 1
              });
            }
            
            if (pricingData.tier2Price && pricingData.tier2Min && pricingData.tier2Max) {
              pricingVariations.push({
                measurement: `${pricingData.tier2Min}-${pricingData.tier2Max} ${pricingData.pricingType === 'linear_meter' ? 'meters' : pricingData.pricingType === 'per_meter' ? 'meters' : 'units'}`,
                price: parseFloat(pricingData.tier2Price),
                minQuantity: parseFloat(pricingData.tier2Min),
                maxQuantity: parseFloat(pricingData.tier2Max),
                tier: 2
              });
            }
            
            if (pricingData.tier3Price && pricingData.tier3Min && pricingData.tier3Max) {
              pricingVariations.push({
                measurement: `${pricingData.tier3Min}-${pricingData.tier3Max} ${pricingData.pricingType === 'linear_meter' ? 'meters' : pricingData.pricingType === 'per_meter' ? 'meters' : 'units'}`,
                price: parseFloat(pricingData.tier3Price),
                minQuantity: parseFloat(pricingData.tier3Min),
                maxQuantity: parseFloat(pricingData.tier3Max),
                tier: 3
              });
            }
            
            if (pricingData.tier4Price && pricingData.tier4Min && pricingData.tier4Max) {
              pricingVariations.push({
                measurement: `${pricingData.tier4Min}-${pricingData.tier4Max} ${pricingData.pricingType === 'linear_meter' ? 'meters' : pricingData.pricingType === 'per_meter' ? 'meters' : 'units'}`,
                price: parseFloat(pricingData.tier4Price),
                minQuantity: parseFloat(pricingData.tier4Min),
                maxQuantity: parseFloat(pricingData.tier4Max),
                tier: 4
              });
            }
            
            // If we have pricing variations, use them instead of existing variants
            if (pricingVariations.length > 0) {
              variants = pricingVariations;
              
              // Update specifications to include pricing-based variations
              specifications = {
                ...(specifications || {}),
                measurementType: pricingData.pricingType === 'linear_meter' || pricingData.pricingType === 'per_meter' ? 'Length' : 'Quantity',
                measurementUnit: pricingData.pricingType === 'linear_meter' || pricingData.pricingType === 'per_meter' ? 'meters' : 'units',
                priceCalculation: pricingData.pricingType,
                variations: pricingVariations
              };
            }
          }
        } catch (pricingError) {
          console.warn(`Failed to fetch pricing for product ${product.name}:`, pricingError);
        }
        
        return {
          ...product,
          id: `family-${product.name.replace(/\s+/g, '-').toLowerCase()}`,
          specifications: specifications,
          variants: variants
        };
      }));

      // Sort by impact rating (ascending order)
      const sortedProducts = productsWithVariants
        .sort((a, b) => (a.impactRating || 0) - (b.impactRating || 0));

      // If grouped=false, return individual products (existing functionality)
      if (grouped === 'false') {
        res.json(sortedProducts);
        return;
      }

      // Group products by base name for consolidated view
      const grouped_products = {};
      
      sortedProducts.forEach(product => {
        let groupKey = product.name;
        
        // Define grouping patterns based on product names
        if (product.name.includes('Bollard, Grey')) groupKey = 'Bollard, Grey';
        else if (product.name.includes('Bollard, Yellow')) groupKey = 'Bollard, Yellow';
        else if (product.name.includes('Heavy Duty Bollard')) groupKey = 'Heavy Duty Bollard';
        else if (product.name.includes('Monoplex Bollard')) groupKey = 'Monoplex Bollard';
        else if (product.name.includes('Traffic Gate')) groupKey = 'Traffic Gate';
        else if (product.name.includes('Hydraulic Swing Gate')) groupKey = 'Hydraulic Swing Gate';
        else if (product.name.includes('eFlex Single Rack End Barrier')) groupKey = 'eFlex Single Rack End Barrier';
        else if (product.name.includes('eFlex Double Rack End Barrier')) groupKey = 'eFlex Double Rack End Barrier';
        else if (product.name.includes('ForkGuard Kerb Barrier') && !product.name.includes('HD')) groupKey = 'ForkGuard Kerb Barrier';
        else if (product.name.includes('HD ForkGuard Kerb Barrier')) groupKey = 'HD ForkGuard Kerb Barrier';
        else if (product.name.includes('FlexiShield Column Guard') && !product.name.includes('Spacer')) groupKey = 'FlexiShield Column Guard';
        else if (product.name.includes('FlexiShield Corner Guard')) groupKey = 'FlexiShield Corner Guard';
        else if (product.name.includes('Step Guard')) groupKey = 'Step Guard';
        else if (product.name.includes('iFlex RackGuard')) groupKey = 'iFlex RackGuard';
        else if (product.name.includes('Slider Plate')) groupKey = 'Slider Plate';
        
        if (!grouped_products[groupKey]) {
          grouped_products[groupKey] = {
            ...product,
            name: groupKey,
            productVariants: [],
            minPrice: product.price,
            maxPrice: product.price,
            hasVariants: false
          };
        }
        
        // Add this product as a variant
        grouped_products[groupKey].productVariants.push(product);
        grouped_products[groupKey].minPrice = Math.min(grouped_products[groupKey].minPrice, product.price);
        grouped_products[groupKey].maxPrice = Math.max(grouped_products[groupKey].maxPrice, product.price);
        grouped_products[groupKey].hasVariants = grouped_products[groupKey].productVariants.length > 1;
        
        // Use the lowest priced variant's data as the base
        if (product.price === grouped_products[groupKey].minPrice) {
          grouped_products[groupKey] = {
            ...grouped_products[groupKey],
            ...product,
            name: groupKey,
            productVariants: grouped_products[groupKey].productVariants,
            minPrice: grouped_products[groupKey].minPrice,
            maxPrice: grouped_products[groupKey].maxPrice,
            hasVariants: grouped_products[groupKey].hasVariants
          };
        }
      });

      res.json(Object.values(grouped_products));
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.get('/api/products/recommendations/:jouleRating', async (req, res) => {
    try {
      const jouleRating = parseFloat(req.params.jouleRating);
      if (isNaN(jouleRating)) {
        return res.status(400).json({ message: "Invalid joule rating" });
      }
      
      const recommendations = await storage.getProductRecommendations(jouleRating);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching product recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  // Case Study routes
  app.get('/api/case-studies', async (req, res) => {
    try {
      const { industry, contentType } = req.query;
      const caseStudies = await storage.getCaseStudies(industry as string, contentType as string);
      res.json(caseStudies);
    } catch (error) {
      console.error("Error fetching case studies:", error);
      res.status(500).json({ message: "Failed to fetch case studies" });
    }
  });

  app.get('/api/case-studies/:id', async (req, res) => {
    try {
      const caseStudy = await storage.getCaseStudy(req.params.id);
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }
      res.json(caseStudy);
    } catch (error) {
      console.error("Error fetching case study:", error);
      res.status(500).json({ message: "Failed to fetch case study" });
    }
  });

  // Resource routes
  app.get('/api/resources', async (req, res) => {
    try {
      const { category } = req.query;
      const resources = await storage.getResources(category as string);
      res.json(resources);
    } catch (error) {
      console.error("Error fetching resources:", error);
      res.status(500).json({ message: "Failed to fetch resources" });
    }
  });

  app.get('/api/resources/:id', async (req, res) => {
    try {
      const resource = await storage.getResource(req.params.id);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      console.error("Error fetching resource:", error);
      res.status(500).json({ message: "Failed to fetch resource" });
    }
  });

  app.post('/api/resources/:id/download', async (req, res) => {
    try {
      await storage.incrementDownloadCount(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error incrementing download count:", error);
      res.status(500).json({ message: "Failed to track download" });
    }
  });

  // FAQ routes
  app.get('/api/faqs', async (req, res) => {
    try {
      const { category } = req.query;
      const faqs = await storage.getFaqs(category as string);
      res.json(faqs);
    } catch (error) {
      console.error("Error fetching FAQs:", error);
      res.status(500).json({ message: "Failed to fetch FAQs" });
    }
  });

  // Impact Calculation routes
  app.post('/api/calculations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertImpactCalculationSchema.parse({
        ...req.body,
        userId,
      });
      
      const calculation = await storage.saveImpactCalculation(validatedData);
      res.json(calculation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid calculation data", errors: error.errors });
      }
      console.error("Error saving calculation:", error);
      res.status(500).json({ message: "Failed to save calculation" });
    }
  });

  app.get('/api/calculations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const calculations = await storage.getUserCalculations(userId);
      res.json(calculations);
    } catch (error) {
      console.error("Error fetching calculations:", error);
      res.status(500).json({ message: "Failed to fetch calculations" });
    }
  });

  app.get('/api/calculations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const calculation = await storage.getCalculation(id);
      
      if (!calculation) {
        return res.status(404).json({ message: "Calculation not found" });
      }
      
      // Verify that the calculation belongs to the authenticated user
      if (calculation.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(calculation);
    } catch (error) {
      console.error("Error fetching calculation:", error);
      res.status(500).json({ message: "Failed to fetch calculation" });
    }
  });

  // Admin routes (protected)
  app.post('/api/admin/products', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.put('/api/admin/products/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const validatedData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, validatedData);
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete('/api/admin/products/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      await storage.deleteProduct(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Similar admin routes for case studies, resources, and FAQs...
  app.post('/api/admin/case-studies', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const validatedData = insertCaseStudySchema.parse(req.body);
      const caseStudy = await storage.createCaseStudy(validatedData);
      res.json(caseStudy);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid case study data", errors: error.errors });
      }
      console.error("Error creating case study:", error);
      res.status(500).json({ message: "Failed to create case study" });
    }
  });

  // Currency exchange rate routes
  app.get('/api/currency/rates', async (req, res) => {
    try {
      const currencyService = new CurrencyService();
      const rates = await currencyService.getAllRatesFromAED();
      res.json(rates);
    } catch (error) {
      console.error("Error fetching currency rates:", error);
      res.status(500).json({ message: "Failed to fetch currency rates" });
    }
  });

  app.post('/api/admin/resources', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const validatedData = insertResourceSchema.parse(req.body);
      const resource = await storage.createResource(validatedData);
      res.json(resource);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid resource data", errors: error.errors });
      }
      console.error("Error creating resource:", error);
      res.status(500).json({ message: "Failed to create resource" });
    }
  });

  app.post('/api/admin/faqs', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const validatedData = insertFaqSchema.parse(req.body);
      const faq = await storage.createFaq(validatedData);
      res.json(faq);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid FAQ data", errors: error.errors });
      }
      console.error("Error creating FAQ:", error);
      res.status(500).json({ message: "Failed to create FAQ" });
    }
  });

  // Quote Request routes - Enhanced with cart and contact method support
  app.post('/api/quote-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const {
        requestMethod,
        productInfo,
        cartItems,
        includeCart,
        contactPerson,
        contactEmail,
        company,
        phone,
        ...otherData
      } = req.body;

      // Prepare the message content
      let message = `Order Form Request from ${contactPerson || user?.firstName + ' ' + user?.lastName}\n\n`;
      message += `Contact Information:\n`;
      message += `Name: ${contactPerson || user?.firstName + ' ' + user?.lastName}\n`;
      message += `Email: ${contactEmail || user?.email}\n`;
      message += `Phone: ${phone}\n`;
      message += `Company: ${company || user?.company || 'Not specified'}\n\n`;

      message += `Project Details:\n`;
      message += `Location: ${otherData.projectLocation}\n`;
      message += `Timeline: ${otherData.timeline}\n`;
      message += `Application: ${otherData.specificApplication}\n`;
      if (otherData.additionalRequirements) {
        message += `Additional Requirements: ${otherData.additionalRequirements}\n`;
      }
      message += `\n`;

      // Collect product names for the array
      let productNames: string[] = [];
      
      // Add product or cart information
      if (productInfo) {
        message += `Product Request:\n`;
        message += `Product: ${productInfo.name}\n`;
        message += `Category: ${productInfo.category}\n`;
        message += `Impact Rating: ${productInfo.impactRating}J\n`;
        message += `Quantity: ${otherData.quantity}\n`;
        if (productInfo.price) {
          message += `Unit Price: AED ${Math.round(parseFloat(productInfo.price)).toLocaleString()}\n`;
        }
        productNames = [productInfo.name];
      } else if (includeCart && cartItems && cartItems.length > 0) {
        message += `Cart Items:\n`;
        let totalValue = 0;
        cartItems.forEach((item: any, index: number) => {
          message += `${index + 1}. ${item.productName}\n`;
          message += `   Quantity: ${item.quantity} ${item.pricingType === 'per_meter' ? 'meters' : 'items'}\n`;
          message += `   Unit Price: AED ${Math.round(item.unitPrice).toLocaleString()}\n`;
          message += `   Total: AED ${Math.round(item.totalPrice).toLocaleString()}\n\n`;
          totalValue += item.totalPrice;
          productNames.push(item.productName);
        });
        message += `Cart Total: AED ${Math.round(totalValue).toLocaleString()}\n\n`;
      }

      // Ensure default product names if none collected
      if (productNames.length === 0) {
        productNames = ['General Inquiry'];
      }

      // Create simplified quote request record
      const quoteRequest = await storage.createQuoteRequest({
        userId,
        productNames: productNames,
        contactMethod: requestMethod,
        email: contactEmail || user?.email,
        phoneNumber: phone,
        company: company || user?.company || '',
        message: message,
        status: 'pending'
      });

      // If cart items exist, save them as quote request items for itemized display
      if (includeCart && cartItems && cartItems.length > 0) {
        for (const item of cartItems) {
          await storage.createQuoteRequestItem({
            quoteRequestId: quoteRequest.id,
            productName: item.productName,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            totalPrice: item.totalPrice,
            pricingTier: item.pricingTier,
            pricingType: item.pricingType,
            notes: item.notes,
            requiresDelivery: item.requiresDelivery,
            deliveryAddress: item.deliveryAddress,
            deliveryLatitude: item.deliveryLatitude,
            deliveryLongitude: item.deliveryLongitude,
            requiresInstallation: item.requiresInstallation,
            columnLength: item.columnLength,
            columnWidth: item.columnWidth,
            sidesToProtect: item.sidesToProtect
          });
        }
      }

      res.json(quoteRequest);
    } catch (error) {
      console.error("Error creating order form request:", error);
      res.status(500).json({ message: "Failed to create order form request" });
    }
  });

  app.get('/api/quote-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quoteRequests = await storage.getUserQuoteRequests(userId);
      res.json(quoteRequests);
    } catch (error) {
      console.error("Error fetching order form requests:", error);
      res.status(500).json({ message: "Failed to fetch order form requests" });
    }
  });

  app.get('/api/quote-requests/:id/items', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const quoteRequestItems = await storage.getQuoteRequestItems(id);
      res.json(quoteRequestItems);
    } catch (error) {
      console.error("Error fetching quote request items:", error);
      res.status(500).json({ message: "Failed to fetch quote request items" });
    }
  });

  app.get('/api/quote-requests/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role === 'admin') {
        // Admin can see all stats
        const stats = await storage.getQuoteRequestStats();
        res.json(stats);
      } else {
        // Regular users see their own stats
        const userRequests = await storage.getUserQuoteRequests(userId);
        const stats = {
          total: userRequests.length,
          pending: userRequests.filter(r => r.status === 'pending').length,
          inProgress: userRequests.filter(r => r.status === 'in_progress').length,
          completed: userRequests.filter(r => r.status === 'completed').length,
        };
        res.json(stats);
      }
    } catch (error) {
      console.error("Error fetching order form request stats:", error);
      res.status(500).json({ message: "Failed to fetch order form request stats" });
    }
  });

  // Admin quote request routes
  app.get('/api/admin/quote-requests', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { status } = req.query;
      let quoteRequests;
      
      if (status && status !== 'all') {
        quoteRequests = await storage.getQuoteRequestsByStatus(status as string);
      } else {
        quoteRequests = await storage.getAllQuoteRequests();
      }
      
      res.json(quoteRequests);
    } catch (error) {
      console.error("Error fetching admin quote requests:", error);
      res.status(500).json({ message: "Failed to fetch quote requests" });
    }
  });

  app.put('/api/admin/quote-requests/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { status } = req.body;
      const updatedRequest = await storage.updateQuoteRequestStatus(req.params.id, status);
      res.json(updatedRequest);
    } catch (error) {
      console.error("Error updating quote request status:", error);
      res.status(500).json({ message: "Failed to update quote request status" });
    }
  });

  // Admin order management routes
  app.get('/api/admin/orders', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { status } = req.query;
      let orders;
      
      if (status && status !== 'all') {
        orders = await storage.getOrdersByStatus(status as string);
      } else {
        orders = await storage.getAllOrders();
      }
      
      res.json(orders);
    } catch (error) {
      console.error("Error fetching admin orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.put('/api/admin/orders/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { status } = req.body;
      const updatedOrder = await storage.updateOrder(req.params.id, { status });
      res.json(updatedOrder);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // Cart API routes
  app.get('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartItems = await storage.getUserCart(userId);
      res.json(cartItems);
    } catch (error) {
      console.error("Error fetching cart items:", error);
      res.status(500).json({ message: "Failed to fetch cart items" });
    }
  });

  app.post('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartItem = { ...req.body, userId };
      const newCartItem = await storage.addToCart(cartItem);
      res.json(newCartItem);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ message: "Failed to add to cart" });
    }
  });

  app.put('/api/cart/:id', isAuthenticated, async (req: any, res) => {
    try {
      const updatedItem = await storage.updateCartItem(req.params.id, req.body);
      res.json(updatedItem);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete('/api/cart/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.removeFromCart(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  app.delete('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.clearUserCart(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ message: "Failed to clear cart" });
    }
  });

  // Draft Project routes
  app.get('/api/draft-projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const draftProjects = await storage.getUserDraftProjects(userId);
      res.json(draftProjects);
    } catch (error) {
      console.error("Error fetching draft projects:", error);
      res.status(500).json({ message: "Failed to fetch draft projects" });
    }
  });

  app.get('/api/draft-projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const draftProject = await storage.getDraftProject(req.params.id);
      if (!draftProject) {
        return res.status(404).json({ message: "Draft project not found" });
      }
      // Check if user owns this draft project
      if (draftProject.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      res.json(draftProject);
    } catch (error) {
      console.error("Error fetching draft project:", error);
      res.status(500).json({ message: "Failed to fetch draft project" });
    }
  });

  app.post('/api/draft-projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get current cart data
      const cartItems = await storage.getUserCart(userId);
      const discountSelections = await storage.getUserDiscountSelections(userId);
      const serviceSelection = await storage.getUserServiceSelection(userId);
      
      if (cartItems.length === 0) {
        return res.status(400).json({ message: "Cannot save empty cart as draft project" });
      }

      // Calculate total amount
      const currencyService = new CurrencyService();
      const totalAmount = cartItems.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0);

      // Prepare draft project data
      const draftData = insertDraftProjectSchema.parse({
        userId,
        projectName: req.body.projectName || `Draft Project ${new Date().toLocaleDateString()}`,
        description: req.body.description || '',
        totalAmount: totalAmount.toString(),
        currency: 'AED',
        cartData: cartItems,
        discountSelections: discountSelections,
        serviceSelections: serviceSelection ? [serviceSelection] : []
      });

      const newDraft = await storage.createDraftProject(draftData);
      
      // Clear cart after saving as draft if requested
      if (req.body.clearCart !== false) {
        await storage.clearUserCart(userId);
      }
      
      res.json(newDraft);
    } catch (error) {
      console.error("Error creating draft project:", error);
      res.status(500).json({ message: "Failed to create draft project" });
    }
  });

  app.put('/api/draft-projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const draftProject = await storage.getDraftProject(req.params.id);
      if (!draftProject) {
        return res.status(404).json({ message: "Draft project not found" });
      }
      // Check if user owns this draft project
      if (draftProject.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const updates = insertDraftProjectSchema.partial().parse(req.body);
      const updatedDraft = await storage.updateDraftProject(req.params.id, updates);
      res.json(updatedDraft);
    } catch (error) {
      console.error("Error updating draft project:", error);
      res.status(500).json({ message: "Failed to update draft project" });
    }
  });

  app.delete('/api/draft-projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const draftProject = await storage.getDraftProject(req.params.id);
      if (!draftProject) {
        return res.status(404).json({ message: "Draft project not found" });
      }
      // Check if user owns this draft project
      if (draftProject.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      await storage.deleteDraftProject(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting draft project:", error);
      res.status(500).json({ message: "Failed to delete draft project" });
    }
  });

  // Load draft project back into cart
  app.post('/api/draft-projects/:id/load', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const draftProject = await storage.getDraftProject(req.params.id);
      
      if (!draftProject) {
        return res.status(404).json({ message: "Draft project not found" });
      }
      // Check if user owns this draft project
      if (draftProject.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Clear current cart first if requested
      if (req.body.clearCart !== false) {
        await storage.clearUserCart(userId);
      }

      // Load cart items from draft
      const cartData = draftProject.cartData as any[];
      const loadedItems = [];

      for (const item of cartData) {
        const { id, createdAt, updatedAt, ...cartItem } = item;
        const newItem = await storage.addToCart({ ...cartItem, userId });
        loadedItems.push(newItem);
      }

      // Load discount selections if available
      if (draftProject.discountSelections && Array.isArray(draftProject.discountSelections)) {
        const discountIds = (draftProject.discountSelections as any[]).map(d => d.discountOptionId);
        await storage.saveUserDiscountSelections(userId, discountIds);
      }

      // Load service selection if available  
      if (draftProject.serviceSelections && Array.isArray(draftProject.serviceSelections)) {
        const serviceSelections = draftProject.serviceSelections as any[];
        if (serviceSelections.length > 0) {
          await storage.saveUserServiceSelection(userId, serviceSelections[0].serviceOptionId);
        }
      }

      res.json({ success: true, loadedItems });
    } catch (error) {
      console.error("Error loading draft project:", error);
      res.status(500).json({ message: "Failed to load draft project" });
    }
  });

  // Product pricing routes
  app.get('/api/product-pricing', async (req, res) => {
    try {
      const pricing = await storage.getProductPricing();
      res.json(pricing);
    } catch (error) {
      console.error("Error fetching product pricing:", error);
      res.status(500).json({ message: "Failed to fetch product pricing" });
    }
  });

  app.post('/api/product-pricing/calculate', async (req, res) => {
    try {
      const { productName, quantity } = req.body;
      const pricing = await storage.calculatePrice(productName, quantity);
      res.json(pricing);
    } catch (error) {
      console.error("Error calculating price:", error);
      res.status(500).json({ message: "Failed to calculate price" });
    }
  });

  // Discount routes
  app.get('/api/discount-options', async (req, res) => {
    try {
      const options = await storage.getDiscountOptions();
      res.json(options);
    } catch (error) {
      console.error("Error fetching discount options:", error);
      res.status(500).json({ message: "Failed to fetch discount options" });
    }
  });

  app.get('/api/user-discount-selections', async (req, res) => {
    const userId = (req as any).user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const selections = await storage.getUserDiscountSelections(userId);
      res.json(selections);
    } catch (error) {
      console.error("Error fetching user discount selections:", error);
      res.status(500).json({ message: "Failed to fetch discount selections" });
    }
  });

  app.post('/api/user-discount-selections', async (req, res) => {
    const userId = (req as any).user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { selections } = req.body;
      if (!Array.isArray(selections)) {
        return res.status(400).json({ message: "Selections must be an array" });
      }

      const savedSelections = await storage.saveUserDiscountSelections(userId, selections);
      res.json(savedSelections);
    } catch (error) {
      console.error("Error saving user discount selections:", error);
      res.status(500).json({ message: "Failed to save discount selections" });
    }
  });

  // Service Care routes
  app.get('/api/service-care-options', async (req, res) => {
    try {
      const options = await storage.getServiceCareOptions();
      res.json(options);
    } catch (error) {
      console.error("Error fetching service care options:", error);
      res.status(500).json({ message: "Failed to fetch service care options" });
    }
  });

  app.get('/api/user-service-selection', async (req, res) => {
    const userId = (req as any).user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const selection = await storage.getUserServiceSelection(userId);
      res.json(selection || null);
    } catch (error) {
      console.error("Error fetching user service selection:", error);
      res.status(500).json({ message: "Failed to fetch service selection" });
    }
  });

  app.post('/api/user-service-selection', async (req, res) => {
    const userId = (req as any).user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { serviceOptionId } = req.body;
      if (!serviceOptionId) {
        return res.status(400).json({ message: "Service option ID is required" });
      }

      const savedSelection = await storage.saveUserServiceSelection(userId, serviceOptionId);
      res.json(savedSelection);
    } catch (error) {
      console.error("Error saving user service selection:", error);
      res.status(500).json({ message: "Failed to save service selection" });
    }
  });

  // Cart Project Information endpoints
  app.get('/api/cart-project-info', isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    try {
      const projectInfo = await storage.getCartProjectInfo(userId);
      res.json(projectInfo || { company: '', location: '', projectDescription: '' });
    } catch (error) {
      console.error("Error fetching cart project info:", error);
      res.status(500).json({ message: "Failed to fetch project information" });
    }
  });

  app.post('/api/cart-project-info', isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { company, location, projectDescription } = req.body;
    
    try {
      const projectInfo = await storage.saveCartProjectInfo(userId, {
        company: company || null,
        location: location || null,
        projectDescription: projectDescription || null,
      });
      res.json(projectInfo);
    } catch (error) {
      console.error("Error saving cart project info:", error);
      res.status(500).json({ message: "Failed to save project information" });
    }
  });

  // Object Storage routes for operational zone images
  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const result = await objectStorageService.getObjectEntityUploadURL();
      res.json({ 
        uploadURL: result.uploadURL,
        accessPath: result.accessPath 
      });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  app.get("/objects/:objectPath(*)", isAuthenticated, async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error accessing object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.put("/api/operational-zone-images", isAuthenticated, async (req, res) => {
    const userId = (req as any).user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.imageURL,
        {
          owner: userId,
          visibility: "private",
        },
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error setting operational zone image:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Layout Drawing routes
  app.get("/api/layout-drawings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const drawings = await storage.getLayoutDrawings(userId);
      res.json(drawings);
    } catch (error) {
      console.error("Error fetching layout drawings:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/layout-drawings/:id", isAuthenticated, async (req: any, res) => {
    try {
      const drawing = await storage.getLayoutDrawing(req.params.id);
      if (!drawing) {
        return res.status(404).json({ error: "Layout drawing not found" });
      }
      res.json(drawing);
    } catch (error) {
      console.error("Error fetching layout drawing:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/layout-drawings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectName, company, location, fileName, fileUrl, fileType, thumbnailUrl } = req.body;
      
      const drawing = await storage.createLayoutDrawing({
        userId,
        projectName,
        company,
        location,
        fileName,
        fileUrl,
        fileType,
        thumbnailUrl,
      });
      
      res.status(201).json(drawing);
    } catch (error) {
      console.error("Error creating layout drawing:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/layout-drawings/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteLayoutDrawing(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting layout drawing:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Trash management routes
  app.get("/api/layout-drawings/trash", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const trashedDrawings = await storage.getTrashedLayoutDrawings(userId);
      res.json(trashedDrawings);
    } catch (error) {
      console.error("Error fetching trashed drawings:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/layout-drawings/:id/restore", isAuthenticated, async (req: any, res) => {
    try {
      await storage.restoreLayoutDrawing(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error restoring layout drawing:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/layout-drawings/:id/permanent", isAuthenticated, async (req: any, res) => {
    try {
      await storage.permanentlyDeleteLayoutDrawing(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error permanently deleting layout drawing:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Layout Markup routes
  app.get("/api/layout-drawings/:drawingId/markups", isAuthenticated, async (req: any, res) => {
    try {
      const markups = await storage.getLayoutMarkups(req.params.drawingId);
      res.json(markups);
    } catch (error) {
      console.error("Error fetching layout markups:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/layout-drawings/:drawingId/markups", isAuthenticated, async (req: any, res) => {
    try {
      const { cartItemId, productName, xPosition, yPosition, endX, endY, pathData, comment } = req.body;
      
      const markup = await storage.createLayoutMarkup({
        layoutDrawingId: req.params.drawingId,
        cartItemId,
        productName,
        xPosition,
        yPosition,
        endX,
        endY,
        pathData,
        comment,
      });
      
      res.status(201).json(markup);
    } catch (error) {
      console.error("Error creating layout markup:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/layout-markups/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { cartItemId, productName, xPosition, yPosition, endX, endY, pathData, comment } = req.body;
      
      const markup = await storage.updateLayoutMarkup(req.params.id, {
        cartItemId,
        productName,
        xPosition,
        yPosition,
        endX,
        endY,
        pathData,
        comment,
      });
      
      res.json(markup);
    } catch (error) {
      console.error("Error updating layout markup:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/layout-markups/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteLayoutMarkup(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting layout markup:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Set up multer for image uploads
  const upload = multer({
    dest: path.join(process.cwd(), 'temp-uploads'),
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed'));
      }
    },
  });

  // AI Chat Routes
  
  // Get user's conversations
  app.get('/api/chat/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getChatConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({ message: 'Failed to fetch conversations' });
    }
  });

  // Create new conversation
  app.post('/api/chat/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { title } = req.body;
      
      if (!title) {
        return res.status(400).json({ message: 'Title is required' });
      }
      
      const conversation = await storage.createChatConversation({ userId, title });
      res.json(conversation);
    } catch (error) {
      console.error('Error creating conversation:', error);
      res.status(500).json({ message: 'Failed to create conversation' });
    }
  });

  // Delete conversation
  app.delete('/api/chat/conversations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationId = req.params.id;
      
      await storage.deleteChatConversation(conversationId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting conversation:', error);
      res.status(500).json({ message: 'Failed to delete conversation' });
    }
  });

  // Get messages for a conversation
  app.get('/api/chat/conversations/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationId = req.params.id;
      
      const messages = await storage.getChatMessages(conversationId, userId);
      res.json(messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      res.status(500).json({ message: 'Failed to fetch messages' });
    }
  });

  // Send message and get AI response
  app.post('/api/chat/conversations/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationId = req.params.id;
      const { content, imageUrl } = req.body;
      
      if (!content?.trim()) {
        return res.status(400).json({ message: 'Message content is required' });
      }
      
      // Save user message
      const userMessage = await storage.createChatMessage({
        conversationId,
        role: 'user',
        content: content.trim(),
        imageUrl: imageUrl || undefined,
      });
      
      // Get conversation history for context
      const messages = await storage.getChatMessages(conversationId, userId);
      
      // Generate AI response
      const aiResponse = await openaiService.generateChatResponse(
        messages.map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
          imageUrl: msg.imageUrl || undefined,
        }))
      );
      
      // Save AI response
      await storage.createChatMessage({
        conversationId,
        role: 'assistant',
        content: aiResponse,
      });
      
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error sending message:', error);
      
      // Pass through more specific error messages from OpenAI service
      const errorMessage = error?.message || 'Failed to send message';
      res.status(500).json({ message: errorMessage });
    }
  });

  // Upload image for chat
  app.post('/api/chat/upload-image', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No image file provided' });
      }
      
      // Read the uploaded file
      const imageBuffer = fs.readFileSync(req.file.path);
      const base64Image = imageBuffer.toString('base64');
      const dataUrl = `data:${req.file.mimetype};base64,${base64Image}`;
      
      // Clean up temp file
      fs.unlinkSync(req.file.path);
      
      res.json({ imageUrl: dataUrl });
    } catch (error) {
      console.error('Error uploading image:', error);
      res.status(500).json({ message: 'Failed to upload image' });
    }
  });

  // =============================================
  // SOLUTION FINDER ROUTES - Intelligent Problem Matching
  // =============================================

  // Submit a problem for intelligent solution matching
  app.post('/api/solution-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validation = insertSolutionRequestSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: validation.error.errors 
        });
      }

      const data = { ...validation.data, userId };
      
      // Intelligent matching algorithm
      const matchingResults = await performIntelligentMatching(data);
      
      // Add matching results to the data
      data.recommendedProducts = matchingResults.recommendedProducts;
      data.recommendedCaseStudies = matchingResults.recommendedCaseStudies;
      data.matchScore = matchingResults.matchScore;
      data.keywords = matchingResults.extractedKeywords;

      const solutionRequest = await storage.createSolutionRequest(data);
      res.json(solutionRequest);
    } catch (error) {
      console.error("Error creating solution request:", error);
      res.status(500).json({ message: "Failed to create solution request" });
    }
  });

  // Get solution requests for the authenticated user
  app.get('/api/solution-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const solutionRequests = await storage.getSolutionRequestsByUser(userId);
      res.json(solutionRequests);
    } catch (error) {
      console.error("Error fetching solution requests:", error);
      res.status(500).json({ message: "Failed to fetch solution requests" });
    }
  });

  // Get a specific solution request with detailed recommendations
  app.get('/api/solution-requests/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const solutionRequest = await storage.getSolutionRequest(id, userId);
      if (!solutionRequest) {
        return res.status(404).json({ message: "Solution request not found" });
      }

      // Get detailed product and case study information
      const detailedRecommendations = await getDetailedRecommendations(solutionRequest);
      
      res.json({
        ...solutionRequest,
        detailedRecommendations
      });
    } catch (error) {
      console.error("Error fetching solution request:", error);
      res.status(500).json({ message: "Failed to fetch solution request" });
    }
  });

  // =============================================
  // ADVANCED FEATURE ROUTES - NOTIFICATIONS
  // =============================================

  // Get user notifications
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 50;
      const notifications = await storage.getUserNotifications(userId, limit);
      res.json(notifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get unread notifications
  app.get('/api/notifications/unread', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifications = await storage.getUnreadNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error('Error fetching unread notifications:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Mark notification as read
  app.patch('/api/notifications/:id/read', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationAsRead(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Mark all notifications as read
  app.patch('/api/notifications/read-all', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.markAllNotificationsAsRead(userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // =============================================
  // ADVANCED FEATURE ROUTES - MESSAGING
  // =============================================

  // Get user conversations
  app.get('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getUserConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Create new conversation
  app.post('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertConversationSchema.parse({
        ...req.body,
        createdBy: userId,
      });

      const conversation = await storage.createConversation(validatedData);
      
      // Add creator as participant
      await storage.addConversationParticipant(conversation.id, userId, 'admin');
      
      res.status(201).json(conversation);
    } catch (error) {
      console.error('Error creating conversation:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get conversation messages
  app.get('/api/conversations/:id/messages', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const messages = await storage.getConversationMessages(id, limit, offset);
      res.json(messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Create new message
  app.post('/api/conversations/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id: conversationId } = req.params;
      const validatedData = insertMessageSchema.parse({
        ...req.body,
        conversationId,
        senderId: userId,
      });

      const message = await storage.createMessage(validatedData);
      res.status(201).json(message);
    } catch (error) {
      console.error('Error creating message:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });


  // Safety metrics
  app.get('/api/safety-metrics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { metricType } = req.query;
      const metrics = await storage.getUserSafetyMetrics(userId, metricType as string);
      res.json(metrics);
    } catch (error) {
      console.error('Error fetching safety metrics:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/safety-metrics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertSafetyMetricsSchema.parse({
        ...req.body,
        userId,
      });

      const metric = await storage.createSafetyMetric(validatedData);
      res.status(201).json(metric);
    } catch (error) {
      console.error('Error creating safety metric:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // =============================================
  // ADVANCED FEATURE ROUTES - COMPLIANCE
  // =============================================

  app.get('/api/compliance-checks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { region } = req.query;
      const checks = await storage.getComplianceChecks(userId, region as string);
      res.json(checks);
    } catch (error) {
      console.error('Error fetching compliance checks:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/compliance-checks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertComplianceCheckSchema.parse({
        ...req.body,
        userId,
      });

      const check = await storage.createComplianceCheck(validatedData);
      res.status(201).json(check);
    } catch (error) {
      console.error('Error creating compliance check:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // =============================================
  // ADVANCED FEATURE ROUTES - SMART REORDERING
  // =============================================

  app.get('/api/smart-reorders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { status } = req.query;
      const reorders = await storage.getSmartReorders(userId, status as string);
      res.json(reorders);
    } catch (error) {
      console.error('Error fetching smart reorders:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/smart-reorders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertSmartReorderSchema.parse({
        ...req.body,
        userId,
      });

      const reorder = await storage.createSmartReorder(validatedData);
      res.status(201).json(reorder);
    } catch (error) {
      console.error('Error creating smart reorder:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // =============================================
  // ADVANCED FEATURE ROUTES - TRAINING
  // =============================================

  app.get('/api/training-modules', isAuthenticated, async (req, res) => {
    try {
      const { category, difficulty } = req.query;
      const modules = await storage.getTrainingModules(category as string, difficulty as string);
      res.json(modules);
    } catch (error) {
      console.error('Error fetching training modules:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/training-modules/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const module = await storage.getTrainingModule(id);
      if (!module) {
        return res.status(404).json({ message: 'Training module not found' });
      }
      res.json(module);
    } catch (error) {
      console.error('Error fetching training module:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/training-progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { moduleId } = req.query;
      const progress = await storage.getUserTrainingProgress(userId, moduleId as string);
      res.json(progress);
    } catch (error) {
      console.error('Error fetching training progress:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.patch('/api/training-progress/:moduleId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { moduleId } = req.params;
      const { progressPercentage, timeSpent } = req.body;
      
      const progress = await storage.updateTrainingProgress(userId, moduleId, progressPercentage, timeSpent);
      res.json(progress);
    } catch (error) {
      console.error('Error updating training progress:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // =============================================
  // ADVANCED FEATURE ROUTES - FORUM
  // =============================================

  app.get('/api/forum/categories', isAuthenticated, async (req, res) => {
    try {
      const categories = await storage.getForumCategories();
      res.json(categories);
    } catch (error) {
      console.error('Error fetching forum categories:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/forum/categories/:categoryId/topics', isAuthenticated, async (req, res) => {
    try {
      const { categoryId } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const topics = await storage.getForumTopics(categoryId, limit, offset);
      res.json(topics);
    } catch (error) {
      console.error('Error fetching forum topics:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/forum/topics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertForumTopicSchema.parse({
        ...req.body,
        authorId: userId,
      });

      const topic = await storage.createForumTopic(validatedData);
      res.status(201).json(topic);
    } catch (error) {
      console.error('Error creating forum topic:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/forum/topics/:topicId/replies', isAuthenticated, async (req, res) => {
    try {
      const { topicId } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const replies = await storage.getForumReplies(topicId, limit, offset);
      res.json(replies);
    } catch (error) {
      console.error('Error fetching forum replies:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // =============================================
  // ADVANCED FEATURE ROUTES - BUSINESS INTELLIGENCE
  // =============================================

  app.get('/api/market-trends', isAuthenticated, async (req, res) => {
    try {
      const { region, industry, isPublic } = req.query;
      const trends = await storage.getMarketTrends(
        region as string,
        industry as string,
        isPublic ? isPublic === 'true' : undefined
      );
      res.json(trends);
    } catch (error) {
      console.error('Error fetching market trends:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/contracts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { status } = req.query;
      const contracts = await storage.getUserContracts(userId, status as string);
      res.json(contracts);
    } catch (error) {
      console.error('Error fetching contracts:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/contracts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertContractSchema.parse({
        ...req.body,
        userId,
        createdBy: userId,
      });

      const contract = await storage.createContract(validatedData);
      res.status(201).json(contract);
    } catch (error) {
      console.error('Error creating contract:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // =============================================
  // DEMO DATA SEEDING ROUTE
  // =============================================

  app.post('/api/demo/seed-data', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Create sample notifications
      await storage.createNotification({
        userId,
        type: 'order_update',
        title: 'Order Confirmation',
        message: 'Your order #ORD-2024-001 has been confirmed and is being processed.',
        data: { orderId: 'ORD-2024-001' },
        priority: 'normal',
      });

      await storage.createNotification({
        userId,
        type: 'smart_reorder',
        title: 'Smart Reorder Recommendation',
        message: 'Based on your usage patterns, you may need to reorder ASafe Barrier in 2 weeks.',
        data: { productId: 'family-topple-guardrail', quantity: 50 },
        priority: 'high',
      });

      await storage.createNotification({
        userId,
        type: 'new_product',
        title: 'New Product Available',
        message: 'ASafe Flex Barrier Pro is now available with enhanced impact resistance.',
        data: { productId: 'family-flex-pro' },
        priority: 'normal',
      });

      // Create sample safety metrics
      const currentDate = new Date();
      const startOfYear = new Date(currentDate.getFullYear(), 0, 1);
      
      await storage.createSafetyMetric({
        userId,
        metricType: 'incident_reduction',
        value: '85',
        unit: 'percentage',
        periodStart: startOfYear,
        periodEnd: currentDate,
        metadata: { industry: 'Manufacturing', site: 'Dubai Facility' }
      });

      await storage.createSafetyMetric({
        userId,
        metricType: 'cost_savings',
        value: '125000',
        unit: 'AED',
        periodStart: startOfYear,
        periodEnd: currentDate,
        metadata: { category: 'Insurance Premium Reduction' }
      });

      await storage.createSafetyMetric({
        userId,
        metricType: 'compliance_score',
        value: '98',
        unit: 'percentage',
        periodStart: startOfYear,
        periodEnd: currentDate,
        metadata: { region: 'UAE', standard: 'OSHA' }
      });


      // Create compliance check
      await storage.createComplianceCheck({
        userId,
        region: 'UAE',
        industryCode: 'NAICS-311',
        standardsChecked: ['OSHA', 'ISO 45001', 'UAE Fire Code'],
        complianceStatus: 'compliant',
        findings: {
          passed: ['Barrier height requirements', 'Impact resistance', 'Visibility standards'],
          failed: [],
          warnings: ['Regular maintenance recommended']
        },
        recommendations: [
          'Schedule quarterly barrier inspections',
          'Update training materials for new safety protocols'
        ]
      });

      // Create smart reorder
      await storage.createSmartReorder({
        userId,
        productId: 'family-topple-guardrail',
        lastOrderDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
        averageOrderInterval: 90, // 90 days
        predictedReorderDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        currentStock: 25,
        reorderThreshold: 20,
        recommendedQuantity: 100,
        priority: 'normal',
        status: 'pending'
      });

      res.json({ 
        message: 'Demo data seeded successfully',
        data: {
          notifications: 3,
          safetyMetrics: 3,
            complianceChecks: 1,
          smartReorders: 1
        }
      });
    } catch (error) {
      console.error('Error seeding demo data:', error);
      res.status(500).json({ message: 'Failed to seed demo data' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
