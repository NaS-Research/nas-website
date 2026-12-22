import PublicationBarChart from "./PublicationBarChart";
import PublicationLineChart, { FigureDataTable } from "./PublicationLineChart";

export default function EvidenceFigure({ figure, children }) {
  return (
    <figure className="publication-evidence-figure" aria-labelledby={`${figure.id}-caption`}>
      {figure.lineChart ? (
        <PublicationLineChart id={figure.id} chart={figure.lineChart} description={figure.alt} />
      ) : figure.barChart ? (
        <PublicationBarChart id={figure.id} chart={figure.barChart} description={figure.alt} />
      ) : (
      <picture>
        <source media="(max-width: 767px)" srcSet={figure.mobileSrc} width={figure.mobileWidth} height={figure.mobileHeight} />
        <img src={figure.src} alt={figure.alt} width={figure.width} height={figure.height} loading="lazy" decoding="async" />
      </picture>
      )}
      <figcaption id={`${figure.id}-caption`}>
        <strong>Figure {figure.number}. </strong>{figure.caption}{children}
        <span className="publication-evidence-figure__links">
          <a href={figure.src} target="_blank" rel="noopener noreferrer">Open figure (SVG) ↗</a>
          {figure.dataUrl && <a href={figure.dataUrl} download>Reported values and calculations (CSV) ↓</a>}
        </span>
        {figure.dataTable && <FigureDataTable id={figure.id} table={figure.dataTable} />}
      </figcaption>
    </figure>
  );
}
