/** Shared Chromium launch options for every browser check.
 * CI installs the browser that matches the pinned Playwright. Sandboxes and other
 * runners that already provide a compatible Chromium can point at it instead with
 * BRENTWOOD_CHROMIUM_EXECUTABLE, without installing a second browser.
 */
export function chromiumLaunchOptions(extra = {}) {
  const executablePath = process.env.BRENTWOOD_CHROMIUM_EXECUTABLE?.trim();
  return { headless: true, ...(executablePath ? { executablePath } : {}), ...extra };
}
