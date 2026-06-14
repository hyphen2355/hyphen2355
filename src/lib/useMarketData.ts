import { useEffect, useMemo, useState } from "react";
import { loadCandles } from "./marketData";
import type { Candle, Timeframe } from "./types";

interface MarketState {
  candles: Candle[];
  isLoading: boolean;
  error: string | null;
  isFallback: boolean;
  lastUpdated: Date | null;
}

const refreshMs: Record<Timeframe, number> = {
  "15m": 30_000,
  "30m": 45_000,
  "4h": 90_000,
  "1d": 120_000,
};

export const useMarketData = (symbol: string, timeframe: Timeframe) => {
  const [state, setState] = useState<MarketState>({
    candles: [],
    isLoading: true,
    error: null,
    isFallback: false,
    lastUpdated: null,
  });

  useEffect(() => {
    let isMounted = true;

    const refresh = async () => {
      setState((current) => ({ ...current, isLoading: current.candles.length === 0 }));

      try {
        const result = await loadCandles(symbol, timeframe);

        if (!isMounted) {
          return;
        }

        setState({
          candles: result.candles,
          isLoading: false,
          error: null,
          isFallback: result.isFallback,
          lastUpdated: new Date(),
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setState((current) => ({
          ...current,
          isLoading: false,
          error: error instanceof Error ? error.message : "Unable to load market data",
        }));
      }
    };

    void refresh();
    const interval = window.setInterval(refresh, refreshMs[timeframe]);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, [symbol, timeframe]);

  return useMemo(() => state, [state]);
};
