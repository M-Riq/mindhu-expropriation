import { useState, useEffect } from 'react';

function getHash(): string {
  const hash = window.location.hash.replace('#', '');
  return hash || '/dashboard';
}

function matchPattern(
  pattern: string,
  path: string
): Record<string, string> | null {
  const patternParts = pattern.split('/');
  const pathParts = path.split('/');
  if (patternParts.length !== pathParts.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

export function navigate(path: string): void {
  window.location.hash = path;
}

export function useRouter() {
  const [path, setPath] = useState(getHash);

  useEffect(() => {
    const handler = () => setPath(getHash());
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  function match(pattern: string): Record<string, string> | null {
    return matchPattern(pattern, path);
  }

  return { path, navigate, match };
}
