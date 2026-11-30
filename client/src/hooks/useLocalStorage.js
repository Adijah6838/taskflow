// src/hooks/useLocalStorage.js
// Custom hook: like useState, but persisted to localStorage.
// useEffect loads on mount, and saves on every change.
import { useState, useEffect } from 'react';

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return initialValue;
      return JSON.parse(raw);
    } catch {
      // Corrupted storage -> fall back, don't crash
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full / blocked -> ignore, app still works in memory
    }
  }, [key, value]);

  return [value, setValue];
}