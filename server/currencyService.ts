import { db } from "./db";
import { currencyRates } from "../shared/schema";
import { eq, and } from "drizzle-orm";

interface ExchangeRateResponse {
  rates: {
    [currency: string]: number;
  };
}

export class CurrencyService {
  private static readonly XE_API_URL = 'https://api.xe.com/v1/convert_from.json';
  private static readonly FALLBACK_API_URL = 'https://api.exchangerate-api.com/v4/latest/AED';
  
  // Fallback rates in case API is unavailable (approximate rates)
  private static readonly FALLBACK_RATES = {
    'AED': 1,
    'SAR': 1.02, // 1 AED ≈ 1.02 SAR
    'GBP': 0.21, // 1 AED ≈ 0.21 GBP
    'USD': 0.27, // 1 AED ≈ 0.27 USD
    'EUR': 0.25  // 1 AED ≈ 0.25 EUR
  };

  async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number> {
    if (fromCurrency === toCurrency) return 1;

    try {
      // Skip database caching for now and use live rates or fallback directly
      const rate = await this.fetchLiveRate(fromCurrency, toCurrency);
      return rate;
    } catch (error) {
      console.error('Error fetching exchange rate:', error);
      return this.getFallbackRate(fromCurrency, toCurrency);
    }
  }

  private async fetchLiveRate(fromCurrency: string, toCurrency: string): Promise<number> {
    try {
      // Try primary API (free tier from exchangerate-api.com)
      const response = await fetch(`${CurrencyService.FALLBACK_API_URL}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ExchangeRateResponse = await response.json();
      
      if (data.rates && data.rates[toCurrency]) {
        return data.rates[toCurrency];
      }
      
      throw new Error(`Rate not found for ${toCurrency}`);
    } catch (error) {
      console.error('Primary API failed, using fallback rates:', error);
      return this.getFallbackRate(fromCurrency, toCurrency);
    }
  }

  private getFallbackRate(fromCurrency: string, toCurrency: string): number {
    const fromRate = CurrencyService.FALLBACK_RATES[fromCurrency as keyof typeof CurrencyService.FALLBACK_RATES];
    const toRate = CurrencyService.FALLBACK_RATES[toCurrency as keyof typeof CurrencyService.FALLBACK_RATES];
    
    if (!fromRate || !toRate) {
      console.warn(`Fallback rate not available for ${fromCurrency} to ${toCurrency}, using 1`);
      return 1;
    }
    
    return toRate / fromRate;
  }

  private async cacheRate(fromCurrency: string, toCurrency: string, rate: number): Promise<void> {
    // Temporarily disabled database caching due to connection issues
    // TODO: Re-enable once database connection is stable
    try {
      console.log(`Would cache rate ${fromCurrency}/${toCurrency}: ${rate}`);
    } catch (error) {
      console.error('Error caching exchange rate:', error);
    }
  }

  async getAllRatesFromAED(): Promise<Record<string, number>> {
    const currencies = ['SAR', 'GBP', 'USD', 'EUR'];
    const rates: Record<string, number> = { 'AED': 1 };
    
    try {
      for (const currency of currencies) {
        rates[currency] = await this.getExchangeRate('AED', currency);
      }
      
      return rates;
    } catch (error) {
      console.error('Error getting all rates, using fallback rates:', error);
      // Return complete fallback rates
      return {
        'AED': 1,
        'SAR': 1.02,
        'GBP': 0.21,
        'USD': 0.27,
        'EUR': 0.25
      };
    }
  }
}