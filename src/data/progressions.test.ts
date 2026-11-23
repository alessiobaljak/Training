import { describe, expect, it } from 'vitest';
import { PROGRESSION_SCALES, adjacentLevel, getProgressionScale, getProgressionStep } from './progressions.ts';
import { DEVIAZIONI_GRADINO, applicaDeviazioneGradino } from './deviations.ts';
import { MOTOR_PATTERNS, OVERLOAD_LEVERS, ECCENTRIC_TEMPO_LADDER, ISO_PAUSE_LADDER } from '../types/index.ts';
import type { LevelIndex, MotorPattern } from '../types/index.ts';

/** Seconda trascrizione, indipendente, della tabella delle scale di progressione. */
const EXPECTED: ReadonlyArray<readonly [MotorPattern, readonly string[]]> = [
  [
    'vertical-pull',
    [
      'Trazioni assistite con elastico',
      'Trazioni negative 5"',
      'Trazioni complete',
      'Trazioni con pausa 1" in alto',
      'Archer / L-sit pull-up',
      'Trazioni zavorrate',
    ],
  ],
  [
    'horizontal-pull',
    [
      'Rematore inverso piedi a terra',
      'Rematore TRX a 45°',
      'Rematore TRX orizzontale',
      'Piedi rialzati + pausa 1"',
      'Rematore monobraccio TRX',
      // Non è la dicitura della scheda: vedi il test dedicato più sotto.
      'Rematore monobraccio piedi rialzati',
    ],
  ],
  [
    'horizontal-push',
    [
      'Push-up su rialzo',
      'Push-up a terra',
      'Push-up declinati',
      'Pseudo-planche push-up',
      'Archer push-up',
      'Push-up zavorrati / anelli',
    ],
  ],
  [
    'vertical-push',
    [
      'Pike push-up a terra',
      'Pike push-up piedi rialzati',
      'Negative HSPU al muro 5"',
      'HSPU al muro parziali',
      'HSPU al muro complete',
      'HSPU con deficit',
    ],
  ],
  [
    'dip',
    [
      'Dip tra due panche',
      'Dip negativi alle parallele',
      'Dip completi alle parallele',
      'Dip con pausa 1" in basso',
      'Dip agli anelli',
      'Dip zavorrati',
    ],
  ],
  [
    'single-leg-squat',
    [
      'Split squat a terra',
      'Bulgarian split squat',
      'Bulgarian con pausa 2"',
      'Skater squat',
      'Shrimp squat',
      'Pistol squat / zavorra',
    ],
  ],
  [
    'posterior-chain',
    [
      'Glute bridge monopodalico',
      'Nordic eccentrico assistito elastico',
      'Nordic eccentrico 5" completo',
      'Nordic eccentrico 8"',
      'Nordic con risalita assistita',
      'Nordic completo',
    ],
  ],
  [
    'core',
    [
      'Plank 45"',
      'Hollow hold ginocchia piegate',
      'Hollow hold completo',
      'Hanging knee raise',
      'Hanging leg raise',
      'Ab wheel completo / L-sit',
    ],
  ],
];

/**
 * Le nove scale che il foglio non ha.
 *
 * Tenute in una tabella separata apposta: `EXPECTED` qui sopra è la seconda
 * trascrizione del foglio Scale_Progressioni e resta il confronto con la
 * scheda. Queste invece sono state scritte per l'app, perché il foglio
 * prescriveva sei esercizi già nella loro forma avanzata e non offriva nessun
 * gradino più facile. Mescolarle avrebbe fatto sembrare trascritto quello che
 * è stato deciso.
 */
