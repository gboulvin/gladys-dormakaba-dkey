# Dormakaba dKey

Déverrouillez vos serrures Dormakaba dKey depuis Gladys, en Bluetooth local.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Dormakaba dKey** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez :

- **Adresse Bluetooth** : adresse MAC de la serrure (ex. `AA:BB:CC:DD:EE:FF`) ;
- **Code d'activation** : le code de la carte dKey ;
- **Intervalle de rafraîchissement** : fréquence de lecture de la serrure (60 s minimum).

Utilisez **Tester la connexion à la serrure**, puis ajoutez l'appareil depuis la liste de découverte. L'accès est uniquement local : l'hôte Gladys doit être à portée Bluetooth de la serrure.

> **Limite :** cette version fournit la logique de l'intégration (appareil, scènes, widget) mais pas encore de transport radio Bluetooth : une vraie serrure n'est donc pas joignable. Le test de connexion la signale alors injoignable.

## Utilisation

L'appareil a une fonction **Serrure** (1 = verrouillée) et une fonction **Batterie**. Une dKey se reverrouille seule : on peut seulement la **déverrouiller** (valeur 0) ; la verrouiller à distance est refusé.

## Scènes et tableaux de bord

- **Déclencheur** _État de la serrure modifié_ : émis quand une lecture voit la serrure verrouillée ou déverrouillée (filtres serrure et état ; variable `state`). Les commandes envoyées depuis Gladys ne le déclenchent pas, pour éviter les boucles.
- **Actions** _Déverrouiller une serrure_ (sortie `unlocked`) et _Rafraîchir une serrure_ (sortie `locked`).
- **Widget** _Serrure Dormakaba_ : état, batterie, connexion et bouton de déverrouillage.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-dormakaba-dkey/issues).
