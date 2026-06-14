import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  LineSeries,
  createChart,
  createSeriesMarkers,
  type IChartApi,
  type UTCTimestamp,
} from "lightweight-charts";
import type { Candle, IndicatorPoint, Signal } from "../lib/types";

interface PriceChartProps {
  candles: Candle[];
  indicators: IndicatorPoint[];
  signals: Signal[];
}

export function PriceChart({ candles, indicators, signals }: PriceChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#a7b3c7",
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: "rgba(148, 163, 184, 0.08)" },
        horzLines: { color: "rgba(148, 163, 184, 0.08)" },
      },
      rightPriceScale: {
        borderColor: "rgba(148, 163, 184, 0.2)",
      },
      timeScale: {
        borderColor: "rgba(148, 163, 184, 0.2)",
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        mode: 1,
      },
    });

    chartRef.current = chart;

    return () => {
      chart.remove();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;

    if (!chart || candles.length === 0) {
      return;
    }

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderVisible: false,
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
    });

    const vwapSeries = chart.addSeries(LineSeries, {
      color: "#60a5fa",
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    const upperBandSeries = chart.addSeries(LineSeries, {
      color: "rgba(251, 191, 36, 0.72)",
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    const lowerBandSeries = chart.addSeries(LineSeries, {
      color: "rgba(52, 211, 153, 0.72)",
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    candleSeries.setData(
      candles.map((candle) => ({
        time: candle.time as UTCTimestamp,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      })),
    );

    vwapSeries.setData(indicators.map((point) => ({ time: point.time as UTCTimestamp, value: point.vwap })));
    upperBandSeries.setData(indicators.map((point) => ({ time: point.time as UTCTimestamp, value: point.upperBand })));
    lowerBandSeries.setData(indicators.map((point) => ({ time: point.time as UTCTimestamp, value: point.lowerBand })));

    createSeriesMarkers(
      candleSeries,
      signals.map((signal) => ({
        time: signal.time as UTCTimestamp,
        position: signal.side === "long" ? "belowBar" : "aboveBar",
        color: signal.side === "long" ? "#22c55e" : "#ef4444",
        shape: signal.side === "long" ? "arrowUp" : "arrowDown",
        text: `${signal.side.toUpperCase()} @ ${signal.entry.toFixed(signal.entry > 100 ? 2 : 4)}`,
      })),
    );

    chart.timeScale().fitContent();

    return () => {
      chart.removeSeries(candleSeries);
      chart.removeSeries(vwapSeries);
      chart.removeSeries(upperBandSeries);
      chart.removeSeries(lowerBandSeries);
    };
  }, [candles, indicators, signals]);

  return <div className="chart-surface" ref={containerRef} />;
}
