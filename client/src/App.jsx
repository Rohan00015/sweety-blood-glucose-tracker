import { useState } from 'react';
import { clearSession, loadSession, saveSession } from './api.js';
import AuthForm from './AuthForm.jsx';
import History from './History.jsx';
import ReadingForm from './ReadingForm.jsx';
import Report from './Report.jsx';

export default function App() {
  const [session, setSession] = useState(loadSession);
  const [editing, setEditing] = useState(null);
  // Goes up by 1 after every add, edit or delete, which makes the report and history reload.
  const [version, setVersion] = useState(0);

  function handleLogin(newSession) {
    saveSession(newSession);
    setSession(newSession);
  }

  function handleLogout() {
    clearSession();
    setEditing(null);
    setSession(null);
  }

  function handleChanged() {
    setEditing(null);
    setVersion((current) => current + 1);
  }

  if (!session) return <AuthForm onLogin={handleLogin} />;

  return (
    <>
      <header className="topbar">
        <h1>Sweety</h1>
        <span className="user">{session.user.name}</span>
        <button type="button" className="quiet" onClick={handleLogout}>
          Log out
        </button>
      </header>
      <main className="dashboard">
        {/* The key resets the form when switching between adding and editing. */}
        <ReadingForm
          key={editing?.id ?? 'new'}
          reading={editing}
          onSaved={handleChanged}
          onCancel={() => setEditing(null)}
        />
        <Report version={version} />
        <History version={version} onEdit={setEditing} onDeleted={handleChanged} />
      </main>
    </>
  );
}
