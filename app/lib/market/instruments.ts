import type {
  AssetClass,
  Currency,
  Instrument,
  MarketId,
} from '@/app/lib/definitions';
import { getMarket } from '@/app/lib/market/markets';

// Listings by market. Names and tickers are real for familiarity; every price is
// simulated. Non-US tickers carry their exchange suffix (2222.SR, 7203.T), as most data
// vendors do, so numeric tickers from different markets can never clash.
//
// Row: [symbol, name, exchange, sector (category for ETFs), base price, volatility, drift?]
// Base prices are in the market's quote currency (pence for London, yen for Tokyo).
type Row = [string, string, string, string, number, number, number?];

const DEFAULT_DRIFT = 0.08;

const listings = (
  market: MarketId,
  assetClass: AssetClass,
  rows: Row[],
): Instrument[] =>
  rows.map(
    ([symbol, name, exchange, sector, basePrice, volatility, drift]) => ({
      symbol,
      name,
      exchange,
      sector,
      assetClass,
      market,
      currency: getMarket(market).currency,
      basePrice,
      volatility,
      drift: drift ?? DEFAULT_DRIFT,
    }),
  );

// prettier-ignore
const US_STOCKS: Row[] = [
  // The original twenty, kept first: they lead the ticker and the default views.
  ['AAPL', 'Apple Inc.', 'NASDAQ', 'Technology', 231.4, 0.25],
  ['MSFT', 'Microsoft Corp.', 'NASDAQ', 'Technology', 438.9, 0.22],
  ['NVDA', 'NVIDIA Corp.', 'NASDAQ', 'Technology', 142.2, 0.5, 0.2],
  ['GOOGL', 'Alphabet Inc.', 'NASDAQ', 'Communication', 176.3, 0.28],
  ['AMZN', 'Amazon.com, Inc.', 'NASDAQ', 'Consumer discretionary', 197.6, 0.3],
  ['META', 'Meta Platforms, Inc.', 'NASDAQ', 'Communication', 589.3, 0.35, 0.12],
  ['TSLA', 'Tesla, Inc.', 'NASDAQ', 'Consumer discretionary', 251.1, 0.6, 0.05],
  ['AMD', 'Advanced Micro Devices', 'NASDAQ', 'Technology', 124.9, 0.5],
  ['NFLX', 'Netflix, Inc.', 'NASDAQ', 'Communication', 905.7, 0.38, 0.1],
  ['ADBE', 'Adobe Inc.', 'NASDAQ', 'Technology', 512.3, 0.3, 0.03],
  ['COST', 'Costco Wholesale', 'NASDAQ', 'Consumer staples', 948.1, 0.18, 0.1],
  ['JPM', 'JPMorgan Chase & Co.', 'NYSE', 'Financials', 242.1, 0.2],
  ['V', 'Visa Inc.', 'NYSE', 'Financials', 312.5, 0.18],
  ['UNH', 'UnitedHealth Group', 'NYSE', 'Healthcare', 521.8, 0.22, 0.04],
  ['LLY', 'Eli Lilly and Co.', 'NYSE', 'Healthcare', 788.4, 0.3, 0.15],
  ['XOM', 'Exxon Mobil Corp.', 'NYSE', 'Energy', 118.6, 0.22, 0.03],
  ['WMT', 'Walmart Inc.', 'NYSE', 'Consumer staples', 91.3, 0.17],
  ['KO', 'The Coca-Cola Co.', 'NYSE', 'Consumer staples', 63.2, 0.14, 0.04],
  ['DIS', 'The Walt Disney Co.', 'NYSE', 'Communication', 112.4, 0.25, 0.02],
  ['NKE', 'Nike, Inc.', 'NYSE', 'Consumer discretionary', 76.4, 0.3, -0.02],
  // Technology
  ['AVGO', 'Broadcom Inc.', 'NASDAQ', 'Technology', 228.5, 0.42, 0.15],
  ['ORCL', 'Oracle Corp.', 'NYSE', 'Technology', 176.2, 0.3, 0.1],
  ['CRM', 'Salesforce, Inc.', 'NYSE', 'Technology', 331.8, 0.3],
  ['CSCO', 'Cisco Systems, Inc.', 'NASDAQ', 'Technology', 58.4, 0.2, 0.04],
  ['INTC', 'Intel Corp.', 'NASDAQ', 'Technology', 21.3, 0.42, -0.04],
  ['QCOM', 'Qualcomm Inc.', 'NASDAQ', 'Technology', 158.9, 0.32],
  ['TXN', 'Texas Instruments', 'NASDAQ', 'Technology', 194.6, 0.25, 0.04],
  ['IBM', 'IBM', 'NYSE', 'Technology', 226.7, 0.22, 0.06],
  ['NOW', 'ServiceNow, Inc.', 'NYSE', 'Technology', 1012.4, 0.32, 0.1],
  ['INTU', 'Intuit Inc.', 'NASDAQ', 'Technology', 638.2, 0.28],
  ['AMAT', 'Applied Materials', 'NASDAQ', 'Technology', 174.5, 0.38],
  ['MU', 'Micron Technology', 'NASDAQ', 'Technology', 101.7, 0.45],
  ['ADI', 'Analog Devices', 'NASDAQ', 'Technology', 219.3, 0.26],
  ['PANW', 'Palo Alto Networks', 'NASDAQ', 'Technology', 184.6, 0.34, 0.1],
  ['PLTR', 'Palantir Technologies', 'NASDAQ', 'Technology', 71.2, 0.55, 0.15],
  // Communication
  ['T', 'AT&T Inc.', 'NYSE', 'Communication', 22.4, 0.18, 0.03],
  ['VZ', 'Verizon Communications', 'NYSE', 'Communication', 41.2, 0.17, 0.02],
  ['TMUS', 'T-Mobile US, Inc.', 'NASDAQ', 'Communication', 231.5, 0.2],
  ['CMCSA', 'Comcast Corp.', 'NASDAQ', 'Communication', 38.9, 0.24, 0.02],
  ['EA', 'Electronic Arts', 'NASDAQ', 'Communication', 149.8, 0.24],
  // Consumer discretionary
  ['HD', 'The Home Depot', 'NYSE', 'Consumer discretionary', 402.1, 0.22],
  ['MCD', "McDonald's Corp.", 'NYSE', 'Consumer discretionary', 294.7, 0.16, 0.05],
  ['SBUX', 'Starbucks Corp.', 'NASDAQ', 'Consumer discretionary', 95.3, 0.28, 0.02],
  ['LOW', "Lowe's Companies", 'NYSE', 'Consumer discretionary', 259.4, 0.24],
  ['BKNG', 'Booking Holdings', 'NASDAQ', 'Consumer discretionary', 4890.5, 0.28, 0.1],
  ['TJX', 'The TJX Companies', 'NYSE', 'Consumer discretionary', 121.6, 0.18],
  ['ABNB', 'Airbnb, Inc.', 'NASDAQ', 'Consumer discretionary', 134.2, 0.38],
  ['GM', 'General Motors', 'NYSE', 'Consumer discretionary', 52.3, 0.32, 0.04],
  ['F', 'Ford Motor Co.', 'NYSE', 'Consumer discretionary', 10.9, 0.34, 0],
  ['CMG', 'Chipotle Mexican Grill', 'NYSE', 'Consumer discretionary', 58.1, 0.3],
  // Consumer staples
  ['PG', 'Procter & Gamble', 'NYSE', 'Consumer staples', 169.8, 0.15, 0.05],
  ['PEP', 'PepsiCo, Inc.', 'NASDAQ', 'Consumer staples', 154.6, 0.16, 0.02],
  ['MDLZ', 'Mondelez International', 'NASDAQ', 'Consumer staples', 62.4, 0.18, 0.03],
  ['CL', 'Colgate-Palmolive', 'NYSE', 'Consumer staples', 91.7, 0.16, 0.04],
  ['MO', 'Altria Group', 'NYSE', 'Consumer staples', 55.2, 0.18, 0.04],
  ['PM', 'Philip Morris International', 'NYSE', 'Consumer staples', 124.8, 0.2],
  ['GIS', 'General Mills', 'NYSE', 'Consumer staples', 63.1, 0.17, 0],
  ['TGT', 'Target Corp.', 'NYSE', 'Consumer staples', 134.5, 0.3, 0.02],
  ['KR', 'The Kroger Co.', 'NYSE', 'Consumer staples', 61.9, 0.2, 0.05],
  // Energy
  ['CVX', 'Chevron Corp.', 'NYSE', 'Energy', 154.3, 0.22, 0.03],
  ['COP', 'ConocoPhillips', 'NYSE', 'Energy', 104.8, 0.27, 0.03],
  ['SLB', 'Schlumberger', 'NYSE', 'Energy', 40.6, 0.32, 0.02],
  ['EOG', 'EOG Resources', 'NYSE', 'Energy', 125.2, 0.27, 0.03],
  ['OXY', 'Occidental Petroleum', 'NYSE', 'Energy', 49.7, 0.32, 0.02],
  ['PSX', 'Phillips 66', 'NYSE', 'Energy', 126.4, 0.28, 0.03],
  ['MPC', 'Marathon Petroleum', 'NYSE', 'Energy', 150.9, 0.3, 0.03],
  // Financials
  ['BAC', 'Bank of America', 'NYSE', 'Financials', 45.1, 0.24],
  ['WFC', 'Wells Fargo & Co.', 'NYSE', 'Financials', 72.3, 0.25],
  ['GS', 'The Goldman Sachs Group', 'NYSE', 'Financials', 588.4, 0.26, 0.1],
  ['MS', 'Morgan Stanley', 'NYSE', 'Financials', 129.6, 0.25],
  ['C', 'Citigroup Inc.', 'NYSE', 'Financials', 70.2, 0.28],
  ['BLK', 'BlackRock, Inc.', 'NYSE', 'Financials', 1004.5, 0.22],
  ['SCHW', 'Charles Schwab Corp.', 'NYSE', 'Financials', 78.4, 0.28],
  ['AXP', 'American Express', 'NYSE', 'Financials', 291.3, 0.24, 0.1],
  ['MA', 'Mastercard Inc.', 'NYSE', 'Financials', 521.7, 0.19],
  ['PYPL', 'PayPal Holdings', 'NASDAQ', 'Financials', 84.6, 0.36, 0.02],
  ['SPGI', 'S&P Global Inc.', 'NYSE', 'Financials', 508.9, 0.19],
  ['CB', 'Chubb Ltd.', 'NYSE', 'Financials', 279.4, 0.18],
  // Healthcare
  ['JNJ', 'Johnson & Johnson', 'NYSE', 'Healthcare', 155.2, 0.15, 0.03],
  ['PFE', 'Pfizer Inc.', 'NYSE', 'Healthcare', 25.8, 0.24, -0.02],
  ['MRK', 'Merck & Co.', 'NYSE', 'Healthcare', 99.6, 0.22, 0.02],
  ['ABBV', 'AbbVie Inc.', 'NYSE', 'Healthcare', 179.4, 0.22],
  ['TMO', 'Thermo Fisher Scientific', 'NYSE', 'Healthcare', 538.2, 0.22, 0.05],
  ['ABT', 'Abbott Laboratories', 'NYSE', 'Healthcare', 115.6, 0.18],
  ['DHR', 'Danaher Corp.', 'NYSE', 'Healthcare', 238.7, 0.22, 0.04],
  ['AMGN', 'Amgen Inc.', 'NASDAQ', 'Healthcare', 289.5, 0.22, 0.04],
  ['GILD', 'Gilead Sciences', 'NASDAQ', 'Healthcare', 91.8, 0.22],
  ['ISRG', 'Intuitive Surgical', 'NASDAQ', 'Healthcare', 521.3, 0.28, 0.12],
  ['CVS', 'CVS Health Corp.', 'NYSE', 'Healthcare', 59.7, 0.3, 0],
  ['BMY', 'Bristol-Myers Squibb', 'NYSE', 'Healthcare', 56.8, 0.22, 0],
  // Industrials
  ['BA', 'The Boeing Co.', 'NYSE', 'Industrials', 168.9, 0.34, 0.02],
  ['CAT', 'Caterpillar Inc.', 'NYSE', 'Industrials', 379.6, 0.26],
  ['GE', 'GE Aerospace', 'NYSE', 'Industrials', 176.4, 0.28, 0.12],
  ['HON', 'Honeywell International', 'NASDAQ', 'Industrials', 219.8, 0.2, 0.04],
  ['UPS', 'United Parcel Service', 'NYSE', 'Industrials', 129.4, 0.25, -0.02],
  ['RTX', 'RTX Corp.', 'NYSE', 'Industrials', 119.7, 0.2],
  ['LMT', 'Lockheed Martin', 'NYSE', 'Industrials', 521.6, 0.18, 0.05],
  ['DE', 'Deere & Co.', 'NYSE', 'Industrials', 418.3, 0.24],
  ['UNP', 'Union Pacific', 'NYSE', 'Industrials', 238.9, 0.2, 0.05],
  ['UBER', 'Uber Technologies', 'NYSE', 'Industrials', 70.4, 0.4, 0.12],
  ['FDX', 'FedEx Corp.', 'NYSE', 'Industrials', 281.2, 0.3, 0.04],
  // Materials
  ['LIN', 'Linde plc', 'NASDAQ', 'Materials', 459.7, 0.18],
  ['SHW', 'Sherwin-Williams', 'NYSE', 'Materials', 361.4, 0.22],
  ['FCX', 'Freeport-McMoRan', 'NYSE', 'Materials', 44.2, 0.38, 0.04],
  ['NEM', 'Newmont Corp.', 'NYSE', 'Materials', 42.1, 0.34, 0.06],
  ['DOW', 'Dow Inc.', 'NYSE', 'Materials', 40.3, 0.28, -0.03],
  ['ECL', 'Ecolab Inc.', 'NYSE', 'Materials', 244.8, 0.19],
  // Real estate
  ['PLD', 'Prologis, Inc.', 'NYSE', 'Real estate', 112.3, 0.24, 0.04],
  ['AMT', 'American Tower', 'NYSE', 'Real estate', 209.6, 0.24, 0.03],
  ['EQIX', 'Equinix, Inc.', 'NASDAQ', 'Real estate', 902.4, 0.24],
  ['O', 'Realty Income', 'NYSE', 'Real estate', 56.9, 0.17, 0.02],
  ['SPG', 'Simon Property Group', 'NYSE', 'Real estate', 171.2, 0.22, 0.05],
  ['PSA', 'Public Storage', 'NYSE', 'Real estate', 301.5, 0.2, 0.03],
  // Utilities
  ['NEE', 'NextEra Energy', 'NYSE', 'Utilities', 74.8, 0.22, 0.05],
  ['DUK', 'Duke Energy', 'NYSE', 'Utilities', 114.6, 0.16, 0.04],
  ['SO', 'The Southern Co.', 'NYSE', 'Utilities', 88.2, 0.16, 0.05],
  ['AEP', 'American Electric Power', 'NASDAQ', 'Utilities', 98.4, 0.17, 0.04],
  ['EXC', 'Exelon Corp.', 'NASDAQ', 'Utilities', 39.1, 0.18, 0.04],
];

