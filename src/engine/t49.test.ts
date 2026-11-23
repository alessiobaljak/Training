import { describe, expect, it } from 'vitest';
import { CIRCUIT_SESSIONS, findCircuitSession } from '../data/circuit.ts';
import { getExercise } from '../data/exercises.ts';
import { PROGRESSION_SCALES, getProgressionStep } from '../data/progressions.ts';
import { addDays } from './dates.ts';
import { cambiaMisura, evaluateProgression, gradinoVicino, initialExerciseState, livelliNelBlocco } from './progression.ts';
import { resolveBlockRange } from './ranges.ts';
import { reviewWeek } from './review.ts';
import { programWeek, weekEndDate } from './schedule.ts';
import { loggedExercise, sets } from './__fixtures.ts';
import type { ExerciseState, LevelIndex, LoggedSession, ProgramBlock } from '../types/index.ts';

/*
 * T-49: nessuna salita a un gradino che cambia misura. Al gradino 3 l'hollow
 * hold (30-45″) saliva all'hanging knee raise, un esercizio a ripetizioni.
 * Specifica: training/reports/2026-11-22-training-verticale.md, T-49.
 */

const HOLLOW = 'hollow-hold';
const INIZIO = '2026-03-02';
const B3 = findCircuitSession('circuito-3')?.blocks.find((b) => b.code === 'B3') as ProgramBlock;
const stato = (level: LevelIndex): ExerciseState => ({ ...initialExerciseState(getExercise(HOLLOW)), level });

let n = 0;
function seduta(date: string, valori: readonly number[], level: LevelIndex): LoggedSession {
  n += 1;
  return {
    id: `${date}-${String(n)}`,
    date,
    week: programWeek(INIZIO, date),
    sessionId: 'circuito-3',
    status: 'completed',
    exercises: [{ ...loggedExercise(HOLLOW, sets(valori), { blockCode: 'B3', tempoRespected: true }), level }],
    note: null,
  };
}

describe('T-49 · una scala che cambia misura', () => {
  it('solo il core cambia misura: secondi 1-3, ripetizioni 4-6', () => {
    for (const scala of PROGRESSION_SCALES) {
      const misure = scala.steps.map((step) => step.measurement);
      if (scala.pattern === 'core') expect(misure).toEqual(['seconds', 'seconds', 'seconds', 'reps', 'reps', 'reps']);
      else expect(misure, scala.pattern).toEqual([null, null, null, null, null, null]);
    }
  });

  it('in ogni blocco il gradino proponibile più alto ha la misura dell’esercizio', () => {
    for (const session of CIRCUIT_SESSIONS) {
      for (const block of session.blocks) {
        const exercise = getExercise(block.exercise);
        if (exercise.pattern === null) continue;
        const livelli = livelliNelBlocco(exercise.pattern, block);
        const alto = livelli.at(-1);
        if (alto === undefined) continue;
        const misura = getProgressionStep(exercise.pattern, alto).measurement;
        expect(misura === null || misura === exercise.measurement, `${session.id}/${block.code}`).toBe(true);
      }
    }
  });

  it('il selettore della Seduta 3 · B3 offre i gradini 1-3, e dal 3 non si sale', () => {
    expect(livelliNelBlocco('core', B3)).toEqual([1, 2, 3]);
    expect(gradinoVicino('core', 3, 1, B3)).toBeNull();
    expect(gradinoVicino('core', 2, 1, B3)).toBe(3);
    expect(cambiaMisura('core', 4, B3)).toBe(true);
  });

  it('hollow hold al 3, tutto sopra 45″: leve finite con il testo, nessun gradino 4', () => {
    const sedute = [seduta('2026-03-04', [40, 40, 40], 3), seduta('2026-03-18', [48, 47, 46], 3), seduta('2026-03-25', [50, 48, 46], 3)];
    const r = reviewWeek({
      week: 4,
      sessions: sedute,
      states: new Map([[HOLLOW, stato(3)]]),
      tests: new Map(),
      weekEnd: weekEndDate(INIZIO, 4),
      today: addDays(weekEndDate(INIZIO, 4), 1),
      decisioni: [],
    });
    expect(r.verdicts).toEqual([]);
    expect(r.alMassimo).toEqual([
      expect.objectContaining({
        exercise: HOLLOW,
        motivo: 'leve-finite',
        testo:
          'Hollow hold: 45″ pieni in tutte le serie. Il gradino dopo, l’hanging knee raise, si misura a ripetizioni e non sta in questo blocco: qui le leve sono finite.',
      }),
    ]);
  });

  it('a fine seduta la variante non porta al 4', () => {
    const exercise = getExercise(HOLLOW);
    const valutazione = evaluateProgression({
      block: B3,
      exercise,
      state: stato(3),
      logged: { ...loggedExercise(HOLLOW, sets([46, 46, 46]), { blockCode: 'B3', tempoRespected: true }), level: 3 },
      range: resolveBlockRange(B3, exercise, new Map()),
      week: 4,
      currentMaxReps: null,
      salita: { consentita: true, inizio: '2026-03-04', dal: '2026-03-18' },
      rientro: null,
      aumentoRecente: null,
    });
    expect(valutazione.suggestion?.nextState.level ?? 3).toBeLessThanOrEqual(3);
    expect(valutazione.levers.find((l) => l.lever === 'variant')?.available).toBe(false);
  });
});
