import { useState } from 'react';
import { api } from './api.js';
import { SLOTS, formatDate, today } from './format.js';

/** Adds a reading, or edits `reading` when one is given. The API checks every rule. */
export default function ReadingForm({ reading, onSaved, onCancel }) {
  const [date, setDate] = useState(reading?.date ?? today());
  const [slot, setSlot] = useState(reading?.slot ?? 'morning');
  const [value, setValue] = useState(reading?.value ?? '');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaved('');
    setBusy(true);
    try {
      const method = reading ? 'PUT' : 'POST';
      const path = reading ? `/readings/${reading.id}` : '/readings';
      const result = await api(method, path, { date, slot, value });
      setValue('');
      setSaved(`Saved ${result.value} mg/dl for ${formatDate(result.date)}.`);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2>{reading ? 'Edit reading' : 'Add a reading'}</h2>
      <label>
        Date
        <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label>
        Time slot
        <select value={slot} onChange={(e) => setSlot(e.target.value)}>
          {Object.entries(SLOTS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        Glucose (mg/dl)
        {/* A text input, so that typing "abc" reaches validation instead of becoming an empty value. */}
        <input
          inputMode="numeric"
          autoComplete="off"
          autoFocus={Boolean(reading)}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <p className="saved" role="status">{saved}</p>
      <button disabled={busy}>{reading ? 'Save changes' : 'Add reading'}</button>
      {reading && (
        <button type="button" className="quiet" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
