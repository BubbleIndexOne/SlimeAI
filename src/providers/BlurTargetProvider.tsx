// src/providers/BlurTargetProvider.tsx
// Shares the root BlurTargetView ref so floating overlays can blur the main navigation tree cleanly.

import React, {
  createContext,
  useContext,
  useRef,
  type ComponentRef,
  type RefObject,
} from 'react';
import type { View } from 'react-native';

const BlurTargetContext = createContext<RefObject<ComponentRef<typeof View> | null> | null>(null);

export function BlurTargetProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const targetRef = useRef<ComponentRef<typeof View> | null>(null);
  return <BlurTargetContext.Provider value={targetRef}>{children}</BlurTargetContext.Provider>;
}

export function useBlurTarget(): RefObject<ComponentRef<typeof View> | null> | undefined {
  return useContext(BlurTargetContext) ?? undefined;
}
