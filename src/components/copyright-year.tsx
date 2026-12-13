"use client";

import { useEffect, useState } from "react";

/**
 * The current year is read on the client so the page can stay
 * statically prerendered.
 */
export function CopyrightYear() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return year === null ? null : <>{year} </>;
}