const AGGIUNTE: ReadonlyArray<readonly [MotorPattern, readonly string[]]> = [
  [
    'hip-thrust',
    [
      'Glute bridge a terra, due gambe',
      'Hip thrust spalle su panca, due gambe',
      'Glute bridge monopodalico a terra',
      'Hip thrust monopodalico, spalle su panca',
      'Hip thrust monopodalico con pausa 2"',
      'Hip thrust monopodalico zavorrato',
    ],
  ],
  [
    'hip-hinge',
    [
      'Hip hinge a due gambe con bastone',
      'RDL a due gambe a corpo libero',
      'Single-leg RDL con mano d’appoggio',
      'Single-leg RDL a corpo libero',
      'Single-leg RDL con pausa 2" in basso',
      'Single-leg RDL zavorrato',
    ],
  ],
  [
    'calf',
    [
      'Due gambe, range parziale',
      'Due gambe, range completo',
      'Monopodalico, range parziale',
      'Monopodalico, range completo',
      'Monopodalico con pausa 2" in basso',
      'Monopodalico zavorrato',
    ],
  ],
  [
    'step-up',
    [
      'Box a metà tibia',
      'Box all’altezza del ginocchio',
      'Ginocchio+, discesa 2" senza slancio',
      'Box sopra il ginocchio',
      'Con pausa 2" in alto',
      'Zavorrato',
    ],
  ],
  [
    'sissy-squat',
    [
      'Con due mani d’appoggio',
      'Con una mano d’appoggio',
      'A corpo libero',
      'Con pausa 2" in basso',
      'A braccia incrociate',
      'Con eccentrica 5"',
    ],
  ],
  [
    'handstand',
    [
      'Plank a mani alte contro il muro',
      'Verticale al muro, schiena al muro',
      'Verticale al muro, pancia al muro',
      'Verticale al muro con una gamba staccata',
      'Tentativi di verticale libera',
      'Verticale libera tenuta',
    ],
  ],
  [
    'wall-sit',
    [
      'Sopra il parallelo',
      'Cosce parallele a 90°',
      'A 90° con le braccia incrociate',
      'A 90° con una gamba sollevata',
      'Monopodalico, coscia parallela',
      'Monopodalico con il piede su un rialzo',
    ],
  ],
  [
    'l-sit',
    [
      'Appoggio a terra, piedi che sfiorano',
      'Tuck sit: ginocchia al petto',
      'Advanced tuck: bacino sotto, ginocchia avanti',
      'Una gamba distesa, l’altra raccolta',
      'L-sit completo',
      'L-sit ai parallettes, 20"',
    ],
  ],
  [
    'hang',
    [
      'Sospensione con i piedi che sfiorano terra',
      'Dead hang a due mani',
      'Dead hang con presa a pinza sulla trave',
      'Dead hang a una mano con l’altra sul polso',
      'Dead hang a una mano',
      'Dead hang a una mano su asciugamano',
    ],
  ],
];

