import { z } from 'zod';
import { dataSchema } from './date';
import { importoCentSchema } from './denaro';
import { partitaIvaSchema } from './partita-iva';

const uidSchema = z.string().min(1);
/** Email di un membro. Che faccia parte della famiglia lo verificano le regole Firestore. */
const personaSchema = z.string().min(1);
const idSchema = z.string().min(1);
const testoSchema = z.string().trim().min(1);

export const fonteSchema = z.enum(['contoComune', 'personale']);
export type Fonte = z.infer<typeof fonteSchema>;

export const origineSchema = z.enum(['manuale', 'scansione']);
export type Origine = z.infer<typeof origineSchema>;

// Famiglia

/** Sempre in minuscolo: identifica una persona e si confronta con quella dell'account Google. */
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, { error: 'Email non valida' });

const campiFamiglia = {
  nome: testoSchema,
  membri: z
    .tuple([emailSchema, emailSchema])
    .refine(([a, b]) => a !== b, { error: 'I due membri devono essere persone diverse' }),
  /** Nome da mostrare per ogni email. Manca nelle famiglie create senza. */
  nomi: z.record(emailSchema, testoSchema).optional(),
};

const nomiDeiMembri = (famiglia: { membri: string[]; nomi?: Record<string, string> }) =>
  Object.keys(famiglia.nomi ?? {}).every((email) => famiglia.membri.includes(email));
const erroreNomi = { error: 'I nomi devono riferirsi ai membri', path: ['nomi'] };

export const datiFamigliaSchema = z.object(campiFamiglia).refine(nomiDeiMembri, erroreNomi);
export type DatiFamiglia = z.infer<typeof datiFamigliaSchema>;

export const famigliaSchema = z
  .object({ ...campiFamiglia, id: idSchema })
  .refine(nomiDeiMembri, erroreNomi);
export type Famiglia = z.infer<typeof famigliaSchema>;

/** Il nome scelto per un membro, oppure la sua email se non è stato indicato. */
export const nomeMembro = (famiglia: Pick<Famiglia, 'nomi'>, email: string): string =>
  famiglia.nomi?.[email] ?? email;

// Spesa

const campiSpesa = {
  data: dataSchema,
  importoCent: importoCentSchema,
  descrizione: testoSchema,
  categoriaId: idSchema,
  pagatoDa: personaSchema,
  fonte: fonteSchema,
  quote: z.record(personaSchema, z.int().nonnegative()),
  origine: origineSchema,
  fornitore: testoSchema.optional(),
  partitaIva: partitaIvaSchema.optional(),
  ivaCent: z.int().nonnegative().optional(),
};

const datiSpesaBase = z.object(campiSpesa);

function verificaCoerenza(
  spesa: z.infer<typeof datiSpesaBase>,
  ctx: z.core.$RefinementCtx<unknown>,
): void {
  const segnala = (campo: string, message: string) =>
    ctx.addIssue({ code: 'custom', path: [campo], message });

  const importi = Object.values(spesa.quote);
  if (importi.length !== 2) {
    segnala('quote', 'Le quote devono essere due, una per ciascun partner');
  }
  if (importi.reduce((somma, quota) => somma + quota, 0) !== spesa.importoCent) {
    segnala('quote', "La somma delle quote deve essere uguale all'importo");
  }
  if (!Object.hasOwn(spesa.quote, spesa.pagatoDa)) {
    segnala('pagatoDa', 'Chi ha pagato deve avere una quota');
  }
  if (spesa.ivaCent !== undefined && spesa.ivaCent >= spesa.importoCent) {
    segnala('ivaCent', "L'IVA deve essere minore dell'importo");
  }
}

/** Dati di una spesa inseriti o convalidati dall'utente. */
export const datiSpesaSchema = datiSpesaBase.superRefine(verificaCoerenza);
export type DatiSpesa = z.infer<typeof datiSpesaSchema>;

/** Spesa salvata, con id e campi tecnici. */
export const spesaSchema = z
  .object({
    ...campiSpesa,
    id: idSchema,
    creatoDa: uidSchema,
    creatoIl: z.date(),
    modificatoIl: z.date(),
  })
  .superRefine(verificaCoerenza);
export type Spesa = z.infer<typeof spesaSchema>;

// Pareggio

const campiPareggio = {
  da: personaSchema,
  a: personaSchema,
  importoCent: importoCentSchema,
  data: dataSchema,
  nota: testoSchema.optional(),
};

const personeDiverse = (pareggio: { da: string; a: string }) => pareggio.da !== pareggio.a;
const errorePersone = { error: 'Un pareggio avviene tra due persone diverse', path: ['a'] };

export const datiPareggioSchema = z.object(campiPareggio).refine(personeDiverse, errorePersone);
export type DatiPareggio = z.infer<typeof datiPareggioSchema>;

export const pareggioSchema = z
  .object({ ...campiPareggio, id: idSchema })
  .refine(personeDiverse, errorePersone);
export type Pareggio = z.infer<typeof pareggioSchema>;

// Categoria

export const datiCategoriaSchema = z.object({
  nome: testoSchema,
  colore: z.string().regex(/^#[0-9a-f]{6}$/i, { error: 'Colore non valido' }),
  ordine: z.int().nonnegative(),
  attiva: z.boolean(),
  /** Un'emoji; facoltativa per le categorie già create (vedi `iconaCategoria`). */
  icona: z.string().min(1).max(16).optional(),
});
export type DatiCategoria = z.infer<typeof datiCategoriaSchema>;

export const categoriaSchema = datiCategoriaSchema.extend({ id: idSchema });
export type Categoria = z.infer<typeof categoriaSchema>;
