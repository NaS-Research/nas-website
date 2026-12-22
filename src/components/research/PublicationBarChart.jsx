import FigureBarEntrance from "./FigureBarEntrance";
import "./publication-bar-chart.css";

const colors = { canvas: "#090909", outline: "#282828", rule: "#272727", title: "#eeeef0", muted: "#b9b9bf", neutral: "#85868e", highlight: "#7fe4ce" };

function Text({ x, y, size, fill = colors.title, children, ...props }) {
  return <text x={x} y={y} fontSize={size} fill={fill} {...props}>{children}</text>;
}

function Bars({ id, chart, description, compact }) {
  const width = compact ? 380 : 860, height = compact ? 389 : 410;
  const left = 48, right = width - (compact ? 20 : 42);
  const pad = compact ? 17 : 27;
  const top = compact ? 148 : 141, base = height - 77;
  const groupWidth = (right - left) / chart.groups.length;
  const barWidth = compact ? 29 : 52;
  const nY = n => base - n * (base - top) / chart.maxCount;
  const suffix = compact ? "compact" : "wide";
  return <svg className={`nas-bar-chart__svg nas-bar-chart__svg--${suffix}`}
    xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`}
    role="img" focusable="false" aria-labelledby={`${id}-${suffix}-title ${id}-${suffix}-description`}>
    <title id={`${id}-${suffix}-title`}>{chart.title}</title>
    <desc id={`${id}-${suffix}-description`}>{description}</desc>
    <rect x=".5" y=".5" width={width - 1} height={height - 1} rx="16" fill={colors.canvas} stroke={colors.outline}/>
    <g fontFamily="-apple-system,BlinkMacSystemFont,Arial,Helvetica,sans-serif">
      <Text x={pad} y={29} size={12} fill={colors.muted} letterSpacing="1.3" fontWeight="600">{chart.eyebrow}</Text>
      <Text x={pad} y={58} size={compact ? 20 : 27} fontWeight="620">{compact && chart.compactTitle ? chart.compactTitle[0] : chart.title}</Text>
      {compact && chart.compactTitle && <Text x={pad} y={80} size={20} fontWeight="620">{chart.compactTitle[1]}</Text>}
      <Text x={pad} y={compact ? 102 : 83} size={compact ? 13 : 15} fill={colors.muted}>{chart.subtitle}</Text>
      {[0, chart.maxCount / 2, chart.maxCount].map(n => <g key={n}>
        <path d={`M${left} ${nY(n)}H${right}`} stroke={colors.rule}/>
        <Text x={left - 8} y={nY(n) + 4} size={12} textAnchor="end" fill={colors.muted}>{n}</Text>
      </g>)}
      {chart.groups.map((group, g) => {
        const middle = left + groupWidth * (g + .5);
        return <g key={group.name}>
          {group.observations.map((v, i) => {
            const offset = groupWidth * ((i + .5) / group.observations.length - .5);
            const x = middle + offset;
            const y = nY(v.count);
            return <g key={v.label}>
              <rect data-plan-count={v.count} className="nas-bar-chart__bar"
                style={{ "--nas-bar-delay": `${(g * group.observations.length + i) * 120}ms` }}
                x={x - barWidth / 2} y={y} width={barWidth} height={base - y} rx="4"
                fill={v.highlight ? colors.highlight : colors.neutral}/>
              <Text x={x} y={y - 8} size={compact ? 12 : 14} textAnchor="middle" fontWeight="650" fill={v.highlight ? colors.highlight : colors.title}>{v.count}/{chart.maxCount}</Text>
              <Text x={x} y={base + 20} size={compact ? 12 : 14} textAnchor="middle" fill={colors.muted}>{v.label}</Text>
            </g>;
          })}
          <Text x={middle} y={base + 47} size={compact ? 14 : 17} textAnchor="middle" fontWeight="620">{group.name}</Text>
        </g>;
      })}
    </g>
  </svg>;
}

export default function PublicationBarChart({ id, chart, description }) {
  return <FigureBarEntrance>
    <Bars id={id} chart={chart} description={description} />
    <Bars id={id} chart={chart} description={description} compact />
  </FigureBarEntrance>;
}