// prettier-ignore
const US_ETFS: Row[] = [
  ['SPY', 'SPDR S&P 500 ETF Trust', 'NYSE Arca', 'Large cap', 591.2, 0.15],
  ['VOO', 'Vanguard S&P 500 ETF', 'NYSE Arca', 'Large cap', 543.7, 0.15],
  ['QQQ', 'Invesco QQQ Trust', 'NASDAQ', 'Growth', 509.8, 0.2, 0.1],
  ['VTI', 'Vanguard Total Stock Market ETF', 'NYSE Arca', 'Broad market', 290.4, 0.16],
  ['IWM', 'iShares Russell 2000 ETF', 'NYSE Arca', 'Small cap', 221.6, 0.22, 0.05],
  ['SCHD', 'Schwab U.S. Dividend Equity ETF', 'NYSE Arca', 'Dividends', 27.9, 0.14, 0.05],
  ['VXUS', 'Vanguard Total International Stock ETF', 'NASDAQ', 'International', 62.8, 0.15, 0.04],
  ['EEM', 'iShares MSCI Emerging Markets ETF', 'NYSE Arca', 'Emerging markets', 44.1, 0.2, 0.03],
  ['BND', 'Vanguard Total Bond Market ETF', 'NASDAQ', 'Bonds', 72.4, 0.06, 0.01],
  ['TLT', 'iShares 20+ Year Treasury Bond ETF', 'NASDAQ', 'Bonds', 90.3, 0.14, 0],
  ['GLD', 'SPDR Gold Shares', 'NYSE Arca', 'Commodities', 241.5, 0.14, 0.06],
  ['VNQ', 'Vanguard Real Estate ETF', 'NYSE Arca', 'Real estate', 89.7, 0.2, 0.03],
];

