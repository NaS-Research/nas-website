const clean = value => typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g,' ').replace(/\b(?:https?|s3|blob):\/\/[^\s]+/gi,' ').replace(/\s+/g,' ').trim() : '';

function shortText(value, limit) {
  const text = clean(value);
  if (Array.from(text).length <= limit) return text;
  const head = Array.from(text).slice(0,limit-1).join('');
  const lastSpace = head.lastIndexOf(' ');
  return (lastSpace > limit*.65 ? head.slice(0,lastSpace) : head).trimEnd()+'…';
}

export function selectFeaturedTerminology(terms) {
  if (!Array.isArray(terms)) return [];
  return terms.flatMap(term => {
    const title = shortText(term?.term,84);
    if (!title) return [];
    const roots = (Array.isArray(term.parts) ? term.parts : []).flatMap(part => {
      if (!Array.isArray(part)) return [];
      const label = shortText(part[0],20), meaning = shortText(part[2],27);
      return label && meaning ? [{label,meaning}] : [];
    }).slice(0,2);
    return [{title,definition:shortText(term.definition,136),roots}];
  });
}

function shuffledIndices(length, random) {
  const indices = Array.from({length},(_,index)=>index);
  for (let i=indices.length-1; i>0; i--) {
    const j = Math.floor(random()*(i+1));
    [indices[i],indices[j]] = [indices[j],indices[i]];
  }
  return indices;
}

export function startFeaturedRotation(terms, random = Math.random) {
  if (!terms.length) return {current:null,remaining:[]};
  const match = terms.findIndex(term=>term.title.toLowerCase()==='cholestasis');
  const sequence = shuffledIndices(terms.length,random);
  const current = match<0 ? 0 : match;
  return {current,remaining:sequence.filter(index=>index!==current)};
}

export function advanceFeaturedRotation(previous, count, random = Math.random) {
  if (count < 2 || previous.current===null) return previous;
  const order = previous.remaining.length ? previous.remaining : shuffledIndices(count,random);
  if (order[0]===previous.current && !previous.remaining.length) {
    [order[0],order[1]] = [order[1],order[0]];
  }
  const [current,...remaining] = order;
  return {current,remaining};
}

export const FEATURED_TERM_INTERVAL = 7000;
export const FEATURED_TERM_RECHECK = 60000;
