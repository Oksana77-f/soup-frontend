import { dataText, h, svg } from './dom';

export type StatusKey = 'released' | 'beta' | 'in_development' | 'other' | 'archived';

interface StatusInfo {
  /** Short name in the filters. */
  label: string;
  /** Full explanation on cards and project pages. */
  meaning: string;
  /** Answer to "Can I use it today?". */
  answer: string;
}

/** In the order in which the home page shows the projects. */
export const STATUSES: Record<StatusKey, StatusInfo> = {
  released: { label: 'Released', meaning: 'Released, ready to use today', answer: 'Yes' },
  beta: { label: 'Beta', meaning: 'Beta, open to try', answer: 'Only as a beta' },
  in_development: { label: 'In development', meaning: 'In development, not available yet', answer: 'Not yet' },
  other: { label: 'Other', meaning: 'Status not given', answer: 'Not stated' },
  archived: { label: 'Archived', meaning: 'Archived, no longer developed', answer: 'No longer' },
};

export const STATUS_KEYS = Object.keys(STATUSES) as StatusKey[];

export function statusKey(status: string): StatusKey {
  return STATUS_KEYS.find((key) => key === status && key !== 'other') ?? 'other';
}

/** A status we do not know is shown exactly as given in the data, marked as a status. */
export function statusText(status: string, field: keyof StatusInfo): string {
  const key = statusKey(status);
  if (key !== 'other') return STATUSES[key][field];
  if (!status) return STATUSES.other[field];
  return field === 'meaning' ? `Status: ${status}` : status;
}

export function statusBadge(status: string): HTMLElement {
  return h(
    'p',
    { class: 'status', 'data-status': statusKey(status) },
    statusDot(),
    dataText('span', statusText(status, 'meaning')),
  );
}

/** Its shape and colour come from the nearest data-status. */
export function statusDot(): SVGSVGElement {
  return svg(
    '0 0 12 12',
    { class: 'status-dot' },
    { d: 'M6 1A5 5 0 0 0 6 11Z', class: 'status-dot-half' },
    { d: 'M6 1A5 5 0 0 1 6 11Z', class: 'status-dot-rest' },
    { d: 'M6 1A5 5 0 0 1 6 11A5 5 0 0 1 6 1Z', class: 'status-dot-ring' },
  );
}
