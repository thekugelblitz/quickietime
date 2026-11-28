import { isLandingTool } from '@/lib/tool-landings';

type ToolEvent = 'qt_tool_generation_completed' | 'qt_tool_result_copied' | 'qt_tool_signup_clicked';

/** Intentionally allowlist event names and tool identifiers. Never pass user text or identity. */
export function trackToolEvent(event: ToolEvent, tool: string) {
  if (typeof window === 'undefined' || !isLandingTool(tool) || window.location.hostname !== 'qtai.click' ||
      window.location.pathname.replace(/\/$/, '') !== '/tools/' + tool) return;
  if (!['qt_tool_generation_completed', 'qt_tool_result_copied', 'qt_tool_signup_clicked'].includes(event)) return;
  try {
    if (localStorage.getItem('qt-analytics') !== 'yes' || !document.querySelector('[data-analytics-preference]')) return;
    const page = window as Window & { dataLayer?: Record<string, string>[] };
    (page.dataLayer ??= []).push({ event, tool_id: tool, tool_surface: 'landing' });
  } catch {
    // Do not interrupt the tool if storage or measurement is unavailable.
  }
}
