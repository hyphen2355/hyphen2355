import { averageVolume, calculateSlopePct, calculateVwapBands } from "./indicators";
import type { Candle, IndicatorPoint, Signal, SignalSide } from "./types";

const formatPercent = (value: number) => `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;

const makeSignal = (
  candle: Candle,
  indicator: IndicatorPoint,
  side: SignalSide,
  confidence: number,
  rationale: string[],
): Signal => {
  const entry = candle.close;
  const distanceToVwap = Math.abs(indicator.vwap - entry);
  const riskBuffer = Math.max(distanceToVwap * 0.55, entry * 0.004);
  const target = side === "long" ? indicator.vwap : indicator.vwap;
  const stop = side === "long" ? candle.low - riskBuffer : candle.high + riskBuffer;

  return {
    id: `${side}-${candle.time}`,
    side,
    status: "active",
    time: candle.time,
    entry,
    target,
    stop,
    confidence,
    rationale,
  };
};

export const generateSignals = (candles: Candle[], indicators = calculateVwapBands(candles)): Signal[] => {
  const signals: Signal[] = [];

  for (let index = 30; index < candles.length; index += 1) {
    const candle = candles[index];
    const previous = candles[index - 1];
    const indicator = indicators[index];
    const recentIndicators = indicators.slice(Math.max(0, index - 8), index + 1);
    const vwapSlope = calculateSlopePct(recentIndicators.map((item) => item.vwap));
    const avgVolume = averageVolume(candles.slice(Math.max(0, index - 20), index), 20);
    const volumeRatio = candle.volume / Math.max(avgVolume, 1);
    const range = candle.high - candle.low;
    const body = Math.abs(candle.close - candle.open);
    const wickRejection = range > 0 ? 1 - body / range : 0;
    const distancePct = ((candle.close - indicator.vwap) / indicator.vwap) * 100;

    const isFlatEnough = Math.abs(vwapSlope) < 1.2;
    const hasVolumeExhaustion = volumeRatio > 1.1;
    const hasRejection = wickRejection > 0.35;
    const wasExtendedLower = candle.low <= indicator.lowerBand;
    const wasExtendedUpper = candle.high >= indicator.upperBand;
    const bullishReclaim = candle.close > previous.close && candle.close > candle.open;
    const bearishRejection = candle.close < previous.close && candle.close < candle.open;

    if (wasExtendedLower && bullishReclaim && isFlatEnough && hasVolumeExhaustion && hasRejection) {
      signals.push(
        makeSignal(candle, indicator, "long", Math.min(96, 58 + volumeRatio * 7 + wickRejection * 20), [
          `Price stretched ${formatPercent(distancePct)} from VWAP`,
          "2σ lower-band sweep with bullish reclaim",
          `VWAP slope filter passed (${formatPercent(vwapSlope)})`,
          `Volume ${volumeRatio.toFixed(1)}x recent average`,
        ]),
      );
    }

    if (wasExtendedUpper && bearishRejection && isFlatEnough && hasVolumeExhaustion && hasRejection) {
      signals.push(
        makeSignal(candle, indicator, "short", Math.min(96, 58 + volumeRatio * 7 + wickRejection * 20), [
          `Price stretched ${formatPercent(distancePct)} from VWAP`,
          "2σ upper-band sweep with bearish rejection",
          `VWAP slope filter passed (${formatPercent(vwapSlope)})`,
          `Volume ${volumeRatio.toFixed(1)}x recent average`,
        ]),
      );
    }
  }

  return signals;
};

export const latestSignal = (signals: Signal[]) => signals.at(-1);