// prettier-ignore
const UAE_STOCKS: Row[] = [
  ['EMAAR.AE', 'Emaar Properties', 'DFM', 'Real estate', 14.5, 0.28, 0.1],
  ['FAB.AE', 'First Abu Dhabi Bank', 'ADX', 'Financials', 14.2, 0.2, 0.04],
  ['EMIRATESNBD.AE', 'Emirates NBD', 'DFM', 'Financials', 22.1, 0.24, 0.08],
  ['ALDAR.AE', 'Aldar Properties', 'ADX', 'Real estate', 8.1, 0.27, 0.1],
  ['EAND.AE', 'e& (Emirates Telecommunications)', 'ADX', 'Communication', 17.4, 0.18, 0.03],
  ['IHC.AE', 'International Holding Company', 'ADX', 'Industrials', 405.2, 0.15, 0.02],
  ['ADCB.AE', 'Abu Dhabi Commercial Bank', 'ADX', 'Financials', 10.3, 0.24, 0.06],
  ['DIB.AE', 'Dubai Islamic Bank', 'DFM', 'Financials', 7.4, 0.22, 0.06],
  ['DEWA.AE', 'Dubai Electricity and Water Authority', 'DFM', 'Utilities', 2.71, 0.16, 0.03],
  ['ADNOCGAS.AE', 'ADNOC Gas', 'ADX', 'Energy', 3.42, 0.2, 0.05],
  ['ADNOCDIST.AE', 'ADNOC Distribution', 'ADX', 'Energy', 3.61, 0.18, 0.03],
  ['ADNOCDRILL.AE', 'ADNOC Drilling', 'ADX', 'Energy', 5.38, 0.24, 0.08],
  ['TAQA.AE', 'Abu Dhabi National Energy Co. (TAQA)', 'ADX', 'Utilities', 2.92, 0.2, 0.02],
  ['SALIK.AE', 'Salik', 'DFM', 'Industrials', 5.52, 0.22, 0.08],
  ['PARKIN.AE', 'Parkin', 'DFM', 'Industrials', 5.61, 0.25, 0.08],
  ['AIRARABIA.AE', 'Air Arabia', 'DFM', 'Industrials', 3.18, 0.24, 0.05],
  ['DU.AE', 'Emirates Integrated Telecommunications (du)', 'DFM', 'Communication', 7.82, 0.2, 0.04],
  ['EMAARDEV.AE', 'Emaar Development', 'DFM', 'Real estate', 13.1, 0.3, 0.1],
  ['TECOM.AE', 'TECOM Group', 'DFM', 'Real estate', 3.12, 0.22, 0.05],
  ['ALPHADHABI.AE', 'Alpha Dhabi Holding', 'ADX', 'Industrials', 11.2, 0.26, 0],
];

