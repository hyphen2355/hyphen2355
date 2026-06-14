import { formatPercent, formatPrice, formatTime } from "../lib/format";
import type { BacktestResult } from "../lib/types";
import { MetricCard } from "./MetricCard";

interface BacktestPanelProps {
  result: BacktestResult;
}

export function BacktestPanel({ result }: BacktestPanelProps) {
  const recentTrades = result.trades.slice(-6).reverse();

  return (
    <section className="panel backtest-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Backtest engine</p>
          <h2>VWAP 2σ mean-reversion model</h2>
        </div>
        <span className="pill">{result.trades.length} trades</span>
      </div>

      <div className="metric-grid">
        <MetricCard
          label="Win rate"
          value={`${result.winRate.toFixed(1)}%`}
          tone={result.winRate >= 55 ? "good" : result.winRate ? "bad" : "neutral"}
          helper={`${result.wins}W / ${result.losses}L / ${result.expired}X`}
        />
        <MetricCard
          label="Profit factor"
          value={Number.isFinite(result.profitFactor) ? result.profitFactor.toFixed(2) : "∞"}
          tone={result.profitFactor >= 1.2 ? "good" : result.profitFactor ? "bad" : "neutral"}
          helper="Gross wins / gross losses"
        />
        <MetricCard
          label="Expectancy"
          value={formatPercent(result.expectancyPct)}
          tone={result.expectancyPct > 0 ? "good" : result.expectancyPct < 0 ? "bad" : "neutral"}
          helper="Average return per trade"
        />
        <MetricCard
          label="Max drawdown"
          value={`${result.maxDrawdownPct.toFixed(2)}%`}
          tone={result.maxDrawdownPct <= 5 ? "good" : "neutral"}
          helper={`Net ${formatPercent(result.netReturnPct)}`}
        />
      </div>

      <div className="trade-table">
        <div className="trade-table-header">
          <span>Recent trade</span>
          <span>Side</span>
          <span>Exit</span>
          <span>Return</span>
        </div>

        {recentTrades.length ? (
          recentTrades.map((trade) => (
            <div className="trade-row" key={trade.id}>
              <span>{formatTime(trade.entryTime)}</span>
              <span className={trade.side}>{trade.side.toUpperCase()}</span>
              <span>{formatPrice(trade.exit)}</span>
              <span className={trade.returnPct >= 0 ? "good-text" : "bad-text"}>{formatPercent(trade.returnPct)}</span>
            </div>
          ))
        ) : (
          <p className="empty-state">No historical signals passed the filters in this sample.</p>
        )}
      </div>
    </section>
  );
}
