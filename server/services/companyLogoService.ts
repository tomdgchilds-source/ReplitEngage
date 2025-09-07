import { db } from "../db";
import { companyLogos } from "@shared/schema";
import { eq } from "drizzle-orm";

interface LogoSearchResult {
  url: string;
  thumbnailUrl?: string;
  source: string;
  confidence: number;
  metadata?: any;
}

interface LogoSearchOptions {
  forceRefresh?: boolean; // Skip cache
  maxResults?: number;
}

export class CompanyLogoService {
  // Search for company logo using web search
  async searchCompanyLogo(
    companyName: string,
    options: LogoSearchOptions = {}
  ): Promise<LogoSearchResult | null> {
    try {
      // Normalize company name for consistency
      const normalizedName = this.normalizeCompanyName(companyName);
      
      // Check cache first unless forceRefresh is true
      if (!options.forceRefresh) {
        const cached = await this.getCachedLogo(normalizedName);
        if (cached) {
          // Update last used timestamp
          await db.update(companyLogos)
            .set({ lastUsed: new Date() })
            .where(eq(companyLogos.companyName, normalizedName));
          
          return {
            url: cached.logoUrl,
            thumbnailUrl: cached.thumbnailUrl || undefined,
            source: cached.source || 'cache',
            confidence: cached.confidenceScore || 0.8,
            metadata: cached.metadata
          };
        }
      }
      
      // Perform web search for logo
      const searchResult = await this.performLogoSearch(normalizedName);
      
      if (searchResult) {
        // Cache the result
        await this.cacheLogo(normalizedName, searchResult);
      }
      
      return searchResult;
    } catch (error) {
      console.error('Error searching for company logo:', error);
      return null;
    }
  }
  
  // Perform the actual web search for logo
  private async performLogoSearch(companyName: string): Promise<LogoSearchResult | null> {
    try {
      // Build search queries
      const queries = [
        `${companyName} official logo transparent PNG`,
        `${companyName} company logo`,
        `${companyName} brand logo high resolution`
      ];
      
      // Try each query until we find a good result
      for (const query of queries) {
        const result = await this.searchWeb(query);
        if (result) {
          // Validate that it's likely a logo
          const confidence = this.calculateLogoConfidence(result, companyName);
          if (confidence > 0.5) {
            return {
              ...result,
              confidence
            };
          }
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error in logo web search:', error);
      return null;
    }
  }
  
  // Perform web search using the web_search tool
  private async searchWeb(query: string): Promise<Omit<LogoSearchResult, 'confidence'> | null> {
    try {
      // In a real implementation, this would use the web_search API
      // For now, we'll use a structured approach to find logos from common sources
      
      // Common logo sources to check
      const logoSources = [
        { domain: 'wikipedia.org', weight: 0.9 },
        { domain: 'wikimedia.org', weight: 0.9 },
        { domain: 'brandsoftheworld.com', weight: 0.8 },
        { domain: 'seeklogo.com', weight: 0.7 },
        { domain: 'worldvectorlogo.com', weight: 0.7 }
      ];
      
      // For demonstration, return a placeholder
      // In production, this would make actual web search API calls
      console.log(`Searching for: ${query}`);
      
      // Return null for now - will be replaced with actual search
      return null;
    } catch (error) {
      console.error('Web search error:', error);
      return null;
    }
  }
  
  // Calculate confidence score for a found logo
  private calculateLogoConfidence(result: any, companyName: string): number {
    let confidence = 0.5; // Base confidence
    
    // Check if URL contains company name
    const normalizedName = companyName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const normalizedUrl = result.url.toLowerCase();
    
    if (normalizedUrl.includes(normalizedName)) {
      confidence += 0.2;
    }
    
    // Check if it's from a trusted source
    const trustedDomains = ['wikipedia.org', 'wikimedia.org', companyName.toLowerCase() + '.com'];
    if (trustedDomains.some(domain => normalizedUrl.includes(domain))) {
      confidence += 0.2;
    }
    
    // Check file extension (prefer SVG and PNG)
    if (normalizedUrl.endsWith('.svg')) {
      confidence += 0.15;
    } else if (normalizedUrl.endsWith('.png')) {
      confidence += 0.1;
    }
    
    // Check if source indicates it's official
    if (result.source && result.source.toLowerCase().includes('official')) {
      confidence += 0.1;
    }
    
    return Math.min(confidence, 1.0); // Cap at 1.0
  }
  
  // Get cached logo from database
  private async getCachedLogo(companyName: string) {
    try {
      const [cached] = await db.select()
        .from(companyLogos)
        .where(eq(companyLogos.companyName, companyName))
        .limit(1);
      
      return cached;
    } catch (error) {
      console.error('Error getting cached logo:', error);
      return null;
    }
  }
  
  // Cache a logo result
  private async cacheLogo(companyName: string, result: LogoSearchResult) {
    try {
      await db.insert(companyLogos)
        .values({
          companyName,
          logoUrl: result.url,
          thumbnailUrl: result.thumbnailUrl,
          source: result.source,
          confidenceScore: result.confidence,
          metadata: result.metadata,
          isVerified: false
        })
        .onConflictDoUpdate({
          target: companyLogos.companyName,
          set: {
            logoUrl: result.url,
            thumbnailUrl: result.thumbnailUrl,
            source: result.source,
            confidenceScore: result.confidence,
            metadata: result.metadata,
            updatedAt: new Date(),
            lastUsed: new Date()
          }
        });
    } catch (error) {
      console.error('Error caching logo:', error);
    }
  }
  
  // Normalize company name for consistency
  private normalizeCompanyName(name: string): string {
    return name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/[^\w\s-]/g, ''); // Remove special characters except spaces and hyphens
  }
  
  // Verify and confirm a logo
  async confirmLogo(companyName: string, logoUrl: string): Promise<boolean> {
    try {
      const normalizedName = this.normalizeCompanyName(companyName);
      
      // Update or insert the confirmed logo
      await db.insert(companyLogos)
        .values({
          companyName: normalizedName,
          logoUrl,
          isVerified: true,
          confidenceScore: 1.0,
          source: 'user_confirmed'
        })
        .onConflictDoUpdate({
          target: companyLogos.companyName,
          set: {
            logoUrl,
            isVerified: true,
            confidenceScore: 1.0,
            updatedAt: new Date(),
            lastUsed: new Date()
          }
        });
      
      return true;
    } catch (error) {
      console.error('Error confirming logo:', error);
      return false;
    }
  }
  
  // Search for logo using multiple strategies
  async findBestLogo(companyName: string): Promise<LogoSearchResult | null> {
    // Strategy 1: Try exact company name
    let result = await this.searchCompanyLogo(companyName);
    
    if (!result || result.confidence < 0.7) {
      // Strategy 2: Try with common suffixes
      const suffixes = ['Inc', 'LLC', 'Ltd', 'Corporation', 'Corp', 'Company', 'Co'];
      const baseName = companyName.replace(new RegExp(`\\s+(${suffixes.join('|')})\.?$`, 'i'), '');
      
      if (baseName !== companyName) {
        const baseResult = await this.searchCompanyLogo(baseName);
        if (baseResult && baseResult.confidence > (result?.confidence || 0)) {
          result = baseResult;
        }
      }
      
      // Strategy 3: Try with domain format
      const domainName = baseName.replace(/\s+/g, '').toLowerCase();
      const domainResult = await this.searchCompanyLogo(domainName);
      if (domainResult && domainResult.confidence > (result?.confidence || 0)) {
        result = domainResult;
      }
    }
    
    return result;
  }
}

export const companyLogoService = new CompanyLogoService();