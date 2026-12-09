import "./TargetDonutChart.css";

const WIDTH = 640;
const HEIGHT = 360;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;
const OUTER = 130;
const INNER = 76;
const GAP = 2.5;
const LABEL_SPACE = 38;

const point = (angle, radius) => {
  const radians = ((angle - 90) * Math.PI) / 180;
  return [CX + radius * Math.cos(radians), CY + radius * Math.sin(radians)];
};

const slicePath = (start, end) => {
  const large = end - start > 180 ? 1 : 0;
  return `M${point(start, OUTER)} A${OUTER} ${OUTER} 0 ${large} 1 ${point(end, OUTER)} L${point(end, INNER)} A${INNER} ${INNER} 0 ${large} 0 ${point(start, INNER)}Z`;
};

// Keeps the labels on one side of the chart from overlapping each other.
const spreadLabels = (labels) => {
  const sorted = [...labels].sort((a, b) => a.y - b.y);
  sorted.forEach((label, index) => {
    const min = index === 0 ? 24 : sorted[index - 1].y + LABEL_SPACE;
    label.y = Math.max(label.y, min);
  });
  for (let index = sorted.length - 1; index >= 0; index -= 1) {
    const max =
      index === sorted.length - 1
        ? HEIGHT - 24
        : sorted[index + 1].y - LABEL_SPACE;
    sorted[index].y = Math.min(sorted[index].y, max);
  }
};

// items: [{ key, label, value, color, detail }]. Slice size follows `value`.
const TargetDonutChart = ({ items, centerTitle, centerValue, centerLines }) => {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  // Small targets still need a visible slice.
  const weights = items.map((item) =>
    total ? Math.max(item.value, total * 0.05) : 1,
  );
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);

  const slices = items.map((item, index) => {
    const before = weights.slice(0, index).reduce((sum, w) => sum + w, 0);
    const start = (before / weightTotal) * 360;
    const sweep = (weights[index] / weightTotal) * 360;
    const mid = start + sweep / 2;
    return {
      ...item,
      path: slicePath(
        start + GAP / 2,
        start + Math.min(sweep, 359.9) - (items.length > 1 ? GAP / 2 : 0),
      ),
      anchor: point(mid, OUTER - 6),
      elbow: point(mid, OUTER + 16),
      right: mid < 180,
      y: point(mid, OUTER + 16)[1],
    };
  });
  spreadLabels(slices.filter((slice) => slice.right));
  spreadLabels(slices.filter((slice) => !slice.right));

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="mx-auto w-full max-w-3xl"
      role="img"
      aria-label={`${centerTitle}: ${centerValue}`}
    >
      <circle
        className="donut-orbit"
        cx={CX}
        cy={CY}
        r={OUTER + 11}
        fill="none"
        stroke="#94a3b8"
        strokeWidth="1.5"
        strokeDasharray="2 9"
      />
      <circle
        className="donut-orbit donut-orbit-reverse"
        cx={CX}
        cy={CY}
        r={INNER - 8}
        fill="none"
        stroke="#94a3b8"
        strokeWidth="1.5"
        strokeDasharray="10 8"
      />
      {slices.map((slice, index) => {
        const lineEnd = slice.right ? CX + 180 : CX - 180;
        return (
          <g key={slice.key}>
            <path
              className="donut-slice"
              // Each slice pops a little after the previous one, like a wave.
              style={{ animationDelay: `${(index * 3.2) / slices.length}s` }}
              d={slice.path}
              fill={slice.color}
            >
              <title>{`${slice.label}: ${slice.detail}`}</title>
            </path>
            <polyline
              points={`${slice.anchor} ${slice.elbow[0]},${slice.y} ${lineEnd},${slice.y}`}
              fill="none"
              stroke="#334155"
              strokeWidth="1"
            />
            <circle
              className="donut-ping"
              cx={slice.anchor[0]}
              cy={slice.anchor[1]}
              r="3"
              fill={slice.color}
            />
            <circle
              cx={slice.anchor[0]}
              cy={slice.anchor[1]}
              r="3"
              fill="#fff"
              stroke="#334155"
            />
            <text
              x={slice.right ? lineEnd + 6 : lineEnd - 6}
              y={slice.y - 2}
              textAnchor={slice.right ? "start" : "end"}
              fontSize="13"
              fontWeight="700"
              fill="#0f172a"
            >
              {slice.label}
              <tspan
                x={slice.right ? lineEnd + 6 : lineEnd - 6}
                dy="15"
                fontSize="11"
                fontWeight="500"
                fill="#475569"
              >
                {slice.detail}
              </tspan>
            </text>
          </g>
        );
      })}
      {/* A band of light that keeps running around the ring. */}
      <circle
        className="donut-sweep"
        cx={CX}
        cy={CY}
        r={(OUTER + INNER) / 2}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.4"
        strokeWidth={OUTER - INNER}
        strokeDasharray={`55 ${Math.PI * (OUTER + INNER) - 55}`}
      />
      {centerLines?.length ? (
        <text
          x={CX}
          y={CY - ((centerLines.length - 1) * 11)}
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill="#64748b"
        >
          {centerLines.map((line, index) => (
            <tspan key={line} x={CX} dy={index === 0 ? 0 : 22}>
              {line}
            </tspan>
          ))}
        </text>
      ) : (
        <>
          <text
            x={CX}
            y={CY - 6}
            textAnchor="middle"
            fontSize="15"
            fontWeight="700"
            fill="#64748b"
          >
            {centerTitle}
          </text>
          <text
            className="donut-value"
            x={CX}
            y={CY + 22}
            textAnchor="middle"
            fontSize="24"
            fontWeight="900"
            fill="#0f172a"
          >
            {centerValue}
          </text>
        </>
      )}
    </svg>
  );
};

export default TargetDonutChart;
