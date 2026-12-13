import { useState } from 'react';
import InputForm from './components/InputForm';
import ResultTable from './components/ResultTable';
import { evaluate } from './engine/evaluate';
import './App.css';

const EMPTY = { providerId: '', programId: '', callId: '', licence: '', journalId: '' };

export default function App() {
  const [input, setInput] = useState(EMPTY);
  const [results, setResults] = useState(null);
  const [hint, setHint] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = () => {
    if (!Object.values(input).some(v => v)) {
      setMessage('Zadejte alespoň jeden vstup.');
      setResults(null);
      return;
    }
    setMessage('');

    const grantGiven = input.providerId || input.programId;
    setHint(grantGiven && !input.journalId
      ? 'Pro dokončení ověření zvolte časopis.'
      : '');

    setResults(evaluate(input));
  };

  const handleReset = () => {
    setInput(EMPTY);
    setResults(null);
    setHint('');
    setMessage('');
  };

  return (
    <main>
      <h1>Ověření kompatibility grantových podmínek, licence a časopisu</h1>
      <p className="demo">
        Prototyp. Časopisy jsou fiktivní (DEMO), pravidla poskytovatelů jsou koncept
        a nemají charakter právního výkladu.
      </p>

      <InputForm input={input} setInput={setInput} onSubmit={handleSubmit} onReset={handleReset} />
      {message && <p className="error">{message}</p>}
      <ResultTable results={results} hint={hint} />
    </main>
  );
}