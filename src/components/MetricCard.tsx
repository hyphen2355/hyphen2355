interface MetricCardProps {
  label: string;
  value: string;
  tone?: "good" | "bad" | "neutral";
  helper?: string;
}

export function MetricCard({ label, value, tone = "neutral", helper }: MetricCardProps) {
  return (
    <article className={`metric-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      {helper ? <small>{helper}</small> : null}
    </article>
  );
}
