import { inizializzaFirebase, leggiConfigurazione } from '@spese/firebase';

export const { auth, db } = inizializzaFirebase(leggiConfigurazione(import.meta.env));
