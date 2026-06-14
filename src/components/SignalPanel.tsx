import { formatPrice, formatTime } from "../lib/format";
import type { Signal } from "../lib/types";

interface SignalPanelProps {
  signal?: Signal;
}

export function SignalPanel({ signal }: SignalPanelProps) {
  if (!signal) {
    return (
      <section className="panel signal-panel empty">
        <p className="eyebrow">Signal engine</p>
        <h2>No active trigger yet</h2>
        <p>
          The engine waits for a 2σ VWAP extension, volume exhaustion, a rejection candle, and a flat-VWAP regime
          before printing a trade.
        </p>
      </section>
    );
  }

  return (
    <section className={`panel signal-panel ${signal.side}`}>
      <div className="panel-header">
        <div>
          <p className="eyebrow">Signal engine</p>
          <h2>{signal.side === "long" ? "Long mean-reversion trigger" : "Short mean-reversion trigger"}</h2>
        </div>
        <strong>{signal.confidence.toFixed(0)}%</strong>
      </div>

      <dl className="signal-levels">
        <div>
          <dt>Entry</dt>
          <dd>{formatPrice(signal.entry)}</dd>
        </div>
        <div>
          <dt>Exit target</dt>
          <dd>{formatPrice(signal.target)}</dd>
        </div>
        <div>
          <dt>Stop loss</dt>
          <dd>{formatPrice(signal.stop)}</dd>
        </div>
      </dl>

      <p className="signal-time">Triggered {formatTime(signal.time)}</p>

      <ul className="rationale-list">
        {signal.rationale.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