// prettier-ignore
const SAUDI_STOCKS: Row[] = [
  ['2222.SR', 'Saudi Aramco', 'Tadawul', 'Energy', 27.4, 0.16, 0.02],
  ['1120.SR', 'Al Rajhi Bank', 'Tadawul', 'Financials', 94.6, 0.2, 0.06],
  ['1180.SR', 'Saudi National Bank', 'Tadawul', 'Financials', 35.2, 0.22, 0.04],
  ['2010.SR', 'SABIC', 'Tadawul', 'Materials', 64.8, 0.22, -0.02],
  ['7010.SR', 'stc (Saudi Telecom)', 'Tadawul', 'Communication', 40.3, 0.18, 0.04],
  ['1211.SR', "Ma'aden", 'Tadawul', 'Materials', 49.7, 0.28, 0.06],
  ['2082.SR', 'ACWA Power', 'Tadawul', 'Utilities', 381.4, 0.34, 0.1],
  ['1010.SR', 'Riyad Bank', 'Tadawul', 'Financials', 27.9, 0.2, 0.04],
  ['2280.SR', 'Almarai', 'Tadawul', 'Consumer staples', 55.3, 0.18, 0.03],
  ['5110.SR', 'Saudi Electricity', 'Tadawul', 'Utilities', 16.9, 0.18, 0],
  ['4013.SR', 'Dr. Sulaiman Al Habib Medical Services', 'Tadawul', 'Healthcare', 284.5, 0.22, 0.08],
  ['4190.SR', 'Jarir Marketing', 'Tadawul', 'Consumer discretionary', 13.2, 0.2, 0.02],
];

