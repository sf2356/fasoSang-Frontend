import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, AppNotification, BesoinUrgent, BesoinUrgentRequest, Campagne, CampagneRequest,
  Centre, Don, DonRequest, DonStatistiques, Donneur, DonneurUpdateRequest, Eligibilite,
  GroupeSanguin, StatutCampagne, StatutDon, Statistiques
} from '../models';

const unwrap = <T>() => map((res: ApiResponse<T>) => res.data);

/* ================= Donneurs ================= */
@Injectable({ providedIn: 'root' })
export class DonneurService {
  private readonly api = `${environment.apiUrl}/donneurs`;
  constructor(private http: HttpClient) {}

  me(): Observable<Donneur> {
    return this.http.get<ApiResponse<Donneur>>(`${this.api}/me`).pipe(unwrap<Donneur>());
  }
  updateMe(request: DonneurUpdateRequest): Observable<Donneur> {
    return this.http.put<ApiResponse<Donneur>>(`${this.api}/me`, request).pipe(unwrap<Donneur>());
  }
  updateDisponibilite(disponible: boolean): Observable<void> {
    const params = new HttpParams().set('disponible', disponible);
    return this.http.patch<ApiResponse<void>>(`${this.api}/me/disponibilite`, null, { params }).pipe(unwrap<void>());
  }
  getAll(): Observable<Donneur[]> {
    return this.http.get<ApiResponse<Donneur[]>>(this.api).pipe(unwrap<Donneur[]>());
  }
  getById(id: number): Observable<Donneur> {
    return this.http.get<ApiResponse<Donneur>>(`${this.api}/${id}`).pipe(unwrap<Donneur>());
  }
  rechercheParGroupe(groupe: GroupeSanguin): Observable<Donneur[]> {
    const params = new HttpParams().set('groupe', groupe);
    return this.http.get<ApiResponse<Donneur[]>>(`${this.api}/recherche/groupe`, { params }).pipe(unwrap<Donneur[]>());
  }
  rechercheParLocalite(filtres: { region?: string; province?: string; ville?: string; commune?: string }): Observable<Donneur[]> {
    let params = new HttpParams();
    for (const [k, v] of Object.entries(filtres)) {
      if (v) params = params.set(k, v);
    }
    return this.http.get<ApiResponse<Donneur[]>>(`${this.api}/recherche/localite`, { params }).pipe(unwrap<Donneur[]>());
  }
  compatibles(groupe: GroupeSanguin): Observable<Donneur[]> {
    const params = new HttpParams().set('groupe', groupe);
    return this.http.get<ApiResponse<Donneur[]>>(`${this.api}/compatibles`, { params }).pipe(unwrap<Donneur[]>());
  }
  disponibles(): Observable<Donneur[]> {
    return this.http.get<ApiResponse<Donneur[]>>(`${this.api}/disponibles`).pipe(unwrap<Donneur[]>());
  }
  repartitionParRegion(): Observable<Record<string, number>> {
    return this.http.get<ApiResponse<Record<string, number>>>(`${this.api}/repartition/region`).pipe(unwrap<Record<string, number>>());
  }
}

/* ================= Centres ================= */
@Injectable({ providedIn: 'root' })
export class CentreService {
  private readonly api = `${environment.apiUrl}/centres`;
  constructor(private http: HttpClient) {}

  getActifs(): Observable<Centre[]> {
    return this.http.get<ApiResponse<Centre[]>>(this.api).pipe(unwrap<Centre[]>());
  }
  getTous(): Observable<Centre[]> {
    return this.http.get<ApiResponse<Centre[]>>(`${this.api}/tous`).pipe(unwrap<Centre[]>());
  }
  me(): Observable<Centre> {
    return this.http.get<ApiResponse<Centre>>(`${this.api}/me`).pipe(unwrap<Centre>());
  }
  updateMe(request: Partial<Centre>): Observable<Centre> {
    return this.http.put<ApiResponse<Centre>>(`${this.api}/me`, request).pipe(unwrap<Centre>());
  }
  updateActif(id: number, actif: boolean): Observable<Centre> {
    const params = new HttpParams().set('actif', actif);
    return this.http.patch<ApiResponse<Centre>>(`${this.api}/${id}/actif`, null, { params }).pipe(unwrap<Centre>());
  }
}

/* ================= Campagnes ================= */
@Injectable({ providedIn: 'root' })
export class CampagneService {
  private readonly api = `${environment.apiUrl}/campagnes`;
  constructor(private http: HttpClient) {}

