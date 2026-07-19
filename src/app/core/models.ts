/* ===== Modèles alignés sur les DTO du backend Spring Boot ===== */

export type Role = 'DONNEUR' | 'CENTRE' | 'ADMIN';
export type GroupeSanguin = 'A_PLUS' | 'A_MOINS' | 'B_PLUS' | 'B_MOINS' | 'AB_PLUS' | 'AB_MOINS' | 'O_PLUS' | 'O_MOINS';
export type NiveauUrgence = 'NORMAL' | 'ELEVE' | 'CRITIQUE';
export type StatutCampagne = 'PLANIFIEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';
export type StatutDon = 'REALISE' | 'ANNULE' | 'REPORTE' | 'EN_ATTENTE';
export type TypeNotification = 'URGENT' | 'RAPPEL' | 'INFO';

export const GROUPES_SANGUINS: { value: GroupeSanguin; label: string }[] = [
  { value: 'A_PLUS', label: 'A+' }, { value: 'A_MOINS', label: 'A-' },
  { value: 'B_PLUS', label: 'B+' }, { value: 'B_MOINS', label: 'B-' },
  { value: 'AB_PLUS', label: 'AB+' }, { value: 'AB_MOINS', label: 'AB-' },
  { value: 'O_PLUS', label: 'O+' }, { value: 'O_MOINS', label: 'O-' },
];

export function labelGroupe(g: GroupeSanguin | null | undefined): string {
  const item = GROUPES_SANGUINS.find(x => x.value === g);
  return item ? item.label : (g ?? '—');
}

export const LABELS_URGENCE: Record<NiveauUrgence, string> = {
  NORMAL: 'Normal', ELEVE: 'Élevé', CRITIQUE: 'Critique'
};
export const LABELS_STATUT_CAMPAGNE: Record<StatutCampagne, string> = {
  PLANIFIEE: 'Planifiée', EN_COURS: 'En cours', TERMINEE: 'Terminée', ANNULEE: 'Annulée'
};
export const LABELS_STATUT_DON: Record<StatutDon, string> = {
  REALISE: 'Réalisé', ANNULE: 'Annulé', REPORTE: 'Reporté', EN_ATTENTE: 'En attente'
};

/* ---- Enveloppe générique de l'API ---- */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

/* ---- Auth ---- */
export interface LoginRequest { email: string; motDePasse: string; }

export interface InscriptionRequest {
  email: string; motDePasse: string; nom: string; prenom: string; telephone: string;
  role: Role;
  groupeSanguin?: GroupeSanguin | null;
  poids?: number | null;
  dateNaissance?: string | null;
  nomCentre?: string | null;
  adresseCentre?: string | null;
  telephoneCentre?: string | null;
  emailContact?: string | null;
  latitude?: number | null; longitude?: number | null;
  adresse?: string | null; region?: string | null; province?: string | null;
  ville?: string | null; commune?: string | null;
}

export interface AuthResponse {
  token: string; email: string; nom: string; prenom: string;
  role: Role; message: string; success: boolean;
}

/* ---- Donneur ---- */
export interface Donneur {
  id: number; email: string; nom: string; prenom: string; telephone: string;
  groupeSanguin: GroupeSanguin; poids: number; age: number; dateNaissance: string;
  disponible: boolean; dernierDon: string | null; prochainDon: string | null;
  latitude: number | null; longitude: number | null;
  adresse: string | null; region: string | null; province: string | null;
  ville: string | null; commune: string | null;
}

export interface DonneurUpdateRequest {
  nom: string; prenom: string; telephone: string;
  groupeSanguin?: GroupeSanguin; poids?: number; dateNaissance?: string;
  latitude?: number | null; longitude?: number | null;
  adresse?: string | null; region?: string | null; province?: string | null;
  ville?: string | null; commune?: string | null;
}

/* ---- Centre ---- */
export interface Centre {
  id: number; nom: string; adresse: string; telephone: string | null;
  emailContact: string | null; latitude: number | null; longitude: number | null;
  region: string | null; province: string | null; ville: string | null;
  capaciteStockage: number | null; actif: boolean;
}

/* ---- Campagne ---- */
export interface Campagne {
  id: number; centreId: number; centreNom: string; titre: string;
  description: string | null; dateDebut: string; dateFin: string;
  lieu: string | null; objectif: number | null; donneursEnregistres: number | null;
  statut: StatutCampagne; dateCreation: string;
}

export interface CampagneRequest {
  titre: string; description?: string | null; dateDebut: string; dateFin: string;
  lieu?: string | null; objectif?: number | null; statut?: StatutCampagne | null;
}

/* ---- Besoin urgent ---- */
export interface BesoinUrgent {
  id: number; centreId: number; centreNom: string; groupeSanguin: GroupeSanguin;
  quantiteNecessaire: number; quantiteCollectee: number | null;
  urgence: NiveauUrgence; description: string | null;
  dateCreation: string; dateExpiration: string; actif: boolean;
}

export interface BesoinUrgentRequest {
  groupeSanguin: GroupeSanguin; quantiteNecessaire: number;
  urgence: NiveauUrgence; description?: string | null; dateExpiration: string;
}

/* ---- Don ---- */
export interface Don {
  id: number;
  donneurId: number; donneurNom: string; donneurPrenom: string;
  groupeSanguin: GroupeSanguin; donneurEmail: string;
  centreId: number; centreNom: string;
  campagneId: number | null; campagneTitre: string | null;
  dateDon: string; volumeMl: number;
  pressionSystolique: number | null; pressionDiastolique: number | null;
  pouls: number | null; temperature: number | null; tauxHemoglobine: number | null;
  observations: string | null; effetsSecondaires: string | null;
  statut: StatutDon; validePar: string | null; dateValidation: string | null;
  dateCreation: string;
}

export interface DonRequest {
  donneurId: number; campagneId?: number | null; centreId: number;
  dateDon?: string | null; volumeMl?: number | null;
  pressionSystolique?: number | null; pressionDiastolique?: number | null;
  pouls?: number | null; temperature?: number | null; tauxHemoglobine?: number | null;
  observations?: string | null; effetsSecondaires?: string | null;
  statut?: StatutDon | null;
}

/* ---- Notification ---- */
export interface AppNotification {
  id: number; sujet: string; message: string; type: TypeNotification;
  dateEnvoi: string; lu: boolean; besoinUrgentId: number | null; campagneId: number | null;
}

/* ---- Statistiques ---- */
export interface Statistiques {
  totalDonneurs: number; donneursDisponibles: number;
  repartitionGroupeSanguin: Record<string, number>;
  totalDons: number; donsCeMois: number; donsCetteSemaine: number;
  totalCampagnes: number; campagnesEnCours: number; campagnesPlanifiees: number; campagnesTerminees: number;
  besoinsUrgentsActifs: number; besoinsUrgentsCritiques: number;
  totalCentres: number; centresActifs: number;
}

export interface EvolutionMensuelle { annee: number; mois: number; nombreDons: number; }

export interface DonStatistiques {
  totalDons: number; donsCeMois: number; donsCetteSemaine: number; donsAujourdhui: number;
  donsRealises: number; donsAnnules: number; donsReportes: number; donsEnAttente: number;
  donsParGroupeSanguin: Record<string, number>;
  evolutionMensuelle: EvolutionMensuelle[];
  totalDonsDonneur: number | null; dernierDon: string | null;
  peutDonner: boolean | null; prochainDonPossible: string | null;
}

export interface Eligibilite { peutDonner: boolean; motifs: Record<string, string>; donneurId?: number; }
