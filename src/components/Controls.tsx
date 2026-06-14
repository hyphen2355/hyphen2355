import { CRYPTO_PAIRS, TIMEFRAMES } from "../lib/marketConfig";
import type { Timeframe } from "../lib/types";

interface ControlsProps {
  symbol: string;
  timeframe: Timeframe;
  onSymbolChange: (symbol: string) => void;
  onTimeframeChange: (timeframe: Timeframe) => void;
}

export function Controls({ symbol, timeframe, onSymbolChange, onTimeframeChange }: ControlsProps) {
  return (
    <section className="control-panel">
      <label>
        <span>Crypto pair</span>
        <select value={symbol} onChange={(event) => onSymbolChange(event.target.value)}>
          {CRYPTO_PAIRS.map((pair) => (
            <option key={pair.symbol} value={pair.symbol}>
              {pair.label}
            </option>
          ))}
        </select>
      </label>

      <div className="timeframe-group" aria-label="Timeframe selector">
        {TIMEFRAMES.map((item) => (
          <button
            className={item.value === timeframe ? "active" : ""}
            key={item.value}
            type="button"
            onClick={() => onTimeframeChange(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
}
