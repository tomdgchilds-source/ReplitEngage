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
  insertChatMessageSchema
} from "@shared/schema";
import {
  ObjectStorageService,
  ObjectNotFoundError,
} from "./objectStorage";
import { openaiService } from "./openaiService";
import { z } from "zod";
import multer from "multer";
import fs from "fs";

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
      const { category, industry, search } = req.query;
      const allProducts = await storage.getProducts({
        category: category === 'all' ? undefined : category as string,
        industry: industry === 'all' ? undefined : industry as string,
        search: search as string,
      });

      // Group products by family name and consolidate
      const productFamilies = new Map();
      
      for (const product of allProducts) {
        // More aggressive family name extraction for better grouping
        let familyName = product.name
          // Remove common size patterns at the end
          .replace(/\s*\d+\s*mm\s*$/i, '') // "XXX mm"
          .replace(/\s*\d+\.?\d*\s*m\s*$/i, '') // "X.X m"  
          .replace(/\s*\d+\s*x\s*\d+\s*mm\s*$/i, '') // "XXX x XXX mm"
          .replace(/\s*\(\d+.*?\)\s*$/i, '') // "(dimensions)"
          .replace(/\s*-\s*\d+.*$/i, '') // "- XXX..."
          .replace(/\s*\d+OD\s*$/i, '') // "190OD"
          // Remove duplicate patterns and clean up
          .replace(/\s*-\s*(.+)\s*$/i, (match, suffix) => {
            // If suffix looks like a repeat of the main name, remove it
            const mainPart = product.name.replace(match, '').trim().toLowerCase();
            if (suffix.toLowerCase().includes(mainPart.split(' ').slice(-2).join(' '))) {
              return '';
            }
            return match;
          })
          .replace(/\s+/g, ' ') // Normalize spaces
          .trim();
        
        // Handle special cases where names have redundant parts
        if (familyName.toLowerCase().includes('flexishield column guard')) {
          familyName = 'FlexiShield Column Guard';
        } else if (familyName.toLowerCase().includes('flexishield corner guard')) {
          familyName = 'FlexiShield Corner Guard';
        } else if (familyName.toLowerCase().includes('forkguard') && familyName.toLowerCase().includes('kerb')) {
          familyName = familyName.includes('HD') ? 'HD ForkGuard Kerb Barrier' : 'ForkGuard Kerb Barrier';
        }
        
        if (!productFamilies.has(familyName)) {
          // Create consolidated product using the first product as template
          const consolidatedProduct = {
            ...product,
            id: `family-${familyName.replace(/\s+/g, '-').toLowerCase()}`, // Clean family ID
            name: familyName, // Use clean family name
            variants: []
          };
          productFamilies.set(familyName, consolidatedProduct);
        }
        
        // Add this product as a variant
        const family = productFamilies.get(familyName);
        
        // Extract variant info (size/dimensions) from original name
        const variantInfo = product.name.replace(familyName, '').trim().replace(/^-\s*/, '');
        
        family.variants.push({
          id: product.id,
          name: product.name,
          variant: variantInfo || 'Standard',
          price: product.price,
          specifications: product.specifications
        });
      }

      // Convert map to array and sort by impact rating
      const consolidatedProducts = Array.from(productFamilies.values())
        .sort((a, b) => (a.impactRating || 0) - (b.impactRating || 0));

      res.json(consolidatedProducts);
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
    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json({ message: 'Failed to send message' });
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

  const httpServer = createServer(app);
  return httpServer;
}
