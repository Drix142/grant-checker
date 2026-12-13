import providers from '../data/providers.json';

const TYPE_LABELS = {
  openAccess: 'Open Access',
  license: 'Licence',
  embargo: 'Embargo',
  indexation: 'Indexace',
};

const RESULT_LABELS = {
  pass: 'splněno',
  fail: 'nesplněno',
  unknown: 'nelze ověřit',
  skipped: 'nepoužito',
};

const STATUS_CLASS = {
  'vyhovuje': 'ok',
  'podmíněně vyhovuje': 'warn',
  'nevyhovuje': 'bad',
  'nelze ověřit': 'unknown',
};

function programName(programId) {
  for (const p of providers) {
    const pr = p.programs.find(x => x.id === programId);
    if (pr) return `${p.name} – ${pr.name}`;
  }
  return programId;
}

function advice(result) {
  const lines = [];
  for (const d of result.details) {
    const label = TYPE_LABELS[d.type] || d.type;
    if (d.result === 'fail') lines.push(`Nesplněno: ${label} (${d.ruleId}${d.mandatory ? '' : ', doporučení'}).`);
    if (d.result === 'unknown') lines.push(`Nelze ověřit: ${label} (${d.ruleId}), chybí údaj o časopisu.`);
  }
  if (result.details.length === 0) lines.push('Pro tento program nejsou v datech evidována platná pravidla.');
  return lines;
}

export default function ResultTable({ results, hint }) {
  if (!results) return null;

  return (
    <section className="results">
      <h2>Výsledek ověření</h2>
      {hint && <p className="hint">{hint}</p>}
      {results.length === 0 && <p>Nebylo co ověřit.</p>}

      {results.map(r => (
        <details key={r.programId} className="result-card" open>
          <summary>
            <span className="program">{programName(r.programId)}</span>
            <span className={`badge ${STATUS_CLASS[r.status]}`}>{r.status}</span>
          </summary>

          <table>
            <thead>
              <tr>
                <th>Pravidlo</th>
                <th>Typ</th>
                <th>Závaznost</th>
                <th>Výsledek</th>
                <th>Zdroj</th>
              </tr>
            </thead>
            <tbody>
              {r.details.map(d => (
                <tr key={d.ruleId}>
                  <td>{d.ruleId}</td>
                  <td>{TYPE_LABELS[d.type] || d.type}</td>
                  <td>{d.mandatory ? 'povinné' : 'doporučené'}</td>
                  <td className={`res-${d.result}`}>{RESULT_LABELS[d.result]}</td>
                  <td>
                    {d.source?.url
                      ? <a href={d.source.url} target="_blank" rel="noreferrer">{d.source.document}</a>
                      : d.source?.document}
                    {d.source?.clause && <div className="clause">{d.source.clause}</div>}
                    {d.note && <div className="note">{d.note}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {(r.status === 'nelze ověřit' || r.status === 'nevyhovuje' || r.status === 'podmíněně vyhovuje') && (
            <ul className="advice">
              {advice(r).map((line, i) => <li key={i}>{line}</li>)}
            </ul>
          )}
        </details>
      ))}
    </section>
  );
}