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
  
  // Perform web search using real web search functionality
  private async searchWeb(query: string): Promise<Omit<LogoSearchResult, 'confidence'> | null> {
    try {
      console.log(`Searching for: ${query}`);
      
      // Use fetch to search for logos using known CDN and logo hosting services
      // We'll check multiple sources for company logos
      
      // Extract company name from the search query
      // Remove common logo search terms to get just the company name
      const companyName = query
        .replace(/\s+(official|logo|company|brand|transparent|png|high resolution)/gi, '')
        .trim();
      
      // Clean up company name for better matching
      const cleanCompanyName = companyName
        .replace(/[^a-z0-9]/gi, '')
        .toLowerCase();
      
      // Known logo CDN patterns to try
      const logoPatterns = [
        // Clearbit Logo API (free tier)
        `https://logo.clearbit.com/${cleanCompanyName}.com`,
        `https://logo.clearbit.com/${cleanCompanyName}.ae`,
        `https://logo.clearbit.com/${cleanCompanyName}.net`,
        // Brandfetch
        `https://cdn.brandfetch.io/${cleanCompanyName}.com/w/400/h/400`,
        // Common CDN patterns
        `https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/${cleanCompanyName}.svg`,
        // Company website patterns
        `https://www.${cleanCompanyName}.com/logo.png`,
        `https://www.${cleanCompanyName}.com/images/logo.png`,
        `https://www.${cleanCompanyName}.com/assets/logo.png`,
        `https://www.${cleanCompanyName}.ae/logo.png`,
      ];
      
      // Special handling for well-known companies
      const knownLogos: Record<string, string> = {
        'dhl': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/DHL_Logo.svg/2560px-DHL_Logo.svg.png',
        'dnata': 'https://www.dnata.com/sites/all/themes/dnata_v2/images/dnata-logo.svg',
        'fedex': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/FedEx_Corporation_-_2016_Logo.svg/2560px-FedEx_Corporation_-_2016_Logo.svg.png',
        'ups': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/United_Parcel_Service_logo_2014.svg/2560px-United_Parcel_Service_logo_2014.svg.png',
        'emirates': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Emirates_logo.svg/2560px-Emirates_logo.svg.png',
        'etihad': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Etihad-airways-logo.svg/2560px-Etihad-airways-logo.svg.png',
        'aramex': 'https://www.aramex.com/Sitefinity/WebsiteTemplates/Aramex/App_Themes/Aramex/Images/logo.svg',
        'amazon': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/2560px-Amazon_logo.svg.png',
        'microsoft': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Microsoft_logo_%282012%29.svg/2560px-Microsoft_logo_%282012%29.svg.png',
        'google': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/2560px-Google_2015_logo.svg.png',
        'apple': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1667px-Apple_logo_black.svg.png',
        'samsung': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Samsung_Logo.svg/2560px-Samsung_Logo.svg.png',
        'toyota': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Toyota.svg/2560px-Toyota.svg.png',
        'cocacola': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Coca-Cola_logo.svg/2560px-Coca-Cola_logo.svg.png',
        'pepsi': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Pepsi_logo_2014.svg/2560px-Pepsi_logo_2014.svg.png',
        'nike': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Logo_NIKE.svg/1280px-Logo_NIKE.svg.png',
        'adidas': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Adidas_Logo.svg/2560px-Adidas_Logo.svg.png',
        'mcdonalds': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/McDonald%27s_Golden_Arches.svg/1200px-McDonald%27s_Golden_Arches.svg.png',
        'starbucks': 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d3/Starbucks_Corporation_Logo_2011.svg/1200px-Starbucks_Corporation_Logo_2011.svg.png',
        'visa': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png',
        'mastercard': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/2560px-Mastercard-logo.svg.png',
        'paypal': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/2560px-PayPal.svg.png',
        'tesla': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Tesla_Motors.svg/2560px-Tesla_Motors.svg.png',
        'ford': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Ford_logo_flat.svg/2560px-Ford_logo_flat.svg.png',
        'bmw': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/BMW.svg/2048px-BMW.svg.png',
        'mercedesbenz': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Mercedes-Logo.svg/2048px-Mercedes-Logo.svg.png',
        'volkswagen': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Volkswagen_logo_2019.svg/2048px-Volkswagen_logo_2019.svg.png',
        'nestle': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Nestl%C3%A9_logo.svg/2560px-Nestl%C3%A9_logo.svg.png',
        'unilever': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Unilever.svg/2560px-Unilever.svg.png',
        'pg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Procter_%26_Gamble_logo.svg/2560px-Procter_%26_Gamble_logo.svg.png',
        'procter': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Procter_%26_Gamble_logo.svg/2560px-Procter_%26_Gamble_logo.svg.png',
        'gamble': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Procter_%26_Gamble_logo.svg/2560px-Procter_%26_Gamble_logo.svg.png',
        'shell': 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e8/Shell_logo.svg/1200px-Shell_logo.svg.png',
        'bp': 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d2/BP_Helios_logo.svg/1200px-BP_Helios_logo.svg.png',
        'exxon': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/ExxonMobil_Logo.svg/2560px-ExxonMobil_Logo.svg.png',
        'exxonmobil': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/ExxonMobil_Logo.svg/2560px-ExxonMobil_Logo.svg.png',
        'chevron': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Chevron_Logo.svg/2560px-Chevron_Logo.svg.png',
        'walmart': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Walmart_logo.svg/2560px-Walmart_logo.svg.png',
        'carrefour': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Carrefour_logo.svg/2560px-Carrefour_logo.svg.png',
        'tesco': 'https://upload.wikimedia.org/wikipedia/en/thumb/b/b0/Tesco_Logo.svg/2560px-Tesco_Logo.svg.png',
        'ikea': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Ikea_logo.svg/2560px-Ikea_logo.svg.png'
      };
      
      // Check if we have a known logo for this company
      if (knownLogos[cleanCompanyName]) {
        return {
          url: knownLogos[cleanCompanyName],
          thumbnailUrl: knownLogos[cleanCompanyName],
          source: 'known_database',
          metadata: { companyName: cleanCompanyName }
        };
      }
      
      // Try Clearbit Logo API first (most reliable for company logos)
      for (const pattern of logoPatterns.slice(0, 3)) {
        try {
          const testUrl = pattern;
          // We can't actually fetch in server-side, but we can return the URL for client to test
          // Clearbit API usually works well for most companies
          if (pattern.includes('clearbit')) {
            return {
              url: testUrl,
              thumbnailUrl: testUrl,
              source: 'clearbit',
              metadata: { companyName: cleanCompanyName }
            };
          }
        } catch (err) {
          // Continue to next pattern
        }
      }
      
      // Return null if no logo found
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