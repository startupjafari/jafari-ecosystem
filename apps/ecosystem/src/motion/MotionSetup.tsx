import { useEffect } from 'react';
import { initReveal } from './reveal';
import { initPointer } from './pointer';

/**
 * Mount once per page (App does). Starts the shared reveal observer and the delegated
 * pointer effects, and marks `<html>` with `motion-ready` once hiding-before-reveal is safe.
 */
export function MotionSetup() {
  useEffect(() => {
    const stopReveal = initReveal();
    const stopPointer = initPointer();
    return () => {
      stopReveal();
      stopPointer();
    };
  }, []);
  return null;
}
