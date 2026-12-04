# Musée 06–46

**Deux portes, quarante ans, un pingouin qui grandit : traversez 2006–2046 dans un musée qui se visite comme un jeu.**

- Site en ligne : **URL_A_COMPLETER**
- Dépôt : https://github.com/Sazz49/musee_06_46

Le Musée 06–46 est un musée virtuel. On entre en 2026, entre deux portes : le passé (2006–2026) et le futur (2026–2046). Cinq salles, 37 événements. On déplace Pio, un pingouin, au clavier ou à la souris. Quand il s'approche d'un objet, on ouvre sa fiche : une question, une histoire, et ce que l'événement a changé.

| Salle | Période | Thème |
|---|---|---|
| P1 | 2006–2014 | L’ère des ruptures |
| P2 | 2014–2022 | Le monde en sept objets |
| P3 | 2022–2030 | Aux portes du futur |
| P4 | 2030–2038 | Le Bureau du Futur |
| P5 | 2038–2046 | L’horizon interstellaire |

## Défi CESI — Mascotte

### Le concept

**Pio est un pingouin, guide du musée.** Il a deux rôles :

1. **Le personnage qu'on déplace** dans chaque salle. Il grandit avec les années : bébé en P1, puis un peu plus grand à chaque salle, jusqu'à sa taille adulte en P4, qu'il garde en P5.
2. **Le guide qui parle**, dans une bulle en bas à droite de l'écran. Il aide au bon moment, réagit quand quelque chose bloque et relance le visiteur qui ne fait plus rien.

### Les situations à tester

Ouvrez directement une salle, par exemple `/p1`. Pio s'affiche sur toutes les pages, sauf l'animation d'accueil.

| # | Situation | Comment la déclencher | Ce que fait Pio |
|---|---|---|---|
| 1 | **Aide pendant la visite** | Entrer dans une salle | Il explique comment se déplacer et ouvrir une fiche. |
| | | Approcher Pio d'un objet | « Appuie sur E pour lire la fiche… » |
| | | Ouvrir une fiche | Il montre les boutons de la fiche. |
| | | Voir tous les objets d'une salle | Il félicite et indique la salle suivante. |
| 2 | **Erreur ou blocage** | Pousser Pio contre un socle ou un mur avec les flèches | « Aïe, je suis bloqué ! … contourne-le. » |
| | | Appuyer sur **E** loin de tout objet | « Il n’y a rien à lire ici… » |
| | | Ouvrir une salle qui n'existe pas : `/p6` | Page « Salle introuvable », et Pio propose de revenir aux portes. |
| 3 | **Inactivité** | Ne rien toucher pendant **30 secondes** | Il relance le visiteur, avec un message adapté à la page. |

### Régler ou couper Pio

Les boutons sont dans la bulle de Pio. Si la bulle est fermée, cliquez sur Pio pour l'ouvrir.

- **Réglages : choisir combien Pio intervient.**
  - *Discret* : seulement les erreurs.
  - *Normal* (par défaut) : conseils, erreurs et relance après 30 s.
  - *Bavard* : en plus, un conseil à chaque objet.
- **Réduire** : Pio devient une petite pastille. Un point orange signale un nouveau message. Cliquez sur la pastille pour rouvrir Pio.
- **Couper** : Pio disparaît. Il ne reste qu'un bouton « Rappeler Pio » en bas à droite.
- **Mémorisation** : le niveau choisi, l'état réduit et l'état coupé restent après un rechargement de la page. Ils sont gardés dans le navigateur (`localStorage`, clé `musee-06-46:pio`).

### Scénario rapide pour le jury (environ 3 minutes)

1. Ouvrez `/p1` : Pio explique comment jouer.
2. Avec la flèche du haut, poussez Pio contre un socle : il dit qu'il est bloqué. Appuyez sur **E** loin d'un objet : il explique pourquoi rien ne s'ouvre.
3. Ne touchez plus à rien pendant 30 secondes : Pio vous relance.
4. Cliquez sur **Réglages**, choisissez **Discret**, puis cliquez sur **Réduire**. Rechargez la page : Pio est toujours réduit. Cliquez sur **Couper**, puis rechargez : seul « Rappeler Pio » reste. Cliquez dessus pour le faire revenir.

## Défi Niort Tech — Version terminal

À la même adresse, un navigateur reçoit le site, et `curl` reçoit le musée en texte sur 80 colonnes, avec des couleurs.

```bash
curl -sL --max-time 10 https://URL_A_COMPLETER
```

| Commande | Écran |
|---|---|
| `curl -sL https://…/` | Accueil : le propos et la liste des commandes |
| `curl -sL https://…/salles` | Le hall : les deux portes, la frise 2006 → 2046, les 5 salles |
| `curl -sL https://…/p1` | Une salle et ses objets (`p1` à `p5`) |
| `curl -sL https://…/p1/1` | La fiche d'un objet |
| `curl -sL -d "coeur=1" https://…/p1/1` | **Interaction** : donner un coup de cœur à un objet |
| `curl -sL https://…/coeurs` | Le classement des coups de cœur |
| `curl -sL https://…/pio` | Pio en ASCII, qui grandit de salle en salle |
| `curl -sL https://…/voyage` | Le voyage de 2006 à 2046 (animation de 6 secondes) |

Ajoutez `?couleur=non` à l'adresse pour avoir le texte sans couleurs.

**Le même contenu des deux côtés.**
- **Données :** les écrans texte lisent les mêmes données que le site (`app/utils/visit.ts`, `app/utils/salons.ts`, `app/utils/pio.ts`).
- **Coups de cœur :** ils sont partagés. Un coup de cœur donné avec `curl` apparaît sur la page **Coups de cœur** du site (`/coeurs`, lien dans le hall), et inversement.

**Comment ça marche.**
- **Le tri :** un middleware serveur (`server/middleware/terminal.ts`) regarde les en-têtes `Accept` et `User-Agent`. Si le client ne demande pas de HTML et n'est pas un navigateur, il répond en `text/plain; charset=utf-8`.
- **Les écrans :** ils sont dans `server/terminal/`.
- **Le stockage :** les coups de cœur sont gardés dans la mémoire du serveur (`server/utils/coeurs.ts`). Ils repartent à zéro quand le serveur redémarre.

## Lancer le projet en local

Il faut Node.js 24 (voir `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # version de production
```
