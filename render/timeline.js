// plan timing from the voiceover line timings; transition INTO each plan (frames)
const L = require('./work/lines.json'); const END = L[L.length - 1].e + 0.45;
const plan = [
  ['P01', 0, 1.285, null], ['P02', 1.285, L[1].s, ['cut', 1]], ['P03', L[1].s, L[2].s, ['dissolve', 5]], ['P04', L[2].s, L[3].s, ['dissolve', 5]],
  ['P05', L[3].s, L[4].s, ['dissolve', 4]], ['P06', L[4].s, L[5].s, ['dissolve', 5]], ['P07', L[5].s, L[6].s, ['dissolve', 9]], ['P08', L[6].s, L[7].s, ['dissolve', 5]],
  ['P09', L[7].s, L[8].s, ['dissolve', 5]], ['P10', L[8].s, L[9].s, ['dissolve', 4]], ['P11', L[9].s, L[12].s, ['flash', 14]], ['P12', L[12].s, L[13].s, ['cut', 1]],
  ['P13', L[13].s, L[14].s, ['dissolve', 6]], ['P14', L[14].s, L[15].s, ['dissolve', 5]], ['P15', L[15].s, L[16].s, ['dissolve', 8]], ['P16', L[16].s, L[17].s, ['dissolve', 10]],
  ['P17', L[17].s, L[18].s, ['dissolve', 5]], ['P18', L[18].s, END, ['dissolve', 12]],
];
// clip i must also cover the overlap of the NEXT transition (assemble.py semantics); shift transition so it is centred on the phrase start
module.exports = plan.map(([id, a, b, tr], i) => {
  const nx = plan[i + 1] && plan[i + 1][3]; const ovNext = nx && nx[0] !== 'cut' ? nx[1] / 30 : 0;
  const ovIn = tr && tr[0] !== 'cut' ? tr[1] / 30 : 0;
  const start = i === 0 ? 0 : a - ovIn / 2, end = b + ovNext / 2;
  return { id, t0: +start.toFixed(3), dur: +(end - start).toFixed(3), lead: +(a - start).toFixed(3), tr, ovNext };
});
