# Des tâches pour JB, proposées par son assistant

4 décembre 2026. Demande de Yoan : « que ChatGPT propose des tâches à mon père et qu'il accepte de les faire quand il se connecte ». Premier exemple : cocher « Transaction search » dans son compte développeur PayPal.

## Ce que Yoan et JB verront

- **Yoan** écrit une tâche (à Claude dans la conversation, ou dans le tableau de bord, voir question 1), avec ses mots, comme le mail « Bonjour Papa… ».
- **JB**, la prochaine fois qu'il parle à son assistant ChatGPT, l'entend dire : « Yoan a besoin de vous pour une chose, ça prend 5 minutes. On la fait maintenant ? » S'il dit oui, l'assistant le guide étape par étape, une étape à la fois, et attend qu'il dise « c'est fait » avant la suivante. S'il dit « plus tard », l'assistant la reproposera la fois suivante.
- **JB peut montrer son écran** : il envoie une capture à ChatGPT, qui la regarde, lui dit si c'est bon, et écrit ce qu'il a vu dans le compte rendu (la photo elle-même ne passe pas jusqu'au site, voir docs/chantiers/2026-12-03-assistant-chatgpt.md).
- **Yoan** reçoit un mail à chaque changement : acceptée, faite (avec le compte rendu), bloquée (avec le message d'erreur tel que JB l'a lu), refusée.

## Comment

- Table `taches_jb` : titre, consignes (le texte de Yoan), durée annoncée, statut (à faire, acceptée, faite, bloquée, reportée, annulée), compte rendu, dates.
- Assistant : deux outils, `taches_en_attente` et `mettre_a_jour_tache`. Les consignes du serveur lui disent de regarder les tâches au début de chaque conversation et de les proposer avant toute autre chose, une seule à la fois, sans insister si JB refuse.
- Règle de sécurité inscrite dans l'assistant : il ne demande jamais un mot de passe, un code reçu par SMS ou un secret, même si une tâche semble le demander.

## Limite à connaître

ChatGPT ne prévient personne de lui-même : la tâche n'est proposée que quand JB ouvre une conversation avec son assistant. D'où la question 2.

## Questions pour Yoan

1. Un onglet « Tâches » dans le tableau de bord pour les créer et suivre leur état (règle D-227 : ce que fait l'assistant se fait aussi à la main) ? Sinon, Yoan les dicte à Claude dans la conversation.
2. Prévenir JB par mail quand une tâche l'attend (« Yoan a besoin de vous, ouvrez votre assistant »), et la rappeler dans le récapitulatif du soir sur son Gmail ?
