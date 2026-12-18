const packs = [
  { id: "visual", title: "Visual Pack", description: "Finished stills and looping 4K video for slides, lectures and film. Cut between the spiral arms and the thin profile of the disk." },
  { id: "3d", title: "3D Pack", description: "Lightweight 3D assets for interactive scenes. Choose your own camera angles and frame the details you want to teach." },
];

export function Packs() {
  return (
      <div className="collection-packs">
        {packs.map(pack => <article key={pack.id}>
          <div><h3>{pack.title}</h3><span>In preparation</span></div>
          <p>{pack.description}</p>
        </article>)}
      </div>
  );
}
