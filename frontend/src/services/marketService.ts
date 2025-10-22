// src/services/marketService.ts

// ============================================================================
// CONFIGURATION
// ============================================================================

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * @interface ApiMarketRecord
 * @description Defines the structure of a record from the `/commodity` API endpoint.
 * Casing matches the Python DataFrame columns.
 */
export interface ApiMarketRecord {
  State: string;
  District: string;
  Market: string;
  Commodity: string;
  Price: number;
}

/**
 * @interface MarketPrice
 * @description Defines the structure for a single price entry used by the frontend.
 */
export interface MarketPrice {
  mandi: string;
  district: string;
  price: number;
  state: string;
}

/**
 * @interface MarketData
 * @description The final data structure that components will consume.
 */
export interface MarketData {
  prices: MarketPrice[];
  timestamp: string;
  priceHistory?: { date: string; price: number }[];
}


// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generates a plausible 30-day price history array based on a given base price.
 * @param {number} basePrice - The average price to generate history around.
 * @returns {{ date: string; price: number }[]} An array of historical price data.
 */
const generatePriceHistory = (basePrice: number): { date: string; price: number }[] => {
  if (basePrice <= 0) return []; // Don't generate history for invalid prices
  const history = [];
  const today = new Date(); // As of Oct 14, 2025
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const variation = (Math.random() - 0.5) * (basePrice * 0.3); // +/- 15%
    history.push({
      date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      price: Math.round(basePrice + variation),
    });
  }
  return history;
};


/**
 * Fetches the list of all available commodity names to populate the dropdown.
 * @returns {Promise<string[]>} A promise that resolves to an array of commodity names.
 */
export const fetchAllCommodityNames = async (): Promise<string[]> => {
  const url = `${API_BASE_URL}/commodities/all`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch commodity list');
    }
    const data: string[] = await response.json();
    return data.sort(); // Sort alphabetically
  } catch (error) {
    console.error('[Market Service Error] Could not fetch commodity list:', error);
    return []; // Return an empty array on error so the UI doesn't crash
  }
};


/**
 * @param {string} commodityName - 
 * @returns {Promise<MarketData>} 
 */
export const fetchMarketPrices = async (commodityName: string): Promise<MarketData> => {
  if (!commodityName) {
    // Prevent API call if commodityName is not selected yet
    return Promise.resolve({ prices: [], timestamp: new Date().toISOString(), priceHistory: [] });
  }

  const url = `${API_BASE_URL}/commodity?name=${encodeURIComponent(commodityName)}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const apiData: ApiMarketRecord[] = await response.json();
    
    // --- DATA TRANSFORMATION ---
    const transformedPrices: MarketPrice[] = apiData.map(record => ({
      mandi: record.Market,
      district: record.District,
      price: record.Price,
      state: record.State,
    }));
    
    // Calculate an average price for the price history chart
    const avgPrice = transformedPrices.length > 0 
      ? transformedPrices.reduce((sum, item) => sum + item.price, 0) / transformedPrices.length 
      : 0;
    
    return {
      prices: transformedPrices,
      timestamp: new Date().toISOString(),
      priceHistory: generatePriceHistory(avgPrice),
    };

  } catch (error) {
    console.error(`[Market Service Error] Failed to fetch data for '${commodityName}':`, error);
    // Return a specific error state that the UI can display
    return {
      prices: [{
        mandi: "Error", district: "Could not fetch market data", price: 0,
        state: ""
      }],
      timestamp: new Date().toISOString(),
      priceHistory: [],
    };
  }
};