// prettier-ignore
const INDIA_STOCKS: Row[] = [
  ['RELIANCE.NS', 'Reliance Industries', 'NSE', 'Energy', 1291.5, 0.24, 0.08],
  ['TCS.NS', 'Tata Consultancy Services', 'NSE', 'Technology', 3902.4, 0.22, 0.05],
  ['HDFCBANK.NS', 'HDFC Bank', 'NSE', 'Financials', 1748.6, 0.2, 0.08],
  ['INFY.NS', 'Infosys', 'NSE', 'Technology', 1852.3, 0.26, 0.05],
  ['ICICIBANK.NS', 'ICICI Bank', 'NSE', 'Financials', 1302.7, 0.22, 0.1],
  ['BHARTIARTL.NS', 'Bharti Airtel', 'NSE', 'Communication', 1598.4, 0.22, 0.12],
  ['SBIN.NS', 'State Bank of India', 'NSE', 'Financials', 819.6, 0.26, 0.08],
  ['HINDUNILVR.NS', 'Hindustan Unilever', 'NSE', 'Consumer staples', 2398.1, 0.18, 0.03],
  ['ITC.NS', 'ITC Ltd.', 'NSE', 'Consumer staples', 471.3, 0.18, 0.05],
  ['LT.NS', 'Larsen & Toubro', 'NSE', 'Industrials', 3598.7, 0.24, 0.1],
  ['SUNPHARMA.NS', 'Sun Pharmaceutical Industries', 'NSE', 'Healthcare', 1801.2, 0.22, 0.1],
  ['MARUTI.NS', 'Maruti Suzuki India', 'NSE', 'Consumer discretionary', 11504.5, 0.24, 0.08],
  ['TITAN.NS', 'Titan Company', 'NSE', 'Consumer discretionary', 3402.8, 0.26, 0.08],
  ['ASIANPAINT.NS', 'Asian Paints', 'NSE', 'Materials', 2401.6, 0.22, 0],
];

