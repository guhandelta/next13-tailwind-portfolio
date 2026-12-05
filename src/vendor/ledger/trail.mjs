// From Syndicate Ledger ea2045c, src/engine/trail.ts.
export const TRAIL_VARIANTS = ['timetable', 'pattern'];
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}`;
const clock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
/** The next term under every rule the whole run fits (the five rules in the design note). */
export function patternNexts(t) {
    const n = t.length;
    const out = [];
    const diffs = t.slice(1).map((v, i) => v - t[i]);
    if (diffs.every((d) => d === diffs[0]))
        out.push(t[n - 1] + diffs[0]);
    if (diffs.length >= 4 && diffs.every((d, i) => d === diffs[i % 2]))
        out.push(t[n - 1] + diffs[(n - 1) % 2]);
    const steps = diffs.slice(1).map((v, i) => v - diffs[i]);
    if (steps.length >= 2 && steps.every((s) => s === steps[0]))
        out.push(t[n - 1] + diffs[diffs.length - 1] + steps[0]);
    for (let a = 2; a <= 4; a++) {
        const b = t[1] - a * t[0];
        if (t.every((v, i) => i === 0 || v === a * t[i - 1] + b))
            out.push(a * t[n - 1] + b);
    }
    if (t.every((v, i) => i < 2 || v === t[i - 1] + t[i - 2]))
        out.push(t[n - 1] + t[n - 2]);
    return out;
}
/** Recomputes the answer from the data alone; '' when the rule does not give exactly one answer. */
export function solveTrail(d) {
    if (d.variant === 'pattern') {
        if (d.terms.length < 5 || d.terms.some((v) => !Number.isInteger(v) || v <= 0))
            return '';
        const nexts = patternNexts(d.terms);
        return nexts.length > 0 && nexts.every((v) => v === nexts[0]) && nexts[0] > 0 ? String(nexts[0]) : '';
    }
    if (new Set(d.ferries.map((f) => f.at)).size !== d.ferries.length || d.ferries.some((f) => f.at < 0 || f.at >= 1440))
        return '';
    const first = (from) => d.ferries.filter((f) => !f.off && f.at >= from).sort((a, b) => a.at - b.at)[0];
    const caught = first(d.arrive + d.walk);
    if (!caught)
        return '';
    // the walk has to matter: the first sailing after signing in, ignoring the walk, is a different ferry
    return first(d.arrive).at === caught.at ? '' : hhmm(caught.at);
}
/** The exhibit lines that carry the data, so a puzzle is worded from it. */
export function trailLines(d) {
    if (d.variant === 'pattern')
        return d.terms.map((v, i) => `Slip ${i + 1}: $${v}`);
    return [
        `Gate book, torn at the corner: signed in at ${clock(d.arrive)}.`,
        `The walk from the gate to the quay takes ${d.walk} minutes.`,
        ...d.ferries.map((f) => (f.off ? `${f.name}, ${clock(f.at)}: not sailing` : `${f.name}, ${clock(f.at)}`)),
    ];
}
const FERRIES = ['Gull', 'Tern', 'Heron', 'Plover', 'Curlew', 'Osprey', 'Petrel', 'Skua'];
export function genTimetable(level, rng) {
    for (;;) {
        const count = 4 + level;
        const arrive = rng.int(7 * 60, 17 * 60);
        const walk = rng.int(8, 18 + level * 4);
        let at = arrive + rng.int(-10, 4);
        const names = rng.shuffle(FERRIES.slice()).slice(0, count);
        const ferries = names.map((name) => {
            at += rng.int(5, 14);
            return { name, at, off: level >= 2 && rng.next() < 0.3 };
        });
        const data = { variant: 'timetable', arrive, walk, ferries };
        if (solveTrail(data) === '')
            continue;
        return {
            data,
            exhibits: [
                { title: 'The gate book and the ferry board', lines: trailLines(data) },
                { title: 'Note in the margin', lines: ['He went straight from the gate to the quay and boarded the first ferry that sailed after he got there.'] },
            ],
            question: 'Which ferry did he catch? Type its departure time as four digits.',
        };
    }
}
export function genPattern(level, rng) {
    for (;;) {
        const len = level >= 3 ? 6 : 5;
        const kinds = level === 1 ? 2 : level === 2 ? 4 : 5;
        const kind = rng.int(0, kinds - 1);
        const terms = [rng.int(2, 30)];
        if (kind === 0) {
            const d = rng.int(3, 15);
            while (terms.length < len)
                terms.push(terms[terms.length - 1] + d);
        }
        else if (kind === 1) {
            const a = rng.int(2, 3);
            const b = rng.int(-5, 9);
            while (terms.length < len)
                terms.push(a * terms[terms.length - 1] + b);
        }
        else if (kind === 2) {
            const d1 = rng.int(2, 12);
            const d2 = rng.int(2, 12);
            while (terms.length < len)
                terms.push(terms[terms.length - 1] + (terms.length % 2 === 1 ? d1 : d2));
        }
        else if (kind === 3) {
            let d = rng.int(1, 6);
            const step = rng.int(1, 5);
            while (terms.length < len) {
                terms.push(terms[terms.length - 1] + d);
                d += step;
            }
        }
        else {
            terms.push(rng.int(2, 30));
            while (terms.length < len)
                terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
        }
        const data = { variant: 'pattern', terms };
        if (solveTrail(data) === '' || terms.some((v) => v > 9999))
            continue;
        return {
            data,
            exhibits: [
                { title: 'The slips, in the order they were paid', lines: trailLines(data) },
                { title: 'The ledger clerk says', lines: ['Whoever wrote these did not make the amounts up one by one. Each slip follows from the ones before it in one fixed way, and the next slip will too.'] },
            ],
            question: 'What amount is on the next slip? Type the number.',
        };
    }
}
