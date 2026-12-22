import FigureBarEntrance from "./FigureBarEntrance";
import "./publication-line-chart.css";

// Colors and line/marker styles are editorial tokens, not study data.
const ink = { canvas: "#090909", edge: "#282828", grid: "#202020", edgeGrid: "#313131", primary: "#eeeeef", muted: "#b9b9bf", mint: "#7fe4ce", amber: "#efc78c" };
const styles = { solid: { dash: undefined }, dash: { dash: "7 5" }, dot: { dash: "2 4" } };
const columns = [0, 25, 50, 75, 100];

function Text({ x, y, size, fill = ink.primary, children, ...props }) {
  return <text x={x} y={y} fontSize={size} fill={fill} {...props}>{children}</text>;
}

function Marker({ x, y, color, shape, emphasized }) {
  return <>
    {shape === "diamond"
      ? <rect x={x - 3} y={y - 3} width="6" height="6" fill={color} transform={`rotate(45 ${x} ${y})`}/>
      : <circle cx={x} cy={y} r={shape === "small" ? 2.8 : 3.5} fill={color}/>}
    {emphasized && <circle className="nas-line-chart__emphasis" cx={x} cy={y} r="7.5" stroke={color} fill="none" strokeWidth="1.5"/>}
  </>;
}

function Key({ series, x, y, compact }) {
  const color = ink[series.tone];
  return <>
    <path d={`M${x} ${y - 4}h17`} stroke={color} strokeWidth="2" strokeDasharray={styles[series.line].dash} strokeLinecap="round"/>
    <Text x={x + 23} y={y} size={compact ? 13 : 14}>{series.label}</Text>
  </>;
}

