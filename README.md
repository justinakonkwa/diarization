
# Traducteur & Diarisation IA

Cette application web est un outil puissant de traitement audio et vidéo utilisant l'API Google Gemini. Elle permet aux utilisateurs d'enregistrer des conversations, de traduire la parole en temps réel, ou d'analyser des fichiers vidéo pour obtenir une transcription identifiant les différents interlocuteurs (diarisation) et traduite dans la langue de leur choix (français ou anglais).

## Fonctionnalités principales

- **Diarisation Audio** : Enregistrez l'audio de votre microphone, et l'IA identifiera jusqu'à 5 interlocuteurs différents, transcrira et traduira leurs propos.
- **Traduction en Direct** : Démarrez une session de traduction en temps réel. L'application capture votre voix, la transcrit et la traduit instantanément dans la langue cible.
- **Traduction de Vidéo** : Analysez des fichiers vidéo, soit en les téléchargeant depuis votre ordinateur, soit en fournissant une URL directe. L'IA extraira l'audio, le transcrira, le traduira et identifiera les interlocuteurs.
- **Synthèse Vocale (Text-to-Speech)** : Écoutez la transcription générée grâce à une voix de synthèse.
- **Interface Bilingue** : L'utilisateur peut choisir entre le français et l'anglais comme langue de sortie pour les traductions.

---

## Gestion de la Clé API (Important)

**La clé API n'est PAS et ne DOIT PAS être stockée dans le code.**

Cette application est conçue pour être sécurisée. La clé API est gérée en tant que **variable d'environnement**.

- Le code accède à la clé via `process.env.API_KEY`.
- L'environnement d'hébergement (comme Google AI Studio) est responsable d'injecter de manière sécurisée la clé API dans cette variable au moment de l'exécution.
- Vous n'avez donc pas besoin de trouver ou d'ajouter une clé manuellement dans les fichiers. C'est automatique et sécurisé.

---

## Architecture et Fichiers du Projet

Le projet est structuré autour de trois fichiers principaux qui collaborent pour offrir une expérience utilisateur fluide et réactive.

### 1. `index.html`

C'est le point d'entrée de l'application. Son rôle est de mettre en place la structure de base de la page web et de charger les dépendances nécessaires.

- **Élément Racine** : Contient la balise `<div id="root"></div>`, qui sert de point de montage pour l'application React.
- **Gestion des Dépendances (`importmap`)** : Utilise une `importmap` pour déclarer les chemins d'accès aux bibliothèques externes (`react`, `react-dom`, `@google/genai`) via un CDN. Cette approche moderne permet d'utiliser des modules ES6 directement dans le navigateur sans nécessiter d'étape de "bundling" (comme avec Webpack ou Rollup).
- **Chargement du Script Principal** : La balise `<script type="module" src="/index.tsx"></script>` charge le fichier principal de l'application, qui contient toute la logique et l'interface utilisateur.

### 2. `index.tsx`

Ce fichier est le cœur de l'application. Il est écrit en TypeScript avec React et gère l'état, l'interface utilisateur, et toutes les interactions avec l'API Gemini.

- **Composant `App`** : C'est le composant React principal qui structure toute l'interface. Il utilise des "hooks" comme `useState` et `useRef` pour gérer l'état dynamique de l'application (par exemple, si un enregistrement est en cours, le contenu de la transcription, les messages d'erreur, etc.).
- **Styling (`styles`)** : Le CSS est directement intégré dans le fichier sous forme de chaîne de caractères pour simplifier le projet et éviter un fichier `.css` séparé. Il définit l'apparence de tous les éléments de l'interface.
- **Modules de Traitement Média** :
    - `handleToggleRecording` : Gère l'enregistrement audio à l'aide de l'API web `MediaRecorder`. Il démarre et arrête l'enregistrement, puis envoie le fichier audio final pour analyse.
    - `handleVideoFileChange` & `handleTranslateFromUrl` : Permettent à l'utilisateur de soumettre une vidéo, soit depuis un fichier local, soit via une URL.
- **Intégration de l'API Gemini** :
    - **`getDiarizationFromMedia` (Diarisation & Traduction de Fichier)** :
        1. Convertit le fichier audio ou vidéo en format base64.
        2. Appelle le modèle `gemini-2.5-flash` avec un prompt très détaillé lui demandant d'identifier les interlocuteurs, de transcrire, et de traduire le contenu.
        3. Le média est envoyé en tant que partie `inlineData` dans la requête.
        4. Analyse la réponse textuelle de l'IA pour l'afficher de manière structurée.
    - **`handleToggleLiveTranslation` (Traduction en Direct)** :
        1. Utilise l'API `ai.live.connect` pour établir une connexion en temps réel avec le modèle `gemini-2.5-flash-native-audio-preview-09-2025`.
        2. Capture l'audio du microphone en continu grâce à `AudioContext`.
        3. Diffuse (stream) les données audio brutes (PCM) vers Gemini.
        4. Reçoit en retour la transcription de l'audio de l'utilisateur (`inputTranscription`) et la traduction générée par le modèle (`outputTranscription`) qui sont affichées en direct.
    - **`handleListenToTranscript` (Synthèse Vocale)** :
        1. Envoie le texte complet de la transcription au modèle `gemini-2.5-flash-preview-tts`.
        2. Demande une réponse au format audio (`Modality.AUDIO`).
        3. Reçoit les données audio en base64, les décode, et les joue dans le navigateur à l'aide de l'API `Web Audio`.
- **Fonctions Utilitaires** : Inclut des fonctions d'aide comme `blobToBase64`, `encode`, et `decode` pour manipuler les données entre différents formats.

### 3. `metadata.json`

Ce fichier de configuration est utilisé par l'environnement d'hébergement pour définir les métadonnées et les autorisations de l'application.

- **`description` & `name`** : Fournissent des informations de base sur l'application.
- **`requestFramePermissions`** : Déclare que l'application a besoin d'accéder au `"microphone"`. Cela permet à l'environnement d'afficher une demande d'autorisation à l'utilisateur au bon moment, ce qui est crucial pour les fonctionnalités d'enregistrement et de traduction en direct.
