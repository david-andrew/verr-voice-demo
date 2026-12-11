// MusicXML per-minute is printed text, unlike the numeric sound/@tempo.
// Unrecognized text (including metric modulations) keeps the previous tempo.
export function metronomeRate(value) {
  const number = String.raw`[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)`;
  const match = new RegExp(
    String.raw`^\s*(?:(?:circa|ca|c|approximately|approx|about)\.?\s*|[≈~]\s*)?(${number})(?:\s*[-–—]\s*(${number}))?\s*(?:bpm)?\s*$`,
    "i",
  ).exec(value || "");
  if (!match) return null;
  return match[2] ? (Number(match[1]) + Number(match[2])) / 2 : Number(match[1]);
}

// Playback tempo: the whole score at a percentage of its own tempo (VV-TEMPO).
// Mirrors score/tempo.py: only note starts and lengths change, about the fixed
// shared pickup (score.timingOrigin). The planner then sings the new lengths as
// it would any others: consonants keep their natural lengths, vowels take up
// the difference, and pitch, vibrato and the room are untouched. Call it after
// preparePronunciation, whose timing-workshop edits are in the score's own
// seconds. Changes `score` in place.
export function validTempo(percent) {
  if (typeof percent !== "number" || !(percent >= 50 && percent <= 150))
    throw Error("Tempo must be between 50 and 150 percent");
  return percent;
}
export function atTempo(score, percent = 100) {
  if (percent === 100) return score;
  const longer = 100 / percent, origin = score.timingOrigin || 0, at = (t) => origin + (t - origin) * longer, done = new Set();
  for (const part of score.parts)
    for (const e of [...part.events, ...part.lanes.flat()]) {
      if (done.has(e)) continue;
      done.add(e);
      e.start = at(e.start);
      e.duration *= longer;
    }
  for (const w of score.pronunciation?.words || []) {
    w.t = at(w.t);
    w.start = at(w.start);
    w.times = w.times.map(at);
  }
  score.duration = at(score.duration);
  return score;
}
