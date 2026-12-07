export interface SketchPreset {
  id: string;
  label: string;
  json: string;
}

export const SKETCH_BOARD_PRESETS: SketchPreset[] = [
  {
    id: 'secant-tangent',
    label: 'Sécante & Tangente',
    json: JSON.stringify(
      {
        title: 'De la sécante à la tangente',
        subtitle: 'Points exacts sur la courbe et rapprochement h → 0',
        discipline: 'Mathématiques',
        roughness: 1.1,
        elements: [
          {
            type: 'plot',
            x: 110,
            y: 60,
            w: 780,
            h: 390,
            expr: '0.14 * x^2 + 0.55',
            domain: [0, 6],
            range: [0, 6],
            xLabel: 'x',
            yLabel: 'f(x)',
            grid: true,
            color: 'ink',
            secants: [
              {
                x1: 1.6,
                x2: 4.7,
                color: 'slate',
                dashed: true,
                extend: 0.65,
                label: 'Sécante (AB)',
              },
            ],
            arrows: [{ fromX: 4.6, toX: 2.1, dy: 34, label: 'h → 0', color: 'blue' }],
            points: [
              { x: 1.6, label: 'A(a, f(a))', color: 'blue', labelPos: 'below-right' },
              { x: 4.7, label: 'B(a + h, f(a + h))', color: 'blue', labelPos: 'above-left' },
            ],
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'formulas-definitions',
    label: 'Formules & Définitions',
    json: JSON.stringify(
      {
        title: 'Définition & Formule du nombre dérivé',
        subtitle: 'Exemple de planche dédiée aux textes libres et formules',
        discipline: 'Mathématiques',
        roughness: 1.1,
        elements: [
          {
            type: 'card',
            x: 80,
            y: 38,
            w: 840,
            h: 255,
            badge: 'Définition',
            title: 'Nombre dérivé en un point a',
            body: 'On dit qu’une fonction f est dérivable en a lorsque le taux d’accroissement admet une limite finie quand h tend vers 0. Ce nombre correspond à la pente exacte de la tangente au point d’abscisse a.',
            formula: 'f’(a) = lim (h → 0) [ f(a + h) − f(a) ] / h',
            color: 'blue',
            fill: 'soft-blue',
          },
          {
            type: 'list',
            x: 95,
            y: 332,
            w: 810,
            title: 'Conséquences immédiates',
            ordered: true,
            size: 17,
            items: [
              'Si f’(x) > 0 sur un intervalle, la fonction f est strictement croissante.',
              'Si f’(x) < 0 sur un intervalle, la fonction f est strictement décroissante.',
              'Si f’(a) = 0, la tangente au point A est horizontale.',
            ],
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'concept-flow',
    label: 'Schéma logique',
    json: JSON.stringify(
      {
        title: 'Résoudre un problème pas à pas',
        subtitle: 'Passer de l’intuition visuelle à la preuve',
        discipline: 'Méthode',
        roughness: 1.4,
        elements: [
          {
            type: 'rect',
            x: 80,
            y: 190,
            w: 210,
            h: 100,
            label: '1. Observer le cas',
            color: 'ink',
            fill: 'soft-gray',
            fillStyle: 'hachure',
          },
          { type: 'arrow', from: [290, 240], to: [385, 240], color: 'ink' },
          {
            type: 'diamond',
            x: 385,
            y: 165,
            w: 220,
            h: 150,
            label: 'Hypothèse claire ?',
            color: 'blue',
            fill: 'soft-blue',
            fillStyle: 'hachure',
          },
          { type: 'arrow', from: [605, 240], to: [705, 240], label: 'Oui', color: 'green' },
          {
            type: 'ellipse',
            x: 705,
            y: 185,
            w: 215,
            h: 110,
            label: '3. Formuler & tester',
            color: 'green',
            fill: 'soft-green',
            fillStyle: 'hachure',
          },
          {
            type: 'arrow',
            from: [495, 315],
            to: [185, 290],
            label: 'Ajuster',
            color: 'amber',
            dashed: true,
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'optics-lens',
    label: 'Optique',
    json: JSON.stringify(
      {
        title: 'Lentille mince convergente',
        subtitle: 'Tracé des deux rayons particuliers principaux',
        discipline: 'Physique',
        roughness: 1.2,
        elements: [
          { type: 'line', x1: 80, y1: 260, x2: 920, y2: 260, color: 'gray', dashed: true },
          {
            type: 'ellipse',
            cx: 500,
            cy: 260,
            rx: 18,
            ry: 165,
            color: 'blue',
            fill: 'soft-blue',
            fillStyle: 'hachure',
          },
          {
            type: 'arrow',
            from: [200, 260],
            to: [200, 155],
            label: 'Objet',
            color: 'ink',
            strokeWidth: 3,
          },
          { type: 'arrow', from: [200, 155], to: [500, 155], color: 'red' },
          { type: 'arrow', from: [500, 155], to: [810, 365], color: 'red' },
          { type: 'arrow', from: [200, 155], to: [810, 365], color: 'green' },
          { type: 'ellipse', cx: 650, cy: 260, r: 5, color: 'ink', fill: 'ink', fillStyle: 'solid' },
          {
            type: 'text',
            x: 650,
            y: 290,
            text: 'F’',
            size: 20,
            color: 'ink',
            align: 'center',
            font: 'serif',
          },
          {
            type: 'arrow',
            from: [790, 260],
            to: [790, 355],
            label: 'Image inversée',
            color: 'blue',
            strokeWidth: 3,
          },
        ],
      },
      null,
      2
    ),
  },
];

export const SKETCH_BOARD_FULL_DOCS = `# Documentation — Planches JSON (style Excalidraw simplifié)

Format déclaratif simplifié inspiré d’Excalidraw pour dessiner rapidement des diapositives pédagogiques à main levée (courbes exactes, schémas, définitions et formules) dans un repère fixe de **1000 × 520**.

---

## 1. Structure générale du fichier JSON

\`\`\`json
{
  "title": "Titre de la diapositive",
  "subtitle": "Sous-titre explicatif (optionnel)",
  "discipline": "Mathématiques",
  "background": "#FFFFFF",
  "roughness": 1.2,
  "elements": [
    { "type": "rect", "x": 120, "y": 140, "w": 220, "h": 90, "label": "Point A" }
  ]
}
\`\`\`

### Propriétés de la racine
- \`title\` *(string, optionnel)* : Titre principal affiché dans l’en-tête de la diapositive.
- \`subtitle\` *(string, optionnel)* : Sous-titre affiché sous le titre.
- \`discipline\` *(string, optionnel)* : Libellé de matière dans l’en-tête (défaut : \`"Planche"\`).
- \`background\` *(string, optionnel)* : Couleur de fond du canvas (défaut : \`"#FFFFFF"\`).
- \`roughness\` *(number, optionnel)* : Niveau d’effet « dessiné à la main » entre \`0\` (géométrique net) et \`3\` (croquis appuyé). Défaut : \`1.3\`.
- \`elements\` *(array, obligatoire)* : Liste des formes, courbes et textes dessinés dans l’ordre du tableau.

---

## 2. Repère de coordonnées

- Largeur totale : \`1000\` unités (\`x\` de \`0\` à \`1000\`).
- Hauteur totale : \`520\` unités (\`y\` de \`0\` à \`520\`).
- Centre de la planche : \`x = 500, y = 260\`.

---

## 3. Palette de couleurs simplifiée

Vous pouvez utiliser n’importe quel code hexadécimal (\`"#1D4ED8"\`) ou ces alias courts (français / anglais) :

- Trait : \`"ink"\` / \`"noir"\` (\`#111827\`), \`"blue"\` / \`"bleu"\` (\`#1D4ED8\`), \`"red"\` / \`"rouge"\` (\`#DC2626\`), \`"green"\` / \`"vert"\` (\`#059669\`), \`"amber"\` / \`"orange"\` (\`#D97706\`), \`"gray"\` / \`"gris"\` (\`#71717A\`), \`"slate"\` (\`#64748B\`).
- Remplissages doux : \`"soft-blue"\`, \`"soft-green"\`, \`"soft-amber"\`, \`"soft-red"\`, \`"soft-gray"\`.

---

## 4. Courbes mathématiques exactes (\`"plot"\` / \`"graph"\`)

Le bloc \`"plot"\` évalue une expression mathématique \`expr\` en fonction de \`x\` et garantit que **tous les points, sécantes, tangentes et triangles de pente** reposent exactement sur la courbe.

\`\`\`json
{
  "type": "plot",
  "x": 110,
  "y": 60,
  "w": 780,
  "h": 390,
  "expr": "0.14 * x^2 + 0.55",
  "domain": [0, 6],
  "range": [0, 6],
  "xLabel": "x",
  "yLabel": "f(x)",
  "grid": true,
  "color": "ink",
  "secants": [
    { "x1": 1.6, "x2": 4.7, "color": "slate", "dashed": true, "extend": 0.65, "label": "Sécante (AB)" }
  ],
  "tangents": [
    { "x": 3.0, "span": 1.8, "color": "blue", "label": "Tangente en A" }
  ],
  "slopeTriangle": { "x": 2.5, "dx": 1.5, "xLabel": "+1", "yLabel": "f’(a)" },
  "arrows": [
    { "fromX": 4.6, "toX": 2.1, "dy": 34, "label": "h → 0", "color": "blue" }
  ],
  "points": [
    { "x": 1.6, "label": "A(a, f(a))", "color": "blue", "labelPos": "below-right" },
    { "x": 4.7, "label": "B(a + h, f(a + h))", "color": "blue", "labelPos": "above-left" }
  ]
}
\`\`\`

### Syntaxe de \`expr\`
- Opérations : \`+\`, \`-\`, \`*\`, \`/\`, \`^\`, parenthèses \`(...)\`, multiplication implicite (\`2x\`, \`0.5(x-1)\`).
- Constantes & fonctions : \`x\`, \`pi\`, \`e\`, \`sin(x)\`, \`cos(x)\`, \`tan(x)\`, \`sqrt(x)\`, \`abs(x)\`, \`exp(x)\`, \`ln(x)\`, \`log(x)\`.
- Positions d’étiquette (\`labelPos\`) : \`"above"\`, \`"below"\`, \`"left"\`, \`"right"\`, \`"above-left"\`, \`"above-right"\`, \`"below-left"\`, \`"below-right"\`.

---

## 5. Textes libres, définitions, formules et listes

### A. \`"card"\` (alias : \`"definition"\`, \`"note"\`, \`"theorem"\`)
Bloc éditorial structuré avec retour à la ligne automatique, badge optionnel, titre, paragraphe libre et formule encadrée.
\`\`\`json
{
  "type": "card",
  "x": 80,
  "y": 50,
  "w": 840,
  "h": 220,
  "badge": "Définition",
  "title": "Nombre dérivé en un point a",
  "body": "La dérivée f’(a) mesure la pente instantanée de la courbe au point d’abscisse a.",
  "formula": "f’(a) = lim (h → 0) [ f(a + h) − f(a) ] / h",
  "color": "blue",
  "fill": "soft-blue"
}
\`\`\`

### B. \`"formula"\` (Formule mise en valeur)
\`\`\`json
{
  "type": "formula",
  "x": 150,
  "y": 140,
  "w": 700,
  "h": 170,
  "label": "Équation de la tangente",
  "formula": "y = f’(a)(x − a) + f(a)",
  "caption": "Droite passant par A(a, f(a)) de pente f’(a)",
  "color": "blue"
}
\`\`\`

### C. \`"list"\` (Liste numérotée ou à puces avec retour à la ligne)
\`\`\`json
{
  "type": "list",
  "x": 100,
  "y": 85,
  "w": 800,
  "title": "Étapes de résolution",
  "ordered": true,
  "size": 18,
  "items": [
    "Calculer la dérivée f’(x) sur l’intervalle d’étude.",
    "Étudier le signe de f’(x) pour déduire les variations."
  ]
}
\`\`\`

### D. \`"text"\` (Texte libre multi-ligne)
Supporte les retours \`\\n\` et le découpage automatique avec \`maxWidth\`.
\`\`\`json
{
  "type": "text",
  "x": 100,
  "y": 90,
  "text": "Un texte libre long qui se découpe proprement sur plusieurs lignes.",
  "maxWidth": 760,
  "lineHeight": 1.4,
  "size": 20,
  "color": "ink",
  "align": "left",
  "font": "sans"
}
\`\`\`
- \`align\` : \`"left"\` (défaut), \`"center"\`, \`"right"\`.
- \`font\` : \`"sketch"\` (manuscrit, défaut), \`"sans"\`, \`"serif"\`, \`"mono"\`.

---

## 6. Formes géométriques simples (style Excalidraw)

### A. \`"rect"\` (ou \`"rectangle"\`)
\`{ "type": "rect", "x": 100, "y": 120, "w": 240, "h": 95, "label": "Notion clé", "color": "blue", "fill": "soft-blue", "fillStyle": "hachure" }\`
- \`fillStyle\` : \`"hachure"\` (défaut), \`"solid"\`, \`"cross-hatch"\`, \`"zigzag"\`, \`"dots"\`.

### B. \`"ellipse"\` (ou \`"circle"\`)
Accepte \`x, y, w, h\` ou \`cx, cy, r\` (ou \`cx, cy, rx, ry\`).
\`{ "type": "ellipse", "cx": 420, "cy": 260, "r": 45, "label": "A", "color": "ink", "fill": "soft-amber" }\`

### C. \`"diamond"\` (Losange de décision)
\`{ "type": "diamond", "x": 380, "y": 160, "w": 220, "h": 140, "label": "f’(x) > 0 ?", "color": "blue", "fill": "soft-blue" }\`

### D. \`"line"\` & \`"arrow"\` & \`"curve"\` & \`"axes"\`
- \`line\` : \`{ "type": "line", "x1": 150, "y1": 380, "x2": 820, "y2": 120, "color": "gray", "dashed": true }\`
- \`arrow\` : \`{ "type": "arrow", "from": [260, 220], "to": [490, 220], "label": "h → 0", "color": "blue" }\`
- \`curve\` : \`{ "type": "curve", "points": [[120, 410], [320, 350], [540, 230], [820, 90]], "color": "ink" }\`
- \`axes\` : \`{ "type": "axes", "x": 110, "y": 65, "w": 780, "h": 385, "xLabel": "x", "yLabel": "f(x)", "grid": true }\`
`;
