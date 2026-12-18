import type { QuestionItem } from '../types';

/**
 * Required default interview questions prepared for every exhibitor.
 */
export const DEFAULT_QUESTIONS: readonly QuestionItem[] = [
  {
    id: 'default-q1',
    text: 'いま特に力を入れて解決しようとしている課題は何ですか？',
    isDefault: true,
    scope: 'default',
  },
  {
    id: 'default-q2',
    text: '現在、どのような方に一番活用されていますか？',
    isDefault: true,
    scope: 'default',
  },
  {
    id: 'default-q3',
    text: '次にどのような連携や相談ができそうですか？',
    isDefault: true,
    scope: 'default',
  },
] as const;

export const EVENT_INFO = {
  appName: 'DIGICONX-Companion',
  eventName: 'TOKYO DIGICONX 2027',
  eventDates: '2027/1/13–15',
} as const;
