---
title: "2026, l'année qui montre que l'administration française est incapable de sécuriser ses systèmes"
description: "Pas de double authentification, des dossiers accessibles en changeant un chiffre dans l'URL, des failles connues non corrigées : les fuites de données de l'État français en 2026 expliquées."
date: 2026-12-10
lang: fr
---

En 2026, l'État français s'est fait voler les données de dizaines de millions de personnes. Cet article reprend les plus grosses fuites et explique comment ils sont entrés, étant donné qu'à ma connaissance aucun journaliste n'a eu la présence d'esprit de faire son taf proprement et de relier tous ces points en un article facile à lire.

> En résumé :
>
> - **Presque aucune de ces attaques ne demandait de compétence particulière.** Un mot de passe volé a souvent suffi, faute de second facteur de connexion (MFA[^1]). Pour l'ANTS et ÉduConnect, il suffisait de changer un chiffre dans une adresse web.
> - **Les suspects identifiés ont entre 15 et 22 ans.** Celui de l'ANTS a 15 ans et s'est présenté au commissariat avec sa mère.
> - **L'ANSSI n'impose la MFA sur les comptes d'administration de l'État qu'à partir du 31 décembre 2026.** Toutes ces fuites datent d'avant. S'en passer était donc conforme aux règles de l'ANSSI. Et donc les principaux responsables de ces hacks sont bien les cadres de l'ANSSI.
> - **C'est un problème de sécurité nationale.** Si des adolescents entrent aussi facilement, un service de renseignement étranger aussi, et lui ne publie rien sur un forum.

## 1. Le plus grave : ce n'était même pas du piratage

### ANTS / France Titres : 11,7 millions de comptes en changeant un chiffre dans l'URL (avril 2026)

