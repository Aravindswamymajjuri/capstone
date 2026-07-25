import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import Icon from './Icon.jsx';
import { Button, Input } from './ui.jsx';

const FeedbackCtx = createContext(null);
export const useFeedback = () => useContext(FeedbackCtx);

// One provider for toasts + a promise-based prompt/confirm modal, so pages
// never fall back to the browser's blocking prompt()/alert().
export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null); // { title, label, ..., resolve }

  const toast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  // ask({ title, message, label, placeholder, input, confirmText, tone })
  // resolves to the entered string (input) or true (confirm); null on cancel.
  const ask = useCallback((opts) => new Promise((resolve) => setDialog({ input: true, ...opts, resolve })), []);

  const close = (value) => { dialog?.resolve(value); setDialog(null); };

  return (
    <FeedbackCtx.Provider value={{ toast, ask }}>
      {children}

      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} role="status"
            className={`pointer-events-auto flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm text-white shadow-lg ${t.type === 'error' ? 'bg-red-600' : 'bg-brand-800'}`}>
            <Icon name={t.type === 'error' ? 'bell' : 'check'} size={16} /> {t.message}
          </div>
        ))}
      </div>

      {dialog && <PromptModal dialog={dialog} onClose={close} />}
    </FeedbackCtx.Provider>
  );
}

function PromptModal({ dialog, onClose }) {
  const [value, setValue] = useState(dialog.defaultValue || '');
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    onClose(dialog.input ? value : true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onMouseDown={() => onClose(null)}>
      <form
        onMouseDown={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="w-full max-w-sm rounded-xl border border-line bg-white p-5 shadow-xl"
      >
        <h3 className="font-display text-lg font-semibold text-brand-900">{dialog.title}</h3>
        {dialog.message && <p className="mt-1 text-sm text-gray-500">{dialog.message}</p>}
        {dialog.input && (
          <label className="mt-4 block">
            {dialog.label && <span className="mb-1 block text-xs font-medium text-gray-500">{dialog.label}</span>}
            <Input autoFocus type={dialog.type || 'text'} placeholder={dialog.placeholder}
              value={value} onChange={(e) => setValue(e.target.value)} />
          </label>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="rounded-lg px-4 py-2 text-sm text-gray-500 hover:bg-gray-100" onClick={() => onClose(null)}>Cancel</button>
          <Button type="submit" variant={dialog.tone === 'danger' ? 'danger' : 'primary'}>{dialog.confirmText || 'Confirm'}</Button>
        </div>
      </form>
    </div>
  );
}