describe('progressions.ts — 17 scale da 6 livelli', () => {
  it('copre tutti e soli gli schemi motori dichiarati', () => {
    expect(PROGRESSION_SCALES).toHaveLength(17);
    expect(PROGRESSION_SCALES.map((s) => s.pattern)).toEqual([...MOTOR_PATTERNS]);
  });

  it('le otto del foglio e le nove aggiunte coprono tutto, senza sovrapporsi', () => {
    const dalFoglio = EXPECTED.map(([pattern]) => pattern);
    const aggiunte = AGGIUNTE.map(([pattern]) => pattern);
    expect(dalFoglio).toHaveLength(8);
    expect(aggiunte).toHaveLength(9);
    expect([...dalFoglio, ...aggiunte].sort()).toEqual([...MOTOR_PATTERNS].sort());
  });

  it.each(EXPECTED)('la scala %s corrisponde alla scheda', (pattern, names) => {
    const scale = getProgressionScale(pattern);
    /*
     * Le differenze volute passano da `DEVIAZIONI_GRADINO`, non da una
     * correzione di questa tabella: `EXPECTED` è la trascrizione del foglio e
     * riscriverla per far passare un test cancellerebbe la prova.
     */
    const attesi = names.map((name, index) =>
      applicaDeviazioneGradino(pattern, (index + 1) as LevelIndex, name),
    );
    expect(scale.steps.map((s) => s.name)).toEqual(attesi);
    expect(scale.steps.map((s) => s.level)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('ogni deviazione dichiarata sui gradini corrisponde a una riga vera del foglio', () => {
    // Una deviazione che non trova la sua riga non devia niente: resta scritta
    // nel registro e nasconde il fatto che il nome è cambiato altrove.
    for (const deviazione of DEVIAZIONI_GRADINO) {
      /* Anche le scale aggiunte hanno una prima trascrizione: il gradino 1 della verticale (D-25) devia da quella. */
      const dalFoglio = [...EXPECTED, ...AGGIUNTE].find(([pattern]) => pattern === deviazione.schema);
      expect(dalFoglio, deviazione.schema).toBeDefined();
      expect(dalFoglio?.[1][deviazione.livello - 1], deviazione.scheda).toBe(deviazione.scheda);
      expect(getProgressionStep(deviazione.schema, deviazione.livello).name).toBe(deviazione.app);
    }
  });

  it.each(AGGIUNTE)('la scala aggiunta %s corrisponde a quella dichiarata', (pattern, names) => {
    const scale = getProgressionScale(pattern);
    expect(scale.steps.map((s) => s.name)).toEqual(
      names.map((name, index) => applicaDeviazioneGradino(pattern, (index + 1) as LevelIndex, name)),
    );
    expect(scale.steps.map((s) => s.level)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('usa slug di livello unici in tutto il seed', () => {
    const slugs = PROGRESSION_SCALES.flatMap((s) => s.steps.map((step) => step.slug));
    expect(slugs).toHaveLength(102);
    expect(new Set(slugs).size).toBe(102);
  });

  it('getProgressionStep restituisce il gradino richiesto', () => {
    expect(getProgressionStep('dip', 5).name).toBe('Dip agli anelli');
    expect(getProgressionStep('core', 1).name).toBe('Plank 45"');
  });

  it('il livello 6 della trazione orizzontale non richiede zavorra', () => {
    // La scheda scrive "Rematore inverso zavorrato", ma il foglio Zavorra non
    // elenca i rematori tra gli esercizi zavorrabili: il gradino sarebbe
    // irraggiungibile. Sostituito con una progressione a corpo libero.
    const top = getProgressionStep('horizontal-pull', 6);
    expect(top.name).toBe('Rematore monobraccio piedi rialzati');
    expect(top.name.toLowerCase()).not.toContain('zavorr');
  });

  it('ogni gradino che nomina la zavorra appartiene a uno schema zavorrabile', () => {
    const zavorrati = PROGRESSION_SCALES.filter((scale) =>
      scale.steps.some((step) => step.name.toLowerCase().includes('zavorr')),
    ).map((scale) => scale.pattern);
    expect([...zavorrati].sort()).toEqual(
      [
        'dip',
        'horizontal-push',
        'vertical-pull',
        /*
         * Lo squat monopodalico non c'è più: il gradino 6 era «Pistol squat /
         * zavorra» e ora è «Pistol squat». La zavorra resta ammessa
         * sull'esercizio, ma come leva 5, non come nome di una variante.
         */
        /*
         * Le quattro aggiunte dove il carico è la progressione naturale: un
         * manubrio sull'anca nell'hip thrust, in mano nel single-leg RDL e nel
         * calf, sulle spalle nello step-up. Il sissy squat non c'è: un peso su
         * un ginocchio già molto flesso aggiunge taglio senza aggiungere
         * lavoro ai quadricipiti.
         */
        'hip-thrust',
        'hip-hinge',
        'calf',
        'step-up',
      ].sort(),
    );
  });

  it('solleva su uno schema motorio sconosciuto', () => {
    // @ts-expect-error: il tipo lo impedisce, il runtime deve comunque difendersi.
    expect(() => getProgressionScale('schema-inventato')).toThrow(/sconosciuta/i);
  });
});

describe('le 5 leve del sovraccarico', () => {
  it('sono cinque, nell’ordine obbligato del metodo', () => {
    expect(OVERLOAD_LEVERS).toEqual(['reps', 'tempo', 'iso-pause', 'variant', 'load']);
  });

  it('la zavorra è sempre l’ultima leva', () => {
    expect(OVERLOAD_LEVERS.at(-1)).toBe('load');
  });

  it('la scaletta dell’eccentrica va da 3" a 5"', () => {
    expect(ECCENTRIC_TEMPO_LADDER).toEqual([3, 4, 5]);
  });

  it('le pause isometriche vanno da 1" a 2"', () => {
    expect(ISO_PAUSE_LADDER).toEqual([1, 2]);
  });
});

describe('gradini di sole negative', () => {
  /*
   * Il flag e il nome devono dire la stessa cosa. Un gradino eccentrico
   * senza il flag verrebbe assegnato come partenza su un range fisso; un
   * gradino col flag sbagliato verrebbe saltato quando non serve.
   */
  it('il flag segue il nome: negative ed eccentrici, e nient’altro', () => {
    for (const scale of PROGRESSION_SCALES) {
      for (const step of scale.steps) {
        /*
         * «eccentrico» è il gesto (nordic eccentrico), «eccentrica» la fase:
         * il sissy squat «con eccentrica 5"» è una ripetizione completa che
         * scende piano, e si esegue a ripetizioni come le altre.
         */
        const dalNome = /negativ|eccentrico/i.test(step.name);
        expect(step.eccentricOnly, `${scale.pattern}-l${String(step.level)} «${step.name}»`).toBe(dalNome);
      }
    }
  });

  it('salendo e scendendo sui range fissi li salta', () => {
    expect(adjacentLevel('vertical-pull', 3, -1, true)).toBe(1);
    expect(adjacentLevel('vertical-pull', 1, 1, true)).toBe(3);
    expect(adjacentLevel('dip', 3, -1, true)).toBe(1);
    /* Sul programma archiviato, dove il range viene dal test, restano tappe. */
    expect(adjacentLevel('vertical-pull', 3, -1, false)).toBe(2);
  });

  it('ai bordi della scala non inventa un gradino', () => {
    expect(adjacentLevel('vertical-pull', 1, -1, true)).toBeNull();
    expect(adjacentLevel('vertical-pull', 6, 1, true)).toBeNull();
  });
});
