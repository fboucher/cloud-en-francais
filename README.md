## Cloud en français

Le code source du blogue [Cloud en français](https://www.cloudenfrancais.com/). C'est un site statique construit avec [Astro](https://astro.build/) et déployé sur [Azure Static Web Apps](https://azure.microsoft.com/products/app-service/static/?WT.mc_id=github-00000-frbouche).

![cover](cover.png)

### Écrire un billet

Ajoutez un fichier Markdown dans `src/content/posts/AAAA/MM/`, nommé `AAAA-MM-JJ-titre-du-billet.md`
(par exemple `src/content/posts/2026/12/2026-12-06-mon-billet.md`) :

```markdown
---
title: Le titre du billet
Published: 2026-12-05
tags: [azure, ia]
description: Une phrase qui résume le billet (optionnel, utilisé par Google et les IA).
image: /content/images/2026/12/image-vedette.png   # optionnel
---

Le contenu...
```

Le billet sera publié à `/posts/AAAA-MM-JJ-titre-du-billet`. Seul le nom du fichier compte pour l'URL : les dossiers année/mois servent uniquement au classement, et déplacer un fichier entre eux ne change pas son URL. Par contre, renommer un fichier publié change son URL. Les images vont dans `public/content/images/AAAA/MM/`.
Ajoutez `draft: true` pour garder un billet hors ligne.

**Image vedette** : c'est l'image `image:` du billet si elle est indiquée, sinon la première image du billet (une vidéo YouTube compte, via sa miniature), sinon aucune. Elle s'affiche en petite vignette à côté du résumé dans les listes de billets, et sert d'image de partage sur les réseaux sociaux (sans image, le logo est utilisé). Les vignettes (`/thumbs/`) et les images de partage (`/og/`) sont générées au moment du build ; les images distantes sont téléchargées à ce moment-là.

### Commandes

| Commande | Action |
| --- | --- |
| `npm install` | Installe les dépendances |
| `npm run dev` | Site local sur http://localhost:4321 |
| `npm run build` | Construit le site dans `dist/` |
| `npm run check-links` | Vérifie que toutes les anciennes URL existent encore (après un build) |

### Retour en arrière

La dernière version Statiq du blogue est conservée dans la branche `statiq-legacy`.
