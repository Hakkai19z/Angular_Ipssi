# 🛸 Rick & Morty Explorer

Application Angular SPA explorant les personnages, lieux et épisodes de l'univers Rick & Morty via l'API REST `https://rickandmortyapi.com`.

---

## 🚀 Lancer l'application

```bash
npm install
npm start
```

L'application sera disponible sur `http://localhost:4200`.

---

## ✅ Fonctionnalités réalisées

### Bloc A — Modèles & Services
- [x] 5 modèles TypeScript : `Info`, `ApiResponse<T>`, `Character`, `Location`, `Episode`
- [x] `CharacterService` : `getAll` (pagination + filtres), `getById`, `getMany`
- [x] `LocationService` : `getAll`, `getById`
- [x] `EpisodeService` : `getAll`, `getById`, `getMany`
- [x] `FavorisService` : `signal` + `computed` + `toggle` + `isFavori` + persistance
- [x] `StorageService` : encapsulation `localStorage`

### Bloc B — Pages & Navigation
- [x] 10 pages : `dashboard`, `characters-list`, `character-detail`, `locations-list`, `location-detail`, `episodes-list`, `episode-detail`, `favoris`, `contact`, `not-found`
- [x] Routes avec `withComponentInputBinding()`
- [x] `favoris` et `contact` en **lazy loading**
- [x] Page 404 (`**`)
- [x] Relations : personnage → lieux + épisodes, lieu → résidents, épisode → personnages

### Bloc C — Interactions
- [x] Recherche avec `debounceTime(300)` + `distinctUntilChanged()`
- [x] Filtre par statut (Alive / Dead / Unknown)
- [x] Pagination sur les 3 listes
- [x] Favoris persistants (localStorage, rechargement de page)
- [x] Dashboard avec stats calculées via `computed`
- [x] Formulaire réactif avec validation complète et messages d'erreur

### Bloc D — Composants, Pipes & Qualité
- [x] `CharacterCardComponent` : `input()` + `output()`
- [x] `SearchBarComponent` : `output()` le terme de recherche
- [x] `PaginatorComponent` : `input()` + `output()`
- [x] `LoaderComponent` : spinner animé
- [x] `ErrorMessageComponent` : `input()` message + `output()` retry
- [x] Pipe `StatusPipe` : Alive → 🟢 Vivant, etc.
- [x] Pipe `TruncatePipe` : tronque à N caractères
- [x] `ChangeDetectionStrategy.OnPush` sur tous les composants dumb et pages liste/détail
- [x] Désabonnement propre (unsubscribe dans `ngOnDestroy`)
- [x] TypeScript strict, aucun `any`

---

## 🏗️ Architecture

```
src/app/
├── pages/           ← dashboard, characters-list, character-detail,
│                       locations-list, location-detail, episodes-list,
│                       episode-detail, favoris, contact, not-found
├── components/      ← character-card, search-bar, paginator, loader, error-message
├── services/        ← character, location, episode, favoris, storage
├── models/          ← character, location, episode, info, api-response
├── pipes/           ← status, truncate
├── app.routes.ts
└── app.config.ts
```

---

## 🎨 Design Patterns utilisés

| Pattern | Où | Pourquoi |
|---|---|---|
| **Singleton** (`providedIn: 'root'`) | Tous les services | Une seule instance partagée dans toute l'appli |
| **Smart/Dumb Components** | Pages (smart) vs CharacterCard, Paginator… (dumb) | Séparation logique métier / présentation |
| **Signal + Computed** | `FavorisService` | Réactivité fine sans zone.js |
| **Reactive Forms** | `ContactComponent` | Validation programmable et testable |
| **Lazy Loading** | Routes `favoris`, `contact` | Bundle initial plus petit |
| **OnPush** | Composants dumb et pages | Moins de cycles de détection de changement |

---

## ❓ Réponses aux questions

