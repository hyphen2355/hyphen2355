import { useMemo, useState } from "react";
import { BacktestPanel } from "./components/BacktestPanel";
import { Controls } from "./components/Controls";
import { MetricCard } from "./components/MetricCard";
import { PriceChart } from "./components/PriceChart";
import { SignalPanel } from "./components/SignalPanel";
import { calculateVwapBands } from "./lib/indicators";
import { runBacktest } from "./lib/backtest";
import { formatCompact, formatPercent, formatPrice } from "./lib/format";
import { generateSignals, latestSignal } from "./lib/signals";
import { useMarketData } from "./lib/useMarketData";
import type { Timeframe } from "./lib/types";

function App() {
  const [symbol, setSymbol] = useState("BTCUSDT");
  const [timeframe, setTimeframe] = useState<Timeframe>("15m");
  const { candles, isLoading, isFallback, lastUpdated } = useMarketData(symbol, timeframe);

  const indicators = useMemo(() => calculateVwapBands(candles), [candles]);
  const signals = useMemo(() => generateSignals(candles, indicators), [candles, indicators]);
  const currentSignal = useMemo(() => latestSignal(signals), [signals]);
  const backtest = useMemo(() => runBacktest(candles), [candles]);
  const latestCandle = candles.at(-1);
  const previousCandle = candles.at(-2);
  const priceChange = latestCandle && previousCandle ? ((latestCandle.close - previousCandle.close) / previousCandle.close) * 100 : 0;
  const latestIndicator = indicators.at(-1);
  const vwapDistance =
    latestCandle && latestIndicator ? ((latestCandle.close - latestIndicator.vwap) / latestIndicator.vwap) * 100 : 0;

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Hyphen Edge crypto terminal</p>
          <h1>Premium VWAP mean-reversion signal lab</h1>
          <p>
            Live crypto price action, multi-timeframe VWAP bands, chart triggers, and a backtest engine for validating
            win rate before acting on a signal.
          </p>
        </div>
        <div className="hero-card">
          <span>Market data</span>
          <strong>{isFallback ? "Demo stream" : "Binance live"}</strong>
          <small>{lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : "Connecting..."}</small>
        </div>
      </section>

      <Controls
        symbol={symbol}
        timeframe={timeframe}
        onSymbolChange={setSymbol}
        onTimeframeChange={setTimeframe}
      />

      <section className="market-grid">
        <MetricCard
          label="Last price"
          value={latestCandle ? formatPrice(latestCandle.close) : "--"}
          tone={priceChange >= 0 ? "good" : "bad"}
          helper={`${formatPercent(priceChange)} current candle`}
        />
        <MetricCard
          label="VWAP distance"
          value={formatPercent(vwapDistance)}
          tone={Math.abs(vwapDistance) > 1 ? "neutral" : "good"}
          helper="Mean-reversion stretch"
        />
        <MetricCard
          label="Volume"
          value={latestCandle ? formatCompact(latestCandle.volume) : "--"}
          helper="Latest candle"
        />
        <MetricCard
          label="Signals"
          value={String(signals.length)}
          helper={`${timeframe} historical sample`}
        />
      </section>

      <section className="workspace-grid">
        <div className="panel chart-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Live price action</p>
              <h2>
                {symbol} · {timeframe}
              </h2>
            </div>
            {isLoading ? <span className="pill">Loading candles...</span> : <span className="pill">VWAP + 2σ bands</span>}
          </div>
          <PriceChart candles={candles} indicators={indicators} signals={signals} />
        </div>

        <SignalPanel signal={currentSignal} />
      </section>

      <BacktestPanel result={backtest} />

      <section className="disclaimer">
        <strong>Risk notice:</strong> Signals are research outputs, not financial advice. Crypto trends and liquidation
        cascades can continue far beyond VWAP bands. Validate with forward testing and strict risk limits before using
        real capital.
      </section>
    </main>
  );
}

export default App;
