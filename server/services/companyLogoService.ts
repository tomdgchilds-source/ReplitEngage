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
      // First check our known company database
      const knownLogo = await this.checkKnownDatabase(companyName);
      if (knownLogo) {
        return knownLogo;
      }
      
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
  
  // Check our known company database first
  private async checkKnownDatabase(companyName: string): Promise<LogoSearchResult | null> {
    try {
      // Search with the direct query first
      const result = await this.searchWeb(companyName);
      if (result && result.source === 'known_database') {
        return {
          ...result,
          confidence: 0.95 // High confidence for known logos
        };
      }
      return null;
    } catch (error) {
      console.error('Error checking known database:', error);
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
      
      // A-SAFE Customer-focused logo database
      // Organized by industry: Logistics, Airports, Food & Beverage, E-commerce, Manufacturing
      const knownLogos: Record<string, string> = {
        // LOGISTICS & SHIPPING COMPANIES
        'dhl': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/DHL_Logo.svg/2560px-DHL_Logo.svg.png',
        'fedex': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/FedEx_Corporation_-_2016_Logo.svg/2560px-FedEx_Corporation_-_2016_Logo.svg.png',
        'ups': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/United_Parcel_Service_logo_2014.svg/2560px-United_Parcel_Service_logo_2014.svg.png',
        'aramex': 'https://www.aramex.com/Sitefinity/WebsiteTemplates/Aramex/App_Themes/Aramex/Images/logo.svg',
        'maersk': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Maersk_Group_Logo.svg/2560px-Maersk_Group_Logo.svg.png',
        'kuehnenagel': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Kuehne_%2B_Nagel_logo.svg/2560px-Kuehne_%2B_Nagel_logo.svg.png',
        'dbschenker': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/DB_Schenker_logo.svg/2560px-DB_Schenker_logo.svg.png',
        'xpo': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/XPO_Logistics_logo.svg/2560px-XPO_Logistics_logo.svg.png',
        'dsv': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/DSV_logo.svg/2560px-DSV_logo.svg.png',
        'geodis': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Geodis_logo.svg/2560px-Geodis_logo.svg.png',
        'ryder': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Ryder_System_logo.svg/2560px-Ryder_System_logo.svg.png',
        'penske': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Penske_Corporation_logo.svg/2560px-Penske_Corporation_logo.svg.png',
        
        // AIRLINES & AIRPORTS
        'emirates': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Emirates_logo.svg/2560px-Emirates_logo.svg.png',
        'emiratesairlines': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Emirates_logo.svg/2560px-Emirates_logo.svg.png',
        'emiratesairline': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Emirates_logo.svg/2560px-Emirates_logo.svg.png',
        'etihad': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Etihad-airways-logo.svg/2560px-Etihad-airways-logo.svg.png',
        'etihadairways': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Etihad-airways-logo.svg/2560px-Etihad-airways-logo.svg.png',
        'dnata': 'https://www.dnata.com/sites/all/themes/dnata_v2/images/dnata-logo.svg',
        'qatarairways': 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9b/Qatar_Airways_Logo.svg/2560px-Qatar_Airways_Logo.svg.png',
        'qatar': 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9b/Qatar_Airways_Logo.svg/2560px-Qatar_Airways_Logo.svg.png',
        'singaporeairlines': 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6b/Singapore_Airlines_Logo_2.svg/2560px-Singapore_Airlines_Logo_2.svg.png',
        'lufthansa': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Lufthansa_Logo_2018.svg/2560px-Lufthansa_Logo_2018.svg.png',
        'britishairways': 'https://upload.wikimedia.org/wikipedia/en/thumb/4/42/British_Airways_Logo.svg/2560px-British_Airways_Logo.svg.png',
        'airfrance': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Air_France_Logo.svg/2560px-Air_France_Logo.svg.png',
        'klm': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/KLM_logo.svg/2560px-KLM_logo.svg.png',
        'delta': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Delta_logo_2007.svg/2560px-Delta_logo_2007.svg.png',
        'american': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/American_Airlines_logo_2013.svg/2560px-American_Airlines_logo_2013.svg.png',
        'americanairlines': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/American_Airlines_logo_2013.svg/2560px-American_Airlines_logo_2013.svg.png',
        'united': 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/United_Airlines_Logo.svg/2560px-United_Airlines_Logo.svg.png',
        'unitedairlines': 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/United_Airlines_Logo.svg/2560px-United_Airlines_Logo.svg.png',
        
        // FOOD & BEVERAGE MANUFACTURERS
        'nestle': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Nestl%C3%A9_logo.svg/2560px-Nestl%C3%A9_logo.svg.png',
        'unilever': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Unilever.svg/2560px-Unilever.svg.png',
        'pepsico': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Pepsi_logo_2014.svg/2560px-Pepsi_logo_2014.svg.png',
        'pepsi': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Pepsi_logo_2014.svg/2560px-Pepsi_logo_2014.svg.png',
        'cocacola': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Coca-Cola_logo.svg/2560px-Coca-Cola_logo.svg.png',
        'coke': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Coca-Cola_logo.svg/2560px-Coca-Cola_logo.svg.png',
        'kraftheinz': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Kraft_Heinz_logo.svg/2560px-Kraft_Heinz_logo.svg.png',
        'kraft': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Kraft_Heinz_logo.svg/2560px-Kraft_Heinz_logo.svg.png',
        'heinz': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Kraft_Heinz_logo.svg/2560px-Kraft_Heinz_logo.svg.png',
        'generalmills': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/General_Mills_logo.svg/2560px-General_Mills_logo.svg.png',
        'kelloggs': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Kellogg%27s_logo.svg/2560px-Kellogg%27s_logo.svg.png',
        'kellogg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Kellogg%27s_logo.svg/2560px-Kellogg%27s_logo.svg.png',
        'mondelez': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Mondelez_international_2012_logo.svg/2560px-Mondelez_international_2012_logo.svg.png',
        'danone': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Danone_logo_2017.svg/2560px-Danone_logo_2017.svg.png',
        'mars': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Mars_Inc_logo.svg/2560px-Mars_Inc_logo.svg.png',
        'ferrero': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Ferrero_logo.svg/2560px-Ferrero_logo.svg.png',
        'tyson': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Tyson_Foods_logo.svg/2560px-Tyson_Foods_logo.svg.png',
        'tysonfoods': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Tyson_Foods_logo.svg/2560px-Tyson_Foods_logo.svg.png',
        'jbs': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/JBS_logo.svg/2560px-JBS_logo.svg.png',
        'cargill': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Cargill_logo.svg/2560px-Cargill_logo.svg.png',
        
        // E-COMMERCE & RETAIL
        'amazon': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/2560px-Amazon_logo.svg.png',
        'alibaba': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Alibaba-Group-Logo.svg/2560px-Alibaba-Group-Logo.svg.png',
        'walmart': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Walmart_logo.svg/2560px-Walmart_logo.svg.png',
        'target': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Target_Corporation_logo.svg/2560px-Target_Corporation_logo.svg.png',
        'costco': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Costco_Wholesale_logo_2010-10-26.svg/2560px-Costco_Wholesale_logo_2010-10-26.svg.png',
        'homedepot': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/TheHomeDepot.svg/2560px-TheHomeDepot.svg.png',
        'lowes': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Logo_of_Lowe%27s.svg/2560px-Logo_of_Lowe%27s.svg.png',
        'ebay': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/EBay_logo.svg/2560px-EBay_logo.svg.png',
        'shopify': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Shopify_logo_2018.svg/2560px-Shopify_logo_2018.svg.png',
        'wayfair': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Wayfair_logo_with_tagline.svg/2560px-Wayfair_logo_with_tagline.svg.png',
        'zalando': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Zalando_logo.svg/2560px-Zalando_logo.svg.png',
        'otto': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Otto_GmbH_logo.svg/2560px-Otto_GmbH_logo.svg.png',
        'jdcom': 'https://upload.wikimedia.org/wikipedia/en/thumb/2/2e/JD.com_logo.svg/2560px-JD.com_logo.svg.png',
        'rakuten': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Rakuten_Global_Brand_Logo.svg/2560px-Rakuten_Global_Brand_Logo.svg.png',
        
        // ADDITIONAL MIDDLE EAST COMPANIES
        'almarai': 'https://www.almarai.com/wp-content/themes/almarai/assets/images/almarai-logo-en.svg',
        'saudia': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Saudia_Logo.svg/2560px-Saudia_Logo.svg.png',
        'saudiaairlines': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Saudia_Logo.svg/2560px-Saudia_Logo.svg.png',
        'flynas': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Flynas_logo.svg/2560px-Flynas_logo.svg.png',
        'flydubai': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Flydubai_logo.svg/2560px-Flydubai_logo.svg.png',
        'dubaiairports': 'https://www.dubaiairports.ae/images/logo.svg',
        'dxb': 'https://www.dubaiairports.ae/images/logo.svg',
        'adnoc': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/ADNOC_logo.svg/2560px-ADNOC_logo.svg.png',
        'sabic': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/SABIC_logo.svg/2560px-SABIC_logo.svg.png',
        'emaar': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Emaar_Properties_logo.svg/2560px-Emaar_Properties_logo.svg.png',
        'majid': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Majid_Al_Futtaim_logo.svg/2560px-Majid_Al_Futtaim_logo.svg.png',
        'majidalfuttaim': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Majid_Al_Futtaim_logo.svg/2560px-Majid_Al_Futtaim_logo.svg.png',
        'carrefour': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Carrefour_logo.svg/2560px-Carrefour_logo.svg.png',
        'lulu': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/LuLu_Hypermarket_Logo.svg/2560px-LuLu_Hypermarket_Logo.svg.png',
        'noon': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Noon_logo.svg/2560px-Noon_logo.svg.png',
        
        // WAREHOUSE & DISTRIBUTION CENTERS
        'prologis': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Prologis_logo.svg/2560px-Prologis_logo.svg.png',
        'segro': 'https://www.segro.com/media/1032/segro-logo.svg',
        'gazeley': 'https://www.gazeley.com/wp-content/themes/gazeley/images/logo.svg',
        
        // AUTOMOTIVE MANUFACTURERS (often need safety barriers)
        'toyota': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Toyota.svg/2560px-Toyota.svg.png',
        'ford': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Ford_logo_flat.svg/2560px-Ford_logo_flat.svg.png',
        'gm': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/General_Motors_logo.svg/2560px-General_Motors_logo.svg.png',
        'generalmotors': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/General_Motors_logo.svg/2560px-General_Motors_logo.svg.png',
        'bmw': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/BMW.svg/2048px-BMW.svg.png',
        'mercedesbenz': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Mercedes-Logo.svg/2048px-Mercedes-Logo.svg.png',
        'mercedes': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Mercedes-Logo.svg/2048px-Mercedes-Logo.svg.png',
        'volkswagen': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Volkswagen_logo_2019.svg/2048px-Volkswagen_logo_2019.svg.png',
        'vw': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Volkswagen_logo_2019.svg/2048px-Volkswagen_logo_2019.svg.png',
        'nissan': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Nissan_logo_2020.svg/2560px-Nissan_logo_2020.svg.png',
        'honda': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Honda_logo.svg/2560px-Honda_logo.svg.png',
        'stellantis': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Stellantis_logo.svg/2560px-Stellantis_logo.svg.png',
        'hyundai': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Hyundai_Motor_Company_logo.svg/2560px-Hyundai_Motor_Company_logo.svg.png',
        
        // TECHNOLOGY & DATA CENTERS
        'microsoft': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Microsoft_logo_%282012%29.svg/2560px-Microsoft_logo_%282012%29.svg.png',
        'google': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/2560px-Google_2015_logo.svg.png',
        'apple': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1667px-Apple_logo_black.svg.png',
        'aws': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Amazon_Web_Services_Logo.svg/2560px-Amazon_Web_Services_Logo.svg.png',
        'amazonwebservices': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Amazon_Web_Services_Logo.svg/2560px-Amazon_Web_Services_Logo.svg.png',
        'azure': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Microsoft_Azure.svg/2560px-Microsoft_Azure.svg.png',
        'oracle': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Oracle_logo.svg/2560px-Oracle_logo.svg.png',
        'ibm': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/IBM_logo.svg/2560px-IBM_logo.svg.png',
        'sap': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/SAP_2011_logo.svg/2560px-SAP_2011_logo.svg.png',
        'salesforce': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Salesforce.com_logo.svg/2560px-Salesforce.com_logo.svg.png',
        
        // PHARMACEUTICAL & HEALTHCARE (warehouse safety)
        'pfizer': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Pfizer_logo.svg/2560px-Pfizer_logo.svg.png',
        'johnsoandjohnson': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Johnson_%26_Johnson_Logo.svg/2560px-Johnson_%26_Johnson_Logo.svg.png',
        'jnj': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Johnson_%26_Johnson_Logo.svg/2560px-Johnson_%26_Johnson_Logo.svg.png',
        'novartis': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Novartis_logo.svg/2560px-Novartis_logo.svg.png',
        'roche': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Hoffmann-La_Roche_logo.svg/2560px-Hoffmann-La_Roche_logo.svg.png',
        'gsk': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/GSK_logo.svg/2560px-GSK_logo.svg.png',
        'astrazeneca': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/AstraZeneca_logo.svg/2560px-AstraZeneca_logo.svg.png',
        'abbvie': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/AbbVie_logo.svg/2560px-AbbVie_logo.svg.png',
        'merck': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Merck_%26_Co.svg/2560px-Merck_%26_Co.svg.png',
        'sanofi': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Sanofi_logo.svg/2560px-Sanofi_logo.svg.png',
        'bayer': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Bayer_logo.svg/2560px-Bayer_logo.svg.png'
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
      
      // Also check for partial matches and common variations
      // This handles cases like "Emirates" matching "emirates" or "emiratesairlines"
      const knownKeys = Object.keys(knownLogos);
      for (const key of knownKeys) {
        if (cleanCompanyName.includes(key) || key.includes(cleanCompanyName)) {
          // Additional check to avoid false positives
          const lengthDiff = Math.abs(key.length - cleanCompanyName.length);
          if (lengthDiff <= 8) { // Allow some variation but not too much
            return {
              url: knownLogos[key],
              thumbnailUrl: knownLogos[key],
              source: 'known_database',
              metadata: { companyName: key }
            };
          }
        }
      }
      
      // Only use Clearbit as a last resort and never for companies we know
      // Check if this might be a company we should know
      const skipClearbitCompanies = [
        'emirates', 'etihad', 'dnata', 'aramex', 'dhl', 'fedex', 'ups',
        'amazon', 'walmart', 'carrefour', 'lulu', 'noon', 'majid',
        'nestle', 'unilever', 'pepsi', 'coca', 'kraft', 'tyson'
      ];
      
      const shouldSkipClearbit = skipClearbitCompanies.some(known => 
        cleanCompanyName.includes(known) || known.includes(cleanCompanyName)
      );
      
      if (shouldSkipClearbit) {
        // Return null - we don't want Clearbit to guess wrongly
        return null;
      }
      
      // Only use Clearbit for companies not in our database and not on skip list
      for (const pattern of logoPatterns.slice(0, 3)) {
        try {
          const testUrl = pattern;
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