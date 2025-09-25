import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import path from "path";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { CurrencyService } from "./currencyService";
import { companyLogoService } from "./services/companyLogoService";
import { emailService } from "./emailService";
import { whatsappService } from "./whatsappService";
import { slackService } from "./slackService";
import { verificationService } from "./verificationService";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";
import * as schema from "@shared/schema";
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
  insertSiteSurveySchema,
  insertSiteSurveyAreaSchema,
  insertGlobalOfficeSchema,
  // Enhanced product catalog schemas
  insertVehicleTypeSchema,
  insertProductMediaSchema,
  insertVehicleProductCompatibilitySchema,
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
// INTELLIGENT SAFETY ENGINEERING MATCHING
// =============================================

// Vehicle impact characteristics database
const VEHICLE_CHARACTERISTICS = {
  forklift: { typicalSpeed: 8, mass: 4000, impactEnergy: 8000, riskLevel: 'high' },
  truck: { typicalSpeed: 15, mass: 15000, impactEnergy: 25000, riskLevel: 'very-high' },
  van: { typicalSpeed: 12, mass: 3000, impactEnergy: 6000, riskLevel: 'medium' },
  car: { typicalSpeed: 10, mass: 1500, impactEnergy: 3000, riskLevel: 'medium' },
  pallet_jack: { typicalSpeed: 5, mass: 500, impactEnergy: 1000, riskLevel: 'low' },
  cart: { typicalSpeed: 3, mass: 200, impactEnergy: 300, riskLevel: 'very-low' },
  scooter: { typicalSpeed: 6, mass: 150, impactEnergy: 400, riskLevel: 'low' },
  bicycle: { typicalSpeed: 8, mass: 100, impactEnergy: 500, riskLevel: 'low' }
};

// Workplace hazard patterns
const WORKPLACE_HAZARDS = {
  warehouse: {
    primaryHazards: ['vehicle-collision', 'rack-damage', 'pedestrian-safety'],
    commonVehicles: ['forklift', 'pallet_jack', 'truck'],
    riskAreas: ['loading-docks', 'aisles', 'intersections']
  },
  manufacturing: {
    primaryHazards: ['production-interference', 'equipment-damage', 'worker-safety'],
    commonVehicles: ['forklift', 'cart', 'truck'],
    riskAreas: ['production-lines', 'material-flow', 'maintenance-areas']
  },
  'loading-dock': {
    primaryHazards: ['truck-collision', 'edge-protection', 'fall-prevention'],
    commonVehicles: ['truck', 'van', 'forklift'],
    riskAreas: ['dock-edges', 'truck-paths', 'loading-areas']
  },
  parking: {
    primaryHazards: ['vehicle-collision', 'building-protection', 'pedestrian-safety'],
    commonVehicles: ['car', 'van', 'truck'],
    riskAreas: ['entrances', 'columns', 'walkways']
  },
  office: {
    primaryHazards: ['pedestrian-safety', 'area-separation', 'asset-protection'],
    commonVehicles: ['cart', 'scooter'],
    riskAreas: ['corridors', 'entrances', 'equipment-areas']
  }
};

async function performIntelligentMatching(problemData: any) {
  try {
    console.log('🧠 Starting intelligent safety analysis for problem:', problemData.problemTitle);
    
    // Advanced semantic analysis
    const safetyContext = analyzeSafetyContext(problemData);
    const vehicleAnalysis = analyzeVehicleThreats(problemData);
    const workplaceRisks = analyzeWorkplaceRisks(problemData);
    
    // Extract enhanced keywords with safety terminology
    const extractedKeywords = extractEnhancedKeywords(
      problemData.problemTitle + " " + problemData.problemDescription,
      safetyContext
    );
    
    console.log('🔍 Extracted keywords:', extractedKeywords);
    console.log('⚠️ Safety context:', safetyContext);
    console.log('🚗 Vehicle analysis:', vehicleAnalysis);
    
    // Get all data for intelligent matching
    const [allProducts, allCaseStudies, allResources] = await Promise.all([
      storage.getProducts(),
      storage.getCaseStudies(),
      storage.getResources()
    ]);

    // Enhanced intelligent product matching
    const productMatches = await matchProductsIntelligently(
      problemData, 
      allProducts, 
      extractedKeywords,
      safetyContext,
      vehicleAnalysis,
      workplaceRisks
    );
    
    // Enhanced case study matching
    const caseStudyMatches = matchCaseStudiesIntelligently(
      problemData, 
      allCaseStudies, 
      extractedKeywords,
      safetyContext
    );
    
    // Match relevant resources
    const resourceMatches = matchRelevantResources(
      allResources,
      productMatches,
      safetyContext,
      extractedKeywords
    );
    
    // Calculate sophisticated match score
    const matchScore = calculateIntelligentMatchScore(
      productMatches, 
      caseStudyMatches, 
      safetyContext
    );
    
    console.log(`✅ Analysis complete! Found ${productMatches.length} product matches, ${caseStudyMatches.length} case studies, score: ${matchScore}%`);
    
    return {
      recommendedProducts: productMatches.slice(0, 8), // Top 8 products
      recommendedCaseStudies: caseStudyMatches.slice(0, 4), // Top 4 case studies
      recommendedResources: resourceMatches.slice(0, 6), // Top 6 resources
      extractedKeywords,
      matchScore,
      safetyContext,
      vehicleAnalysis,
      workplaceRisks,
      implementationGuidance: generateImplementationGuidance(productMatches, safetyContext)
    };
  } catch (error) {
    console.error("❌ Error in intelligent matching:", error);
    return {
      recommendedProducts: [],
      recommendedCaseStudies: [],
      recommendedResources: [],
      extractedKeywords: [],
      matchScore: 0,
      safetyContext: {},
      implementationGuidance: []
    };
  }
}

function extractEnhancedKeywords(text: string, safetyContext: any): string[] {
  const commonWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'will', 'would', 'could', 'should', 'have', 'has', 'had', 'a', 'an'];
  
  // Safety-specific keywords to prioritize
  const safetyKeywords = [
    'collision', 'impact', 'damage', 'protection', 'barrier', 'safety', 'guard', 'secure',
    'accident', 'incident', 'crash', 'hit', 'protect', 'prevent', 'block', 'stop',
    'forklift', 'truck', 'vehicle', 'pedestrian', 'worker', 'staff', 'employee',
    'warehouse', 'loading', 'dock', 'aisle', 'rack', 'column', 'pillar', 'structure',
    'manufacturing', 'production', 'facility', 'plant', 'site', 'area', 'zone'
  ];
  
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !commonWords.includes(word))
    .filter((word, index, arr) => arr.indexOf(word) === index);
    
  // Prioritize safety-related keywords
  const prioritizedWords = [
    ...words.filter(word => safetyKeywords.includes(word)),
    ...words.filter(word => !safetyKeywords.includes(word))
  ];
  
  return prioritizedWords.slice(0, 25); // More keywords for better matching
}

function analyzeSafetyContext(problemData: any): any {
  // Calculate impact energy from vehicle weight and speed if provided
  let calculatedImpactEnergy = 0;
  if (problemData.vehicleWeight && problemData.vehicleSpeed) {
    // Calculate kinetic energy: KE = 0.5 * m * v^2
    // Convert speed from km/h to m/s (divide by 3.6)
    const speedMs = problemData.vehicleSpeed / 3.6;
    calculatedImpactEnergy = Math.round(0.5 * problemData.vehicleWeight * speedMs * speedMs);
  }
  
  const context: any = {
    urgencyLevel: problemData.urgency || 'medium',
    industrySpecific: problemData.industry || 'general',
    workplaceType: problemData.workplaceType || 'general',
    hasImpactRequirement: !!calculatedImpactEnergy || !!problemData.vehicleWeight,
    estimatedImpactEnergy: calculatedImpactEnergy,
    vehicleWeight: problemData.vehicleWeight,
    vehicleSpeed: problemData.vehicleSpeed,
    riskLevel: 'medium'
  };
  
  // Analyze problem text for severity indicators
  const problemText = (problemData.problemTitle + " " + problemData.problemDescription).toLowerCase();
  
  // High-risk keywords
  const highRiskIndicators = ['collision', 'crash', 'accident', 'injury', 'damage', 'destroyed', 'frequent', 'daily', 'critical'];
  const mediumRiskIndicators = ['hit', 'bump', 'scrape', 'occasional', 'sometimes', 'concern'];
  const structuralIndicators = ['column', 'pillar', 'wall', 'structure', 'building', 'rack', 'equipment'];
  
  if (highRiskIndicators.some(word => problemText.includes(word))) {
    context.riskLevel = 'high';
  } else if (mediumRiskIndicators.some(word => problemText.includes(word))) {
    context.riskLevel = 'medium';
  }
  
  context.requiresStructuralProtection = structuralIndicators.some(word => problemText.includes(word));
  context.hasPedestrianRisk = problemText.includes('pedestrian') || problemText.includes('worker') || problemText.includes('people');
  context.hasVehicleTraffic = problemText.includes('vehicle') || problemText.includes('traffic') || problemText.includes('forklift');
  
  return context;
}

function analyzeVehicleThreats(problemData: any): any {
  const vehicleTypes = problemData.vehicleTypes || [];
  const analysis: any = {
    vehicles: [],
    maxThreatLevel: 'low',
    estimatedMaxImpact: 0,
    recommendations: [],
    calculatedFromUserData: false
  };
  
  // If user provided specific vehicle weight and speed, use those for calculation
  if (problemData.vehicleWeight && problemData.vehicleSpeed) {
    const speedMs = problemData.vehicleSpeed / 3.6;
    const impactEnergy = Math.round(0.5 * problemData.vehicleWeight * speedMs * speedMs);
    
    analysis.estimatedMaxImpact = impactEnergy;
    analysis.calculatedFromUserData = true;
    
    // Determine threat level based on calculated impact
    if (impactEnergy > 25000) {
      analysis.maxThreatLevel = 'very-high';
    } else if (impactEnergy > 15000) {
      analysis.maxThreatLevel = 'high';
    } else if (impactEnergy > 5000) {
      analysis.maxThreatLevel = 'medium';
    } else {
      analysis.maxThreatLevel = 'low';
    }
    
    analysis.vehicles.push({
      type: 'custom',
      mass: problemData.vehicleWeight,
      typicalSpeed: problemData.vehicleSpeed,
      impactEnergy: impactEnergy,
      riskLevel: analysis.maxThreatLevel
    });
  }
  
  // Also analyze selected vehicle types
  vehicleTypes.forEach((vehicleType: string) => {
    if (VEHICLE_CHARACTERISTICS[vehicleType]) {
      const vehicle = VEHICLE_CHARACTERISTICS[vehicleType];
      analysis.vehicles.push({
        type: vehicleType,
        ...vehicle
      });
      
      if (!analysis.calculatedFromUserData && vehicle.impactEnergy > analysis.estimatedMaxImpact) {
        analysis.estimatedMaxImpact = vehicle.impactEnergy;
        analysis.maxThreatLevel = vehicle.riskLevel;
      }
    }
  });
  
  // Generate recommendations based on vehicle analysis
  if (analysis.estimatedMaxImpact > 20000) {
    analysis.recommendations.push('High-impact barriers required for heavy vehicle protection');
  }
  if (analysis.estimatedMaxImpact > 10000) {
    analysis.recommendations.push('Consider reinforced protection systems for impact zones');
  }
  if (vehicleTypes.includes('forklift') || problemData.vehicleWeight >= 3000) {
    analysis.recommendations.push('Consider rack protection and pedestrian separation');
  }
  
  return analysis;
}

function analyzeWorkplaceRisks(problemData: any): any {
  const workplaceType = problemData.workplaceType;
  const risks = WORKPLACE_HAZARDS[workplaceType] || {
    primaryHazards: ['general-collision'],
    commonVehicles: ['vehicle'],
    riskAreas: ['general-area']
  };
  
  return {
    ...risks,
    specificRecommendations: generateWorkplaceSpecificRecommendations(workplaceType, problemData)
  };
}

function generateWorkplaceSpecificRecommendations(workplaceType: string, problemData: any): string[] {
  const recommendations = [];
  
  switch (workplaceType) {
    case 'warehouse':
      recommendations.push('Consider rack end protection for storage areas');
      recommendations.push('Implement pedestrian walkway separation');
      if (problemData.vehicleTypes?.includes('forklift')) {
        recommendations.push('Install forklift impact barriers in high-traffic areas');
      }
      break;
    case 'loading-dock':
      recommendations.push('Install dock edge protection barriers');
      recommendations.push('Consider truck restraint systems');
      break;
    case 'manufacturing':
      recommendations.push('Protect critical production equipment');
      recommendations.push('Separate material flow from personnel areas');
      break;
    case 'parking':
      recommendations.push('Install perimeter bollards for building protection');
      recommendations.push('Consider column guards in parking structures');
      break;
  }
  
  return recommendations;
}

async function matchProductsIntelligently(
  problemData: any, 
  products: any[], 
  keywords: string[],
  safetyContext: any,
  vehicleAnalysis: any,
  workplaceRisks: any
) {
  console.log('🔧 Analyzing products intelligently...');
  
  // Group products by base product family to consolidate variants
  const productFamilies = new Map();
  
  products.forEach(product => {
    // Extract base product name (without size/variant details)
    // Look for patterns like "- 1800 mm", "– 2400 mm", sizes, Plus, Standard etc.
    const baseName = product.name
      .replace(/\s*[-–]\s*\d+\s*mm.*$/i, '') // Remove size variations
      .replace(/\s*[-–]\s*\d+m.*$/i, '')      // Remove meter variations
      .replace(/\s+(Plus|Standard|Heavy Duty|Light Duty)$/i, '') // Remove duty variations
      .trim();
    
    if (!productFamilies.has(baseName)) {
      productFamilies.set(baseName, []);
    }
    productFamilies.get(baseName).push(product);
  });
  
  // Score each product family and return with all variants
  const matches = Array.from(productFamilies.entries()).map(([familyName, familyProducts]) => {
    // Sort variants by impact rating for better presentation
    const sortedVariants = familyProducts.sort((a, b) => 
      (a.impactRating || 0) - (b.impactRating || 0)
    );
    
    // Pick the product with median impact rating as representative for scoring
    const representativeProduct = sortedVariants[Math.floor(sortedVariants.length / 2)] || familyProducts[0];
    let score = 0;
    const reasons = [];
    
    // Safety Engineering: Category relevance based on workplace hazards
    const categoryRelevance = assessCategoryRelevance(representativeProduct.category, workplaceRisks, safetyContext);
    score += categoryRelevance.score;
    if (categoryRelevance.reason) reasons.push(categoryRelevance.reason);
    
    // Impact Engineering: Advanced impact requirement matching
    const impactMatch = assessImpactRequirement(representativeProduct, problemData, vehicleAnalysis, safetyContext);
    score += impactMatch.score;
    if (impactMatch.reason) reasons.push(impactMatch.reason);
    
    // Contextual Analysis: Product name and description analysis
    const contextualScore = analyzeProductContext(representativeProduct, keywords, safetyContext);
    score += contextualScore.score;
    if (contextualScore.reason) reasons.push(contextualScore.reason);
    
    // Industry Intelligence: Smart industry matching
    const industryMatch = assessIndustryMatch(representativeProduct, problemData, workplaceRisks);
    score += industryMatch.score;
    if (industryMatch.reason) reasons.push(industryMatch.reason);
    
    // Vehicle-Product Compatibility
    const vehicleCompatibility = assessVehicleCompatibility(representativeProduct, vehicleAnalysis, safetyContext);
    score += vehicleCompatibility.score;
    if (vehicleCompatibility.reason) reasons.push(vehicleCompatibility.reason);
    
    // Safety Priority Boost
    if (safetyContext.urgencyLevel === 'high') {
      score *= 1.2;
      reasons.push('Priority recommendation for urgent safety concern');
    }
    
    // Return the grouped product family with all variants
    return {
      product: representativeProduct, // Main product for display
      variants: sortedVariants,        // All variants in the family
      variantCount: sortedVariants.length,
      score: Math.round(score),
      matchingReasons: reasons.slice(0, 4), // Top 4 reasons
      impactRange: {
        min: Math.min(...sortedVariants.map(p => p.impactRating || 0)),
        max: Math.max(...sortedVariants.map(p => p.impactRating || 0))
      }
    };
  });
  
  const validMatches = matches
    .filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score);
    
  console.log(`Found ${validMatches.length} unique product families with variants`);
  return validMatches;
}

