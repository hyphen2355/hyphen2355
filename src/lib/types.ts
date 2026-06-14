export type Timeframe = "15m" | "30m" | "4h" | "1d";

export type SignalSide = "long" | "short";

export type SignalStatus = "active" | "target-hit" | "stop-hit" | "expired";

export interface CryptoPair {
  symbol: string;
  label: string;
  baseAsset: string;
  quoteAsset: string;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndicatorPoint {
  time: number;
  vwap: number;
  upperBand: number;
  lowerBand: number;
}

export interface Signal {
  id: string;
  side: SignalSide;
  status: SignalStatus;
  time: number;
  entry: number;
  target: number;
  stop: number;
  confidence: number;
  rationale: string[];
}

export interface BacktestTrade {
  id: string;
  side: SignalSide;
  entryTime: number;
  exitTime: number;
  entry: number;
  exit: number;
  stop: number;
  target: number;
  result: "win" | "loss" | "expired";
  returnPct: number;
}

export interface BacktestResult {
  trades: BacktestTrade[];
  wins: number;
  losses: number;
  expired: number;
  winRate: number;
  profitFactor: number;
  expectancyPct: number;
  averageWinPct: number;
  averageLossPct: number;
  netReturnPct: number;
  maxDrawdownPct: number;
}
