const TideField=(()=>{
// Generated from the shared Tide Field rules, ES2020 browser build.
const keys = ['coins', 'shards'];
const MAX = 999999;
const valid = (id) => typeof id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,63}$/.test(id) && !(id in Object.prototype);
const int = (n, limit = MAX) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= limit;
const obj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const entries = (o) => obj(o) ? Object.entries(o).filter(([k]) => valid(k)) : [];
const unique = (o) => Array.isArray(o) ? [...new Set(o.filter(valid))] : [];
const result = (state, reason = '') => ({ ok: !reason, state, reason });
function restore(raw) {
    const s = { v: 1, coins: 0, shards: 0, quests: {}, flags: {}, ranks: {}, choices: {}, skills: [], allies: [], ally: '' };
    if (!obj(raw))
        return s;
    for (const k of keys)
        if (int(raw[k]))
            s[k] = raw[k];
    for (const [k, v] of entries(raw.quests))
        if (obj(v) && int(v.goal) && v.goal && int(v.count, v.goal))
            s.quests[k] = { goal: v.goal, count: v.count, paid: v.paid === true && v.count === v.goal };
    for (const [k, v] of entries(raw.flags))
        if (typeof v === 'boolean')
            s.flags[k] = v;
    for (const [k, v] of entries(raw.ranks))
        if (int(v))
            s.ranks[k] = v;
    for (const [k, v] of entries(raw.choices))
        if (valid(v))
            s.choices[k] = v;
    s.skills = unique(raw.skills);
    s.allies = unique(raw.allies);
    if (valid(raw.ally) && s.allies.includes(raw.ally))
        s.ally = raw.ally;
    return s;
}
function accept(s, id, goal) {
    if (!valid(id) || !int(goal) || goal === 0)
        return result(s, 'invalid');
    if (s.quests[id])
        return result(s, 'accepted');
    return result({ ...s, quests: { ...s.quests, [id]: { goal, count: 0, paid: false } } });
}
function progress(s, id, increment = 1) {
    if (!valid(id) || !int(increment) || !increment)
        return result(s, 'invalid');
    const q = s.quests[id];
    if (!q || q.paid || q.count === q.goal)
        return result(s, 'inactive');
    return result({ ...s, quests: { ...s.quests, [id]: { ...q, count: Math.min(q.goal, q.count + increment) } } });
}
function trade(s, cost, give) {
    if (!obj(cost) || !obj(give) || Object.keys(cost).some(k => k !== 'coins' && k !== 'shards') ||
        Object.keys(give).some(k => !['coins', 'shards', 'flags', 'skills', 'allies'].includes(k)))
        return result(s, 'invalid');
    const next = { ...s };
    for (const k of keys) {
        const a = cost[k] === undefined ? 0 : cost[k], b = give[k] === undefined ? 0 : give[k];
        if (!int(a) || !int(b))
            return result(s, 'invalid');
        if (a > s[k])
            return result(s, k);
        if (!int(s[k] - a + b))
            return result(s, 'overflow');
        next[k] = s[k] - a + b;
    }
    for (const k of ['skills', 'allies'])
        if (give[k] !== undefined) {
            const list = give[k];
            if (!Array.isArray(list) || !list.every(valid))
                return result(s, 'invalid');
            next[k] = unique([...s[k], ...list]);
        }
    if (give.flags !== undefined) {
        if (!obj(give.flags) || !Object.entries(give.flags).every(([k, v]) => valid(k) && typeof v === 'boolean'))
            return result(s, 'invalid');
        next.flags = { ...s.flags, ...give.flags };
    }
    return result(next);
}
function claim(s, id, give) {
    const q = valid(id) ? s.quests[id] : undefined;
    if (!q || q.count !== q.goal || q.paid)
        return result(s, 'inactive');
    const r = trade(s, {}, give);
    if (!r.ok)
        return r;
    return result({ ...r.state, quests: { ...s.quests, [id]: { ...q, paid: true } } });
}
function choose(s, key, branch, give = {}, cost = {}) {
    if (!valid(key) || !valid(branch) || s.choices[key])
        return result(s, 'locked');
    const r = trade(s, cost, give);
    if (!r.ok)
        return r;
    return result({ ...r.state, choices: { ...s.choices, [key]: branch } });
}
function upgrade(s, id, cost, limit = 3) {
    if (!valid(id) || !int(limit))
        return result(s, 'invalid');
    const n = s.ranks[id] || 0;
    if (n >= limit)
        return result(s, 'max');
    const r = trade(s, cost, {});
    if (!r.ok)
        return r;
    return result({ ...r.state, ranks: { ...s.ranks, [id]: n + 1 } });
}
function deploy(s, id) {
    if (id !== '' && (!valid(id) || !s.allies.includes(id)))
        return result(s, 'locked');
    return result({ ...s, ally: id });
}
return { restore, accept, progress, trade, claim, choose, upgrade, deploy };

})();
