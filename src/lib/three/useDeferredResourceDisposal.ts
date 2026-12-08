"use client";

import { useEffect, useRef } from "react";

interface DisposableResource {
  dispose: () => void;
}

export function useDeferredResourceDisposal(resource: DisposableResource | null) {
  const pendingDisposals = useRef(new Map<DisposableResource, number>());

  useEffect(() => {
    if (!resource) return undefined;
    const disposals = pendingDisposals.current;
    const pendingTimer = disposals.get(resource);
    if (pendingTimer !== undefined) {
      window.clearTimeout(pendingTimer);
      disposals.delete(resource);
    }

    return () => {
      const timer = window.setTimeout(() => {
        resource.dispose();
        disposals.delete(resource);
      }, 0);
      disposals.set(resource, timer);
    };
  }, [resource]);
}