// prettier-ignore
const UK_STOCKS: Row[] = [
  ['SHEL.L', 'Shell plc', 'LSE', 'Energy', 2604.5, 0.22, 0.03],
  ['AZN.L', 'AstraZeneca', 'LSE', 'Healthcare', 11024.0, 0.22, 0.06],
  ['HSBA.L', 'HSBC Holdings', 'LSE', 'Financials', 851.2, 0.2, 0.08],
  ['ULVR.L', 'Unilever', 'LSE', 'Consumer staples', 4598.5, 0.16, 0.04],
  ['BP.L', 'BP plc', 'LSE', 'Energy', 401.3, 0.26, 0],
  ['GSK.L', 'GSK plc', 'LSE', 'Healthcare', 1452.6, 0.2, 0.02],
  ['RIO.L', 'Rio Tinto', 'LSE', 'Materials', 4804.0, 0.26, 0.02],
  ['BARC.L', 'Barclays', 'LSE', 'Financials', 261.4, 0.28, 0.1],
  ['LLOY.L', 'Lloyds Banking Group', 'LSE', 'Financials', 55.12, 0.24, 0.08],
  ['VOD.L', 'Vodafone Group', 'LSE', 'Communication', 72.36, 0.24, -0.02],
  ['DGE.L', 'Diageo', 'LSE', 'Consumer staples', 2297.5, 0.22, -0.02],
  ['REL.L', 'RELX', 'LSE', 'Industrials', 3702.0, 0.18, 0.08],
  ['BATS.L', 'British American Tobacco', 'LSE', 'Consumer staples', 2998.5, 0.2, 0.04],
  ['TSCO.L', 'Tesco', 'LSE', 'Consumer staples', 361.8, 0.18, 0.06],
  ['RR.L', 'Rolls-Royce Holdings', 'LSE', 'Industrials', 601.4, 0.34, 0.15],
  ['LSEG.L', 'London Stock Exchange Group', 'LSE', 'Financials', 10498.0, 0.2, 0.06],
  ['NG.L', 'National Grid', 'LSE', 'Utilities', 998.6, 0.16, 0.03],
];

