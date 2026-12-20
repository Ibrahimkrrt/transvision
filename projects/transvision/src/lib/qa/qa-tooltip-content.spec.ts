import { QaIssue } from './qa-checks';
import { qaTooltipContent } from './qa-tooltip-content';

describe('qaTooltipContent', () => {
  it('uses the top issue for tone and label and lists every issue', () => {
    const issues: QaIssue[] = [
      { type: 'missing', severity: 'error', label: 'Missing', detail: 'd1' },
      { type: 'untranslated', severity: 'info', label: 'Untranslated', detail: 'd2' },
    ];
    expect(qaTooltipContent('a.b', issues)).toEqual({
      tone: 'error',
      label: 'Missing',
      key: 'a.b',
      issues: [
        { label: 'Missing', detail: 'd1', tone: 'error' },
        { label: 'Untranslated', detail: 'd2', tone: 'info' },
      ],
    });
  });
});
