import { useEffect, useState } from 'react';
import { useGame } from '../game/useGame';

/** Shows the latest action failure for a couple of seconds. */
export function ToastView() {
  const toast = useGame((s) => s.toast);
  const [visibleId, setVisibleId] = useState<number | null>(null);

  useEffect(() => {
    if (!toast) return;
    setVisibleId(toast.id);
    const timer = setTimeout(() => setVisibleId(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast || visibleId !== toast.id) return null;
  return <div className="toast panel">{toast.text}</div>;
}