### 1. Composant « smart » vs « dumb »
Un composant **smart** (container) contient la logique métier : il injecte les services, gère les requêtes HTTP, et maintient l'état. Un composant **dumb** (présentation) reçoit ses données via `input()` et communique vers le haut via `output()`, sans aucun service injecté.  
**Exemple projet** : `CharactersListComponent` est smart (il appelle `CharacterService`), tandis que `CharacterCardComponent` est dumb (il reçoit un `Character` en input et émet `toggleFavori`).

### 2. Pourquoi `OnPush` ?
`OnPush` indique à Angular de ne vérifier le composant que si une référence d'input change, si un évènement DOM est émis depuis lui, ou si un Observable `async` émet. Cela force à travailler avec des données **immuables** : plutôt que de muter un objet, on en crée un nouveau, ce qui déclenche la détection. Résultat : moins de cycles inutiles, meilleures performances.

### 3. Pipe `async` vs `subscribe()` manuel
Le `pipe async` se désabonne automatiquement quand le composant est détruit, éliminant le risque de **memory leak**. Avec un `subscribe()` manuel non nettoyé, le callback continue d'être appelé même après que le composant soit supprimé du DOM, causant des erreurs et consommant de la mémoire inutilement.

### 4. `providedIn: 'root'` — design pattern
C'est le pattern **Singleton** : Angular ne crée qu'**une seule instance** de `CharacterService` pour toute l'application, partagée entre tous les composants qui l'injectent.

### 5. `signal` vs `BehaviorSubject`
Un `BehaviorSubject` est basé sur RxJS et nécessite `.subscribe()` / `.next()` / `.getValue()`. Un `signal` est natif Angular, synchrone, s'intègre avec `computed()` et `effect()`, et fonctionne parfaitement avec `OnPush` sans `async` pipe.  
J'ai choisi un `signal` pour les favoris car la valeur est **synchrone** (lue depuis `localStorage`), et `computed(() => favoris().length)` est plus simple et plus performant.

### 6. `switchMap` vs `mergeMap`
`switchMap` **annule** l'Observable précédent dès qu'une nouvelle valeur est émise. Pour une recherche, si l'utilisateur tape rapidement, on ne veut que le résultat de la **dernière** frappe, sans race condition. `mergeMap` laisserait toutes les requêtes se compléter, risquant d'afficher un résultat obsolète.  
`debounceTime(300)` attend 300ms de silence avant d'émettre, évitant une requête à chaque frappe de clavier.

### 7. Reactive Forms vs Template-driven
Les **Reactive Forms** définissent la structure et les validateurs **dans la classe TypeScript**, ce qui les rend testables unitairement, plus prévisibles, et plus puissants (validateurs custom, validation asynchrone). Les formulaires template-driven reposent sur des directives dans le HTML : bien pour les cas simples, difficiles à tester et maintenir pour des cas complexes.

### 8. Récupération des relations
Les champs `episode`, `residents`, `characters` sont des **tableaux d'URLs** (ex : `https://rickandmortyapi.com/api/episode/12`). J'extrais l'id avec `url.split('/').pop()`, puis j'appelle `getMany(ids)` qui appelle `/api/episode/1,2,3` — l'API supporte ce format multi-id en une seule requête.

### 9. Lazy loading des routes
Avec `loadComponent()`, le code de `FavorisComponent` et `ContactComponent` n'est **pas inclus dans le bundle initial**. Il est téléchargé seulement quand l'utilisateur navigue vers ces routes, réduisant le temps de chargement initial et améliorant l'expérience utilisateur.

### 10. GraphQL vs REST *(bonus)*
En REST, pour afficher un personnage avec son lieu et ses épisodes, il faut **3 appels** : `GET /character/1`, puis `GET /location/20`, puis `GET /episode/1,2,3`. En GraphQL, **un seul appel** suffit :
```graphql
query {
  character(id: 1) {
    name status image
    location { id name }
    episode { id name episode }
  }
}
```
C'est l'avantage fondamental de GraphQL : éviter l'**under-fetching** REST en récupérant exactement ce dont on a besoin, en une requête.

---

## 📸 Captures d'écran

Voir le dossier `screenshots/`.
