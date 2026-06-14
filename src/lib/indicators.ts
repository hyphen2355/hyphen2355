import type { Candle, IndicatorPoint } from "./types";

const typicalPrice = (candle: Candle) => (candle.high + candle.low + candle.close) / 3;

export const calculateVwapBands = (candles: Candle[], bandMultiplier = 2): IndicatorPoint[] => {
  let cumulativePriceVolume = 0;
  let cumulativeVolume = 0;
  const typicalPrices: number[] = [];

  return candles.map((candle) => {
    const price = typicalPrice(candle);
    cumulativePriceVolume += price * candle.volume;
    cumulativeVolume += candle.volume;
    typicalPrices.push(price);

    const vwap = cumulativePriceVolume / Math.max(cumulativeVolume, 1);
    const variance =
      typicalPrices.reduce((sum, value) => sum + Math.pow(value - vwap, 2), 0) / Math.max(typicalPrices.length, 1);
    const deviation = Math.sqrt(variance);

    return {
      time: candle.time,
      vwap,
      upperBand: vwap + deviation * bandMultiplier,
      lowerBand: vwap - deviation * bandMultiplier,
    };
  });
};

export const averageVolume = (candles: Candle[], lookback = 20) => {
  const window = candles.slice(-lookback);
  return window.reduce((sum, candle) => sum + candle.volume, 0) / Math.max(window.length, 1);
};

export const calculateSlopePct = (values: number[]) => {
  if (values.length < 2) {
    return 0;
  }

  const first = values[0];
  const last = values[values.length - 1];

  return ((last - first) / first) * 100;
};
