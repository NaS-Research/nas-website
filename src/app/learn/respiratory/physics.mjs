// A smooth five-second demonstration cycle. Pressures are relative to ambient.
export function breathAt(percent) {
  const phase = Math.max(0, Math.min(100, Math.round(percent)));
  const angle = 2 * Math.PI * phase / 100;
  const fraction = (1 - Math.cos(angle)) / 2;
  const pressure = phase % 50 === 0 ? 0 : -Math.sin(angle);
  const flow = -pressure * Math.PI * 0.5 / 5;
  return {
    phase, frame: Math.min(phase, 100 - phase), fraction, pressure, flow,
    volume: Math.round(fraction * 500),
    direction: !pressure ? "still" : pressure < 0 ? "in" : "out",
    label: phase === 0 ? "At rest" : phase < 50 ? "Breathing in" :
      phase === 50 ? "End of inhalation" : phase < 100 ? "Breathing out" : "End of exhalation",
  };
}

export function ventilation(tidalMl, perMinute, deadMl = 150) {
  if (![tidalMl, perMinute, deadMl].every(Number.isFinite) || tidalMl < deadMl || deadMl < 0 || perMinute < 0) throw Error("Invalid demonstration volumes");
  return {minute: tidalMl * perMinute / 1000, alveolar: (tidalMl - deadMl) * perMinute / 1000, dead: deadMl * perMinute / 1000};
}

export function remainingFraction(seconds, tau) {
  if (!(seconds >= 0 && tau > 0)) throw Error("Use nonnegative time and a positive time constant");
  return Math.exp(-seconds / tau);
}

export function exchangeGas(id) {
  return id === "co2"
    ? {name: "Carbon dioxide", symbol: "CO₂", air: 40, blood: 46, from: "Blood", to: "Air sac"}
    : {name: "Oxygen", symbol: "O₂", air: 100, blood: 40, from: "Air sac", to: "Blood"};
}
