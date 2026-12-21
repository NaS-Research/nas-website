import Image from 'next/image';
import Link from 'next/link';
import {conditionHref, libraryPath} from './catalog.mjs';
import {moreConditions} from './artwork.mjs';

export default function MoreConditions({current}) {
  const cards = moreConditions(current);
  if (!cards.length) return null;
  return <nav className="nas-conditions__more" aria-labelledby="more-conditions">
    <div className="nas-conditions__more-heading">
      <h2 id="more-conditions">More from Conditions Library</h2>
      <Link href={libraryPath}>View all</Link>
    </div>
    <ul>
      {cards.map(item => <li key={item.slug}>
        <Link className="nas-conditions__discovery" href={conditionHref(item.slug)}>
          <div className="nas-conditions__art">
            <Image src={item.cover} alt="" unoptimized width={1200} height={800}/>
          </div>
          <div>
            <span>{item.category}</span>
            <h3>{item.name}</h3>
          </div>
        </Link>
      </li>)}
    </ul>
  </nav>;
}
