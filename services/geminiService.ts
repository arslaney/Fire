import { GoogleGenAI } from "@google/genai";
import { CoverageItem, PolicyParams, CalculationResult, CurrencyRates } from "../types";

export const analyzeRisk = async (
  coverages: CoverageItem[],
  params: PolicyParams,
  results: CalculationResult,
  rates: CurrencyRates
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please configure the environment variable.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are a senior insurance underwriter and risk analyst. Analyze the following commercial insurance capacity data.
    
    Financial Context:
    - Policy Currency: ${params.currency}
    - USD Rate: ${rates.usd}
    - EUR Rate: ${rates.eur}
    - Parity: ${rates.parity}
    
    Policy Details:
    - Duration: ${results.dayCount} days (${params.startDate} to ${params.endDate})
    - Inflation Loading: ${params.inflationRate}%
    - New Investment Loading: ${params.newInvestmentRate}%
    
    Key Figures (${params.currency}):
    - Property Damage (PD) Total: ${results.pdTotal.toLocaleString()}
    - Business Interruption (BI) Total: ${results.biTotal.toLocaleString()}
    - Grand Total Sum Insured: ${results.grandTotalInputCurrency.toLocaleString()} ${params.currency}
    
    Capacity Analysis (EUR):
    - Total Exposure: ${results.grandTotalEUR.toLocaleString()} EUR
    - Retention (Saklama): ${results.retentionEUR.toLocaleString()} EUR
    - Excedent (Devir): ${results.excedentEUR.toLocaleString()} EUR
    - Effective Capacity: ${results.effectiveCapacityEur.toLocaleString()} EUR
    
    Please provide a concise risk assessment report in HTML format (use <h4>, <p>, <ul>, <li> tags only, no markdown blocks).
    Focus on:
    1. The balance of the portfolio (Heavy on Stock vs Building?).
    2. The adequacy of the retention limit relative to the total exposure.
    3. Any specific risks based on the categories present (e.g., high machinery values, business interruption exposure).
    4. Recommendations for reinsurance strategy.
    
    Keep the tone professional and analytical. Output only the HTML content.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Disable thinking for faster response on simple analysis
      }
    });
    
    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    throw new Error("Failed to generate risk analysis.");
  }
};