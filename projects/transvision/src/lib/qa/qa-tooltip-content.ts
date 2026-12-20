import { KeyTooltipContent, KeyTooltipTone } from '../edit/key-tooltip';
import { QaIssue, QaSeverity } from './qa-checks';

export const SEVERITY_TONE: Record<QaSeverity, KeyTooltipTone> = {
  error: 'error',
  warning: 'qa',
  info: 'info',
};

// The tooltip content for an element with QA issues (most severe first). Shared by the
// [tvEditable] directive and the dev tools panel so both show the same tooltip.
export function qaTooltipContent(key: string, issues: QaIssue[]): KeyTooltipContent {
  return {
    tone: SEVERITY_TONE[issues[0].severity],
    label: issues[0].label,
    key,
    issues: issues.map((issue) => ({
      label: issue.label,
      detail: issue.detail,
      tone: SEVERITY_TONE[issue.severity],
    })),
  };
}
