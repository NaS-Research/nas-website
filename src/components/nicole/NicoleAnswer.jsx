import {useState} from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const plugins = [remarkGfm];
const disallowedElements = ['img'];

function safeHref(value) {
  if (/[\\\u0000-\u0020\u007f]/.test(value)) return '';
  return /^https:\/\/[^/]/i.test(value) || /^\/(?!\/)/.test(value) ? value : '';
}

function Heading({node, children}) {
  const Tag = ['h1', 'h2'].includes(node.tagName) ? 'h3' : 'h4';
  return <Tag>{children}</Tag>;
}

const components = {
  h1: Heading, h2: Heading, h3: Heading, h4: Heading, h5: Heading, h6: Heading,
  a: ({href, children}) => href ? <a href={href} rel="noreferrer">{children}</a> : children,
  table: ({children}) => (
    <div className="nicole-answer__table" role="region" aria-label="Response table" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
};

function VideoPlayers({text}) {
  const [playing, setPlaying] = useState(null);
  const links = Array.from(text.matchAll(/\[([^\]\n]+)\]\(https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})\)/g));
  const videos = new Map(links.map(([, label, id]) => [id, label]));
  return [...videos].slice(0, 3).map(([id, label]) => playing === id
    ? <iframe key={id} title={label} className="nicole-video" src={'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1'}
        allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>
    : <button className="nicole-video-play" type="button" key={id} onClick={() => setPlaying(id)}>Play {label}</button>);
}

export default function NicoleAnswer({text, recent}) {
  return <div className={recent ? 'nicole-answer nicole-revealing' : 'nicole-answer'}>
    <Markdown remarkPlugins={plugins} components={components} disallowedElements={disallowedElements} urlTransform={safeHref} skipHtml>
      {text}
    </Markdown>
    <VideoPlayers text={text}/>
  </div>;
}
