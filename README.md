## Cloud en français

Le code source du blogue [Cloud en français](https://www.cloudenfrancais.com/). C'est un site statique construit avec [Astro](https://astro.build/) et déployé sur [Azure Static Web Apps](https://azure.microsoft.com/products/app-service/static/?WT.mc_id=github-00000-frbouche).

![cover](cover.png)

### Écrire un billet

Ajoutez un fichier Markdown dans `src/content/posts/`, nommé `AAAA-MM-JJ-titre-du-billet.md` :

```markdown
---
title: Le titre du billet
Published: 2026-12-05
tags: [azure, ia]
description: Une phrase qui résume le billet (optionnel, utilisé par Google et les IA).
Image: /content/images/2026/12/image-de-partage.png   # optionnel
---

Le contenu...
```

Le billet sera publié à `/posts/AAAA-MM-JJ-titre-du-billet.html`. Les images vont dans `public/content/images/AAAA/MM/`.
Ajoutez `draft: true` pour garder un billet hors ligne.

### Commandes

| Commande | Action |
| --- | --- |
| `npm install` | Installe les dépendances |
| `npm run dev` | Site local sur http://localhost:4321 |
| `npm run build` | Construit le site dans `dist/` |
| `npm run check-links` | Vérifie que toutes les anciennes URL existent encore (après un build) |

### Retour en arrière

La dernière version Statiq du blogue est conservée dans la branche `statiq-legacy`.
