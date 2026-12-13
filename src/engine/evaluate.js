import journals from '../data/journals.json';
import providers from '../data/providers.json';
import rules from '../data/rules.json';

const PASS = 'pass';
const FAIL = 'fail';
const UNKNOWN = 'unknown';
const SKIPPED = 'skipped';

const DEFAULT_RESULT_TYPE = 'article';


const compare = (a, operator, b) => {
  switch (operator) {
    case '<=': return a <= b;
    case '>=': return a >= b;
    case '<':  return a < b;
    case '>':  return a > b;
    case '=':  return a === b;
    default:   return null;
  }
};

const checkers = {
  openAccess(rule, { journal }) {
    if (!journal || journal.openAccess == null) return UNKNOWN;
    return journal.openAccess === rule.required ? PASS : FAIL;
  },

  license(rule, { licence, journal }) {
    if (licence && !rule.allowed.includes(licence)) return FAIL;
    if (!journal || !journal.licenses) return UNKNOWN;
    const candidates = licence ? [licence] : journal.licenses;
    const ok = candidates.some(
      l => rule.allowed.includes(l) && journal.licenses.includes(l)
    );
    return ok ? PASS : FAIL;
  },

  embargo(rule, { journal, route }) {
    if (!journal || !journal.embargoMonths) return UNKNOWN;

    const values = rule.appliesWhen?.route
      ? [journal.embargoMonths[route]]
      : Object.values(journal.embargoMonths);

    if (values.length === 0) return FAIL;
    if (values.every(v => v == null)) return UNKNOWN;

    const known = values.filter(v => v != null);
    const ok = known.some(v => compare(v, rule.operator, rule.value));
    if (ok) return PASS;

    return known.length < values.length ? UNKNOWN : FAIL;
  },

  indexation(rule, { journal }) {
    if (!journal || !journal.indexedIn) return UNKNOWN;
    return rule.anyOf.some(i => journal.indexedIn.includes(i)) ? PASS : FAIL;
  },
};


function isValidOn(rule, today) {
  return (!rule.validFrom || rule.validFrom <= today) &&
         (!rule.validTo || rule.validTo >= today);
}

function appliesNow(rule, ctx) {
  if (!rule.appliesWhen) return true;

  for (const [key, expected] of Object.entries(rule.appliesWhen)) {
    if (key === 'route') {
      if (!ctx.journal || !ctx.journal.routes) return UNKNOWN;
      const wanted = Array.isArray(expected) ? expected : [expected];
      if (!wanted.some(r => ctx.journal.routes.includes(r))) return false;
    } else {
      // např. resultType
      const wanted = Array.isArray(expected) ? expected : [expected];
      if (!wanted.includes(ctx[key])) return false;
    }
  }
  return true;
}


function aggregate(results) {
  const used = results.filter(r => r.result !== SKIPPED);
  if (used.length === 0) return 'nelze ověřit';

  const mandatory = used.filter(r => r.mandatory);
  const optional = used.filter(r => !r.mandatory);

  if (mandatory.some(r => r.result === FAIL)) return 'nevyhovuje';
  if (mandatory.some(r => r.result === UNKNOWN)) return 'nelze ověřit';
  if (optional.some(r => r.result !== PASS)) return 'podmíněně vyhovuje';
  return 'vyhovuje';
}


function evaluateProgram(programId, input, today) {
  const journal = journals.find(j => j.id === input.journalId) || null;
  const baseCtx = {
    licence: input.licence || null,
    journal,
    resultType: input.resultType || DEFAULT_RESULT_TYPE,
  };

  const programRules = rules.filter(
    r => r.programId === programId && isValidOn(r, today)
  );

  const results = programRules.map(rule => {
    const base = {
      ruleId: rule.id,
      type: rule.type,
      mandatory: rule.mandatory,
      source: rule.source,
      note: rule.note || '',
    };

    const applies = appliesNow(rule, baseCtx);
    if (applies === false) return { ...base, result: SKIPPED };
    if (applies === UNKNOWN) return { ...base, result: UNKNOWN };

    const check = checkers[rule.type];
    if (!check) return { ...base, result: UNKNOWN };

    const route = rule.appliesWhen?.route;
    const ctx = { ...baseCtx, route: Array.isArray(route) ? route[0] : route };
    return { ...base, result: check({ ...rule }, ctx) };
  });

  return {
    programId,
    status: aggregate(results),
    details: results,
  };
}

export function evaluate(input, today = new Date().toISOString().slice(0, 10)) {
  let programIds;
  if (input.programId) {
    programIds = [input.programId];
  } else if (input.providerId) {
    const provider = providers.find(p => p.id === input.providerId);
    programIds = provider ? provider.programs.map(pr => pr.id) : [];
  } else {
    programIds = providers.flatMap(p => p.programs.map(pr => pr.id));
  }
  return programIds.map(id => evaluateProgram(id, input, today));
}