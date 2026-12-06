export const ROUTE_LIMITS: Readonly<{ initialGrowthPercent: number; routeGrowthPercent: number }>;
export function routeBudgetFindings(
  report: {
    initial: { before: number; after: number };
    routes: readonly { module: string; before: number | null; after: number }[];
  },
  limits?: { initialGrowthPercent: number; routeGrowthPercent: number },
): string[];
