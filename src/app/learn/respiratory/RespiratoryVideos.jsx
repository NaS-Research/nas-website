import {films, watch} from "./course.mjs";
import {Away, Icon} from "./UI";

const topics = {anatomy:"Anatomy", ventilation:"Ventilation", exchange:"Gas exchange", disease:"Disease"};

export function RespiratoryVideos({section, current, choose}) {
  const available = Object.entries(films).filter(([key, video]) =>
    key !== current && (!section || video.lesson === section));
  if (!available.length) return null;

  return <details className="rs-details rs-videos">
    <summary><Icon name="play" size={16}/>{section ? "Related videos" : "Respiratory videos"}</summary>
    <div className="rs-video-groups">
      {Object.entries(topics).map(([topic, label]) => {
        const videos = available.filter(([, video]) => video.topic === topic);
        if (!videos.length) return null;
        return <section key={topic}>
          <h3>{label}</h3>
          <ul>{videos.map(([key, video]) =>
            <li key={key}>
              {video.inline && choose ?
                <button type="button" className="rs-link" onClick={() => choose(key)}>{video.title}</button> :
                <Away href={watch(video)}>{video.title}</Away>}
              <p className="rs-small">{[video.format, video.languages.join(", "), video.length].filter(Boolean).join(" · ")}</p>
            </li>)}</ul>
        </section>;
      })}
    </div>
  </details>;
}
