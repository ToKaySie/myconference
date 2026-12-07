# Précepteur

Plateforme de cours particuliers avec professeur IA, conçue pour apprendre à son rythme hors du cadre scolaire traditionnel.

L’application est une SPA React (Vite + Tailwind) servie par un petit serveur Express qui expose les routes IA Gemini. Les séances sont entièrement décrites par des fichiers JSON : un script pour les phrases et descriptions, plusieurs planches pour le graphique.

## Prérequis

- Node.js 20 ou supérieur
- Bun ou npm
- Une clé API Gemini

## Installation

```bash
bun install
# ou
npm install
```

Copiez ensuite le fichier d’environnement :

```bash
cp .env.example .env
```

Renseignez `GEMINI_API_KEY`. Le serveur charge d’abord `.env.local`, puis `.env` (le premier fichier trouvé gagne).

## Développement

```bash
bun run dev
# ou
npm run dev
```

L’application est disponible sur `http://localhost:3000`.

## Vérifications

```bash
bun run lint
bun run validate:content
bun run test
```

`validate:content` vérifie tous les scripts et toutes les planches de `public/content/courses/`. Le test exécute cette validation puis les tests unitaires du client et du serveur.

## Build et production

```bash
bun run build
bun run start
```

Le build :

1. valide le contenu ;
2. construit la SPA dans `dist/` ;
3. bundle le serveur dans `server.js` avec esbuild.

En production, le serveur sert `dist/` et les fichiers de `public/` copiés par Vite.

## Contenu d’un cours

Chaque cours possède un dossier sous `public/content/courses/` :

```text
public/content/courses/course-math-derivees/
  script.json
  boards/
    01-secante.json
    02-rapprocher.json
    ...
```

Le cours (`Course`) porte un `contentId` qui pointe vers ce dossier. Les métadonnées (titre, discipline, objectif) restent dans le modèle de cours ; le script décrit la séance.

### `script.json`

```json
{
  "version": 1,
  "courseId": "course-math-derivees",
  "slides": [
    {
      "order": 1,
      "board": "boards/01-secante.json",
      "title": "De la sécante à l’instant précis",
      "subtitle": "Mesurer la pente entre deux points de la courbe",
      "segments": [
        { "order": 1, "type": "phrase", "text": "Observez d’abord ces deux points A et B…" },
        { "order": 2, "type": "phrase", "text": "La droite qui les traverse donne une pente moyenne…" },
        { "order": 3, "type": "description", "text": "Cette diapositive distingue pente moyenne et pente locale." }
      ]
    }
  ]
}
```

Règles :

- `order` est un entier positif unique par diapositive et par segment ;
- exactement une `description` par diapositive, marquée `"type": "description"` et placée en dernier ;
- au moins une `phrase` par diapositive ;
- `board` est un chemin relatif au dossier du cours, terminé par `.json` ;
- les planches utilisent le format documenté dans l’écran « Planches ».

Les phrases sont streamées avec les blips audio. La description n’est pas interprétée vocalement : elle apparaît dans un panneau entre chaque diapositive, avec un bouton pour continuer.

Les placeholders `{{title}}`, `{{discipline}}`, `{{objective}}` et `{{durationMinutes}}` sont remplacés dans le script et dans les planches. Ils sont notamment utilisés par le contenu générique `default`, proposé pour les cours créés manuellement tant que la génération IA de scripts n’est pas disponible.

## API

- `GET /api/health`
- `POST /api/tutor/chat`
- `POST /api/tutor/document`

Les routes IA sont protégées par une validation stricte, un timeout configurable et un rate limiting par IP (limites configurables dans `.env`). Les erreurs upstream Gemini ne sont jamais renvoyées brutes au client.

### Variables d’environnement

| Variable | Défaut | Description |
|---|---|---|
| `GEMINI_API_KEY` | — | Clé API Gemini |
| `GEMINI_MODEL` | `gemini-4-hydrogen` | Modèle utilisé |
| `GEMINI_TIMEOUT_MS` | `45000` | Timeout par appel |
| `PORT` | `3000` | Port HTTP |
| `TRUST_PROXY` | `0` en dev, `1` en prod | Nombre de proxies de confiance |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Fenêtre de rate limiting |
| `RATE_LIMIT_GLOBAL_MAX` | `120` | Requêtes `/api` par fenêtre et par IP |
| `RATE_LIMIT_CHAT_MAX` | `20` | Requêtes chat par fenêtre et par IP |
| `RATE_LIMIT_DOCUMENT_MAX` | `6` | Requêtes documents par fenêtre et par IP |

En production derrière Cloud Run ou un reverse proxy, conservez `TRUST_PROXY=1` afin que le rate limiting utilise la bonne adresse IP.