// Advanced Assessment Functions for Product Intelligence
function assessCategoryRelevance(category: string, workplaceRisks: any, safetyContext: any) {
  let score = 0;
  let reason = '';
  
  // Match product categories to workplace hazards
  const categoryHazardMapping = {
    'traffic-barriers': ['vehicle-collision', 'traffic-control'],
    'pedestrian-barriers': ['pedestrian-safety', 'area-separation'],
    'rack-protection': ['rack-damage', 'forklift-collision'],
    'column-protection': ['structural-protection', 'building-damage'],
    'bollards': ['perimeter-security', 'vehicle-stopping']
  };
  
  const relevantHazards = categoryHazardMapping[category] || [];
  const matchingHazards = workplaceRisks.primaryHazards.filter(hazard => 
    relevantHazards.some(relevant => hazard.includes(relevant.split('-')[0]))
  );
  
  if (matchingHazards.length > 0) {
    score = 50 + (matchingHazards.length * 15);
    reason = `Perfect for ${matchingHazards[0]} protection`;
  }
  
  // Context-based boost
  if (safetyContext.requiresStructuralProtection && category.includes('column')) {
    score += 25;
    reason = 'Essential for structural protection';
  }
  
  return { score, reason };
}

function assessImpactRequirement(product: any, problemData: any, vehicleAnalysis: any, safetyContext: any) {
  let score = 0;
  let reason = '';
  
  const productImpact = product.impactRating || 0;
  const requiredImpact = Math.max(
    problemData.impactRequirement || 0,
    vehicleAnalysis.estimatedMaxImpact || 0
  );
  
  if (productImpact && requiredImpact) {
    const safetyMargin = productImpact - requiredImpact;
    
    if (safetyMargin >= 5000) {
      score = 60;
      reason = `Exceeds impact requirement with ${Math.round(safetyMargin/1000)}kJ safety margin`;
    } else if (safetyMargin >= 0) {
      score = 40;
      reason = `Meets impact requirement (${Math.round(productImpact/1000)}kJ capacity)`;
    } else if (safetyMargin >= -2000) {
      score = 20;
      reason = `Close to impact requirement - consider safety factors`;
    }
  } else if (productImpact > 10000) {
    score = 30;
    reason = `High-impact barrier (${Math.round(productImpact/1000)}kJ capacity)`;
  }
  
  return { score, reason };
}

function analyzeProductContext(product: any, keywords: string[], safetyContext: any) {
  let score = 0;
  let reason = '';
  
  const productText = (product.name + " " + product.description).toLowerCase();
  
  // Count keyword matches
  const matchingKeywords = keywords.filter(keyword => productText.includes(keyword));
  score += matchingKeywords.length * 8;
  
  // Safety-specific keyword boost
  const safetyTerms = ['protection', 'barrier', 'guard', 'safety', 'secure'];
  const safetyMatches = safetyTerms.filter(term => productText.includes(term));
  
  if (safetyMatches.length > 0) {
    score += safetyMatches.length * 10;
    reason = `Safety-focused design with ${safetyMatches.join(', ')} features`;
  }
  
  if (matchingKeywords.length > 3) {
    reason = `Strong keyword match (${matchingKeywords.length} relevant terms)`;
  }
  
  return { score, reason };
}

function assessIndustryMatch(product: any, problemData: any, workplaceRisks: any) {
  let score = 0;
  let reason = '';
  
  // Since products have limited industry data, use workplace-type inference
  const workplaceIndustryMapping = {
    'warehouse': ['Warehousing & Logistics', 'retail', 'manufacturing'],
    'manufacturing': ['automotive', 'manufacturing', 'aerospace'],
    'loading-dock': ['Warehousing & Logistics', 'retail', 'Food & Beverage'],
    'parking': ['retail', 'office', 'healthcare'],
    'office': ['public-sector', 'healthcare', 'education']
  };
  
  const relevantIndustries = workplaceIndustryMapping[problemData.workplaceType] || [];
  
  if (problemData.industry && relevantIndustries.includes(problemData.industry)) {
    score = 35;
    reason = `Optimized for ${problemData.industry} operations`;
  } else if (problemData.workplaceType) {
    score = 20;
    reason = `Suitable for ${problemData.workplaceType} environments`;
  }
  
  return { score, reason };
}

function assessVehicleCompatibility(product: any, vehicleAnalysis: any, safetyContext: any) {
  let score = 0;
  let reason = '';
  
  if (vehicleAnalysis.vehicles && vehicleAnalysis.vehicles.length > 0) {
    const highestRiskVehicle = vehicleAnalysis.vehicles
      .sort((a, b) => b.impactEnergy - a.impactEnergy)[0];
    
    // Match product category to vehicle type
    const vehicleCategoryMapping = {
      'forklift': ['rack-protection', 'traffic-barriers'],
      'truck': ['traffic-barriers', 'bollards'],
      'car': ['traffic-barriers', 'column-protection'],
      'pallet_jack': ['pedestrian-barriers', 'rack-protection']
    };
    
    const suitableCategories = vehicleCategoryMapping[highestRiskVehicle.type] || [];
    
    if (suitableCategories.includes(product.category)) {
      score = 45;
      reason = `Designed for ${highestRiskVehicle.type} protection`;
    } else if (product.impactRating >= highestRiskVehicle.impactEnergy) {
      score = 30;
      reason = `Can withstand ${highestRiskVehicle.type} impact`;
    }
  }
  
  return { score, reason };
}

function matchCaseStudiesIntelligently(
  problemData: any, 
  caseStudies: any[], 
  keywords: string[],
  safetyContext: any
) {
  console.log('📚 Analyzing case studies intelligently...');
  
  const matches = caseStudies.map(caseStudy => {
    let score = 0;
    const reasons = [];
    
    // Prioritize documented cases with videos and detailed materials
    if (caseStudy.videoUrl || caseStudy.youtubeUrl) {
      score += 30;
      reasons.push('Video documentation available');
    }
    
    if (caseStudy.pdfUrl) {
      score += 20;
      reasons.push('Detailed PDF case study available');
    }
    
    // Industry matching with contextual boost
    if (problemData.industry && caseStudy.industry === problemData.industry) {
      score += 60;
      reasons.push(`Same industry: ${problemData.industry}`);
    } else if (problemData.industry && isRelatedIndustry(caseStudy.industry, problemData.industry)) {
      score += 30;
      reasons.push(`Related industry experience`);
    }
    
    // Challenge similarity analysis
    if (caseStudy.challenge) {
      const challengeText = caseStudy.challenge.toLowerCase();
      const semanticMatch = analyzeSemanticSimilarity(challengeText, keywords, safetyContext);
      score += semanticMatch.score;
      if (semanticMatch.reason) reasons.push(semanticMatch.reason);
    }
    
    // Solution relevance analysis
    if (caseStudy.solution) {
      const solutionText = caseStudy.solution.toLowerCase();
      const solutionMatch = analyzeSolutionRelevance(solutionText, keywords, safetyContext);
      score += solutionMatch.score;
      if (solutionMatch.reason) reasons.push(solutionMatch.reason);
    }
    
    // Workplace context matching
    const workplaceMatch = analyzeWorkplaceContextMatch(caseStudy, problemData, safetyContext);
    score += workplaceMatch.score;
    if (workplaceMatch.reason) reasons.push(workplaceMatch.reason);
    
    // Impact energy relevance for case study
    if (safetyContext.estimatedImpactEnergy > 0 && caseStudy.impactRating) {
      const impactDifference = Math.abs(safetyContext.estimatedImpactEnergy - (caseStudy.impactRating || 10000));
      if (impactDifference < 5000) {
        score += 40;
        reasons.push('Similar impact requirements');
      } else if (impactDifference < 10000) {
        score += 20;
        reasons.push('Comparable safety requirements');
      }
    }
    
    // Urgency relevance
    if (safetyContext.urgencyLevel === 'high') {
      score *= 1.1;
    }
    
    // Boost for comprehensive solutions
    if (caseStudy.products && caseStudy.products.length > 0) {
      score += 15;
      reasons.push('Complete solution with multiple products');
    }
    
    return {
      caseStudy,
      score: Math.round(score),
      matchingReasons: reasons.slice(0, 4),
      hasVideo: !!(caseStudy.videoUrl || caseStudy.youtubeUrl),
      hasPdf: !!caseStudy.pdfUrl
    };
  });
  
  const validMatches = matches
    .filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score);
    
  console.log(`Found ${validMatches.length} relevant case studies`);
  return validMatches;
}

// Helper function to check if industries are related
function isRelatedIndustry(industry1: string, industry2: string): boolean {
  const relatedGroups = [
    ['warehouse', 'Warehousing & Logistics', 'distribution', 'fulfillment'],
    ['manufacturing', 'production', 'automotive', 'aerospace'],
    ['retail', 'shopping', 'commerce'],
    ['healthcare', 'hospital', 'medical'],
    ['Food & Beverage', 'food', 'beverage', 'restaurant']
  ];
  
  for (const group of relatedGroups) {
    if (group.includes(industry1) && group.includes(industry2)) {
      return true;
    }
  }
  return false;
}

// Case Study Analysis Functions
function analyzeSemanticSimilarity(challengeText: string, keywords: string[], safetyContext: any) {
  let score = 0;
  let reason = '';
  
  const matchingKeywords = keywords.filter(keyword => challengeText.includes(keyword));
  score += matchingKeywords.length * 12;
  
  // Contextual analysis for safety terms
  const safetyIndicators = ['accident', 'collision', 'damage', 'injury', 'incident', 'hazard'];
  const safetyMatches = safetyIndicators.filter(indicator => challengeText.includes(indicator));
  
  if (safetyMatches.length > 0) {
    score += safetyMatches.length * 15;
    reason = `Similar safety challenge involving ${safetyMatches[0]}`;
  } else if (matchingKeywords.length > 2) {
    reason = `Similar problem context (${matchingKeywords.length} matching terms)`;
  }
  
  return { score, reason };
}

function analyzeSolutionRelevance(solutionText: string, keywords: string[], safetyContext: any) {
  let score = 0;
  let reason = '';
  
  const solutionKeywords = keywords.filter(keyword => solutionText.includes(keyword));
  score += solutionKeywords.length * 8;
  
  // Look for implementation terms
  const implementationTerms = ['installed', 'implemented', 'deployed', 'protection', 'barrier'];
  const implementationMatches = implementationTerms.filter(term => solutionText.includes(term));
  
  if (implementationMatches.length > 0) {
    score += implementationMatches.length * 10;
    reason = `Proven solution with ${implementationMatches[0]} approach`;
  }
  
  return { score, reason };
}

function analyzeWorkplaceContextMatch(caseStudy: any, problemData: any, safetyContext: any) {
  let score = 0;
  let reason = '';
  
  const caseStudyText = (caseStudy.title + " " + caseStudy.description + " " + (caseStudy.challenge || '')).toLowerCase();
  
  // Workplace type matching
  const workplaceTerms = {
    'warehouse': ['warehouse', 'storage', 'Warehousing & Logistics', 'distribution'],
    'manufacturing': ['manufacturing', 'production', 'factory', 'plant'],
    'loading-dock': ['loading', 'dock', 'shipping', 'receiving'],
    'parking': ['parking', 'garage', 'vehicle', 'car park'],
    'office': ['office', 'building', 'corporate', 'workplace']
  };
  
  const relevantTerms = workplaceTerms[problemData.workplaceType] || [];
  const matchingTerms = relevantTerms.filter(term => caseStudyText.includes(term));
  
  if (matchingTerms.length > 0) {
    score += matchingTerms.length * 20;
    reason = `Similar ${problemData.workplaceType} environment`;
  }
  
  return { score, reason };
}

// Resource Matching Function
function matchRelevantResources(
  resources: any[],
  productMatches: any[],
  safetyContext: any,
  keywords: string[]
) {
  console.log('📋 Finding relevant resources...');
  
  const matches = resources.map(resource => {
    let score = 0;
    const reasons = [];
    
    const resourceText = (resource.title + " " + resource.description).toLowerCase();
    
    // Match to recommended products
    const topProducts = productMatches.slice(0, 3);
    topProducts.forEach(productMatch => {
      const productName = productMatch.product.name.toLowerCase();
      const productWords = productName.split(' ');
      
      if (productWords.some(word => resourceText.includes(word) && word.length > 3)) {
        score += 40;
        reasons.push(`Related to recommended ${productMatch.product.name}`);
      }
    });
    
    // Keyword matching
    const keywordMatches = keywords.filter(keyword => resourceText.includes(keyword));
    score += keywordMatches.length * 8;
    
    // Category-based relevance
    const categoryRelevance = {
      'Installation Guides': 35,
      'Certificates': 25,
      'Technical Specifications': 30,
      'Video Guides': 20
    };
    
    if (categoryRelevance[resource.category]) {
      score += categoryRelevance[resource.category];
      reasons.push(`Essential ${resource.category.toLowerCase()}`);
    }
    
    // Urgent safety context boost
    if (safetyContext.urgencyLevel === 'high' && resource.category === 'Installation Guides') {
      score += 20;
      reasons.push('Priority resource for urgent implementation');
    }
    
    return {
      resource,
      score,
      matchingReasons: reasons.slice(0, 2)
    };
  });
  
  const validMatches = matches
    .filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score);
    
  console.log(`Found ${validMatches.length} relevant resources`);
  return validMatches;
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

function calculateIntelligentMatchScore(
  productMatches: any[], 
  caseStudyMatches: any[], 
  safetyContext: any
): number {
  let totalScore = 0;
  let weightSum = 0;
  
  // Product score (weighted heavily)
  if (productMatches.length > 0) {
    const avgProductScore = productMatches.reduce((sum, match) => sum + match.score, 0) / productMatches.length;
    totalScore += avgProductScore * 0.6; // 60% weight
    weightSum += 0.6;
  }
  
  // Case study score (medium weight)
  if (caseStudyMatches.length > 0) {
    const avgCaseStudyScore = caseStudyMatches.reduce((sum, match) => sum + match.score, 0) / caseStudyMatches.length;
    totalScore += avgCaseStudyScore * 0.3; // 30% weight
    weightSum += 0.3;
  }
  
  // Context quality bonus (10% weight)
  let contextBonus = 0;
  if (safetyContext.hasImpactRequirement) contextBonus += 20;
  if (safetyContext.urgencyLevel === 'high') contextBonus += 15;
  if (safetyContext.riskLevel === 'high') contextBonus += 10;
  
  totalScore += contextBonus * 0.1;
  weightSum += 0.1;
  
  const finalScore = weightSum > 0 ? Math.round(totalScore / weightSum) : 0;
  
  // Cap at 95% to indicate there's always room for human expertise
  return Math.min(finalScore, 95);
}

