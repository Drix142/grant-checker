import providers from '../data/providers.json';
import journals from '../data/journals.json';

const LICENCES = ['CC BY', 'CC BY-SA', 'CC BY-NC', 'CC BY-NC-SA', 'CC BY-ND', 'CC BY-NC-ND'];

export default function InputForm({ input, setInput, onSubmit, onReset }) {
  const provider = providers.find(p => p.id === input.providerId);
  const programs = provider ? provider.programs : [];
  const program = programs.find(p => p.id === input.programId);
  const calls = program ? program.calls : [];

  const hasAnything = Object.values(input).some(v => v);

  const change = (field, value) => {
    setInput(prev => {
      const next = { ...prev, [field]: value };
      if (field === 'providerId') { next.programId = ''; next.callId = ''; }
      if (field === 'programId') { next.callId = ''; }
      return next;
    });
  };

  return (
    <form
      className="form"
      onSubmit={e => { e.preventDefault(); onSubmit(); }}
    >
      <label>
        Poskytovatel
        <select value={input.providerId} onChange={e => change('providerId', e.target.value)}>
          <option value="">— nezadáno —</option>
          {providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>

      <label>
        Program
        <select
          value={input.programId}
          onChange={e => change('programId', e.target.value)}
          disabled={!provider}
        >
          <option value="">— nezadáno —</option>
          {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>

      <label>
        Výzva
        <select
          value={input.callId}
          onChange={e => change('callId', e.target.value)}
          disabled={calls.length === 0}
        >
          <option value="">{calls.length === 0 ? '— žádné výzvy v datech —' : '— nezadáno —'}</option>
          {calls.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>

      <label>
        Licence Creative Commons
        <select value={input.licence} onChange={e => change('licence', e.target.value)}>
          <option value="">— nezadáno —</option>
          {LICENCES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </label>

      <label>
        Časopis
        <select value={input.journalId} onChange={e => change('journalId', e.target.value)}>
          <option value="">— nezadáno —</option>
          {journals.map(j => <option key={j.id} value={j.id}>{j.name}</option>)}
        </select>
      </label>

      <div className="buttons">
        <button type="submit" disabled={!hasAnything}>Ověřit</button>
        <button type="button" className="secondary" onClick={onReset}>Vymazat vstupy</button>
      </div>
    </form>
  );
}