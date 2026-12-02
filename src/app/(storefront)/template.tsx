import React from "react";

// Intentionally a plain pass-through: a fade-in wrapper here made every page
// start invisible on navigation, which looked like a flash/reload on phones.
export default function StorefrontTemplate({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
