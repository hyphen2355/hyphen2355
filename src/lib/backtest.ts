import { calculateVwapBands } from "./indicators";
import { generateSignals } from "./signals";
import type { BacktestResult, BacktestTrade, Candle, Signal } from "./types";

const maxBarsToHold = 18;

const getReturnPct = (signal: Signal, exit: number) => {
  const rawReturn = signal.side === "long" ? (exit - signal.entry) / signal.entry : (signal.entry - exit) / signal.entry;
  return rawReturn * 100;
};

const simulateTrade = (signal: Signal, candles: Candle[]): BacktestTrade | undefined => {
  const startIndex = candles.findIndex((candle) => candle.time === signal.time);

  if (startIndex < 0 || startIndex >= candles.length - 1) {
    return undefined;
  }

  const horizon = candles.slice(startIndex + 1, startIndex + 1 + maxBarsToHold);
  let exitCandle = horizon.at(-1);
  let exit = exitCandle?.close ?? signal.entry;
  let result: BacktestTrade["result"] = "expired";

  for (const candle of horizon) {
    if (signal.side === "long") {
      if (candle.low <= signal.stop) {
        exitCandle = candle;
        exit = signal.stop;
        result = "loss";
        break;
      }

      if (candle.high >= signal.target) {
        exitCandle = candle;
        exit = signal.target;
        result = "win";
        break;
      }
    } else {
      if (candle.high >= signal.stop) {
        exitCandle = candle;
        exit = signal.stop;
        result = "loss";
        break;
      }

      if (candle.low <= signal.target) {
        exitCandle = candle;
        exit = signal.target;
        result = "win";
        break;
      }
    }
  }

  if (!exitCandle) {
    return undefined;
  }

  return {
    id: signal.id,
    side: signal.side,
    entryTime: signal.time,
    exitTime: exitCandle.time,
    entry: signal.entry,
    exit,
    stop: signal.stop,
    target: signal.target,
    result,
    returnPct: getReturnPct(signal, exit),
  };
};

const calculateMaxDrawdown = (returns: number[]) => {
  let equity = 100;
  let peak = equity;
  let maxDrawdown = 0;

  for (const returnPct of returns) {
    equity *= 1 + returnPct / 100;
    peak = Math.max(peak, equity);
    maxDrawdown = Math.min(maxDrawdown, ((equity - peak) / peak) * 100);
  }

  return Math.abs(maxDrawdown);
};

export const runBacktest = (candles: Candle[]): BacktestResult => {
  const indicators = calculateVwapBands(candles);
  const signals = generateSignals(candles, indicators);
  const trades = signals
    .map((signal) => simulateTrade(signal, candles))
    .filter((trade): trade is BacktestTrade => Boolean(trade));
  const wins = trades.filter((trade) => trade.result === "win");
  const losses = trades.filter((trade) => trade.result === "loss");
  const expired = trades.filter((trade) => trade.result === "expired");
  const grossWins = wins.reduce((sum, trade) => sum + Math.max(trade.returnPct, 0), 0);
  const grossLosses = Math.abs(losses.reduce((sum, trade) => sum + Math.min(trade.returnPct, 0), 0));
  const totalReturn = trades.reduce((sum, trade) => sum + trade.returnPct, 0);
  const averageWinPct = grossWins / Math.max(wins.length, 1);
  const averageLossPct = grossLosses / Math.max(losses.length, 1);

  return {
    trades,
    wins: wins.length,
    losses: losses.length,
    expired: expired.length,
    winRate: trades.length ? (wins.length / trades.length) * 100 : 0,
    profitFactor: grossLosses ? grossWins / grossLosses : grossWins ? Number.POSITIVE_INFINITY : 0,
    expectancyPct: trades.length ? totalReturn / trades.length : 0,
    averageWinPct,
    averageLossPct,
    netReturnPct: totalReturn,
    maxDrawdownPct: calculateMaxDrawdown(trades.map((trade) => trade.returnPct)),
  };
};