function generateImplementationGuidance(productMatches: any[], safetyContext: any): string[] {
  const guidance = [];
  
  if (productMatches.length === 0) {
    guidance.push('Contact A-SAFE experts for customized safety solution analysis');
    return guidance;
  }
  
  const topProduct = productMatches[0];
  
  // Implementation priority guidance
  if (safetyContext.urgencyLevel === 'high') {
    guidance.push('🚨 URGENT: Implement temporary safety measures immediately while procuring barriers');
    guidance.push('📞 Contact A-SAFE emergency response team for expedited delivery');
  } else {
    guidance.push('📋 Plan barrier installation during planned maintenance or low-activity periods');
  }
  
  // Technical implementation advice
  if (safetyContext.requiresStructuralProtection) {
    guidance.push('🔧 Structural assessment recommended before installation');
    guidance.push('📐 Professional site survey required for optimal placement');
  }
  
  // Safety compliance guidance
  guidance.push('📜 Verify barriers meet local workplace safety regulations');
  guidance.push('🎓 Provide safety training to staff on new barrier systems');
  
  // Cost optimization tips
  if (productMatches.length > 3) {
    guidance.push('💰 Consider bulk ordering for multi-zone protection cost savings');
  }
  
  // Follow-up recommendations
  guidance.push('📊 Schedule quarterly safety audits to assess barrier effectiveness');
  guidance.push('📞 Book consultation with A-SAFE specialists for implementation planning');
  
  return guidance.slice(0, 6); // Limit to 6 actionable items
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
  
  // Activity logging middleware
  app.use(async (req: any, res, next) => {
    // Only log authenticated user activities
    if (req.user?.claims?.sub && req.method === 'GET' && !req.path.startsWith('/api/admin')) {
      try {
        const section = req.path.split('/')[2]; // Extract section from path
        const activityType = 'page_view';
        
        // Don't log certain paths
        const ignorePaths = ['/api/auth', '/api/notifications', '/api/currency'];
        if (!ignorePaths.some(path => req.path.startsWith(path))) {
          await storage.logUserActivity({
            userId: req.user.claims.sub,
            activityType,
            section: section || 'unknown',
            details: { path: req.path, query: req.query },
            ipAddress: req.ip,
            userAgent: req.get('user-agent'),
            sessionId: req.sessionID
          });
        }
      } catch (error) {
        // Don't fail the request if logging fails
        console.error('Activity logging error:', error);
      }
    }
    next();
  });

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
        // Add verification status fields
        isVerified: user.emailVerified || false,
        profileCompleted: user.profileCompleted || false,
        mustCompleteProfile: user.mustCompleteProfile || false,
        emailVerified: user.emailVerified || false,
      };
      
      res.json(userData);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Verification endpoints
  app.post('/api/auth/send-verification', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { method, phone } = req.body;
      
      // Validate request body
      if (!method || (method !== 'email' && method !== 'whatsapp')) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid method. Must be 'email' or 'whatsapp'" 
        });
      }
      
      if (method === 'whatsapp' && !phone) {
        return res.status(400).json({ 
          success: false, 
          message: "Phone number is required for WhatsApp verification" 
        });
      }
      
      // If WhatsApp with phone, update user's phone first
      if (method === 'whatsapp' && phone) {
        await storage.updateUser(userId, { phone });
      }
      
      // Send verification code
      const result = await verificationService.sendVerificationCode(userId, method);
      
      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error("Error sending verification code:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to send verification code" 
      });
    }
  });

  app.post('/api/auth/verify-code', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { code } = req.body;
      
      // Validate request body
      if (!code || typeof code !== 'string') {
        return res.status(400).json({ 
          success: false, 
          message: "Verification code is required" 
        });
      }
      
      // Verify the code
      const result = await verificationService.verifyCode(userId, code);
      
      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error("Error verifying code:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to verify code" 
      });
    }
  });

  app.post('/api/auth/resend-code', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { method, phone } = req.body;
      
      // Validate request body
      if (!method || (method !== 'email' && method !== 'whatsapp')) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid method. Must be 'email' or 'whatsapp'" 
        });
      }
      
      if (method === 'whatsapp' && !phone) {
        return res.status(400).json({ 
          success: false, 
          message: "Phone number is required for WhatsApp verification" 
        });
      }
      
      // If WhatsApp with phone, update user's phone first
      if (method === 'whatsapp' && phone) {
        await storage.updateUser(userId, { phone });
      }
      
      // Resend verification code (verificationService already handles rate limiting)
      const result = await verificationService.sendVerificationCode(userId, method);
      
      if (result.success) {
        res.json(result);
      } else if (result.message.includes('wait')) {
        // Rate limiting error
        res.status(429).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error("Error resending verification code:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to resend verification code" 
      });
    }
  });

  app.get('/api/auth/verification-status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get verification status
      const status = await verificationService.checkVerificationStatus(userId);
      
      res.json(status);
    } catch (error) {
      console.error("Error checking verification status:", error);
      res.status(500).json({ 
        isVerified: false,
        profileCompleted: false,
        mustCompleteProfile: true,
        message: "Failed to check verification status" 
      });
    }
  });

  app.patch('/api/users/complete-profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = req.body;
      
      // Validate profile data
      const profileSchema = z.object({
        company: z.string().min(1).optional(),
        jobTitle: z.string().min(1).optional(),
        department: z.string().min(1).optional(),
        phone: z.string().min(1).optional(),
        address: z.string().min(1).optional(),
        city: z.string().min(1).optional(),
        country: z.string().min(1).optional(),
      });
      
      const validatedData = profileSchema.parse(profileData);
      
      // Complete profile
      const result = await verificationService.completeProfile(userId, validatedData);
      
      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error("Error completing profile:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          success: false, 
          message: "Invalid profile data", 
          errors: error.errors 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to complete profile" 
        });
      }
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

  // Admin authentication routes
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }
      
      const admin = await storage.getAdminByUsername(username);
      if (!admin) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const bcrypt = require('bcryptjs');
      const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
      
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      if (!admin.isActive) {
        return res.status(403).json({ message: "Account disabled" });
      }
      
      // Update last login
      await storage.updateAdminLastLogin(admin.id);
      
      // Store admin session
      (req as any).session.adminUser = {
        id: admin.id,
        username: admin.username,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role
      };
      
      res.json({
        id: admin.id,
        username: admin.username,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });
  
  app.post('/api/admin/logout', (req, res) => {
    (req as any).session.adminUser = null;
    res.json({ message: "Logged out successfully" });
  });
  
  app.get('/api/admin/session', (req, res) => {
    const adminUser = (req as any).session?.adminUser;
    if (!adminUser) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.json(adminUser);
  });
  
  // Admin middleware
  const isAdmin = (req: any, res: any, next: any) => {
    if (!req.session?.adminUser) {
      return res.status(401).json({ message: "Admin authentication required" });
    }
    next();
  };

  // Admin routes require admin authentication
  app.get('/api/admin/stats', isAdmin, async (req: any, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      const allOrders = await storage.getAllOrders();
      const allCalculations = await storage.getAllCalculations();
      const allProducts = await storage.getProducts();
      
      // Calculate stats
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const newUsersThisMonth = allUsers.filter(u => 
        u.createdAt && new Date(u.createdAt) >= startOfMonth
      ).length;
      
      const calculationsThisMonth = allCalculations.filter(c => 
        c.createdAt && new Date(c.createdAt) >= startOfMonth
      ).length;
      
      const productCategories = [...new Set(allProducts.map(p => p.category))].length;
      
      res.json({
        totalUsers: allUsers.length,
        totalProducts: allProducts.length,
        totalCalculations: allCalculations.length,
        totalOrders: allOrders.length,
        productCategories,
        newUsersThisMonth,
        calculationsThisMonth
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get('/api/admin/users', isAdmin, async (req: any, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/admin/products', isAdmin, async (req: any, res) => {
    try {
      
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching admin products:", error);
      res.status(500).json({ message: "Failed to fetch admin products" });
    }
  });

  app.get('/api/admin/calculations', isAdmin, async (req: any, res) => {
    try {
      const calculations = await storage.getAllCalculations();
      res.json(calculations);
    } catch (error) {
      console.error("Error fetching admin calculations:", error);
      res.status(500).json({ message: "Failed to fetch admin calculations" });
    }
  });
  
  // Admin user activity routes
  app.get('/api/admin/activities', isAdmin, async (req: any, res) => {
    try {
      const activities = await storage.getAllUserActivities();
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });
  
  app.get('/api/admin/users/:userId/activities', isAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const activities = await storage.getUserActivities(userId);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching user activities:", error);
      res.status(500).json({ message: "Failed to fetch user activities" });
    }
  });
  
  app.get('/api/admin/users/:userId/details', isAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      
      // Fetch all user data
      const user = await storage.getUser(userId);
      const orders = await storage.getUserOrders(userId);
      const calculations = await storage.getUserCalculations(userId);
      const activities = await storage.getUserActivities(userId);
      const quoteRequests = await storage.getUserQuoteRequests(userId);
      const solutionRequests = await storage.getUserSolutionRequests(userId);
      const siteSurveys = await storage.getUserSiteSurveys(userId);
      
      res.json({
        user,
        orders,
        calculations,
        activities,
        quoteRequests,
        solutionRequests,
        siteSurveys
      });
    } catch (error) {
      console.error("Error fetching user details:", error);
      res.status(500).json({ message: "Failed to fetch user details" });
    }
  });
  
  app.get('/api/admin/orders', isAdmin, async (req: any, res) => {
    try {
      const { status } = req.query;
      let orders;
      
      if (status === 'draft') {
        orders = await storage.getOrdersByStatus('draft');
      } else if (status === 'submitted') {
        orders = await storage.getOrdersByStatus('submitted_for_review');
      } else {
        orders = await storage.getAllOrders();
      }
      
      res.json(orders);
    } catch (error) {
      console.error("Error fetching admin orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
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
        customerEmail,
        // Partner discount fields
        partnerDiscountCode,
        partnerDiscountPercent,
        // Installation complexity
        installationComplexity,
        // Currency from user selection
        currency,
        // Revision tracking fields
        revisionInfo,
        projectName,
        projectLocation,
        projectDescription,
        // Comprehensive project data
        applicationAreas,
        layoutDrawingId,
        layoutMarkups,
        uploadedImages,
        projectCaseStudies,
        reciprocalCommitments,
        serviceCareDetails,
        // Custom order number for CRM alignment
        customOrderNumber,
        // Company logo URL
        companyLogoUrl
      } = req.body;

      // Generate order number
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

      // Calculate total amount
      const productTotal = cartItems.reduce((sum: number, item: any) => sum + item.totalPrice, 0);
      
      // Calculate delivery costs
      const deliveryTotal = cartItems
        .filter((item: any) => item.requiresDelivery)
        .reduce((sum: number, item: any) => sum + (item.totalPrice * 0.096271916), 0);
      
      // Calculate installation costs based on complexity
      const getInstallationRate = () => {
        switch (installationComplexity) {
          case 'simple':
            return 0.1148264;
          case 'standard':
            return 0.1938872;
          case 'complex':
            return 0.26289773;
          default:
            return 0.1938872; // Default to standard
        }
      };
      const installationTotal = cartItems
        .filter((item: any) => item.requiresInstallation)
        .reduce((sum: number, item: any) => sum + (item.totalPrice * getInstallationRate()), 0);
      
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

      // Gather comprehensive project data
      let fullApplicationAreas = applicationAreas;
      let fullLayoutMarkups = layoutMarkups;
      let fullUploadedImages = uploadedImages;
      let fullProjectCaseStudies = projectCaseStudies;
      
      // If not provided, try to gather from related data
      if (!fullApplicationAreas && impactCalculationId) {
        // Get all impact calculations for this user's current project
        const userCalculations = await storage.getUserImpactCalculations(userId);
        fullApplicationAreas = userCalculations || [];
      }
      
      // Get layout markups if layout drawing is provided
      if (layoutDrawingId && !fullLayoutMarkups) {
        const markups = await storage.getLayoutMarkups(layoutDrawingId);
        fullLayoutMarkups = markups || [];
      }
      
      // Build comprehensive reciprocal commitments data
      const fullReciprocalCommitments = reciprocalCommitments || {
        commitments: discountOptions,
        explanationText: "At A-SAFE, we believe in creating partnerships that benefit both sides. That's why we offer added value through a reciprocal approach meaning if you share your safety successes, such as a testimonial, referrals, or a LinkedIn post, we can recognize your achievements, promote safer work practices, and celebrate your improvements while enhancing the overall value you receive on your project.",
        totalDiscountPercent: appliedDiscountPercent
      };
      
      // Build comprehensive service care details
      const fullServiceCareDetails = serviceCareDetails || (servicePackage ? {
        packageName: servicePackage.title,
        packageTier: servicePackage.id,
        services: servicePackage.features || [],
        cost: servicePackageCost,
        chargeable: servicePackage.chargeable
      } : null);

      const orderData = {
        userId,
        orderNumber,
        customOrderNumber: customOrderNumber || undefined, // Add custom order number
        companyLogoUrl: companyLogoUrl || undefined, // Add company logo URL
        status: 'submitted_for_review', // Required field
        totalAmount: totalAmount.toString(),
        currency: currency || 'AED', // Use the currency from the request, default to AED if not provided
        items: enrichedCartItems || [], // Ensure items is always an array
        isForUser: isForUser !== undefined ? isForUser : true, // Ensure boolean value
        servicePackage,
        discountOptions,
        impactCalculationId,
        // Include installation complexity
        installationComplexity: installationComplexity || 'standard',
        // Required revision tracking fields with defaults
        revisionCount: revisionInfo?.revisionCount || 0,
        isRevision: revisionInfo?.isRevision || false,
        // Include partner discount if present
        ...(partnerDiscountCode ? { partnerDiscountCode } : {}),
        ...(partnerDiscountPercent ? { partnerDiscountPercent } : {}),
        // Include optional revision tracking fields
        ...(revisionInfo?.originalOrderId ? { originalOrderId: revisionInfo.originalOrderId } : {}),
        ...(revisionInfo?.previousOrderId ? { previousOrderId: revisionInfo.previousOrderId } : {}),
        // Include project information
        ...(projectName ? { projectName } : {}),
        ...(projectLocation ? { projectLocation } : {}),
        ...(projectDescription ? { projectDescription } : {}),
        // Include comprehensive project data
        ...(fullApplicationAreas ? { applicationAreas: fullApplicationAreas } : {}),
        ...(layoutDrawingId ? { layoutDrawingId } : {}),
        ...(fullLayoutMarkups ? { layoutMarkups: fullLayoutMarkups } : {}),
        ...(fullUploadedImages ? { uploadedImages: fullUploadedImages } : {}),
        ...(fullProjectCaseStudies ? { projectCaseStudies: fullProjectCaseStudies } : {}),
        ...(fullReciprocalCommitments ? { reciprocalCommitments: fullReciprocalCommitments } : {}),
        ...(fullServiceCareDetails ? { serviceCareDetails: fullServiceCareDetails } : {}),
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
      
      // Send order confirmation via email, WhatsApp, and Slack
      if (customerEmail || (isForUser && user?.email)) {
        const user = isForUser ? await storage.getUser(userId) : null;
        const emailAddress = customerEmail || user?.email || '';
        const phoneNumber = customerMobile || user?.phone || '';
        
        const confirmationData = {
          ...order,
          items: enrichedCartItems,
          currency: currency || 'AED',
          subtotal: productTotal,
          discountAmount: discountAmount,
          deliveryCharge: deliveryTotal,
          installationCharge: installationTotal,
          servicePackageCost: servicePackageCost,
          grandTotal: totalAmount,
          customerEmail: emailAddress,
          customerPhone: phoneNumber
        };
        
        await emailService.sendOrderConfirmation(confirmationData);
        await whatsappService.sendOrderConfirmation(confirmationData);
      }
      
      // Send Slack notification to the team
      await slackService.sendOrderNotification(order, enrichedCartItems, { 
        name: customerName || user?.firstName, 
        email: customerEmail || user?.email,
        company: customerCompany || user?.company,
        mobile: customerMobile || user?.phone
      });
      
      // Update order with Slack notification status
      await storage.updateOrder(order.id, { slackNotificationSent: true });
      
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

  // Restore order to cart for revision - allows users to revise an existing order
  app.post('/api/orders/:id/restore-to-cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const order = await storage.getOrder(req.params.id);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Check if user owns this order
      if (order.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to access this order" });
      }

      console.log('Restoring order:', order.id, 'for user:', userId, 'as revision');

      // Clear existing cart items first
      const existingCartItems = await storage.getCartItems(userId);
      for (const item of existingCartItems) {
        await storage.removeFromCart(item.id);
      }

      // Restore each order item to cart
      const orderItems = (order.items || []) as any[];
      console.log('Restoring', orderItems.length, 'items to cart');
      
      for (const orderItem of orderItems) {
        const cartItem = {
          userId,
          productName: orderItem.productName,
          quantity: orderItem.quantity,
          unitPrice: orderItem.unitPrice,
          totalPrice: orderItem.totalPrice,
          category: orderItem.category,
          impactRating: orderItem.impactRating,
          pricingType: orderItem.pricingType,
          pricingTier: orderItem.pricingTier,
          imageUrl: orderItem.imageUrl,
          applicationArea: orderItem.applicationArea,
          columnLength: orderItem.columnLength,
          columnWidth: orderItem.columnWidth,
          lengthSpacers: orderItem.lengthSpacers,
          widthSpacers: orderItem.widthSpacers,
          sidesToProtect: orderItem.sidesToProtect,
          requiresDelivery: orderItem.requiresDelivery,
          deliveryAddress: orderItem.deliveryAddress,
          deliveryLatitude: orderItem.deliveryLatitude,
          deliveryLongitude: orderItem.deliveryLongitude,
          impactCalculationId: orderItem.impactCalculationId,
          calculationContext: orderItem.calculationContext,
          notes: orderItem.notes
        };
        await storage.addToCart(cartItem);
      }

      // Restore service package selection if exists
      const orderServicePackage = order.servicePackage as any;
      if (orderServicePackage) {
        try {
          // Extract serviceOptionId - handle various possible field names from old orders
          const serviceOptionId = orderServicePackage.id || 
                                  orderServicePackage.serviceOptionId || 
                                  orderServicePackage.title;
          
          // Only save if we have a valid serviceOptionId that's not null or undefined
          if (serviceOptionId && serviceOptionId !== null && serviceOptionId !== undefined && serviceOptionId !== '') {
            await storage.saveUserServiceSelection({
              userId,
              serviceOptionId: serviceOptionId,
              additionalInfo: orderServicePackage.additionalInfo || ''
            });
            console.log('Service package restored successfully:', serviceOptionId);
          } else {
            console.warn('Service package could not be restored - invalid serviceOptionId, user will need to reconfigure');
          }
        } catch (serviceError) {
          console.warn('Could not restore service package, user will need to reconfigure:', serviceError);
          // Continue with restoration - don't fail the entire operation
        }
      }

      // Restore discount selections if exist
      const orderDiscountOptions = order.discountOptions as any[];
      if (orderDiscountOptions && orderDiscountOptions.length > 0) {
        try {
          // Clear existing discount selections
          const existingDiscounts = await storage.getUserDiscountSelections(userId);
          for (const discount of existingDiscounts) {
            await storage.deleteUserDiscountSelection(discount.id);
          }
          
          // Add new discount selections  
          for (const discount of orderDiscountOptions) {
            // Extract discountOptionId - handle various possible field names
            const discountOptionId = discount.id || 
                                     discount.discountOptionId || 
                                     discount.title;
            
            // Only save if we have a valid discountOptionId that's not null
            if (discountOptionId && discountOptionId !== null && discountOptionId !== undefined && discountOptionId !== '') {
              await storage.saveUserDiscountSelection({
                userId,
                discountOptionId: discountOptionId,
                additionalInfo: discount.additionalInfo || ''
              });
              console.log('Discount option restored successfully:', discountOptionId);
            } else {
              console.warn('Discount option could not be restored - invalid discountOptionId');
            }
          }
        } catch (discountError) {
          console.warn('Could not restore discount options, user will need to reconfigure:', discountError);
          // Continue with restoration - don't fail the entire operation
        }
      }

      // Restore project information including all fields
      const projectInfo = {
        userId,
        company: order.customerCompany || '',
        location: order.projectLocation || '',
        projectDescription: order.projectDescription || '',
        projectName: order.projectName || ''
      };
      
      await storage.saveCartProjectInfo(projectInfo);

      // Store revision tracking info in session/local storage via response
      const revisionInfo = {
        originalOrderId: order.originalOrderId || order.id,
        previousOrderId: order.id,
        revisionCount: (order.revisionCount || 0) + 1
      };

      res.json({ 
        message: "Order successfully restored to cart for revision",
        cartItemsCount: orderItems.length,
        revisionInfo: revisionInfo
      });
    } catch (error) {
      console.error("Error restoring order to cart:", error);
      
      // Provide more specific error messages
      let errorMessage = "Failed to restore order to cart";
      if (error instanceof Error) {
        if (error.message.includes('service_option_id')) {
          errorMessage = "Failed to restore service package. Please reconfigure it in the cart.";
        } else if (error.message.includes('discount_option_id')) {
          errorMessage = "Failed to restore discount options. Please reconfigure them in the cart.";
        }
      }
      
      res.status(500).json({ message: errorMessage });
    }
  });

  // =============================================
  // IMAGE PROXY ROUTE - Bypass CORS issues
  // =============================================
  
  app.get('/api/proxy-image', async (req, res) => {
    try {
      const imageUrl = req.query.url as string;
      
      if (!imageUrl) {
        return res.status(400).json({ message: 'URL parameter is required' });
      }
      
      // Validate URL
      try {
        new URL(imageUrl);
      } catch {
        return res.status(400).json({ message: 'Invalid URL' });
      }
      
      // Fetch the image
      const response = await fetch(imageUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; A-SAFE Portal/1.0)'
        }
      });
      
      if (!response.ok) {
        return res.status(404).json({ message: 'Image not found' });
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.startsWith('image/')) {
        return res.status(400).json({ message: 'URL does not point to an image' });
      }
      
      // Stream the image back to client
      const buffer = await response.arrayBuffer();
      res.set('Content-Type', contentType);
      res.set('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
      res.send(Buffer.from(buffer));
      
    } catch (error) {
      console.error('Image proxy error:', error);
      res.status(500).json({ message: 'Failed to proxy image' });
    }
  });

  // =============================================
  // VEHICLE TYPES ROUTES (Enhanced Product Catalog)
  // =============================================
  
  // Get all vehicle types
  app.get('/api/vehicle-types', async (req, res) => {
    try {
      console.log('Getting all vehicle types');
      const vehicleTypes = await storage.getVehicleTypes();
      console.log(`Found ${vehicleTypes.length} vehicle types`);
      res.json(vehicleTypes);
    } catch (error) {
      console.error('Error fetching vehicle types:', error);
      res.status(500).json({ message: 'Failed to fetch vehicle types' });
    }
  });
  
  // Get specific vehicle type
  app.get('/api/vehicle-types/:id', async (req, res) => {
    try {
      const vehicleType = await storage.getVehicleTypeById(req.params.id);
      if (!vehicleType) {
        return res.status(404).json({ message: 'Vehicle type not found' });
      }
      res.json(vehicleType);
    } catch (error) {
      console.error('Error fetching vehicle type:', error);
      res.status(500).json({ message: 'Failed to fetch vehicle type' });
    }
  });
  
  // Get products suitable for a specific vehicle type
  app.get('/api/products-by-vehicle/:vehicleTypeId', async (req, res) => {
    try {
      const products = await storage.getProductsByVehicleType(req.params.vehicleTypeId);
      res.json(products);
    } catch (error) {
      console.error('Error fetching products by vehicle type:', error);
      res.status(500).json({ message: 'Failed to fetch products for vehicle type' });
    }
  });
  
  // Get media for a specific product
  app.get('/api/product-media/:productId', async (req, res) => {
    try {
      const media = await storage.getProductMedia(req.params.productId);
      res.json(media);
    } catch (error) {
      console.error('Error fetching product media:', error);
      res.status(500).json({ message: 'Failed to fetch product media' });
    }
  });
  
  // Application Type routes
  app.get('/api/application-types', async (req, res) => {
    try {
      const applicationTypes = await storage.getApplicationTypes();
      res.json(applicationTypes);
    } catch (error) {
      console.error('Error fetching application types:', error);
      res.status(500).json({ message: 'Failed to fetch application types' });
    }
  });
  
  app.get('/api/application-types/:id', async (req, res) => {
    try {
      const applicationType = await storage.getApplicationType(req.params.id);
      if (!applicationType) {
        return res.status(404).json({ message: 'Application type not found' });
      }
      res.json(applicationType);
    } catch (error) {
      console.error('Error fetching application type:', error);
      res.status(500).json({ message: 'Failed to fetch application type' });
    }
  });
  
  // Get products suitable for a specific application
  app.get('/api/products-by-application/:applicationTypeId', async (req, res) => {
    try {
      const compatibilities = await storage.getProductApplicationCompatibilities(undefined, req.params.applicationTypeId);
      const productIds = compatibilities.map(c => c.productId);
      const products = await Promise.all(productIds.map(id => storage.getProduct(id)));
      res.json(products.filter(p => p !== undefined));
    } catch (error) {
      console.error('Error fetching products by application type:', error);
      res.status(500).json({ message: 'Failed to fetch products for application type' });
    }
  });
  
  // Get vehicle-product compatibilities
  app.get('/api/vehicle-product-compatibility', async (req, res) => {
    try {
      const { productId, vehicleTypeId } = req.query;
      const compatibilities = await storage.getVehicleProductCompatibilities(
        productId as string,
        vehicleTypeId as string
      );
      res.json(compatibilities);
    } catch (error) {
      console.error('Error fetching vehicle-product compatibilities:', error);
      res.status(500).json({ message: 'Failed to fetch compatibilities' });
    }
  });
  
  // Get product-application compatibilities
  app.get('/api/product-application-compatibility', async (req, res) => {
    try {
      const { productId, applicationTypeId } = req.query;
      const compatibilities = await storage.getProductApplicationCompatibilities(
        productId as string,
        applicationTypeId as string
      );
      res.json(compatibilities);
    } catch (error) {
      console.error('Error fetching product-application compatibilities:', error);
      res.status(500).json({ message: 'Failed to fetch compatibilities' });
    }
  });

  // =============================================
  // PRODUCT ROUTES (Enhanced with Vehicle Filtering)
  // =============================================
  
  // Product routes
  app.get('/api/products', async (req, res) => {
    try {
      const { category, industry, search, vehicleTypeId, applicationTypeId, grouped = 'true' } = req.query;
      
      // Handle multiple vehicle and application type IDs
      const vehicleTypeIds = vehicleTypeId ? 
        (Array.isArray(vehicleTypeId) ? vehicleTypeId as string[] : [vehicleTypeId as string]) : 
        undefined;
      const applicationTypeIds = applicationTypeId ? 
        (Array.isArray(applicationTypeId) ? applicationTypeId as string[] : [applicationTypeId as string]) : 
        undefined;
      
      const allProducts = await storage.getProducts({
        category: category === 'all' ? undefined : category as string,
        industry: industry === 'all' ? undefined : industry as string,
        search: search as string,
        vehicleTypeIds,
        applicationTypeIds,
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

      // Sort by impact rating (descending order - highest first)
      const sortedProducts = productsWithVariants
        .sort((a, b) => {
          // Products with no rating go to the end
          if (!a.impactRating && !b.impactRating) return 0;
          if (!a.impactRating) return 1;
          if (!b.impactRating) return -1;
          // Sort by descending impact rating
          return (b.impactRating || 0) - (a.impactRating || 0);
        });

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
        // Products that should NOT be grouped (individual products):
        if (product.name === 'Car Stop' || product.name === 'Coach Stop' || product.name === 'Truck Stop' ||
            product.name === 'Sign Cap' || product.name === 'Sign Post' ||
            (product.name.startsWith('Slide Gate') && !product.name.includes('iFlex')) ||
            product.name === 'Atlas Double Traffic Barrier' ||
            product.name === 'iFlex Double Traffic Plus' ||
            product.name === 'iFlex Single Traffic Plus') {
          // Keep these as individual products - don't group them
          groupKey = product.name;
        }
        else if (product.name.includes('iFlex Slide Gate')) {
          // Group all iFlex Slide Gate variants together
          groupKey = 'iFlex Slide Gate';
        }
        else if (product.name.includes('Bollard, Grey')) groupKey = 'Bollard, Grey';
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
        else if (product.name.includes('Cold Store RackGuard')) groupKey = 'Cold Store RackGuard';
        else if (product.name.includes('iFlex Rail Column Guard+')) groupKey = 'iFlex Rail Column Guard+';
        else if (product.name.includes('iFlex Rail Column Guard')) groupKey = 'iFlex Rail Column Guard';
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
        
        // Check if product has variants in specifications
        let hasSpecVariants = false;
        let specMinPrice = product.price;
        let specMaxPrice = product.price;
        
        if (product.specifications && product.specifications.variants && Array.isArray(product.specifications.variants)) {
          hasSpecVariants = product.specifications.variants.length > 1;
          if (hasSpecVariants) {
            const variantPrices = product.specifications.variants.map(v => parseFloat(v.price || 0)).filter(p => p > 0);
            if (variantPrices.length > 0) {
              specMinPrice = Math.min(...variantPrices);
              specMaxPrice = Math.max(...variantPrices);
            }
          }
        }
        
        grouped_products[groupKey].minPrice = Math.min(grouped_products[groupKey].minPrice, product.price, specMinPrice);
        grouped_products[groupKey].maxPrice = Math.max(grouped_products[groupKey].maxPrice, product.price, specMaxPrice);
        grouped_products[groupKey].hasVariants = grouped_products[groupKey].productVariants.length > 1 || hasSpecVariants;
        
        // Use the lowest priced variant's data as the base
        if (product.price === grouped_products[groupKey].minPrice || 
            (product.specifications?.variants && specMinPrice === grouped_products[groupKey].minPrice)) {
          grouped_products[groupKey] = {
            ...grouped_products[groupKey],
            ...product,
            name: groupKey,
            productVariants: grouped_products[groupKey].productVariants,
            minPrice: grouped_products[groupKey].minPrice,
            maxPrice: grouped_products[groupKey].maxPrice,
            hasVariants: grouped_products[groupKey].hasVariants,
            // Pass through spec variants if they exist
            variants: product.specifications?.variants || product.variants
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
      // URL decode the product ID to handle special characters like em-dashes
      const productId = decodeURIComponent(req.params.id);
      console.log('Fetching product with ID:', productId);
      console.log('Raw param received:', req.params.id);
      
      let product = await storage.getProduct(productId);
      
      // If not found, try converting em-dashes to triple hyphens (common ID format issue)
      if (!product && productId.includes('–')) {
        const alternativeId = productId.replace(/–/g, '---');
        console.log(`Trying alternative ID format: ${alternativeId}`);
        product = await storage.getProduct(alternativeId);
      }
      
      // If still not found, try converting triple hyphens to em-dashes  
      if (!product && productId.includes('---')) {
        const alternativeId = productId.replace(/---/g, '–');
        console.log(`Trying em-dash ID format: ${alternativeId}`);
        product = await storage.getProduct(alternativeId);
      }
      
      // Also try searching by name if ID lookup fails
      if (!product) {
        console.log(`Attempting product lookup by name similarity`);
        const nameBasedProduct = await storage.getProductByNameSimilarity(productId);
        if (nameBasedProduct) {
          product = nameBasedProduct;
        }
      }
      
      if (!product) {
        console.log(`Product not found after all attempts: ${productId}`);
        return res.status(404).json({ message: "Product not found" });
      }
      
      // Calculate hasVariants based on specifications
      let hasVariants = false;
      let productVariants = [];
      
      // Check if product has variants in specifications
      if (product.specifications && product.specifications.variants && Array.isArray(product.specifications.variants)) {
        hasVariants = product.specifications.variants.length > 1;
        productVariants = product.specifications.variants;
      }
      
      // Also try to fetch related product variants based on the product name
      // This helps with grouped products
      try {
        const baseName = product.name.replace(/\s*[-–]\s*\d+\s*mm(\s*[-–]\s*\d+\s*mm)?/gi, '')
          .replace(/\s*[-–]\s*(standard|plus|heavy[-\s]?duty|light[-\s]?duty)/gi, '')
          .replace(/\s*[-–]\s*(single|double|triple|quad)/gi, '')
          .replace(/\s*[-–]\s*\d+\s*sides?/gi, '')
          .replace(/\s*\(\d+\s*rails?\)/gi, '')
          .trim();
        
        const variants = await storage.getProductVariants(baseName);
        if (variants && variants.length > 1) {
          hasVariants = true;
          productVariants = variants;
        }
      } catch (err) {
        // If fetching variants fails, just use what we have
        console.log('Could not fetch product variants:', err);
      }
      
      res.json({
        ...product,
        hasVariants,
        productVariants: productVariants.length > 0 ? productVariants : undefined,
        variants: product.specifications?.variants || product.variants
      });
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

  app.get('/api/products/variants/:baseName', async (req, res) => {
    try {
      const baseName = decodeURIComponent(req.params.baseName);
      const variants = await storage.getProductVariants(baseName);
      res.json(variants);
    } catch (error) {
      console.error("Error fetching product variants:", error);
      res.status(500).json({ message: "Failed to fetch product variants" });
    }
  });

  // Comprehensive Search endpoint
  app.get('/api/search', async (req: any, res) => {
    try {
      const { q, type = 'all' } = req.query;
      
      if (!q || q.length < 2) {
        return res.json({
          products: [],
          resources: [],
          caseStudies: [],
          orders: [],
          faqs: []
        });
      }

      // Get userId for user-specific searches (orders)
      const userId = req.isAuthenticated() ? req.user?.claims?.sub : undefined;
      
      // Perform comprehensive search
      const searchResults = await storage.searchAll(q as string, type as string, userId);
      
      console.log(`Search query: "${q}", type: "${type}", results:`, {
        products: searchResults.products.length,
        resources: searchResults.resources.length,
        caseStudies: searchResults.caseStudies.length,
        orders: searchResults.orders.length,
        faqs: searchResults.faqs.length
      });
      
      res.json(searchResults);
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ 
        message: "Search failed",
        products: [],
        resources: [],
        caseStudies: [],
        orders: [],
        faqs: []
      });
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
      const { resourceType } = req.query;
      const resources = await storage.getResources(resourceType as string);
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

  // Activity tracking routes
  app.post('/api/activity/record', isAuthenticated, async (req, res) => {
    try {
      const { itemType, itemId, itemTitle, itemCategory, itemSubcategory, itemImage, metadata } = req.body;
      
      if (!itemType || !itemId || !itemTitle) {
        return res.status(400).json({ message: "Missing required fields: itemType, itemId, and itemTitle are required" });
      }

      const activity = await storage.recordUserActivity({
        userId: req.user!.id,
        itemType,
        itemId,
        itemTitle,
        itemCategory,
        itemSubcategory,
        itemImage,
        metadata,
        viewCount: 1,
      });

      res.json(activity);
    } catch (error) {
      console.error("Error recording user activity:", error);
      res.status(500).json({ message: "Failed to record activity" });
    }
  });

  app.get('/api/activity/recent', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const activities = await storage.getUserRecentActivity(req.user!.id, limit);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: "Failed to fetch recent activity" });
    }
  });

  app.delete('/api/activity/cleanup', async (req, res) => {
    try {
      await storage.cleanupOldActivity();
      res.json({ success: true, message: "Old activities cleaned up successfully" });
    } catch (error) {
      console.error("Error cleaning up old activities:", error);
      res.status(500).json({ message: "Failed to cleanup old activities" });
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
        customOrderNumber,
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

      // Generate request number
      const requestNumber = `QR-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      
      // Create simplified quote request record
      const quoteRequest = await storage.createQuoteRequest({
        userId,
        productNames: productNames,
        contactMethod: requestMethod,
        email: contactEmail || user?.email,
        phoneNumber: phone,
        company: company || user?.company || '',
        customOrderNumber: customOrderNumber || null,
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
      
      // Send email notifications
      const emailData = {
        contactPerson: contactPerson || `${user?.firstName} ${user?.lastName}`,
        contactEmail: contactEmail || user?.email || '',
        company: company || user?.company,
        projectLocation: otherData.projectLocation,
        products: includeCart && cartItems ? cartItems : productInfo ? [productInfo] : [],
        requestNumber,
        userId,
        phone,
        timeline: otherData.timeline,
        specificApplication: otherData.specificApplication,
        additionalRequirements: otherData.additionalRequirements,
        totalValue: includeCart && cartItems ? cartItems.reduce((sum: number, item: any) => sum + item.totalPrice, 0) : null
      };
      
      // Send confirmation to customer via email and WhatsApp
      await emailService.sendQuoteRequestConfirmation(emailData);
      await whatsappService.sendQuoteRequestConfirmation(emailData);
      
      // Send notification to admin/sales team
      await emailService.sendQuoteRequestToAdmin(emailData);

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
      
      // Fix referenceImages if it's a string (parse it to JSON)
      if (cartItem.referenceImages && typeof cartItem.referenceImages === 'string') {
        try {
          cartItem.referenceImages = JSON.parse(cartItem.referenceImages);
        } catch (parseError) {
          console.error("Error parsing referenceImages:", parseError);
          // If parsing fails, reset to empty array
          cartItem.referenceImages = [];
        }
      }
      
      // Fix calculationContext if it's a string (parse it to JSON)
      if (cartItem.calculationContext && typeof cartItem.calculationContext === 'string') {
        try {
          cartItem.calculationContext = JSON.parse(cartItem.calculationContext);
        } catch (parseError) {
          console.error("Error parsing calculationContext:", parseError);
          // If parsing fails, set to null
          cartItem.calculationContext = null;
        }
      }
      
      // Recalculate pricing to apply tiered discounts for traffic barrier products
      if (cartItem.productName && cartItem.quantity) {
        console.log(`Recalculating price for new cart item: ${cartItem.productName} with quantity: ${cartItem.quantity}`);
        const pricingResult = await storage.calculatePrice(cartItem.productName, cartItem.quantity);
        
        // Update cart item with recalculated pricing
        cartItem.unitPrice = pricingResult.unitPrice;
        cartItem.totalPrice = pricingResult.totalPrice;
        cartItem.pricingTier = pricingResult.tier;
        
        console.log(`Applied pricing: Unit=${pricingResult.unitPrice}, Total=${pricingResult.totalPrice}, Tier=${pricingResult.tier}`);
      }
      
      const newCartItem = await storage.addToCart(cartItem);
      res.json(newCartItem);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ message: "Failed to add to cart" });
    }
  });

  // Bulk add to cart from Build Project
  app.post('/api/cart/bulk-add', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { items, projectInfo, autoSaveExisting = true } = req.body;
      
      // Check for existing cart items and auto-save as draft if needed
      if (autoSaveExisting) {
        const existingItems = await storage.getCartItems(userId);
        if (existingItems && existingItems.length > 0) {
          // Save existing cart as draft
          const draftProject = await storage.createDraftProject({
            userId,
            name: `Auto-saved Draft ${new Date().toLocaleDateString()}`,
            description: 'Auto-saved from cart before loading new site survey project',
            cartSnapshot: existingItems,
            projectData: {
              autoSaved: true,
              previousItemCount: existingItems.length
            }
          });
          
          // Clear existing cart
          await storage.clearCart(userId);
          
          console.log(`Auto-saved ${existingItems.length} items as draft project: ${draftProject.id}`);
        }
      }
      
      // Add project info if provided
      if (projectInfo) {
        await storage.upsertCartProjectInfo({
          userId,
          company: projectInfo.company || '',
          location: projectInfo.location || '',
          projectDescription: projectInfo.projectDescription || '',
          companyLogoUrl: projectInfo.companyLogoUrl || '',
          siteSurveyId: projectInfo.siteSurveyId || null,
          siteSurveyTitle: projectInfo.siteSurveyTitle || null
        });
      }
      
      // Add all items to cart with their metadata
      const addedItems = [];
      for (const item of items) {
        const cartItem = {
          ...item,
          userId,
          // Include site survey context
          siteSurveyId: projectInfo?.siteSurveyId,
          areaName: item.areaName,
          zoneName: item.zoneName,
          impactRating: item.impactRating,
          impactCalculationId: item.impactCalculationId,
          riskLevel: item.riskLevel
        };
        const newItem = await storage.addToCart(cartItem);
        addedItems.push(newItem);
      }
      
      res.json({
        success: true,
        itemsAdded: addedItems.length,
        items: addedItems,
        message: existingItems?.length > 0 
          ? `Previous cart saved as draft. ${addedItems.length} items added to new project cart.`
          : `${addedItems.length} items added to cart.`
      });
    } catch (error) {
      console.error("Error bulk adding to cart:", error);
      res.status(500).json({ message: "Failed to bulk add to cart" });
    }
  });

  // PATCH endpoint for cart item updates (used by frontend for quantity and other fields)
  app.patch('/api/cart/items', isAuthenticated, async (req: any, res) => {
    try {
      const { id, quantity, referenceImages, ...otherUpdates } = req.body;
      
      if (!id) {
        return res.status(400).json({ message: "ID is required" });
      }
      
      // Build update object with provided fields
      const updates: any = {};
      if (quantity !== undefined) updates.quantity = quantity;
      if (referenceImages !== undefined) updates.referenceImages = referenceImages;
      Object.assign(updates, otherUpdates);
      
      // Ensure at least one field is being updated
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: "No fields to update" });
      }
      
      const updatedItem = await storage.updateCartItem(id, updates);
      res.json(updatedItem);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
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

  // Cart Reference Image Upload Routes
  app.post('/api/cart-reference-images/upload', isAuthenticated, async (req: any, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const { uploadURL, accessPath } = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL, accessPath });
    } catch (error) {
      console.error('Error getting cart image upload URL:', error);
      res.status(500).json({ message: 'Failed to get upload URL' });
    }
  });

  app.put('/api/cart-reference-images', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { imageUrl, fileName } = req.body;
      
      if (!imageUrl) {
        return res.status(400).json({ message: 'Image URL is required' });
      }

      const objectStorageService = new ObjectStorageService();
      
      // Set ACL policy for the uploaded image (public for cart reference images)
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        imageUrl,
        {
          owner: userId,
          visibility: "public", // Cart reference images should be viewable
          aclRules: []
        }
      );

      res.json({ objectPath });
    } catch (error) {
      console.error('Error finalizing cart image upload:', error);
      res.status(500).json({ message: 'Failed to finalize image upload' });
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
      
      // Get ALL cart-related data comprehensively
      const cartItems = await storage.getUserCart(userId);
      const projectInfo = await storage.getCartProjectInfo(userId);
      const layoutDrawings = await storage.getLayoutDrawings(userId);
      const projectCaseStudies = await storage.getProjectCaseStudies(userId);
      const calculations = await storage.getUserCalculations(userId);
      const discountSelections = await storage.getUserDiscountSelections(userId);
      const serviceSelection = await storage.getUserServiceSelection(userId);
      
      // Get layout markups for all layout drawings
      const layoutMarkups = [];
      for (const drawing of layoutDrawings) {
        try {
          const markups = await storage.getLayoutMarkups(drawing.id);
          layoutMarkups.push(...markups);
        } catch (error) {
          console.error(`Error fetching markups for drawing ${drawing.id}:`, error);
          // Continue with other drawings even if one fails
        }
      }
      
      if (cartItems.length === 0) {
        return res.status(400).json({ message: "Cannot save empty cart as draft project" });
      }

      // Calculate total amount
      const currencyService = new CurrencyService();
      const totalAmount = cartItems.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0);

      // Prepare comprehensive cart data
      const comprehensiveCartData = {
        cartItems,
        projectInfo,
        layoutDrawings,
        layoutMarkups,
        projectCaseStudies,
        impactCalculations: calculations,
        discountSelections,
        serviceSelections: serviceSelection ? [serviceSelection] : []
      };

      // Prepare draft project data with comprehensive cart data
      const draftData = insertDraftProjectSchema.parse({
        userId,
        projectName: req.body.projectName || `Draft Project ${new Date().toLocaleDateString()}`,
        description: req.body.description || '',
        totalAmount: totalAmount.toString(),
        currency: 'AED',
        cartData: comprehensiveCartData,
        discountSelections: discountSelections,
        serviceSelections: serviceSelection ? [serviceSelection] : []
      });

      const newDraft = await storage.createDraftProject(draftData);
      
      // Clear cart after saving as draft if requested
      if (req.body.clearCart !== false) {
        await storage.clearUserCart(userId);
        
        // Also clear all related data if requested
        if (req.body.clearAllData !== false) {
          try {
            // Clear project info
            await storage.saveCartProjectInfo(userId, { company: '', location: '', projectDescription: '' });
            
            // Clear project case studies
            await storage.updateProjectCaseStudies(userId, []);
            
            // Note: We don't clear layout drawings and calculations as they might be reused
            // Only clear selections and temporary data
          } catch (clearError) {
            console.error("Error clearing additional data:", clearError);
            // Don't fail the entire operation if clearing fails
          }
        }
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
        
        // Also clear related data when clearing cart
        try {
          await storage.saveCartProjectInfo(userId, { company: '', location: '', projectDescription: '' });
          await storage.updateProjectCaseStudies(userId, []);
        } catch (clearError) {
          console.error("Error clearing related data:", clearError);
          // Continue with loading even if clearing fails
        }
      }

      const cartData = draftProject.cartData as any;
      const loadedItems = [];
      const restoredData = {
        cartItems: 0,
        projectInfo: false,
        layoutDrawings: 0,
        layoutMarkups: 0,
        projectCaseStudies: 0,
        calculations: 0,
        discountSelections: 0,
        serviceSelections: 0
      };

      // Handle both old format (array) and new format (object) for backward compatibility
      if (Array.isArray(cartData)) {
        // Old format - just cart items
        for (const item of cartData) {
          const { id, createdAt, updatedAt, ...cartItem } = item;
          const newItem = await storage.addToCart({ ...cartItem, userId });
          loadedItems.push(newItem);
          restoredData.cartItems++;
        }
      } else if (cartData && typeof cartData === 'object') {
        // New comprehensive format
        
        // Restore cart items
        if (cartData.cartItems && Array.isArray(cartData.cartItems)) {
          for (const item of cartData.cartItems) {
            const { id, createdAt, updatedAt, ...cartItem } = item;
            const newItem = await storage.addToCart({ ...cartItem, userId });
            loadedItems.push(newItem);
            restoredData.cartItems++;
          }
        }
        
        // Restore project info
        if (cartData.projectInfo) {
          try {
            await storage.saveCartProjectInfo(userId, cartData.projectInfo);
            restoredData.projectInfo = true;
          } catch (error) {
            console.error("Error restoring project info:", error);
          }
        }
        
        // Restore layout drawings
        if (cartData.layoutDrawings && Array.isArray(cartData.layoutDrawings)) {
          for (const drawing of cartData.layoutDrawings) {
            try {
              const { id, createdAt, updatedAt, ...drawingData } = drawing;
              const newDrawing = await storage.createLayoutDrawing({ ...drawingData, userId });
              restoredData.layoutDrawings++;
              
              // Restore markups for this drawing
              if (cartData.layoutMarkups && Array.isArray(cartData.layoutMarkups)) {
                const drawingMarkups = cartData.layoutMarkups.filter(m => m.layoutDrawingId === drawing.id);
                for (const markup of drawingMarkups) {
                  try {
                    const { id: markupId, createdAt: markupCreated, updatedAt: markupUpdated, layoutDrawingId, ...markupData } = markup;
                    await storage.createLayoutMarkup({ 
                      ...markupData, 
                      layoutDrawingId: newDrawing.id,
                      userId 
                    });
                    restoredData.layoutMarkups++;
                  } catch (markupError) {
                    console.error("Error restoring layout markup:", markupError);
                  }
                }
              }
            } catch (error) {
              console.error("Error restoring layout drawing:", error);
            }
          }
        }
        
        // Restore project case studies
        if (cartData.projectCaseStudies && Array.isArray(cartData.projectCaseStudies)) {
          try {
            const caseStudyIds = cartData.projectCaseStudies.map(cs => cs.caseStudyId);
            await storage.updateProjectCaseStudies(userId, caseStudyIds);
            restoredData.projectCaseStudies = caseStudyIds.length;
          } catch (error) {
            console.error("Error restoring project case studies:", error);
          }
        }
        
        // Restore calculations
        if (cartData.impactCalculations && Array.isArray(cartData.impactCalculations)) {
          for (const calculation of cartData.impactCalculations) {
            try {
              const { id, createdAt, updatedAt, ...calcData } = calculation;
              await storage.createCalculation({ ...calcData, userId });
              restoredData.calculations++;
            } catch (error) {
              console.error("Error restoring calculation:", error);
            }
          }
        }
      }

      // Load discount selections (from both old and new format)
      const discountSelections = cartData.discountSelections || draftProject.discountSelections;
      if (discountSelections && Array.isArray(discountSelections)) {
        try {
          const discountIds = discountSelections.map(d => d.discountOptionId);
          await storage.saveUserDiscountSelections(userId, discountIds);
          restoredData.discountSelections = discountIds.length;
        } catch (error) {
          console.error("Error restoring discount selections:", error);
        }
      }

      // Load service selection (from both old and new format)
      const serviceSelections = cartData.serviceSelections || draftProject.serviceSelections;
      if (serviceSelections && Array.isArray(serviceSelections)) {
        try {
          if (serviceSelections.length > 0) {
            await storage.saveUserServiceSelection(userId, serviceSelections[0].serviceOptionId);
            restoredData.serviceSelections = 1;
          }
        } catch (error) {
          console.error("Error restoring service selection:", error);
        }
      }

      res.json({ 
        success: true, 
        loadedItems,
        restoredData,
        message: `Successfully restored draft project with ${restoredData.cartItems} cart items, ${restoredData.layoutDrawings} layout drawings, ${restoredData.layoutMarkups} markups, ${restoredData.projectCaseStudies} case studies, and ${restoredData.calculations} calculations.`
      });
    } catch (error) {
      console.error("Error loading draft project:", error);
      res.status(500).json({ message: "Failed to load draft project" });
    }
  });

  // Check for existing cart data before loading drafts
  app.post('/api/cart/check-existing-data', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get all cart-related data
      const cartItems = await storage.getUserCart(userId);
      const projectInfo = await storage.getCartProjectInfo(userId);
      const layoutDrawings = await storage.getLayoutDrawings(userId);
      const projectCaseStudies = await storage.getProjectCaseStudies(userId);
      const calculations = await storage.getUserCalculations(userId);
      const discountSelections = await storage.getUserDiscountSelections(userId);
      const serviceSelections = await storage.getUserServiceSelection(userId);

      // Calculate if there's any existing data
      const hasExistingData = {
        cartItems: cartItems.length > 0,
        projectInfo: !!projectInfo && (!!projectInfo.company || !!projectInfo.location || !!projectInfo.projectDescription),
        layoutDrawings: layoutDrawings.length > 0,
        projectCaseStudies: projectCaseStudies.length > 0,
        calculations: calculations.length > 0,
        discountSelections: discountSelections.length > 0,
        serviceSelections: !!serviceSelections
      };

      const hasAnyData = Object.values(hasExistingData).some(Boolean);

      res.json({
        hasExistingData: hasAnyData,
        existingData: {
          cartItems,
          projectInfo,
          layoutDrawings,
          projectCaseStudies,
          calculations,
          discountSelections,
          serviceSelections: serviceSelections ? [serviceSelections] : []
        },
        breakdown: hasExistingData
      });
    } catch (error) {
      console.error("Error checking existing cart data:", error);
      res.status(500).json({ message: "Failed to check existing cart data" });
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

  // LinkedIn Discount routes
  app.post('/api/linkedin-discount', isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    try {
      const { companyUrl, followers, commitment, postUrl, proofUrls, status } = req.body;
      
      if (!companyUrl || !followers || commitment === undefined) {
        return res.status(400).json({ message: "Company URL, followers, and commitment are required" });
      }
      
      const result = await storage.upsertLinkedInDiscount(userId, {
        companyUrl,
        followers: Number(followers),
        commitment,
        postUrl,
        proofUrls,
        status
      });
      
      res.json(result);
    } catch (error) {
      console.error("Error saving LinkedIn discount:", error);
      res.status(500).json({ message: "Failed to save LinkedIn discount" });
    }
  });
  
  app.get('/api/linkedin-discount', isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    try {
      const discount = await storage.getLinkedInDiscountForCart(userId);
      res.json(discount || null);
    } catch (error) {
      console.error("Error fetching LinkedIn discount:", error);
      res.status(500).json({ message: "Failed to fetch LinkedIn discount" });
    }
  });
  
  app.post('/api/linkedin-discount/calculate', isAuthenticated, async (req: any, res) => {
    try {
      const { followers, subtotal } = req.body;
      
      if (!followers || !subtotal) {
        return res.status(400).json({ message: "Followers and subtotal are required" });
      }
      
      const result = await storage.calculateLinkedInDiscount(Number(followers), Number(subtotal));
      res.json(result);
    } catch (error) {
      console.error("Error calculating LinkedIn discount:", error);
      res.status(500).json({ message: "Failed to calculate LinkedIn discount" });
    }
  });
  
  app.post('/api/linkedin-discount/verify', isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    try {
      const { selectionId, verifiedFollowers, status } = req.body;
      
      if (!selectionId || !verifiedFollowers || !status) {
        return res.status(400).json({ message: "Selection ID, verified followers, and status are required" });
      }
      
      // Verify the selection belongs to the user
      const selection = await storage.getLinkedInDiscountForCart(userId);
      if (!selection || selection.id !== selectionId) {
        return res.status(403).json({ message: "Unauthorized access to discount selection" });
      }
      
      const result = await storage.verifyLinkedInDiscount(selectionId, Number(verifiedFollowers), status);
      res.json(result);
    } catch (error) {
      console.error("Error verifying LinkedIn discount:", error);
      res.status(500).json({ message: "Failed to verify LinkedIn discount" });
    }
  });
  
  app.delete('/api/linkedin-discount', isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    try {
      // Remove LinkedIn discount by unsetting it
      const result = await storage.upsertLinkedInDiscount(userId, {
        companyUrl: '',
        followers: 0,
        commitment: false,
        status: 'removed'
      });
      
      res.json({ success: true, message: "LinkedIn discount removed" });
    } catch (error) {
      console.error("Error removing LinkedIn discount:", error);
      res.status(500).json({ message: "Failed to remove LinkedIn discount" });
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

  // Company Logo Search endpoints
  app.post('/api/company-logo/search', async (req, res) => {
    try {
      const { companyName, forceRefresh } = req.body;
      
      if (!companyName || companyName.trim().length < 2) {
        return res.json({ 
          success: false, 
          message: "Company name must be at least 2 characters" 
        });
      }

      const result = await companyLogoService.searchCompanyLogo(companyName, { forceRefresh });
      
      if (result) {
        res.json({ 
          success: true, 
          logo: result 
        });
      } else {
        res.json({ 
          success: false, 
          message: "No logo found for this company" 
        });
      }
    } catch (error) {
      console.error("Error searching for company logo:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to search for company logo" 
      });
    }
  });

  app.post('/api/company-logo/confirm', isAuthenticated, async (req: any, res) => {
    try {
      const { companyName, logoUrl } = req.body;
      
      if (!companyName || !logoUrl) {
        return res.status(400).json({ 
          success: false, 
          message: "Company name and logo URL are required" 
        });
      }

      const confirmed = await companyLogoService.confirmLogo(companyName, logoUrl);
      
      res.json({ 
        success: confirmed,
        message: confirmed ? "Logo confirmed successfully" : "Failed to confirm logo"
      });
    } catch (error) {
      console.error("Error confirming company logo:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to confirm company logo" 
      });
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

  // Project Case Study endpoints
  app.get('/api/project-case-studies', isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    try {
      const projectCaseStudies = await storage.getProjectCaseStudies(userId);
      res.json(projectCaseStudies);
    } catch (error) {
      console.error("Error fetching project case studies:", error);
      res.status(500).json({ message: "Failed to fetch project case studies" });
    }
  });

  app.post('/api/project-case-studies', isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { caseStudyIds } = req.body;
    
    if (!Array.isArray(caseStudyIds)) {
      return res.status(400).json({ message: "caseStudyIds must be an array" });
    }
    
    try {
      const updatedSelections = await storage.updateProjectCaseStudies(userId, caseStudyIds);
      res.json(updatedSelections);
    } catch (error) {
      console.error("Error updating project case studies:", error);
      res.status(500).json({ message: "Failed to update project case studies" });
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

  // Create blank canvas endpoint
  app.post("/api/layout-drawings/blank-canvas", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectName, company, location } = req.body;
      
      const drawing = await storage.createLayoutDrawing({
        userId,
        projectName,
        company,
        location,
        fileName: `Blank Canvas - ${new Date().toLocaleDateString()}`,
        fileUrl: 'blank-canvas', // Special identifier for blank canvas
        fileType: 'canvas',
        thumbnailUrl: null,
      });
      
      res.status(201).json(drawing);
    } catch (error) {
      console.error("Error creating blank canvas:", error);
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

  // Update drawing scale
  app.put("/api/layout-drawings/:id/scale", isAuthenticated, async (req: any, res) => {
    try {
      const { scale, scaleLine, isScaleSet } = req.body;
      
      const updatedDrawing = await storage.updateLayoutDrawingScale(req.params.id, {
        scale,
        scaleLine,
        isScaleSet
      });
      
      res.json(updatedDrawing);
    } catch (error) {
      console.error("Error updating layout drawing scale:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update drawing title
  app.patch("/api/layout-drawings/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { fileName } = req.body;
      
      if (!fileName || !fileName.trim()) {
        return res.status(400).json({ error: "File name is required" });
      }
      
      const updatedDrawing = await storage.updateLayoutDrawingTitle(req.params.id, fileName.trim());
      
      res.json(updatedDrawing);
    } catch (error) {
      console.error("Error updating layout drawing title:", error);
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
      const { cartItemId, productName, xPosition, yPosition, endX, endY, pathData, comment, calculatedLength } = req.body;
      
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
        calculatedLength,
      });
      
      res.status(201).json(markup);
    } catch (error) {
      console.error("Error creating layout markup:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/layout-markups/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { cartItemId, productName, xPosition, yPosition, endX, endY, pathData, comment, calculatedLength } = req.body;
      
      const markup = await storage.updateLayoutMarkup(req.params.id, {
        cartItemId,
        productName,
        xPosition,
        yPosition,
        endX,
        endY,
        pathData,
        comment,
        calculatedLength,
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
      
      // Add userId to the request body before validation
      const requestData = { ...req.body, userId };
      
      const validation = insertSolutionRequestSchema.safeParse(requestData);
      
      if (!validation.success) {
        console.error("Solution request validation failed:", validation.error.errors);
        console.error("Received data:", requestData);
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: validation.error.errors 
        });
      }

      const data = validation.data;
      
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

  // Delete a solution request
  app.delete('/api/solution-requests/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      // First check if the request exists and belongs to the user
      const solutionRequest = await storage.getSolutionRequest(id, userId);
      if (!solutionRequest) {
        return res.status(404).json({ message: "Solution request not found" });
      }
      
      // Delete the request
      await storage.deleteSolutionRequest(id, userId);
      res.json({ success: true, message: "Solution request deleted successfully" });
    } catch (error) {
      console.error("Error deleting solution request:", error);
      res.status(500).json({ message: "Failed to delete solution request" });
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
  // ORDER FORM ENHANCEMENT ROUTES
  // =============================================

  // Get project case studies for user
  app.get('/api/project-case-studies', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectCaseStudies = await storage.getProjectCaseStudies(userId);
      res.json(projectCaseStudies);
    } catch (error) {
      console.error('Error fetching project case studies:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get user profile with extended information
  app.get('/api/auth/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Add consultant information
      const profile = {
        ...user,
        department: user.department || 'Sales',
        jobTitle: user.jobTitle || 'Sales Consultant',
        company: user.company || 'A-SAFE Middle East',
        phone: user.phone || '+971 4884 2422',
        address: user.address || 'Office 220, Dubai South Business Park',
        city: user.city || 'Dubai',
        country: user.country || 'UAE',
        profilePicture: user.profileImageUrl || null
      };
      
      res.json(profile);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get cart project information
  app.get('/api/cart-project-info', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartItems = await storage.getCartItems(userId);
      
      // Get project information from cart
      const projectInfo = {
        projectName: cartItems[0]?.projectName || '',
        projectLocation: cartItems[0]?.projectLocation || '',
        projectDescription: cartItems[0]?.projectDescription || '',
        totalItems: cartItems.length,
        totalValue: cartItems.reduce((sum: number, item: any) => sum + (item.totalPrice || 0), 0)
      };
      
      res.json(projectInfo);
    } catch (error) {
      console.error('Error fetching cart project info:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get user service selection
  app.get('/api/user-service-selection', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const serviceSelection = await storage.getUserServiceSelection(userId);
      res.json(serviceSelection || { serviceOptionId: null });
    } catch (error) {
      console.error('Error fetching user service selection:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get user discount selections
  app.get('/api/user-discount-selections', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const discountSelections = await storage.getUserDiscountSelections(userId);
      res.json(discountSelections || []);
    } catch (error) {
      console.error('Error fetching user discount selections:', error);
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

  // =============================================
  // SITE SURVEY ROUTES
  // =============================================

  // Get user's site surveys
  app.get('/api/site-surveys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const surveys = await storage.getUserSiteSurveys(userId);
      res.json(surveys);
    } catch (error) {
      console.error('Error fetching site surveys:', error);
      res.status(500).json({ message: 'Failed to fetch site surveys' });
    }
  });

  // Get specific site survey
  app.get('/api/site-surveys/:id', isAuthenticated, async (req: any, res) => {
    try {
      const survey = await storage.getSiteSurvey(req.params.id);
      if (!survey) {
        return res.status(404).json({ message: 'Site survey not found' });
      }
      res.json(survey);
    } catch (error) {
      console.error('Error fetching site survey:', error);
      res.status(500).json({ message: 'Failed to fetch site survey' });
    }
  });

  // Create new site survey
  app.post('/api/site-surveys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertSiteSurveySchema.parse({
        ...req.body,
        userId,
      });

      const survey = await storage.createSiteSurvey(validatedData);
      res.status(201).json(survey);
    } catch (error) {
      console.error('Error creating site survey:', error);
      res.status(500).json({ message: 'Failed to create site survey' });
    }
  });

  // Update site survey
  app.put('/api/site-surveys/:id', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertSiteSurveySchema.partial().parse(req.body);
      const updatedSurvey = await storage.updateSiteSurvey(req.params.id, validatedData);
      res.json(updatedSurvey);
    } catch (error) {
      console.error('Error updating site survey:', error);
      res.status(500).json({ message: 'Failed to update site survey' });
    }
  });

  // Complete site survey (generate solutions and reports)
  app.post('/api/site-surveys/:id/complete', isAuthenticated, async (req: any, res) => {
    try {
      const completedSurvey = await storage.completeSiteSurvey(req.params.id);
      res.json(completedSurvey);
    } catch (error) {
      console.error('Error completing site survey:', error);
      res.status(500).json({ message: 'Failed to complete site survey' });
    }
  });

  // Delete site survey
  app.delete('/api/site-surveys/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteSiteSurvey(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting site survey:', error);
      res.status(500).json({ message: 'Failed to delete site survey' });
    }
  });

  // Get site survey areas/zones
  app.get('/api/site-surveys/:id/areas', isAuthenticated, async (req: any, res) => {
    try {
      const areas = await storage.getSiteSurveyAreas(req.params.id);
      res.json(areas);
    } catch (error) {
      console.error('Error fetching site survey areas:', error);
      res.status(500).json({ message: 'Failed to fetch site survey areas' });
    }
  });

  // Create new area of concern in site survey
  app.post('/api/site-surveys/:id/areas', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertSiteSurveyAreaSchema.parse({
        ...req.body,
        siteSurveyId: req.params.id,
      });

      const area = await storage.createSiteSurveyArea(validatedData);
      res.status(201).json(area);
    } catch (error) {
      console.error('Error creating site survey area:', error);
      res.status(500).json({ message: 'Failed to create site survey area' });
    }
  });

  // Update site survey area
  app.put('/api/site-survey-areas/:id', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertSiteSurveyAreaSchema.partial().parse(req.body);
      
      // Check if this is a product selection update (has recommendedProducts)
      // If so, don't reset the calculations
      const isProductSelectionUpdate = 'recommendedProducts' in req.body && 
                                       !('zoneName' in req.body || 
                                         'areaName' in req.body || 
                                         'areaType' in req.body ||
                                         'issueDescription' in req.body ||
                                         'currentCondition' in req.body ||
                                         'riskLevel' in req.body);
      
      let dataToUpdate;
      if (isProductSelectionUpdate) {
        // Just update the recommended products without resetting calculations
        dataToUpdate = validatedData;
      } else {
        // Reset calculation results when area details are edited
        // This ensures user must recalculate after any changes
        dataToUpdate = {
          ...validatedData,
          calculatedJoules: null,
          recommendedProducts: []
        };
      }
      
      const updatedArea = await storage.updateSiteSurveyArea(req.params.id, dataToUpdate);
      res.json(updatedArea);
    } catch (error) {
      console.error('Error updating site survey area:', error);
      res.status(500).json({ message: 'Failed to update site survey area' });
    }
  });

  // Calculate impact for site survey area and recommend products (uses PAS 13 methodology)
  app.post('/api/site-survey-areas/:id/calculate-impact', isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleWeight, vehicleSpeed, impactAngle = 90 } = req.body;
      const areaId = req.params.id;
      
      if (!vehicleWeight || !vehicleSpeed) {
        return res.status(400).json({ message: 'Vehicle weight, speed, and impact angle are required' });
      }

      // Get the current area to check if it's a racking area
      const currentArea = await storage.getSiteSurveyArea(areaId);
      const isRackingArea = currentArea?.areaType?.toLowerCase().includes('racking');

      // PAS 13 calculation: KE = 0.5 × m × (v × sin θ)²
      const massKg = parseFloat(vehicleWeight);
      const speedKmh = parseFloat(vehicleSpeed);
      const angleRadians = (parseFloat(impactAngle) * Math.PI) / 180;
      const velocityMs = speedKmh / 3.6; // Convert km/h to m/s
      const velocityComponent = velocityMs * Math.sin(angleRadians);
      const kineticEnergy = 0.5 * massKg * Math.pow(velocityComponent, 2);
      
      // Get ALL products from database
      const allProducts = await storage.getProducts();
      
      // Filter ALL products that meet or exceed the calculated energy
      const qualifiedProducts = allProducts.filter(product => {
        const rating = product.impactRating || 0;
        return rating >= kineticEnergy; // Show ALL products at or above calculated force
      });

      // Smart grouping: Keep one variant per unique product type
      // Group by base product name but keep ALL different product types
      const productTypeMap = new Map<string, any>();
      
      qualifiedProducts.forEach(product => {
        // Extract base product name (remove size/dimension variations)
        // This regex pattern identifies the core product type
        let baseProductName = product.name
          .replace(/\s*–\s*\d+\s*mm.*$/i, '')     // Remove dimension specs like "– 1800 mm"
          .replace(/\s*-\s*\d+\s*mm.*$/i, '')      // Remove dimension specs like "- 1800 mm"
          .replace(/\s*\d+mm\s*x\s*\d+mm.*$/i, '') // Remove "1200mm x 400mm" patterns
          .replace(/\s*\d+\s*mm.*$/i, '')          // Remove any remaining "2000 mm" patterns
          .replace(/\s*\(\d+.*\).*$/i, '')         // Remove parenthetical specs
          .replace(/\s*\d+L.*$/i, '')              // Remove liter specifications
          .replace(/\s+Plus$/i, ' Plus')           // Normalize "Plus" variants
          .trim();
        
        // For each unique product type, keep the best option (optimal safety margin closest to 20-30%)
        if (!productTypeMap.has(baseProductName)) {
          const safetyMargin = Math.round(((product.impactRating! - kineticEnergy) / kineticEnergy) * 100);
          productTypeMap.set(baseProductName, {
            productId: product.id,
            productName: product.name,
            impactRating: product.impactRating,
            imageUrl: product.imageUrl,
            price: product.price,
            category: product.category,
            safetyMargin: safetyMargin,
            reason: safetyMargin >= 20 
              ? `Rated for ${product.impactRating}J (${safetyMargin}% safety margin)`
              : safetyMargin > 0
                ? `Rated for ${product.impactRating}J (${safetyMargin}% margin - consider higher rated option)`
                : `Rated for ${product.impactRating}J (meets minimum requirement)`
          });
        } else {
          // If we already have this product type, keep the one with optimal safety margin (20-50% range)
          const existing = productTypeMap.get(baseProductName);
          const newSafetyMargin = Math.round(((product.impactRating! - kineticEnergy) / kineticEnergy) * 100);
          
          // Prefer products with 20-50% safety margin, then closest to requirement
          const isNewBetter = (
            // New is in optimal range and existing isn't
            (newSafetyMargin >= 20 && newSafetyMargin <= 50 && (existing.safetyMargin < 20 || existing.safetyMargin > 50)) ||
            // Both in optimal range, pick closer to 25%
            (newSafetyMargin >= 20 && newSafetyMargin <= 50 && existing.safetyMargin >= 20 && existing.safetyMargin <= 50 && 
             Math.abs(newSafetyMargin - 25) < Math.abs(existing.safetyMargin - 25)) ||
            // Neither in optimal range, pick the one just meeting requirement
            (existing.safetyMargin < 20 && newSafetyMargin >= 0 && newSafetyMargin < existing.safetyMargin) ||
            // If existing is way over-specified (>50%), prefer something closer
            (existing.safetyMargin > 50 && newSafetyMargin >= 20 && newSafetyMargin < existing.safetyMargin)
          );
          
          if (isNewBetter) {
            productTypeMap.set(baseProductName, {
              productId: product.id,
              productName: product.name,
              impactRating: product.impactRating,
              imageUrl: product.imageUrl,
              price: product.price,
              category: product.category,
              safetyMargin: newSafetyMargin,
              reason: newSafetyMargin >= 20 
                ? `Rated for ${product.impactRating}J (${newSafetyMargin}% safety margin)`
                : newSafetyMargin > 0
                  ? `Rated for ${product.impactRating}J (${newSafetyMargin}% margin - consider higher rated option)`
                  : `Rated for ${product.impactRating}J (meets minimum requirement)`
            });
          }
        }
      });
      
      // Convert map to array and sort by impact rating for logical presentation
      let recommendedProducts = Array.from(productTypeMap.values())
        .map(({ safetyMargin, ...product }) => product) // Remove internal safetyMargin field
        .sort((a, b) => (a.impactRating || 0) - (b.impactRating || 0));

      // For racking areas, ensure RackGuard is included (one optimal variant)
      if (isRackingArea) {
        // Check if any RackGuard variant is already in the recommendations
        const hasRackGuard = recommendedProducts.some(p => 
          p.productName.toLowerCase().includes('rackguard')
        );
        
        if (!hasRackGuard) {
          // Find ALL RackGuard products in the database
          const rackGuardProducts = allProducts.filter(p => 
            p.name.toLowerCase().includes('rackguard')
          );
          
          if (rackGuardProducts.length > 0) {
            // Select the RackGuard variant closest to the calculated requirement
            let optimalRackGuard = rackGuardProducts[0];
            let optimalDifference = Math.abs((rackGuardProducts[0].impactRating || 0) - kineticEnergy);
            
            rackGuardProducts.forEach(product => {
              const difference = Math.abs((product.impactRating || 0) - kineticEnergy);
              // Prefer one that's just above the requirement
              if (product.impactRating >= kineticEnergy && 
                  (optimalRackGuard.impactRating < kineticEnergy || difference < optimalDifference)) {
                optimalRackGuard = product;
                optimalDifference = difference;
              }
              // If none meet requirement, pick closest
              else if (optimalRackGuard.impactRating < kineticEnergy && difference < optimalDifference) {
                optimalRackGuard = product;
                optimalDifference = difference;
              }
            });
            
            const impactDifference = optimalRackGuard.impactRating ? 
              Math.round(((optimalRackGuard.impactRating - kineticEnergy) / kineticEnergy) * 100) : -100;
            
            // Add RackGuard at the beginning of the list
            recommendedProducts.unshift({
              productId: optimalRackGuard.id,
              productName: optimalRackGuard.name,
              impactRating: optimalRackGuard.impactRating,
              imageUrl: optimalRackGuard.imageUrl,
              price: optimalRackGuard.price,
              category: optimalRackGuard.category,
              reason: impactDifference >= 0 
                ? `Specifically designed for racking protection. Rated for ${optimalRackGuard.impactRating}J (${impactDifference}% margin)`
                : `Specifically designed for racking protection. Note: Rated for ${optimalRackGuard.impactRating}J (below calculated ${Math.round(kineticEnergy)}J), but typical forklift speeds near racking are 1-2 kph during loading/unloading operations.`
            });
          }
        }
      }
      
      // No limiting - show ALL qualifying products for comprehensive selection
      
      // Update the area with calculation results
      const updatedArea = await storage.updateSiteSurveyArea(areaId, {
        vehicleWeight: massKg,
        vehicleSpeed: speedKmh,
        impactAngle: parseFloat(impactAngle),
        calculatedJoules: kineticEnergy,
        recommendedProducts
      });
      
      res.json({ 
        area: updatedArea,
        kineticEnergy: Math.round(kineticEnergy),
        recommendedProducts,
        calculation: {
          mass: massKg,
          speed: speedKmh,
          angle: impactAngle,
          velocityComponent: velocityComponent.toFixed(2)
        }
      });
    } catch (error) {
      console.error('Error calculating impact:', error);
      res.status(500).json({ message: 'Failed to calculate impact energy' });
    }
  });

  // Delete site survey area
  app.delete('/api/site-survey-areas/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteSiteSurveyArea(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting site survey area:', error);
      res.status(500).json({ message: 'Failed to delete site survey area' });
    }
  });

  // =============================================
  // COMPANY LOGO ROUTES (Additional endpoints)
  // =============================================

  // Get cached logo (requires authentication)
  app.get('/api/company-logo/cached/:companyName', isAuthenticated, async (req: any, res) => {
    try {
      const { companyName } = req.params;
      
      const result = await companyLogoService.searchCompanyLogo(companyName, { forceRefresh: false });
      
      if (result) {
        res.json({
          success: true,
          logo: result
        });
      } else {
        res.json({
          success: false,
          message: 'No cached logo found'
        });
      }
    } catch (error) {
      console.error('Error getting cached logo:', error);
      res.status(500).json({ message: 'Failed to get cached logo' });
    }
  });

  // Confirm and save logo
  app.post('/api/company-logo/confirm', isAuthenticated, async (req: any, res) => {
    try {
      const { companyName, logoUrl } = req.body;
      
      if (!companyName || !logoUrl) {
        return res.status(400).json({ message: 'Company name and logo URL are required' });
      }
      
      const success = await companyLogoService.confirmLogo(companyName, logoUrl);
      
      res.json({ success });
    } catch (error) {
      console.error('Error confirming logo:', error);
      res.status(500).json({ message: 'Failed to confirm logo' });
    }
  });

  // Proxy endpoint for logo images to bypass CORS
  app.get('/api/company-logo/proxy', async (req, res) => {
    try {
      const { url } = req.query;
      
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ message: 'Logo URL is required' });
      }

      // Validate URL format
      try {
        new URL(url);
      } catch {
        return res.status(400).json({ message: 'Invalid URL format' });
      }

      // Fetch the image
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; A-SAFE Portal/1.0)'
        }
      });

      if (!response.ok) {
        return res.status(404).json({ message: 'Logo not found' });
      }

      // Get content type
      const contentType = response.headers.get('content-type');
      if (contentType && !contentType.startsWith('image/') && !contentType.includes('svg')) {
        return res.status(400).json({ message: 'URL does not point to an image' });
      }

      // Set appropriate headers
      res.setHeader('Content-Type', contentType || 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
      res.setHeader('Access-Control-Allow-Origin', '*'); // Allow all origins
      
      // Convert response to buffer and send
      const buffer = await response.arrayBuffer();
      res.send(Buffer.from(buffer));
    } catch (error) {
      console.error('Error proxying logo:', error);
      res.status(500).json({ message: 'Failed to proxy logo' });
    }
  });

  // =============================================
  // GLOBAL OFFICES API ENDPOINTS
  // =============================================

  // Get all global offices (public endpoint - no auth required)
  app.get('/api/global-offices', async (req, res) => {
    try {
      const { region, country, officeType } = req.query;
      const offices = await storage.getGlobalOffices({
        region: region as string,
        country: country as string,
        officeType: officeType as string,
      });
      res.json(offices);
    } catch (error) {
      console.error('Error fetching global offices:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get offices by region (public endpoint)
  app.get('/api/global-offices/region/:region', async (req, res) => {
    try {
      const offices = await storage.getGlobalOfficesByRegion(req.params.region);
      res.json(offices);
    } catch (error) {
      console.error('Error fetching offices by region:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get offices by country (public endpoint)
  app.get('/api/global-offices/country/:country', async (req, res) => {
    try {
      const offices = await storage.getGlobalOfficesByCountry(req.params.country);
      res.json(offices);
    } catch (error) {
      console.error('Error fetching offices by country:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get default office for region (public endpoint)
  app.get('/api/global-offices/default/:region', async (req, res) => {
    try {
      const office = await storage.getDefaultOfficeForRegion(req.params.region);
      if (!office) {
        return res.status(404).json({ message: 'No default office found for region' });
      }
      res.json(office);
    } catch (error) {
      console.error('Error fetching default office:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Get specific office (public endpoint)
  app.get('/api/global-offices/:id', async (req, res) => {
    try {
      const office = await storage.getGlobalOffice(req.params.id);
      if (!office) {
        return res.status(404).json({ message: 'Office not found' });
      }
      res.json(office);
    } catch (error) {
      console.error('Error fetching office:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Admin endpoints for managing offices (require authentication)
  app.post('/api/global-offices', isAuthenticated, async (req: any, res) => {
    try {
      // Only allow admin users to create offices
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      const validatedData = insertGlobalOfficeSchema.parse(req.body);
      const office = await storage.createGlobalOffice(validatedData);
      res.status(201).json(office);
    } catch (error) {
      console.error('Error creating office:', error);
      res.status(500).json({ message: 'Failed to create office' });
    }
  });

  app.put('/api/global-offices/:id', isAuthenticated, async (req: any, res) => {
    try {
      // Only allow admin users to update offices
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      const validatedData = insertGlobalOfficeSchema.partial().parse(req.body);
      const updatedOffice = await storage.updateGlobalOffice(req.params.id, validatedData);
      res.json(updatedOffice);
    } catch (error) {
      console.error('Error updating office:', error);
      res.status(500).json({ message: 'Failed to update office' });
    }
  });

  app.delete('/api/global-offices/:id', isAuthenticated, async (req: any, res) => {
    try {
      // Only allow admin users to delete offices
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      await storage.deleteGlobalOffice(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting office:', error);
      res.status(500).json({ message: 'Failed to delete office' });
    }
  });

  // Object Storage Routes for Site Reference Images
  app.post('/api/objects/upload', isAuthenticated, async (req: any, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const { uploadURL, accessPath } = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL, accessPath });
    } catch (error) {
      console.error('Error getting upload URL:', error);
      res.status(500).json({ message: 'Failed to get upload URL' });
    }
  });

  // Set ACL policy for uploaded site reference images
  app.put('/api/site-references', isAuthenticated, async (req: any, res) => {
    try {
      const { imageUrl, productName, caption, type } = req.body;
      
      if (!imageUrl) {
        return res.status(400).json({ message: 'Image URL is required' });
      }

      const objectStorageService = new ObjectStorageService();
      
      // Extract the object path from the upload URL
      let objectPath = imageUrl;
      if (imageUrl.startsWith('https://storage.googleapis.com/')) {
        // Extract path from Google Cloud Storage URL
        const url = new URL(imageUrl);
        const pathParts = url.pathname.split('/');
        // Skip the bucket name and reconstruct the path
        if (pathParts.length > 2) {
          objectPath = `/objects/${pathParts.slice(2).join('/')}`;
        }
      }

      // For site reference images, we'll make them private and tied to the user
      // The images will be accessible through the authenticated /objects/* route
      res.json({ 
        objectPath,
        caption,
        type
      });
    } catch (error) {
      console.error('Error setting site reference ACL:', error);
      res.status(500).json({ message: 'Failed to set image ACL' });
    }
  });

  // Serve private objects (requires authentication)
  app.get('/objects/:path(*)', isAuthenticated, async (req: any, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(`/objects/${req.params.path}`);
      await objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error('Error serving object:', error);
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ message: 'Object not found' });
      }
      res.status(500).json({ message: 'Failed to serve object' });
    }
  });

  // Analytics Routes
  app.get('/api/analytics/quotes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quotes = await storage.getUserQuoteRequests(userId);
      const orders = await storage.getUserOrders(userId);
      const calculations = await storage.getUserCalculations(userId);
      
      // Calculate basic metrics
      const totalQuotes = quotes.length;
      const totalValue = quotes.reduce((sum, quote) => sum + parseFloat(quote.totalAmount || '0'), 0);
      const averageValue = totalQuotes > 0 ? totalValue / totalQuotes : 0;
      
      // Enhanced conversion metrics
      const convertedQuotes = orders.filter(order => 
        quotes.some(quote => quote.id === order.quoteRequestId)
      ).length;
      const conversionRate = totalQuotes > 0 ? (convertedQuotes / totalQuotes) * 100 : 0;
      
      // Conversion funnel
      const conversionFunnel = {
        calculations: calculations.length,
        quotes: quotes.length,
        sent: quotes.filter(q => q.status === 'sent').length,
        viewed: quotes.filter(q => q.status === 'viewed' || q.status === 'revised').length,
        converted: convertedQuotes
      };
      
      // Response time metrics (time from creation to first response)
      const responseTimeMetrics = calculateResponseTimeMetrics(quotes);
      
      // Product performance (most quoted products)
      const productPerformance = await calculateProductPerformance(quotes);
      
      // Customer segment analytics
      const customerSegments = calculateCustomerSegments(quotes);
      
      // Win/loss analysis
      const winLossAnalysis = {
        won: quotes.filter(q => q.status === 'accepted' || q.status === 'converted').length,
        lost: quotes.filter(q => q.status === 'rejected' || q.status === 'expired').length,
        pending: quotes.filter(q => q.status === 'pending' || q.status === 'sent').length,
        revised: quotes.filter(q => q.status === 'revised').length
      };
      
      // Get timeline data
      const timelineData = quotes.map(quote => ({
        id: quote.id,
        date: quote.createdAt,
        status: quote.status,
        amount: parseFloat(quote.totalAmount || '0'),
        customerCompany: quote.customerCompany,
        lastUpdated: quote.updatedAt,
        responseTime: calculateResponseTime(quote)
      })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      // Monthly trends with more detail
      const monthlyData = calculateMonthlyTrends(quotes);
      
      // Weekly activity heatmap
      const weeklyActivity = calculateWeeklyActivity(quotes);
      
      res.json({
        totalQuotes,
        totalValue,
        averageValue,
        conversionRate,
        conversionFunnel,
        responseTimeMetrics,
        productPerformance,
        customerSegments,
        winLossAnalysis,
        timelineData,
        monthlyData,
        weeklyActivity,
        recentQuotes: timelineData.slice(0, 5)
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      res.status(500).json({ error: 'Failed to fetch analytics' });
    }
  });

  // Get reminder settings
  app.get('/api/reminders/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // For now, return default settings
      res.json({ enabled: true, frequency: 'daily' });
    } catch (error) {
      console.error('Error fetching reminder settings:', error);
      res.status(500).json({ error: 'Failed to fetch settings' });
    }
  });

  // Update reminder settings
  app.post('/api/reminders/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Store in user preferences (future implementation)
      res.json(req.body);
    } catch (error) {
      console.error('Error updating reminder settings:', error);
      res.status(500).json({ error: 'Failed to update settings' });
    }
  });

  // Get quote reminders
  app.get('/api/reminders/quotes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quotes = await storage.getUserQuoteRequests(userId);
      const now = new Date();
      
      const reminders = quotes
        .filter(quote => quote.status !== 'closed' && quote.status !== 'converted')
        .map(quote => {
          const createdDate = new Date(quote.createdAt);
          const daysSinceCreation = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
          
          let stage = 'initial';
          let nextAction = 'Send initial follow-up';
          let urgency = 'low';
          
          if (daysSinceCreation <= 2) {
            stage = 'initial';
            nextAction = 'Send discovery call invitation';
            urgency = 'high';
          } else if (daysSinceCreation <= 5) {
            stage = 'discovery';
            nextAction = 'Share value proposition';
            urgency = 'medium';
          } else if (daysSinceCreation <= 10) {
            stage = 'proposal';
            nextAction = 'Send detailed proposal';
            urgency = 'high';
          } else if (daysSinceCreation <= 15) {
            stage = 'negotiation';
            nextAction = 'Offer special pricing';
            urgency = 'high';
          } else {
            stage = 'follow-up';
            nextAction = 'Check in on project status';
            urgency = 'low';
          }
          
          return {
            quoteId: quote.id,
            customerCompany: quote.customerCompany,
            daysSinceCreation,
            stage,
            nextAction,
            urgency,
            amount: quote.totalAmount,
            lastContact: quote.updatedAt
          };
        });
      
      res.json(reminders);
    } catch (error) {
      console.error('Error fetching reminders:', error);
      res.status(500).json({ error: 'Failed to fetch reminders' });
    }
  });

  // Comprehensive Search API
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      const type = req.query.type as string; // 'all', 'products', 'resources', 'case_studies', 'orders', 'faqs'
      
      if (!query || query.length < 2) {
        return res.json({ results: [] });
      }

      const searchQuery = `%${query.toLowerCase()}%`;
      const results: any = {
        products: [],
        resources: [],
        caseStudies: [],
        orders: [],
        faqs: []
      };

      // Search products
      if (!type || type === 'all' || type === 'products') {
        const products = await db
          .select()
          .from(schema.products)
          .where(
            sql`LOWER(${schema.products.name}) LIKE ${searchQuery} OR 
                LOWER(${schema.products.description}) LIKE ${searchQuery} OR
                LOWER(${schema.products.category}) LIKE ${searchQuery}`
          )
          .limit(10);
        results.products = products;
      }

      // Search resources
      if (!type || type === 'all' || type === 'resources') {
        const resources = await db
          .select()
          .from(schema.resources)
          .where(
            sql`LOWER(${schema.resources.title}) LIKE ${searchQuery} OR 
                LOWER(${schema.resources.description}) LIKE ${searchQuery} OR
                LOWER(${schema.resources.category}) LIKE ${searchQuery}`
          )
          .limit(10);
        results.resources = resources;
      }

      // Search case studies
      if (!type || type === 'all' || type === 'case_studies') {
        const caseStudies = await db
          .select()
          .from(schema.caseStudies)
          .where(
            sql`LOWER(${schema.caseStudies.title}) LIKE ${searchQuery} OR 
                LOWER(${schema.caseStudies.summary}) LIKE ${searchQuery} OR
                LOWER(${schema.caseStudies.industry}) LIKE ${searchQuery}`
          )
          .limit(10);
        results.caseStudies = caseStudies;
      }

      // Search FAQs
      if (!type || type === 'all' || type === 'faqs') {
        const faqs = await db
          .select()
          .from(schema.faqs)
          .where(
            sql`LOWER(${schema.faqs.question}) LIKE ${searchQuery} OR 
                LOWER(${schema.faqs.answer}) LIKE ${searchQuery}`
          )
          .limit(10);
        results.faqs = faqs;
      }

      // Search orders (if authenticated)
      if (req.user && (!type || type === 'all' || type === 'orders')) {
        const userId = (req.user as any).claims?.sub;
        if (userId) {
          const orders = await db
            .select()
            .from(schema.orders)
            .where(
              sql`${schema.orders.userId} = ${userId} AND 
                  (LOWER(${schema.orders.orderNumber}) LIKE ${searchQuery} OR
                   LOWER(${schema.orders.projectName}) LIKE ${searchQuery})`
            )
            .limit(10);
          results.orders = orders;
        }
      }

      res.json(results);
    } catch (error) {
      console.error('Search error:', error);
      res.status(500).json({ error: 'Search failed' });
    }
  });

  // Safety Tips API
  app.get("/api/safety-tips", async (req, res) => {
    try {
      const { category, triggerType, zone, productId } = req.query;
      
      const conditions = [];
      conditions.push(eq(schema.safetyTips.isActive, true));
      
      if (category) {
        conditions.push(eq(schema.safetyTips.category, category as string));
      }
      if (triggerType) {
        conditions.push(eq(schema.safetyTips.triggerType, triggerType as string));
      }
      
      const tips = await db
        .select()
        .from(schema.safetyTips)
        .where(and(...conditions))
        .orderBy(desc(schema.safetyTips.priority));

      // Filter by zone if provided
      let filteredTips = tips;
      if (zone) {
        filteredTips = tips.filter((tip: any) => {
          const zones = tip.relatedZones || [];
          return zones.includes('all') || zones.includes(zone);
        });
      }

      // Track tip views if user is authenticated
      if (req.user && filteredTips.length > 0) {
        const userId = (req.user as any).claims?.sub;
        for (const tip of filteredTips.slice(0, 3)) { // Track top 3 tips
          await db.insert(schema.userSafetyTipInteractions).values({
            userId,
            tipId: tip.id,
            action: 'viewed',
            context: { zone, productId, triggerType }
          });
          
          // Increment display count
          await db
            .update(schema.safetyTips)
            .set({ displayCount: sql`${schema.safetyTips.displayCount} + 1` })
            .where(eq(schema.safetyTips.id, tip.id));
        }
      }

      res.json(filteredTips);
    } catch (error) {
      console.error('Error fetching safety tips:', error);
      res.status(500).json({ error: 'Failed to fetch safety tips' });
    }
  });

  // Mark safety tip as helpful/not helpful
  app.post("/api/safety-tips/:tipId/feedback", isAuthenticated, async (req, res) => {
    try {
      const { tipId } = req.params;
      const { helpful } = req.body;
      const userId = req.user?.claims?.sub;

      await db
        .update(schema.userSafetyTipInteractions)
        .set({ helpful })
        .where(
          and(
            eq(schema.userSafetyTipInteractions.userId, userId),
            eq(schema.userSafetyTipInteractions.tipId, tipId),
            eq(schema.userSafetyTipInteractions.action, 'viewed')
          )
        );

      res.json({ success: true });
    } catch (error) {
      console.error('Error updating tip feedback:', error);
      res.status(500).json({ error: 'Failed to update feedback' });
    }
  });

  // Safety Progress API
  app.get("/api/safety-progress", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user?.claims?.sub;
      
      // Get or create user's safety progress
      let progress = await db
        .select()
        .from(schema.safetyProgress)
        .where(eq(schema.safetyProgress.userId, userId))
        .limit(1);

      if (progress.length === 0) {
        // Create initial progress record
        const [newProgress] = await db
          .insert(schema.safetyProgress)
          .values({
            userId,
            facilityName: 'Main Facility'
          })
          .returning();
        progress = [newProgress];
      }

      // Calculate recommendations based on low coverage areas
      const currentProgress = progress[0];
      const recommendations = [];
      
      const zones = [
        { name: 'Loading Bays', coverage: currentProgress.loadingBaysCoverage, key: 'loading_bays' },
        { name: 'Pedestrian Zones', coverage: currentProgress.pedestrianZonesCoverage, key: 'pedestrian_zones' },
        { name: 'Machinery Protection', coverage: currentProgress.machineryProtectionCoverage, key: 'machinery' },
        { name: 'Racking Protection', coverage: currentProgress.rackingProtectionCoverage, key: 'racking' },
        { name: 'Column Protection', coverage: currentProgress.columnProtectionCoverage, key: 'columns' },
        { name: 'Vehicle Segregation', coverage: currentProgress.vehicleSegregationCoverage, key: 'segregation' },
        { name: 'Doorway Protection', coverage: currentProgress.doorwayProtectionCoverage, key: 'doorways' },
        { name: 'Mezzanine Protection', coverage: currentProgress.mezzanineProtectionCoverage, key: 'mezzanines' }
      ];

      // Find zones with low coverage
      const lowCoverageZones = zones
        .filter(z => z.coverage < 50)
        .sort((a, b) => a.coverage - b.coverage);

      for (const zone of lowCoverageZones.slice(0, 3)) {
        // Get recommended products for this zone
        const products = await db
          .select()
          .from(schema.products)
          .limit(3);

        recommendations.push({
          zone: zone.name,
          currentCoverage: zone.coverage,
          targetCoverage: 80,
          recommendedProducts: products.map(p => ({
            id: p.id,
            name: p.name,
            imageUrl: p.images?.[0] || ''
          })),
          estimatedInvestment: (80 - zone.coverage) * 500 // Rough estimate
        });
      }

      res.json({
        progress: currentProgress,
        recommendations,
        overallScore: Math.round(
          (currentProgress.loadingBaysCoverage +
           currentProgress.pedestrianZonesCoverage +
           currentProgress.machineryProtectionCoverage +
           currentProgress.rackingProtectionCoverage +
           currentProgress.columnProtectionCoverage +
           currentProgress.vehicleSegregationCoverage +
           currentProgress.doorwayProtectionCoverage +
           currentProgress.mezzanineProtectionCoverage) / 8
        )
      });
    } catch (error) {
      console.error('Error fetching safety progress:', error);
      res.status(500).json({ error: 'Failed to fetch safety progress' });
    }
  });

  // Update safety progress
  app.post("/api/safety-progress/update", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const updates = req.body;

      await db
        .update(schema.safetyProgress)
        .set({
          ...updates,
          lastUpdated: new Date()
        })
        .where(eq(schema.safetyProgress.userId, userId));

      res.json({ success: true });
    } catch (error) {
      console.error('Error updating safety progress:', error);
      res.status(500).json({ error: 'Failed to update safety progress' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function for monthly trends
function calculateMonthlyTrends(quotes: any[]) {
  const monthlyData: Record<string, { count: number; value: number; converted: number }> = {};
  
  quotes.forEach(quote => {
    const date = new Date(quote.createdAt);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { count: 0, value: 0, converted: 0 };
    }
    
    monthlyData[monthKey].count++;
    monthlyData[monthKey].value += parseFloat(quote.totalAmount || '0');
    if (quote.status === 'accepted' || quote.status === 'converted') {
      monthlyData[monthKey].converted++;
    }
  });
  
  // Get last 6 months
  const months: string[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    months.push(monthKey);
  }
  
  return months.map(month => ({
    month,
    ...( monthlyData[month] || { count: 0, value: 0, converted: 0 })
  }));
}


// Calculate response time for a quote
function calculateResponseTime(quote: any): number {
  if (!quote.updatedAt || quote.updatedAt === quote.createdAt) return 0;
  const created = new Date(quote.createdAt).getTime();
  const updated = new Date(quote.updatedAt).getTime();
  return Math.floor((updated - created) / (1000 * 60 * 60)); // Hours
}

// Calculate response time metrics
function calculateResponseTimeMetrics(quotes: any[]) {
  const responseTimes = quotes
    .filter(q => q.status !== 'pending')
    .map(q => calculateResponseTime(q))
    .filter(t => t > 0);
  
  if (responseTimes.length === 0) {
    return { average: 0, median: 0, fastest: 0, slowest: 0 };
  }
  
  responseTimes.sort((a, b) => a - b);
  const average = responseTimes.reduce((sum, t) => sum + t, 0) / responseTimes.length;
  const median = responseTimes[Math.floor(responseTimes.length / 2)];
  
  return {
    average: Math.round(average),
    median,
    fastest: responseTimes[0],
    slowest: responseTimes[responseTimes.length - 1]
  };
}

// Calculate product performance
async function calculateProductPerformance(quotes: any[]) {
  const productStats: Record<string, { count: number; value: number; name: string }> = {};
  
  // Aggregate product data from quotes
  quotes.forEach(quote => {
    if (quote.products && Array.isArray(quote.products)) {
      quote.products.forEach((product: any) => {
        const productId = product.productId || 'unknown';
        if (!productStats[productId]) {
          productStats[productId] = {
            count: 0,
            value: 0,
            name: product.productName || 'Unknown Product'
          };
        }
        productStats[productId].count++;
        productStats[productId].value += parseFloat(product.price || '0') * (product.quantity || 1);
      });
    }
  });
  
  // Convert to array and sort by count
  return Object.entries(productStats)
    .map(([id, stats]) => ({ productId: id, ...stats }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10); // Top 10 products
}

// Calculate customer segments
function calculateCustomerSegments(quotes: any[]) {
  const segments: Record<string, number> = {};
  
  quotes.forEach(quote => {
    const value = parseFloat(quote.totalAmount || '0');
    let segment = 'Small';
    
    if (value > 100000) segment = 'Enterprise';
    else if (value > 50000) segment = 'Large';
    else if (value > 10000) segment = 'Medium';
    
    segments[segment] = (segments[segment] || 0) + 1;
  });
  
  return segments;
}

// Calculate weekly activity
function calculateWeeklyActivity(quotes: any[]) {
  const activity: Record<string, number> = {
    'Mon': 0, 'Tue': 0, 'Wed': 0, 'Thu': 0, 'Fri': 0, 'Sat': 0, 'Sun': 0
  };
  
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  quotes.forEach(quote => {
    const date = new Date(quote.createdAt);
    const dayName = days[date.getDay()];
    activity[dayName]++;
  });
  
  return activity;
}