L'ANTS (_Agence Nationale des Titres "Sécurisés"_) gère les passeports, cartes d'identité, permis de conduire et cartes grises. Une intrusion est détectée le 15 avril 2026. Le 21 avril, le ministère de l'Intérieur [confirme 11,7 millions de comptes concernés](https://www.managementqualite.com/news/fuite-donnees-ants-11-millions-comptes-faille-idor/). L'attaquant en [revendique 18 à 19 millions](https://securite.developpez.com/actu/382382/Modifier-un-chiffre-dans-une-URL-pour-acceder-aux-donnees-de-19-millions-de-Francais-le-portail-de-l-ANTS-cede-face-a-une-vulnerabilite-basique-votre-nom-prenom-date-de-naissance-sont-peut-etre-en-vente/). Les données volées sont le nom, le prénom, la date et le lieu de naissance, l'adresse postale, le téléphone et le mail. La France compte [69,1 millions d'habitants](https://www.insee.fr/fr/statistiques/8719824) au 1er janvier 2026, donc environ **17 % de la population** est touchée. Ces comptes sont ouverts par des majeurs, ce qui fait un peu plus d'**un adulte sur cinq**.

La faille est une **IDOR** (_Insecure Direct Object Reference_) :

```
https://.../api/usager/1048576   -> votre dossier
https://.../api/usager/1048577   -> le dossier de quelqu'un d'autre
https://.../api/usager/1048578   -> encore un autre
```

Le serveur vérifiait que vous étiez connecté, mais pas que le dossier demandé était le vôtre. Trois lignes de code suffisent pour tout récupérer :

```python
for i in range(1, 20_000_000):
    r = requests.get(f"https://.../api/usager/{i}", cookies=session)
    open("dump.jsonl", "a").write(r.text + "\n")
```

Ce défaut figure en tête de toutes les checklists de sécurité web ([n°1 du classement OWASP en 2021](https://owasp.org/Top10/A01_2021-Broken_Access_Control/), sous le nom _Broken Access Control_). Le contrôle manquant tient en une ligne : `if dossier.proprietaire != utilisateur_connecte: refuser`.

Le suspect a 15 ans. Soupçonné d'être "breach3d", le pseudonyme qui a mis les données en vente, il [s'est présenté au commissariat de Bastia accompagné de sa mère](https://france3-regions.franceinfo.fr/corse/piratage-de-l-ants-breach3d-est-il-un-jeune-hacker-bastiais-3344222.html). Placé en garde à vue le 25 avril, il a été [mis en examen le 29 avril et placé sous contrôle judiciaire](https://www.lemagit.fr/actualites/366642588/Extraction-de-donnees-de-lANTS-un-adolescent-de-15-ans-interpele), selon le parquet de Paris.

### ÉduConnect : la même faille, la même semaine (avril 2026)

Le 14 avril, l'Éducation nationale confirme l'exfiltration des données de [près de 3,5 millions d'élèves mineurs](https://www.leto.legal/news/educonnect-cyberattaque-education-nationale-donnees-eleves-2026) : noms, prénoms, identifiants, établissements. L'attaquant a usurpé un compte agent, puis modifié un identifiant dans l'URL pour accéder aux dossiers d'autres établissements. Selon le ministère, la faille avait été [identifiée en décembre 2025 et corrigée](https://www.it-connect.fr/piratage-educonnect-les-donnees-personnelles-deleves-dans-la-nature/), mais exploitée juste avant le correctif. Aucune interpellation n'a été annoncée.

> Deux portails, deux ministères, le même défaut de conception, révélé la même semaine. Il suffisait de compter jusqu'à 19 millions.

### Service national universel : encore une IDOR (septembre 2026)

Le 7 septembre 2026, l'ANSSI apprend qu'une fuite est revendiquée sur un portail du SNU. [LunarisSec dit être passé par une IDOR](https://www.piratage.fr/incidents/snu-lunarissec-septembre-2026). La fuite [aurait exposé 275 000 utilisateurs](https://www.cert.ssi.gouv.fr/uploads/CERTFR-2026-CTI-006.pdf) : noms, mails, téléphones, rôles, informations géographiques. Le ministère évoque de son côté [la création frauduleuse de comptes de responsables de structure](https://www.cyberattaque.org/cyberattaque-contre-le-snu-plus-de-275-000-comptes-revendiques/). L'enquête était encore en cours fin septembre.

## 2. Le cas le plus courant : obtenir un mot de passe, pas de MFA

### Ministère de l'Intérieur : d'un PC personnel à Dijon au fichier des personnes recherchées (fin 2025)

Le 19 septembre 2025, un agent du ministère de l'Agriculture consulte sa messagerie professionnelle depuis son PC personnel, à Dijon. Il clique sur un lien vers un faux site de logiciel de montage audio, et son poste est infecté par [Rhadamanthys](https://next.ink/252664/le-piratage-du-ministere-de-linterieur-un-coup-de-bol-opportuniste-et-meme-pas-cible/). C'est un _infostealer_ qui récupère les mots de passe enregistrés dans le navigateur. L'attaquant passe ensuite deux mois et demi à rebondir d'une administration à l'autre, franchit une douzaine de couches et arrive dans les boîtes mail de policiers.

Il y cherche des mots-clés. Un agent avait envoyé en clair le code d'un accès de secours au portail CHEOPS, qui ouvre sur les applications de police. Cet accès demandait un identifiant et un code à six chiffres, au lieu de la carte à puce normalement obligatoire. Sept applications ont été atteintes, dont le [FPR (personnes recherchées) et le TAJ (antécédents judiciaires)](https://next.ink/215242/piratage-du-ministere-de-linterieur-les-fichiers-taj-et-fpr-ont-bien-ete-consultes/). L'enquête a établi que 96 fiches individuelles avaient été extraites. La police n'était pas visée au départ, l'attaquant a avancé là où ça passait. Aucune alerte ne s'est déclenchée quand une machine inconnue s'est connectée à ces systèmes.

Le suspect a 22 ans et vivait chez sa mère. Interpellé près de Limoges, il a été [mis en examen et écroué le 20 décembre 2025](https://www.francebleu.fr/infos/faits-divers-justice/l-homme-soupconne-d-avoir-mene-la-cyberattaque-visant-le-ministere-de-l-interieur-mis-en-examen-puis-ecroue-1719228). Il avait déjà été condamné en 2025 pour des faits similaires, une condamnation non définitive selon son avocat.

### SIA (registre des armes) : entrer par le compte d'une armurerie (mars 2026)

Le 24 mars 2026, un fichier est mis en vente sur un forum. Il contient [62 511 armes](https://frenchbreaches.com/blog/fuite-du-sia-62-511-armes-et-leurs-proprietaires-exposes-dans-une-base-en-vente) avec leur classification, leur marque, leur modèle et l'identité de leurs détenteurs, soit [environ 41 000 personnes](https://www.sochasse.fr/savoir-chasser/armes-munitions/sia-intrusion-confirmee-41-000-detenteurs-concernes-letat-accelere-en-urgence/). Le 30 mars, le ministère reconnaît une "action malveillante au sein d'une entreprise utilisant le SIA". L'attaquant a utilisé le mot de passe compromis d'une armurerie du Vaucluse, et aucun second facteur ne l'a arrêté.

Il n'a pu extraire que ce que ce compte voyait, c'est-à-dire l'historique de la boutique. Le registre national et ses quatre millions de détenteurs ne sont pas sortis. Mais le fichier d'**une seule armurerie** contenait déjà 41 000 personnes, avec leur adresse et la liste des armes qu'elles gardent chez elles. Le ministère a rendu la double authentification obligatoire pour ces entreprises **à partir du 1er avril 2026**, une semaine après la fuite. L'auteur n'est pas connu.

### E-campus de la Police nationale (mars 2026)

La plateforme de formation en ligne de la police est compromise les 17 et 18 mars. HexDex revendique [176 317 profils d'agents](https://www.cyberattaque.org/police-nationale-cyberattaque-contre-la-plateforme-e-campus/) : nom, prénom, résidence administrative, mail, formations suivies. Le système est jugé secondaire, mais il donne l'affectation nominative de milliers de policiers. La DGPN n'a pas expliqué l'intrusion et parle de données "consultées par un acteur malveillant". La plateforme est opérée par une société extérieure. Comme pour le SIA, l'attaquant est passé par un prestataire.

L'auteur présumé a 21 ans et a été interpellé en Vendée le 22 avril. [HexDex est lié à une centaine de sites piratés depuis décembre 2025](https://www.cnews.fr/france/2026-04-23/vagues-de-cyberattaques-qui-est-hexdex-ce-jeune-hacker-mis-en-examen-et-ecroue), parmi lesquels l'ANCT, la préfecture de la Moselle, des syndicats, des banques alimentaires, des chaînes d'hôtels et la Philharmonie de Paris. Il ratissait en masse et revendait au détail. La plateforme de formation des policiers est tombée de la même façon qu'une association caritative.

### DGFiP : trois fuites en un mois (juillet-août 2026)

- **Les impôts.** Le 12 août, ZeroBytes publie [678 438 lignes de données fiscales](https://www.cyberattaque.org/678-438-lignes-de-donnees-fiscales-de-francais-en-fuite-apres-le-piratage-des-impots/) (393 000 particuliers, 286 000 professionnels) : état civil, adresses, situation familiale, **revenu fiscal de référence**, taux de prélèvement. L'attaquant est entré avec [un identifiant usurpé du VPN réservé aux agents](https://www.silicon.fr/cybersecurite-1371/piratage-de-la-dgfip-ce-que-lon-sait-vraiment-228727). Une fois sur le réseau interne, il a interrogé en boucle l'outil de recherche fiscale. Il suffit de repérer dans les outils de développement du navigateur l'appel `/api/recherche?nom=X&page=N` et de le rejouer dans un script. Il dit avoir été coupé en cours d'exfiltration.
- **Le cadastre.** Le 29 juillet, quelqu'un accède au SPDC, le serveur de données cadastrales, qui contient [plus de 2 millions de propriétaires](https://www.cyberattaque.org/dgfip-2-cyberattaque-cadastre/). On a d'abord parlé d'une MFA contournée. Pour la CNIL, il n'y en avait pas vraiment : le second facteur était [un code envoyé par mail](https://www.informatiquenews.fr/cnil-dgfip-mise-en-demeure-piratage-272897), donc pirater la messagerie du professionnel suffisait. Les données de 432 054 particuliers et professionnels ont été volées, selon la [décision de la CNIL](https://www.legifrance.gouv.fr/cnil/id/CNILTEXT000055227790) (à lire sur Légifrance, car le [PDF sur le site de la CNIL](https://www.cnil.fr/sites/default/files/2026-12/med_dgfip.pdf) cité par InformatiqueNews est introuvable : erreur 404 au 26 décembre 2026).
- **Les successions vacantes.** Ce portail permet au créancier d'une personne décédée de savoir s'il peut se retourner vers un héritier. Le 17 août, [le collectif de chercheurs LunarisSec y trouve](https://frenchbreaches.com/blog/dgfip-une-faille-aurait-expose-des-millions-de-donnees-personnelles-sans-authentification) une faille qui donne accès aux données **sans aucune authentification** : identités, adresses postales et électroniques, dates et lieux de décès, situation matrimoniale, [éléments de patrimoine](https://www.cyberattaque.org/dgfip-cadastre-succession-vacantes-3eme-fuite-pour-bercy/). La faille est corrigée le jour même, mais la DGFiP confirme ensuite un accès frauduleux et une extraction ([communiqué officiel](https://impots.gouv.fr/actualite/acces-illegitimes-au-systeme-dinformation-de-la-dgfip)). Elle a [reconnu cette troisième fuite en direct](https://www.franceinfo.fr/internet/securite-sur-internet/cyberattaques/excuses-du-gouvernement-troisieme-fuite-de-donnees-ce-qu-il-faut-retenir-de-la-conference-de-presse-sur-le-piratage-du-fisc_8152358.html) le 18 août, pendant la conférence de presse organisée pour rassurer sur les deux premières. Elle a précisé que le portail [ne contient que des données publiques](https://www.franceinfo.fr/internet/securite-sur-internet/cyberattaques/la-direction-generale-des-finances-publiques-annonce-une-troisieme-fuite-sur-des-donnees-liees-aux-successions-vacantes-rapidement-coupee_8152328.html). "Public" veut dire ici consultable un dossier à la fois, par quelqu'un qui connaît déjà le nom du défunt. La faille permettait d'enchaîner les requêtes et de copier la base, potentiellement plusieurs millions de lignes. Le volume extrait n'a jamais été communiqué, donc l'affirmation d'une fuite "pas du tout de la même ampleur" est invérifiable.

Le 10 décembre 2026, la CNIL [met publiquement en demeure](https://cnil.fr/fr/mise-en-demeure-dgfip) le ministère de l'Action et des Comptes publics, dont dépend la DGFiP, pour les fuites des impôts et du cadastre. Elle compte plus d'un million de particuliers et professionnels touchés, et relève :

- **pas de MFA** sur les deux portails d'accès à distance, celui des données fiscales et celui du cadastre ;
- des agents autorisés à travailler depuis **leur ordinateur personnel**, où des infostealers ont récupéré leurs mots de passe professionnels ;
- **aucun cloisonnement** dans e-contacts, l'application d'échange avec les contribuables : le compte d'un service local ouvrait les données de tout le pays ;
- une partie des requêtes non journalisée et **aucune alerte** sur les comportements atypiques. Le serveur du cadastre a reçu [1,42 million de requêtes en douze jours](https://www.informatiquenews.fr/cnil-dgfip-mise-en-demeure-piratage-272897) sans que rien ne se déclenche ;
- des données conservées **sans limite de durée**.

Les premiers vols de données fiscales datent [du 23 au 25 juin](https://www.informatiquenews.fr/cnil-dgfip-mise-en-demeure-piratage-272897). La DGFiP ne les a découverts que mi-août, prévenue par l'ANSSI pour les impôts et par la revendication du pirate pour le cadastre. En août, Bercy invoquait la "sophistication de l'attaque". Le ministère a six mois pour se mettre en conformité. La DGFiP [répond](https://presse.economie.gouv.fr/la-direction-generale-des-finances-publiques-poursuit-le-renforcement-de-la-securite-de-son-systeme-dinformation/) que plusieurs mesures sont déjà en place, dont l'interdiction des postes personnels depuis août, et que des clés de sécurité USB seront distribuées aux agents "dans les prochaines semaines".

Deux suspects ont été arrêtés, tous deux soupçonnés d'appartenir à ZeroBytes. Le premier, "ChatNoir", a 18 ans et vit en région parisienne. [Interpellé le 18 août, il a été mis en examen le 20 et placé en détention provisoire](https://frenchbreaches.com/blog/piratage-du-fisc-deux-jeunes-suspects-de-zerobytes-interpelles-apres-le-vol-massif-de-donnees). Il avait déjà été mis en examen en juin 2024 et en janvier 2025 pour des attaques commises quand il était mineur, dont la fuite de données de Free d'après Le Monde. Le second, "Casquette", avait 15 ans au moment des faits. Placé en garde à vue le 26 août puis relâché, il a été [mis en examen fin octobre](https://siecledigital.fr/2026/10/30/un-adolescent-de-16-ans-mis-en-examen-apres-le-piratage-massif-des-donnees-des-impots/) pour extraction frauduleuse de données en bande organisée. Sa défense conteste cette mise en examen.

### ASP : identités, numéros de sécurité sociale et RIB, deux fois (avril et août 2026)

L'Agence de services et de paiement verse une grande partie des aides publiques. Le 1er avril 2026, elle détecte [un accès frauduleux à un compte utilisateur](https://next.ink/brief-article/remuneration-des-stagiaires-fuite-de-donnees-a-lagence-de-services-et-de-paiement/) du portail Profil, qui gère la rémunération des stagiaires de la formation professionnelle. Elle ne donne pas plus de détails. Le compte a servi à exfiltrer des documents contenant l'identité, l'adresse, le **numéro de sécurité sociale et le RIB**. Les personnes concernées sont prévenues le 24 avril. Les autres fuites de cet article permettent de se faire passer pour vous. Celle-ci donne en plus le compte à débiter.

Le 27 août 2026, un autre compte utilisateur de l'ASP sert à exfiltrer les documents de paiement du [Coup de pouce énergie](https://frenchbreaches.com/blog/fuite-de-donnees-a-lagence-de-services-et-de-paiement-les-iban-de-plus-de-143-000-personnes-potentiellement-exposes), une aide de 250 euros versée en 2023 aux ménages modestes pour le compte de la Région Île-de-France. L'intrusion est détectée le lendemain, mais les personnes concernées ne sont prévenues que le [24 septembre](https://www.capital.fr/economie-politique/nouvelle-fuite-de-donnees-les-iban-de-143-000-personnes-ayant-beneficie-d-une-aide-de-l-etat-compromis-1530490). L'auteur revendique sur un forum [143 518 lignes](https://www.cyberattaque.org/asp-une-cyberattaque-expose-143-000-lignes-de-beneficiaires-daides-publiques/) : nom, prénom, adresse, numéro de bénéficiaire, **IBAN et BIC**, montant et date du virement. Il dit être passé par une **faille IDOR**, comme pour l'ANTS et ÉduConnect. L'ASP ne confirme pas, mais parle d'un compte bloqué et d'une "vulnérabilité identifiée et corrigée". Cela colle avec un compte légitime et un serveur qui ne vérifie pas que les documents demandés lui appartiennent.

Un escroc peut maintenant appeler en disant : "Bonjour, ici l'ASP, concernant votre Coup de pouce énergie de 250 euros versé sur votre compte FR76..., nous avons constaté un trop-perçu." Les cibles sont des ménages sous un plafond de revenus, ceux qui encaissent le moins bien une fraude. Aucun suspect n'est connu dans ces deux affaires.

### Éducation nationale : 20 ans d'archives via un compte volé (juillet-août 2026)

Dans la nuit du 25 au 26 juillet, [un compte professionnel est usurpé](https://www.education.gouv.fr/incident-de-securite-affectant-les-donnees-de-personnels-de-l-education-nationale-505407) et donne accès au système de formation des personnels. Il contient les données de **tous les agents ayant exercé depuis 2001**, avec pour une partie le numéro de sécurité sociale. L'accès externe n'est coupé que le lendemain. Mi-août, ZeroBytes revendique [43 Go et 2 500 fichiers](https://www.macg.co/ailleurs/2026/08/cyberattaque-dix-jours-de-la-rentree-leducation-nationale-au-chomage-technique-310517) couvrant vingt ans d'archives scolaires, alors que le ministère affirmait qu'aucune donnée d'élève ne se trouvait dans ce système. Les rectorats de Toulouse et Nantes sont perturbés à dix jours de la rentrée.

L'ANSSI a depuis chiffré les dégâts. L'attaquant a potentiellement pu exfiltrer [les données de 4,35 millions d'enseignants](https://www.cert.ssi.gouv.fr/uploads/CERTFR-2026-CTI-006.pdf) : identité, affectation, grade, formation, indemnités. La base élèves de l'académie de Créteil est aussi sortie, avec **un million d'élèves**, leurs responsables légaux et des enseignants. L'académie ne l'a reconnu que [le 21 septembre](https://www.cafepedagogique.net/2026/09/22/fuite-de-donnees-personnelles-dans-lacademie-de-creteil/) : dates de naissance, mails, numéros de portable, notes, appréciations et identifiants nationaux des élèves.

Le ministère n'a pas dit comment ce compte a été pris. Un mot de passe seul a suffi, alors qu'avec un second facteur un identifiant volé ne donne rien. C'est le même trou que sur les portails de la police et le SIA, dans un troisième ministère.

### En bonus : Bloctel, Tchap, les douanes et TRACFIN (juin-août 2026)

Quatre autres incidents décrits par [le rapport de l'ANSSI](https://www.cert.ssi.gouv.fr/uploads/CERTFR-2026-CTI-006.pdf) :

- **Bloctel.** Le 7 août, le compte professionnel d'une entreprise sert à télécharger des listes de numéros. Elles permettent d'en identifier environ 600 000 inscrits sur la liste anti-démarchage. Leurs propriétaires avaient demandé qu'on ne les appelle plus.
- **Tchap.** Le 19 août, la DINUM détecte le piratage du compte d'un agent de l'Éducation nationale sur la messagerie de l'État. Les conversations auxquelles il avait accès sont exfiltrées, dont certaines de la DGFiP et du cadastre.
- **Les douanes.** Trois messageries d'agents sont compromises et vidées de données. L'un des comptes donnait accès à un serveur d'échange avec des prestataires, compromis lui aussi.
- **TRACFIN.** Le service antiblanchiment est touché par un sous-traitant de son prestataire d'assistance. Entre fin juin et mi-juillet, les coordonnées de 136 professionnels et le contenu de 213 demandes d'assistance sont volés. Aucune donnée sensible sur les déclarations de soupçon n'a été exposée, selon l'ANSSI.

## 3. Des outils d'analyse branchés sur les bases de production

### Zéro Logement Vacant : 48 millions de personnes (25 août, revendiqué le 29 août 2026)

ZeroBytes revendique [148 929 194 lignes brutes, soit environ 47,9 millions d'individus distincts](https://www.cyberattaque.org/zero-logement-vacant-48-millions-de-personnes-exposees-dans-une-fuite-massive/).

L'attaquant disposait d'une session super-utilisateur valide sur l'instance **Metabase** du service. Metabase est un outil de tableaux de bord qu'on branche sur une base de données pour en tirer des graphiques. Un compte admin peut y exécuter n'importe quelle requête SQL (`SELECT * FROM proprietaires`) et consulter toute la configuration : bases connectées, comptes, autorisations, secrets enregistrés. Le mot de passe de la base de production y était stocké **en clair**. L'attaquant l'a lu, puis s'est connecté directement à la base PostgreSQL. Il a aussi récupéré près de 3 500 comptes d'agents et de collectivités, 3 450 empreintes bcrypt (mots de passe hachés) et 1 636 jetons de session encore actifs.

On ne sait pas exactement comment il a obtenu cette session. Selon l'ANSSI, le point d'entrée [serait la compromission de l'instance Metabase](https://www.cert.ssi.gouv.fr/uploads/CERTFR-2026-CTI-006.pdf). ZeroBytes [n'a revendiqué aucune vulnérabilité](https://www.zataz.com/zero-logement-vacant-vise-par-une-fuite-massive/), contrairement à d'autres attaques récentes contre des instances Metabase. Il y a trois hypothèses : des identifiants admin volés ou réutilisés, un cookie de session récupéré sur le poste d'un administrateur, ou la [faille zero-day Metabase donnant un accès admin sans authentification](https://www.rescana.com/post/critical-metabase-zero-day-exploited-in-the-wild-unauthenticated-admin-access-and-data-exposure-alert), activement exploitée à ce moment-là. Dans les trois cas le reste était facile, puisque l'outil était exposé sur Internet, relié à la production en lecture totale, avec le mot de passe de la base en clair.

Les données contiennent des identités, dates de naissance, adresses, téléphones, hachages bcrypt, jetons de session et adresses IP. Les deux plus gros ensembles sont une table de propriétaires de 82 millions de lignes et un fichier foncier national de 66,9 millions de lignes (2024), issus de **DataFoncier et de fichiers DGFiP recopiés dans la plateforme**. Une petite équipe hébergeait donc une copie du foncier de toute la France.

### Cloud de l'État / DINUM (publié le 22 août 2026)

Le 22 août, 0xSec publie [dix fichiers CSV et 31 544 lignes](https://www.cyberattaque.org/dinum-31-544-lignes-liees-au-cloud-de-letat-en-fuite/) issus de cloud.numerique.gouv.fr, la plateforme de la Direction interministérielle du numérique. Il n'y a pas de données de citoyens, mais des données de fonctionnement de l'État. `dinum_administration.csv` liste des organismes publics avec SIREN, SIRET, forme juridique, budgets et effectifs. `dinum-transaction.csv` contient des bons de commande et leurs montants, `dinum-commit.csv` des métadonnées de contributeurs techniques avec leurs adresses mail. Deux fichiers concernent des projets d'intelligence artificielle.

Le 30 septembre, un [point de situation de l'ANSSI](https://www.cert.ssi.gouv.fr/uploads/CERTFR-2026-CTI-006.pdf) confirme que deux instances Metabase de la DINUM ont été compromises, celles de ProConnect et de Nuage-Public. Il ne cite pas 0xSec, mais les données décrites correspondent à ses fichiers : SIREN, SIRET, budgets et effectifs d'organismes publics, métadonnées de contributions open source. S'y ajoutent des historiques de connexion anonymisés. Selon l'ANSSI, ces données étaient déjà publiques. L'attaquant avait quand même créé ses propres comptes, que la DINUM a dû supprimer.

La faille est la CVE-2026-72898, une [injection SQL dans Metabase](https://cert.cyber.gouv.fr/alerte/CERTFR-2026-ALE-010/) qui donne les droits administrateur sans aucun compte. Le correctif est sorti le 6 août, 16 jours avant la publication des fichiers. Le CERT-FR, qui dépend de l'ANSSI, n'a émis son alerte que le 10 septembre, alors que des instances étaient attaquées depuis début août. Aucun suspect n'est connu.

### L'ANSSI aussi (révélé le 30 septembre 2026)

Le même document révèle que **l'ANSSI s'est fait pirater par la même faille**. Au laboratoire d'innovation de l'agence chargée de protéger les systèmes de l'État, [118 comptes Metabase](https://www.cert.ssi.gouv.fr/uploads/CERTFR-2026-CTI-006.pdf) ont été compromis, dont une trentaine d'utilisateurs externes : identifiants, mails, mots de passe hachés et statistiques d'utilisation.

Neuf instances Metabase ont été compromises dans les ministères. Celle de France VAE est tombée le 8 août, deux jours après la sortie du correctif, avec l'intégralité des données de ses utilisateurs. Au total, 99 violations de données ont été signalées à l'ANSSI entre le 1er août et fin septembre, dont 67 confirmées.

## 4. Chez un prestataire, cause encore inconnue

### Amendes.gouv.fr : 2,7 millions d'amendes (24 décembre 2026)

_L'affaire est en cours, cette section reflète ce qui était connu le 26 décembre 2026._

Le 24 décembre, deux semaines jour pour jour après la mise en demeure de Bercy par la CNIL, "Angel_Batista" publie sur un forum une archive de 6,3 Go tirée du site de paiement des contraventions. FrenchBreaches l'a analysée et y compte [2 731 067 numéros d'amendes distincts](https://frenchbreaches.com/alertes/amendes-gouv-fr-antai-piratage-fuite-donnees-contraventions-my1nmgwwq8p34lcet4), pour des infractions [de mars 2005 au 19 décembre 2026](https://www.cyberattaque.org/cyberattaque-antai-2-7-millions-de-contraventions-diffusees-sur-le-darkweb/). Ce sont des amendes et non des personnes, dont le nombre est inconnu.

Chaque dossier peut contenir le numéro de l'amende et sa clé, les dates, le montant, l'état du paiement et les références de transaction. Environ 1,1 million de dossiers ont aussi un **numéro de carte bancaire partiel**, avec le type de carte et la date d'expiration. Aucun numéro complet, nom ou plaque d'immatriculation n'a été [repéré dans les champs analysés](https://www.iphonote.com/actu/391874/amendes-gouv-paiement-suspendu-fuite).

Le soir même, le ministère de l'Intérieur suspend le paiement en ligne "à titre conservatoire". Selon lui, les données sont hébergées chez **un prestataire de l'ANTAI**, l'agence qui traite les infractions, et [aucune donnée personnelle n'est concernée](https://www.iphonote.com/actu/391874/amendes-gouv-paiement-suspendu-fuite). C'est discutable : pour le RGPD, une donnée est personnelle dès qu'elle permet d'identifier quelqu'un indirectement, et un numéro d'amende renvoie à un contrevenant. Le parquet de Paris a ouvert une enquête et indique que [l'ANSSI a confirmé la compromission](https://frenchbreaches.com/alertes/amendes-gouv-fr-antai-piratage-fuite-donnees-contraventions-my1nmgwwq8p34lcet4).

On ne sait pas comment l'attaquant est entré. D'après FrenchBreaches, l'exfiltration aurait duré trois jours sans être détectée, ce que les autorités n'ont pas confirmé. Aucun suspect n'est connu.

Le risque immédiat est le faux SMS de l'ANTAI. L'arnaque existe depuis des années, mais elle peut maintenant citer le vrai numéro, la vraie date et le vrai montant d'une amende.

## Récapitulatif

| Affaire                                              | Comment ils sont entrés                                                                                          | Difficulté                            | Suspect                                |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------- |
| ANTS (11,7 M)                                        | IDOR : incrémenter un ID dans l'URL                                                                              | Nulle                                 | 15 ans, mis en examen                  |
| ÉduConnect (3,5 M)                                   | IDOR + compte agent usurpé                                                                                       | Nulle                                 | Inconnu                                |
| SNU (275 k, revendiqué)                              | IDOR revendiquée, comptes créés frauduleusement                                                                  | Nulle                                 | Revendiqué par LunarisSec              |
| Intérieur TAJ / FPR                                  | Infostealer sur un PC perso, rebonds entre administrations, code d'accès de secours trouvé en clair dans un mail | Faible, mais 2 mois de patience       | 22 ans, écroué                         |
| SIA (62 k armes)                                     | Compte d'une armurerie, sans MFA                                                                                 | Très faible                           | Inconnu                                |
| E-campus Police (176 k)                              | Plateforme d'un prestataire compromise                                                                           | Faible                                | 21 ans (HexDex), écroué                |
| DGFiP impôts (678 k)                                 | Identifiant VPN d'agent usurpé                                                                                   | Faible                                | 18 ans, écroué · 15 ans, mis en examen |
| DGFiP cadastre (432 k)                               | Compte compromis, simple code par mail en guise de MFA                                                           | Faible                                | Les mêmes (ZeroBytes)                  |
| ASP (NIR + RIB)                                      | Compte utilisateur du portail Profil compromis                                                                   | Faible                                | Inconnu                                |
| ASP Coup de pouce énergie (143 k IBAN)               | Compte utilisateur, puis IDOR revendiquée                                                                        | Nulle                                 | Inconnu                                |
| Éducation nationale (4,35 M enseignants, 1 M élèves) | Compte professionnel usurpé                                                                                      | Faible                                | Revendiqué par ZeroBytes               |
| Bloctel (600 k numéros)                              | Compte professionnel d'une entreprise                                                                            | Faible                                | Inconnu                                |
| Tchap                                                | Compte d'un agent compromis                                                                                      | Faible                                | Inconnu                                |
| Douanes                                              | Trois messageries d'agents compromises                                                                           | Faible                                | Inconnu                                |
| TRACFIN (136 professionnels)                         | Sous-traitant d'un prestataire compromis                                                                         | Inconnue                              | Inconnu                                |
| DINUM                                                | Faille Metabase (injection SQL sans authentification)                                                            | Moyenne                               | Inconnu (0xSec)                        |
| ANSSI, laboratoire d'innovation (118 comptes)        | La même faille Metabase                                                                                          | Moyenne                               | Inconnu                                |
| Zéro Logement Vacant (48 M)                          | Session super-admin Metabase, puis mot de passe PostgreSQL stocké en clair                                       | Entrée non documentée, suite triviale | Revendiqué par ZeroBytes               |
| Amendes.gouv.fr (2,7 M amendes)                      | Inconnu, chez un prestataire de l'ANTAI                                                                          | Inconnue                              | Inconnu (Angel_Batista)                |

Ce qui revient à chaque fois :

1. **Les attaquants se connectent normalement**, avec des identifiants volés ou sans identifiants du tout. Aucune des attaques dont on connaît le déroulé n'est sophistiquée.
2. **Un compte donne accès à tout.** Il n'y a ni limite de débit (du type "cet agent a consulté 40 000 dossiers en une heure") ni cloisonnement. Le principe du moindre privilège, enseigné en première année, n'est pas appliqué.
3. **La détection arrive après la publication.** L'administration apprend le vol par un forum criminel ou par la presse.
4. **Les données sont copiées à plusieurs endroits.** Chaque copie est une porte de plus, gardée par une équipe plus petite.

## Qui sont les attaquants

Une note interne de l'Office anti-cybercriminalité (Ofac), révélée en avril 2026, analyse les 31 personnes mises en cause en France pour vol de données entre septembre 2023 et janvier 2026. Ce sont des garçons de 13 à 23 ans, en majorité mineurs, avec [17 ans de moyenne d'âge](https://www.franceinfo.fr/internet/securite-sur-internet/cyberattaques/enquete-franceinfo-ce-ne-sont-pas-des-genies-de-l-informatique-derriere-les-vols-de-donnees-des-jeunes-hackers-motives-par-la-notoriete-et-l-appat-du-gain_7812062.html). Ils vivent en France, souvent dans des quartiers pavillonnaires, et sont décrits comme socialement isolés. Les suspects de 2026 ont le même profil : 15 ans pour l'ANTS, 15 et 18 ans pour la DGFiP, 21 ans pour HexDex, 22 ans pour le ministère de l'Intérieur.

L'enquête de franceinfo les résume dans son titre : "ce ne sont pas des génies de l'informatique". Ils achètent des identifiants volés par des infostealers, appellent parfois la victime pour lui soutirer un code, suivent des tutoriels et s'aident de l'IA. Ils se retrouvent sur Discord et Telegram. Ils cherchent de la notoriété auprès des autres, et de l'argent. Au parquet de Paris, la section cybercriminalité a nommé un référent pour les mineurs, [explique sa cheffe à Ouest-France](https://youtu.be/tLWFeICz9hs).

Ils risquent gros. L'article 323-3 du code pénal prévoit cinq ans de prison pour l'extraction frauduleuse de données, sept quand le système appartient à l'État, dix en bande organisée.

Leur âge en dit surtout long sur les systèmes. Les données de 11,7 millions de Français étaient protégées par un contrôle qu'un adolescent de 15 ans a contourné.

## Pas vraiment une surprise

La [Cour des comptes](https://www.ccomptes.fr/fr/publications/la-reponse-de-letat-aux-cybermenaces-sur-les-systemes-dinformation-civils) alerte depuis des années sur le taux d'externalisation, la perte de maîtrise technique et le recours à des prestataires jusque sur la sécurité et l'audit. En juin 2025, elle [demandait encore](https://www.aefinfo.fr/depeche/733171-la-cour-des-comptes-invite-a-preciser-les-missions-et-definir-une-programmation-pluriannuelle-des-moyens-de-l-anssi) de clarifier les missions de l'ANSSI et de programmer ses moyens.

> Pour développer et maintenir ces systèmes correctement, il faut des **développeurs compétents en interne**, en CDI, qui comprennent la technique. Des chefs de projet qui pilotent des prestataires ne suffisent pas.

La feuille de route de l'ANSSI ne rend la MFA obligatoire sur les comptes d'administration de l'État qu'au [31 décembre 2026](https://www.it-connect.fr/securite-de-etat-lanssi-devoile-sa-feuille-de-route-pour-2026-2027/). Toutes les fuites de cet article datent d'avant. Pendant que les portails tombaient faute de second facteur, ne pas en avoir restait conforme aux exigences de l'ANSSI. **La MFA existe depuis vingt ans et votre banque vous l'impose depuis 2019.** Elle n'est obligatoire [sur impots.gouv.fr que depuis le 25 juin 2025](https://www.smallbusinessact.com/blog/impots-gouv-double-authentification-2025/). Cette échéance de fin 2026 a été décidée au sommet, on ne peut pas la mettre sur le dos des équipes de terrain.

La France est [deuxième pays au monde](https://tech-insider.org/fr/fuite-donnees-france-2e-pays-pirate-2026/) en comptes compromis au premier trimestre 2026, avec 23,5 millions de comptes, en hausse de 108 % sur un trimestre.

Aujourd'hui, un escroc peut avoir :

- votre identité et votre adresse,
- votre revenu fiscal de référence, donc ce que vous gagnez,
- votre numéro de sécurité sociale, que vous ne pourrez jamais changer,
- la liste des armes que vous détenez chez vous,
- si vous êtes policier, votre lieu d'affectation,
- votre RIB si vous avez été stagiaire de la formation professionnelle, ou si vous avez touché le Coup de pouce énergie en Île-de-France,
- si vous êtes enseignant, votre affectation, votre grade et vos identifiants de connexion,
- si vous avez un enfant scolarisé, son nom, son établissement et son identifiant,
- si vous avez payé une amende en ligne, son numéro, sa date, son montant et une partie de votre numéro de carte.

## Bonne idée le bug bounty (en 2015)

La DINUM opère avec YesWeHack des bug bounties [sur Tchap depuis 2019 et sur FranceConnect depuis 2021](https://www.numerique.gouv.fr/actualites/le-bug-bounty-un-dispositif-innovant-pour-renforcer-la-securite-des-services-numeriques/), et France Identité en a un [depuis juin 2022](https://france-identite.gouv.fr/articles/france-identite-lance-son-bug-bounty-avec-yeswehack.html). En janvier 2025, les primes maximales sont passées à 20 000 euros pour Tchap et 30 000 pour FranceConnect et ProConnect. Le cadre légal existe aussi. Celui qui signale de bonne foi une vulnérabilité à l'ANSSI ne peut pas être dénoncé au procureur ([article L2321-4 du code de la défense](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033206854/2021-04-16), issu de la loi pour une République numérique de 2016).

Pour l'ANTS, le SIA, le SPDC ou les applications de police, ce canal n'existait pas. La DGFiP a ouvert un [bug bounty dans son plan de riposte](https://frenchbreaches.com/blog/apres-les-piratages-de-la-dgfip-bercy-devoile-son-plan-pour-renforcer-la-cybersecurite), après les faits.

Le bug bounty est de toute façon en train de mourir. Il reposait sur l'idée qu'un rapport crédible demande du temps et des compétences. Avec les LLM, vingt pages de rapport plausible et faux coûtent quelques centimes, et tout programme dont la prime vaut le détour se fait noyer. [curl a fermé le sien le 31 janvier 2026](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/). La part des rapports débouchant sur une vraie faille y était tombée de plus de 15% à moins de 5%. Les signalements passent maintenant par GitHub et par mail.

Et aucune des failles de cet article n'avait besoin d'une prime pour être trouvée. Un bug bounty ne vous dira jamais "vous n'avez pas de MFA". Pour ça il faut un audit, ou un développeur compétent payé correctement.

## Le vrai danger

Si des adolescents entrent dans ces systèmes avec des tutoriels, un service de renseignement étranger y entre aussi. Lui ne publie rien sur un forum. Il aspire sans bruit, croise les sources et s'en sert pendant des années :

- l'ANTS donne l'état civil et l'adresse de 11,7 millions de personnes ;
- le SIA dit qui détient des armes, lesquelles, et où ;
- l'e-campus donne le nom et le lieu d'affectation de 176 000 agents de police ;
- la DGFiP donne le revenu fiscal de référence, donc les personnes endettées ou fragiles, potentiellement recrutables ;
- le TAJ et le FPR disent qui est surveillé, et donc qui ne l'est pas ;
- l'Éducation nationale donne les enseignants nommément avec leur affectation, et 3,5 millions d'élèves mineurs.

Pendant ce temps, **la France soutient au Conseil de l'Union européenne le règlement Chat Control**, qui veut imposer aux messageries l'analyse des conversations privées au nom de la lutte contre la pédocriminalité. Elle s'y était d'abord opposée, puis abstenue, avant de [rejoindre les soutiens](https://www.laquadrature.net/2025/10/03/chat-control-on-fait-le-point/), face à un camp mené par l'Allemagne, l'Autriche, la Pologne et le Luxembourg. Le 9 juillet 2026, le Parlement européen n'a pas réussi à bloquer le volet temporaire du dispositif. La motion de rejet a recueilli 314 voix contre 276, mais il en fallait 361, la majorité absolue des 720 députés. Le texte est passé alors qu'une majorité des votants s'y opposait, et il est prolongé jusqu'en avril 2028.

Un État qui ne sait pas protéger ses fichiers fiscaux ne saura pas mieux protéger les conversations privées de ses citoyens. Chat Control servirait de potentiels attaquants.

## Les responsables légaux ?

L'[article 226-17 du code pénal](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037825504) punit de cinq ans d'emprisonnement et 300 000 euros d'amende le fait de traiter des données personnelles sans mettre en oeuvre les mesures de sécurité prescrites par le RGPD. Une API sans contrôle d'autorisation ou un portail sans MFA relèvent de [l'article 32](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4#Article32) auquel il renvoie. L'article 121-2 du code pénal exclut l'État de la responsabilité pénale des personnes morales. On ne poursuit donc pas l'administration, mais le responsable de traitement, une personne physique tel que le directeur général de l'organisme (par example de France Titres pour l'ANTS, ou des finances publiques pour la DGFiP).

En fixant au 31 décembre 2026 l'obligation de MFA sur les comptes d'administration de l'État, l'ANSSI a rendu conformes presque toutes les configurations exploitées ici, du ministère de l'Intérieur à l'Éducation nationale en passant par le VPN de la DGFiP. En tant qu'autorité en la matière, l'ANSSI et ses cadres sont donc les responsables principaux des fuites dû au manque de MFA.

La CNIL ne s'est pas arrêtée à ce calendrier. Dans sa [mise en demeure du 10 décembre 2026](https://cnil.fr/fr/mise-en-demeure-dgfip), elle retient l'absence de MFA à la DGFiP comme un manquement à la sécurité exigée par le RGPD, sans attendre le 31 décembre. Si le ministère ne se met pas en conformité dans les six mois, elle peut saisir sa formation restreinte, chargée des sanctions. Mais la loi l'empêche d'[infliger une amende à l'État](https://www.informatiquenews.fr/cnil-dgfip-mise-en-demeure-piratage-272897). Sans surprise, personne dans l'administration française ne sera tenu responsable de ces graves manquements et fautes professionnelles. Donc rien ne changera.

Ceux qui ont fixé l'échéance de fin 2026 devront la défendre devant le Sénat si la [commission d'enquête proposée](https://www.senat.fr/leg/exposes-des-motifs/ppr25-595-expose.html) voit le jour.

[^1]: MFA, pour _Multi-Factor Authentication_, ou second facteur de connexion. En plus du mot de passe, le service demande une preuve que vous seul possédez (code généré sur votre téléphone, clé physique). Un mot de passe volé ne suffit alors plus. La plupart des plateformes l'utilisent aujourd'hui.
