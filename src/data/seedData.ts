import type { Course, LessonDocument } from '../types/tutor';

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-math-derivees',
    contentId: 'course-math-derivees',
    title: 'Fonctions, tangentes et dérivées',
    discipline: 'Mathématiques',
    objective:
      'Comprendre le sens géométrique de la dérivée et savoir étudier les variations d’une fonction sans réciter de formules par cœur.',
    durationMinutes: 45,
    sessionNumber: 4,
    totalSessions: 8,
    status: 'active',
    lastActivityLabel: 'Aujourd’hui · 14:00',
    pedagogyMode: 'socrate',
    milestones: [
      { id: 'm1', title: 'Intuition du taux de variation moyen', completed: true },
      { id: 'm2', title: 'Passage de la sécante à la tangente', completed: false },
      { id: 'm3', title: 'Calcul de f’(x) sur les polynômes', completed: false },
      { id: 'm4', title: 'Étude d’un cas concret d’optimisation', completed: false },
    ],
    messages: [
      {
        id: 'msg-math-1',
        role: 'tutor',
        content:
          'Bonjour. Lors de notre dernière séance, nous avions observé la vitesse moyenne entre deux instants. Aujourd’hui, nous passons à la vitesse instantanée.',
        timestamp: '14:00',
      },
    ],
    boardCards: [
      {
        id: 'board-math-1',
        title: 'Taux d’accroissement entre a et a + h',
        content:
          'τ(h) = [ f(a + h) − f(a) ] / h\nLorsque h tend vers 0, la droite sécante devient la tangente au point A(a, f(a)).',
        kind: 'formule',
        createdAt: '14:00',
      },
    ],
    suggestedPrompts: [
      'Elle ressemble presque à une droite',
      'Pouvez-vous me montrer un exemple chiffré ?',
    ],
  },
];

export const INITIAL_DOCUMENTS: LessonDocument[] = [
  {
    id: 'doc-math-1',
    courseId: 'course-math-derivees',
    title: 'Fiche de synthèse : Taux d’accroissement et tangente',
    docType: 'fiche',
    summary:
      'Passage de la vitesse moyenne à la dérivée locale en un point, avec interprétation graphique.',
    content: `1. Variation moyenne entre deux points
Lorsque l’on relie deux points A(a, f(a)) et B(a + h, f(a + h)) sur une courbe, la droite (AB) est appelée sécante. Sa pente est donnée par le taux d’accroissement :

τ(h) = [ f(a + h) − f(a) ] / h

2. Limite et nombre dérivé
Quand l’écart h devient arbitrairement petit (h → 0), le point B se rapproche indéfiniment de A. Si ce rapport tend vers un nombre réel fini, on note ce nombre f’(a) : c’est le coefficient directeur de la tangente au point A.

3. Équation de la tangente
La droite tangente à la courbe en x = a s’écrit :
y = f’(a)(x − a) + f(a)

4. À retenir pour l’étude de variations
- Si f’(x) > 0 sur un intervalle, la fonction est croissante sur cet intervalle.
- Si f’(x) < 0 sur un intervalle, la fonction est décroissante sur cet intervalle.`,
    updatedAt: 'Aujourd’hui · 14:15',
  },
  {
    id: 'doc-math-2',
    courseId: 'course-math-derivees',
    title: 'Série d’exercices : Dérivées usuelles et tangentes',
    docType: 'exercices',
    summary:
      'Trois applications progressives pour vérifier la maîtrise du calcul de f’(x) sur les polynômes.',
    content: `Exercice 1 — Pente en un point
Soit f(x) = x² − 3x + 2.
a) Calculer le taux d’accroissement entre x = 2 et x = 2 + h.
b) En déduire f’(2), puis déterminer l’équation de la tangente en x = 2.

Exercice 2 — Dérivée d’un polynôme
Déterminer f’(x) pour les fonctions suivantes :
- f(x) = 3x³ − 4x + 7
- g(x) = −0,5x² + 6x − 1

Exercice 3 — Optimisation simple
Un rectangle a un périmètre fixé à 20 cm. Exprimer son aire en fonction d’un côté x, puis trouver par la dérivée la valeur de x qui maximise cette aire.`,
    updatedAt: 'Hier · 18:00',
  },
];