// prettier-ignore
const JAPAN_STOCKS: Row[] = [
  ['7203.T', 'Toyota Motor', 'TSE', 'Consumer discretionary', 2801.5, 0.24, 0.04],
  ['6758.T', 'Sony Group', 'TSE', 'Consumer discretionary', 3302.0, 0.28, 0.1],
  ['8306.T', 'Mitsubishi UFJ Financial Group', 'TSE', 'Financials', 1798.5, 0.26, 0.1],
  ['6861.T', 'Keyence', 'TSE', 'Technology', 62040.0, 0.26, 0.04],
  ['9984.T', 'SoftBank Group', 'TSE', 'Communication', 9012.0, 0.42, 0.1],
  ['9983.T', 'Fast Retailing', 'TSE', 'Consumer discretionary', 48120.0, 0.26, 0.08],
  ['6501.T', 'Hitachi', 'TSE', 'Industrials', 3798.0, 0.3, 0.12],
  ['8035.T', 'Tokyo Electron', 'TSE', 'Technology', 24015.0, 0.4, 0.08],
  ['7974.T', 'Nintendo', 'TSE', 'Communication', 9502.0, 0.3, 0.1],
  ['4063.T', 'Shin-Etsu Chemical', 'TSE', 'Materials', 5498.0, 0.26, 0.02],
  ['9432.T', 'NTT', 'TSE', 'Communication', 150.3, 0.18, 0],
  ['7267.T', 'Honda Motor', 'TSE', 'Consumer discretionary', 1501.5, 0.24, 0.02],
  ['4502.T', 'Takeda Pharmaceutical', 'TSE', 'Healthcare', 4198.0, 0.2, 0],
  ['8058.T', 'Mitsubishi Corp.', 'TSE', 'Industrials', 2702.5, 0.26, 0.06],
];

export const instruments: readonly Instrument[] = [
  ...listings('us', 'stock', US_STOCKS),
  ...listings('us', 'etf', US_ETFS),
  ...listings('ae', 'stock', UAE_STOCKS),
  ...listings('sa', 'stock', SAUDI_STOCKS),
  ...listings('in', 'stock', INDIA_STOCKS),
  ...listings('gb', 'stock', UK_STOCKS),
  ...listings('jp', 'stock', JAPAN_STOCKS),
];

const bySymbol = new Map(instruments.map((i) => [i.symbol, i]));

export const getInstrument = (symbol: string) =>
  bySymbol.get(symbol.toUpperCase());

export const isKnownSymbol = (symbol: string) =>
  bySymbol.has(symbol.toUpperCase());

/** Quote currency for a symbol; USD for unknown symbols (they never reach the UI). */
export const currencyOf = (symbol: string): Currency =>
  getInstrument(symbol)?.currency ?? 'USD';

export const instrumentsIn = (market: MarketId) =>
  instruments.filter((instrument) => instrument.market === market);