function Plot({ id, chart, description, compact }) {
  const editorial = Boolean(chart.editorial);
  const dims = editorial ? (compact
    ? { w: 380, h: 290, left: 40, right: 350, top: 47, bottom: 204, inset: 14 }
    : { w: 572, h: 340, left: 49, right: 546, top: 49, bottom: 248, inset: 14 }) : compact ? { w: 380, h: 455, left: 48, right: 351, top: 147, bottom: 323, inset: 17 }
    : { w: 860, h: 415, left: 61, right: 813, top: 145, bottom: 310, inset: 27 };
  const { w, h, left, right, top, bottom, inset } = dims;
  const asX = i => left + ((right - left) * i) / Math.max(1, chart.periods.length - 1);
  const asY = p => bottom - ((bottom - top) * p) / 100;
  const legend = chart.series.toSorted((a, b) => a.legendOrder - b.legendOrder);
  const compactKeyOrigins = [inset, inset + 105, inset];
  const wideKeyOrigins = [inset, inset + 105, inset + (editorial ? 220 : 247)];
  return <svg className={`nas-line-chart__plot nas-line-chart__plot--${compact ? "compact" : "wide"}`}
    xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`}
    role="img" aria-labelledby={`${id}-title ${id}-desc`} focusable="false">
    <title id={`${id}-title`}>{chart.accessibleTitle || chart.title}</title>
    <desc id={`${id}-desc`}>{description}</desc>
    {!editorial && <rect x=".5" y=".5" width={w - 1} height={h - 1} rx="16" fill={ink.canvas} stroke={ink.edge}/>}
    <g fontFamily="-apple-system,BlinkMacSystemFont,Arial,Helvetica,sans-serif">
      {editorial
        ? <Text x={inset} y={23} size={compact ? 13 : 15} fill={ink.muted}>{chart.subtitle}</Text>
        : <>
          <Text x={inset} y={29} size={12} fill={ink.muted} letterSpacing="1.3" fontWeight="600">{chart.eyebrow}</Text>
          <Text x={inset} y={57} size={compact ? 22 : 27} fontWeight="600">{chart.title}</Text>
          <Text x={inset} y={80} size={compact ? 13 : 15} fill={ink.muted}>{chart.subtitle}</Text>
          {chart.highlight && <>
            <Text x={inset} y={112} size={compact ? 15 : 18} fill={ink[chart.highlight.tone]} fontWeight="650">{chart.highlight.title}</Text>
            <Text x={compact ? inset : 252} y={compact ? 131 : 112} size={compact ? 12 : 14}>{chart.highlight.detail}</Text>
          </>}
        </>}
      {columns.map(v => <g key={v}>
        <path d={`M${left} ${asY(v)}H${right}`} stroke={v === 0 || v === 100 ? ink.edgeGrid : ink.grid}/>
        <Text x={left - 9} y={asY(v) + 4} size={12} fill={ink.muted} textAnchor="end">{v}%</Text>
      </g>)}
      {chart.periods.map((m, i) => <Text key={m} x={asX(i)} y={bottom + 20} size={compact ? 12 : 14} fill={ink.muted} textAnchor="middle">{m}</Text>)}
      <g className={editorial ? "nas-line-chart__reveal" : undefined}>
      {chart.series.map(series => {
        const color = ink[series.tone];
        const points = series.values.map(([n, d], i) => [asX(i), asY(100 * n / d)]);
        const line = points.map(([x,y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
        return <g key={series.key} data-series={series.key}>
          <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeDasharray={styles[series.line].dash}/>
          {points.map(([x,y], i) => (!series.markers || series.markers.includes(i)) && <Marker key={chart.periods[i]} x={x} y={y} color={color} shape={series.shape} emphasized={series.emphasize?.includes(i)}/>)}
        </g>;
      })}
      </g>
      {legend.map((series, i) => <Key key={series.key} series={series} x={(compact ? compactKeyOrigins : wideKeyOrigins)[i]} y={editorial ? (compact ? h - 40 + (i === 2 ? 22 : 0) : h - 40) : (compact ? h - 69 + (i === 2 ? 21 : 0) : h - 51)} compact={compact}/>)}
      {!editorial && <Text x={inset} y={h - 19} size={12} fill={ink.muted}>{chart.note}</Text>}
    </g>
  </svg>;
}

export function FigureDataTable({ id, table }) {
  return <details className="nas-line-chart__data">
    <summary>{table.label || "View chart data"}</summary>
    <div className="nas-line-chart__table-scroll" tabIndex="0" role="region" aria-labelledby={`${id}-table-caption`}>
      <table>
        <caption id={`${id}-table-caption`}>{table.caption}</caption>
        <thead><tr>{table.headers.map(title => <th key={title} scope="col">{title}</th>)}</tr></thead>
        <tbody>{table.rows.map(([name,...cells]) => <tr key={name}><th scope="row">{name}</th>{cells.map((value, i) => <td key={table.headers[i + 1]}>{value}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export default function PublicationLineChart({ id, chart, description }) {
  const plots = <>
    <Plot id={`${id}-wide`} chart={chart} description={description}/>
    <Plot id={`${id}-compact`} chart={chart} description={description} compact/>
  </>;
  const editorial = chart.editorial;
  if (!editorial) return <div className="nas-line-chart">{plots}</div>;
  return <FigureBarEntrance className="nas-line-chart nas-line-chart--editorial" id={`${id}-animated-figure`}>
    <div className="nas-line-chart__panel">
      <div className="nas-line-chart__callout">
        <p className="nas-line-chart__eyebrow">{editorial.eyebrow}</p>
        <p className="nas-line-chart__headline">{editorial.headline}</p>
        <p className="nas-line-chart__subject">{editorial.subject}</p>
        <dl className="nas-line-chart__snapshots">
          {editorial.snapshots.map(({ period, count, eligible }) => <div key={period}>
            <dt>{period}</dt>
            <dd><strong>{Math.round(100 * count / eligible)}%</strong><small>{count} of {eligible} plan segments</small></dd>
          </div>)}
        </dl>
      </div>
      <div className="nas-line-chart__plots">{plots}</div>
    </div>
  </FigureBarEntrance>;
}
