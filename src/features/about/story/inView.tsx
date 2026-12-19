import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent, type View } from 'react-native';

type Listener = () => void;
const ScrollWatch = createContext<{ subscribe: (fn: Listener) => () => void } | null>(null);

/** Lets parts of a long page learn when they first scroll into view, without re-rendering the page on every frame. */
export function useScrollWatch() {
  const listeners = useRef(new Set<Listener>());
  const onScroll = useCallback((_: NativeSyntheticEvent<NativeScrollEvent>) => { listeners.current.forEach(fn => fn()); }, []);
  const value = useMemo(() => ({ subscribe: (fn: Listener) => { listeners.current.add(fn); return () => { listeners.current.delete(fn); }; } }), []);
  const Provider = useCallback(({ children }: { children: ReactNode }) => <ScrollWatch.Provider value={value}>{children}</ScrollWatch.Provider>, [value]);
  return { onScroll, Provider };
}

/** Becomes true once, when the view's top passes 85% of the screen height. Stays true. */
export function useSeenOnce(ref: RefObject<ComponentRef<typeof View> | null>) {
  const watch = useContext(ScrollWatch); const { height } = useWindowDimensions();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen) return;
    const check = () => ref.current?.measureInWindow((_x, y, _w, h) => { if (h > 0 && y < height * .85) setSeen(true); });
    check();
    const timer = setTimeout(check, 300);
    const off = watch?.subscribe(check);
    return () => { clearTimeout(timer); off?.(); };
  }, [seen, watch, ref, height]);
  return seen;
}
