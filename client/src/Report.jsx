import { useEffect, useState } from 'react';
import { api } from './api.js';
import { SLOTS, formatRange, today } from './format.js';

const TYPES = { daily: 'Daily', 'month-to-date': 'Month to date', monthly: 'Previous month' };

export default function Report({ version }) {
  const [type, setType] = useState('daily');
  const [date, setDate] = useState(today);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!date) return; // The date input is empty while the user is typing.
    let outdated = false; // Ignore a slow answer if another report was picked meanwhile.
    api('GET', `/reports/${type}?date=${date}`)
      .then((data) => {
        if (outdated) return;
        setReport(data);
        setError('');
      })
      .catch((err) => !outdated && setError(err.message));
    return () => {
      outdated = true;
    };
  }, [type, date, version]);

  return (
    <section className="card" aria-labelledby="report-title">
      <h2 id="report-title">Report</h2>
      <div className="report-controls">
        <div className="tabs" role="group" aria-label="Report type">
          {Object.entries(TYPES).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={key === type} onClick={() => setType(key)}>
              {label}
            </button>
          ))}
        </div>
        <label>
          Selected date
          <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!error && report && <ReportBody report={report} />}
    </section>
  );
}

function ReportBody({ report }) {
  const range = formatRange(report.from, report.to);

  if (report.count === 0) {
    return (
      <p className="empty">
        <strong>No readings for {range}.</strong>
        Add one and it will show up here.
      </p>
    );
  }

  return (
    <>
      <h3>{range}</h3>
      <dl className="stats">
        <Stat label="Average" value={report.average.toFixed(1)} unit="mg/dl" />
        <Stat label="Highest" value={report.highest} unit="mg/dl" />
        <Stat label="Lowest" value={report.lowest} unit="mg/dl" />
        <Stat label="Readings" value={report.count} />
      </dl>
      {report.readings && (
        <ul className="slots">
          {Object.entries(SLOTS).map(([slot, label]) => {
            const reading = report.readings.find((item) => item.slot === slot);
            return (
              <li key={slot}>
                <span>{label}</span>
                {reading ? <strong>{reading.value} mg/dl</strong> : <span className="muted">Not recorded</span>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Stat({ label, value, unit }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {value} {unit && <small>{unit}</small>}
      </dd>
    </div>
  );
}
