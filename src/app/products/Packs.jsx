const offers = [
  { title: "Individual model", detail: "Any one of the 25 models", prices: [7, 19] },
  { title: "Build Your Own Six", detail: "Any six models from the collection", prices: [29, 69] },
  {
    title: "Solar System Essentials",
    detail: "Sun, Earth, Moon, Mars, Jupiter and Saturn",
    prices: [29, 69],
  },
  {
    title: "Moons of the Outer Solar System",
    detail: "Io, Europa, Ganymede, Callisto, Enceladus and Titan",
    prices: [29, 69],
  },
  {
    title: "Small Worlds",
    detail: "Ceres, Pluto, Charon, Bennu, Vesta and Active Comet",
    prices: [29, 69],
  },
  { title: "The Milky Way Collection", detail: "All 25 models", prices: [109, 229] },
];

export function Packs() {
  return <table className="mw-download-options" aria-labelledby="packs-title" aria-describedby="pack-availability">
    <thead>
      <tr>
        <th scope="col">Option</th>
        <th scope="col">Efficient</th>
        <th scope="col">Full Quality</th>
      </tr>
    </thead>
    <tbody>
      {offers.map(({ title, detail, prices: [efficient, full] }) => <tr key={title}>
        <th scope="row"><strong>{title}</strong><span>{detail}</span></th>
        <td>${efficient}</td>
        <td>${full}</td>
      </tr>)}
    </tbody>
  </table>;
}