  create(request: CampagneRequest): Observable<Campagne> {
    return this.http.post<ApiResponse<Campagne>>(this.api, request).pipe(unwrap<Campagne>());
  }
  update(id: number, request: CampagneRequest): Observable<Campagne> {
    return this.http.put<ApiResponse<Campagne>>(`${this.api}/${id}`, request).pipe(unwrap<Campagne>());
  }
  updateStatut(id: number, statut: StatutCampagne): Observable<Campagne> {
    const params = new HttpParams().set('statut', statut);
    return this.http.patch<ApiResponse<Campagne>>(`${this.api}/${id}/statut`, null, { params }).pipe(unwrap<Campagne>());
  }
  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/${id}`).pipe(unwrap<void>());
  }
  getById(id: number): Observable<Campagne> {
    return this.http.get<ApiResponse<Campagne>>(`${this.api}/${id}`).pipe(unwrap<Campagne>());
  }
  mesCampagnes(): Observable<Campagne[]> {
    return this.http.get<ApiResponse<Campagne[]>>(`${this.api}/centre/me`).pipe(unwrap<Campagne[]>());
  }
  enCours(): Observable<Campagne[]> {
    return this.http.get<ApiResponse<Campagne[]>>(`${this.api}/en-cours`).pipe(unwrap<Campagne[]>());
  }
  aVenir(): Observable<Campagne[]> {
    return this.http.get<ApiResponse<Campagne[]>>(`${this.api}/a-venir`).pipe(unwrap<Campagne[]>());
  }
}

/* ================= Besoins urgents ================= */
@Injectable({ providedIn: 'root' })
export class BesoinUrgentService {
  private readonly api = `${environment.apiUrl}/besoins-urgents`;
  constructor(private http: HttpClient) {}

  create(request: BesoinUrgentRequest): Observable<BesoinUrgent> {
    return this.http.post<ApiResponse<BesoinUrgent>>(this.api, request).pipe(unwrap<BesoinUrgent>());
  }
  actifs(): Observable<BesoinUrgent[]> {
    return this.http.get<ApiResponse<BesoinUrgent[]>>(`${this.api}/actifs`).pipe(unwrap<BesoinUrgent[]>());
  }
  duCentre(): Observable<BesoinUrgent[]> {
    return this.http.get<ApiResponse<BesoinUrgent[]>>(`${this.api}/centre/me`).pipe(unwrap<BesoinUrgent[]>());
  }
  desactiver(id: number): Observable<BesoinUrgent> {
    return this.http.patch<ApiResponse<BesoinUrgent>>(`${this.api}/${id}/desactiver`, null).pipe(unwrap<BesoinUrgent>());
  }
}

/* ================= Dons ================= */
@Injectable({ providedIn: 'root' })
export class DonService {
  private readonly api = `${environment.apiUrl}/dons`;
  constructor(private http: HttpClient) {}

  create(request: DonRequest): Observable<Don> {
    return this.http.post<ApiResponse<Don>>(this.api, request).pipe(unwrap<Don>());
  }
  getAll(): Observable<Don[]> {
    return this.http.get<ApiResponse<Don[]>>(this.api).pipe(unwrap<Don[]>());
  }
  mesDons(): Observable<Don[]> {
    return this.http.get<ApiResponse<Don[]>>(`${this.api}/me`).pipe(unwrap<Don[]>());
  }
  parCentre(centreId: number): Observable<Don[]> {
    return this.http.get<ApiResponse<Don[]>>(`${this.api}/centre/${centreId}`).pipe(unwrap<Don[]>());
  }
  updateStatut(id: number, statut: StatutDon, validePar?: string): Observable<Don> {
    let params = new HttpParams().set('statut', statut);
    if (validePar) params = params.set('validePar', validePar);
    return this.http.patch<ApiResponse<Don>>(`${this.api}/${id}/statut`, null, { params }).pipe(unwrap<Don>());
  }
  statistiques(): Observable<DonStatistiques> {
    return this.http.get<ApiResponse<DonStatistiques>>(`${this.api}/statistiques`).pipe(unwrap<DonStatistiques>());
  }
  mesStatistiques(): Observable<DonStatistiques> {
    return this.http.get<ApiResponse<DonStatistiques>>(`${this.api}/statistiques/me`).pipe(unwrap<DonStatistiques>());
  }
  monEligibilite(): Observable<Eligibilite> {
    return this.http.get<ApiResponse<Eligibilite>>(`${this.api}/me/peut-donner`).pipe(unwrap<Eligibilite>());
  }
  eligibilite(donneurId: number): Observable<Eligibilite> {
    return this.http.get<ApiResponse<Eligibilite>>(`${this.api}/peut-donner/${donneurId}`).pipe(unwrap<Eligibilite>());
  }
}

/* ================= Notifications ================= */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly api = `${environment.apiUrl}/notifications`;
  constructor(private http: HttpClient) {}

  mesNotifications(): Observable<AppNotification[]> {
    return this.http.get<ApiResponse<AppNotification[]>>(`${this.api}/me`).pipe(unwrap<AppNotification[]>());
  }
  nonLues(): Observable<AppNotification[]> {
    return this.http.get<ApiResponse<AppNotification[]>>(`${this.api}/me/non-lues`).pipe(unwrap<AppNotification[]>());
  }
  compteNonLues(): Observable<number> {
    return this.http.get<ApiResponse<number>>(`${this.api}/me/compte-non-lues`).pipe(unwrap<number>());
  }
  marquerLue(id: number): Observable<void> {
    return this.http.patch<ApiResponse<void>>(`${this.api}/${id}/lire`, null).pipe(unwrap<void>());
  }
  toutLire(): Observable<void> {
    return this.http.patch<ApiResponse<void>>(`${this.api}/me/tout-lire`, null).pipe(unwrap<void>());
  }
}

/* ================= Statistiques ================= */
@Injectable({ providedIn: 'root' })
export class StatistiqueService {
  private readonly api = `${environment.apiUrl}/statistiques`;
  constructor(private http: HttpClient) {}

  globales(): Observable<Statistiques> {
    return this.http.get<ApiResponse<Statistiques>>(`${this.api}/globales`).pipe(unwrap<Statistiques>());
  }
  centre(centreId: number): Observable<Record<string, number>> {
    return this.http.get<ApiResponse<Record<string, number>>>(`${this.api}/centre/${centreId}`).pipe(unwrap<Record<string, number>>());
  }
}
