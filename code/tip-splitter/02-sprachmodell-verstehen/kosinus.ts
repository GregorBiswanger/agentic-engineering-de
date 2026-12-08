// Kosinusähnlichkeit der ausgedachten Embeddings aus Kapitel 2 (Abbildung 2.4).
// Aufruf im Ordner: node kosinus.ts (Node.js ab 22.18.0, ohne Abhängigkeiten).

export function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, x, i) => sum + x * (b[i] ?? 0), 0);
  const norm = (v: number[]) =>
    Math.sqrt(v.reduce((sum, x) => sum + x * x, 0));
  return dot / (norm(a) * norm(b));
}

// Frei gewählte Zahlen mit sechs Dimensionen, keine Ausgabe eines Embedding-Modells.
const embeddings = {
  Mann: [0.62, 0.48, -0.21, 0.25, 0.4, 0.08],
  Frau: [0.52, 0.6, -0.16, 0.12, 0.51, 0.11],
  König: [0.6, 0.42, 0.66, 0.28, 0.35, 0.05],
  Königin: [0.49, 0.55, 0.71, 0.17, 0.44, 0.09],
  Auto: [-0.08, 0.05, 0.1, 0.02, -0.11, 0.93],
};

type Begriff = keyof typeof embeddings;
const paare: [Begriff, Begriff][] = [
  ["Mann", "Frau"],
  ["König", "Königin"],
  ["Mann", "König"],
  ["Mann", "Auto"],
  ["König", "Auto"],
];

for (const [a, b] of paare) {
  const wert = cosineSimilarity(embeddings[a], embeddings[b]);
  console.log(`${a} – ${b}: ${wert.toFixed(4)}`);
}
