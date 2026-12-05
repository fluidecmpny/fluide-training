// Health screening (MANDAT, garde-fous). Not a medical device: the goal is to stop an
// intense programme from being generated for someone showing red flags.

import type { ScreeningAnswers, ScreeningOutcome } from './types';

/**
 * - `refer`: cardiovascular red flag, recent surgery or pregnancy. No programme
 *   without the user confirming a health professional cleared them.
 * - `caution`: joint pain or injury. Programme generated in conservative mode.
 * - `clear`: nothing reported.
 */
export function screen(answers: ScreeningAnswers): ScreeningOutcome {
  if (
    answers.chestPain ||
    answers.dizziness ||
    answers.heartCondition ||
    answers.recentSurgery ||
    answers.pregnancyOrPostpartum
  ) {
    return 'refer';
  }
  if (answers.jointPainOrInjury) return 'caution';
  return 'clear';
}
