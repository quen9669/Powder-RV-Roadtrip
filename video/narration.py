# id | text (spoken). Order = film order.
S=[l.split('|',1) for l in '''
a1|Il y a un endroit, en Amérique, où l'hiver ne se raconte pas. Il se traverse.
a2|Ici, les bisons portent la tempête sur leur dos. Les loups avancent dans le silence. Et la neige tombe si légère, que glisser devient aussi simple que respirer.
a3|Je suis rideur. Et toute ma vie, j'ai cherché cette neige-là.
b1|Février deux mille vingt-sept. Cinq amis, skis et snowboards sur le toit, un camping-car de neuf mètres. Onze jours. Départ : Calgary. Et devant nous, la colonne vertébrale d'un continent.
b2|Sur la table, cinq itinéraires. Un même forfait, le Mountain Collective, ouvre toutes les portes. Mais on ne pourra en choisir qu'un.
b3|Alors avant de partir, on va les survoler, un par un. Ce qu'ils offrent. Et ce qu'ils coûtent.
c1|Itinéraire numéro un. Nom de code : Dégâts dégâts, madame la directrice. Trois mille trois cent soixante-seize kilomètres. Quatre légendes.
c2|Big Sky, Montana. Une pyramide presque parfaite, qui culmine à trois mille quatre cents mètres. Et tout autour, un domaine si vaste, que même un week-end, on y trouve des pentes vierges.
c3|Cette ligne rouge, c'est le Big Couloir. Jusqu'à cinquante degrés de pente. On s'inscrit auprès des pisteurs, on descend à deux, détecteur d'avalanche allumé. Là-haut, on ne prend pas la montagne. On lui demande la permission.
c4|En bas, dans le canyon de la Gallatin, les mouflons nous regardent passer. Eux aussi sont des spécialistes des pentes raides.
c5|Cap au sud. Grand Targhee. Le versant caché des Tetons. Douze mètres de neige par an. Dont deux, rien qu'en février.
c6|Ici, on dort dans le camping-car, au pied des pistes. Et au réveil, si le brouillard se lève, le Grand Teton est là. S'il ne se lève pas, on file dans les sapins, et on ne le dit à personne.
c7|De l'autre côté de la montagne : Jackson Hole. Un téléphérique rouge. Plus de douze cents mètres de dénivelé. Et là-haut, une simple fissure dans la roche.
c8|Corbet's Couloir. Pour y entrer, il faut sauter. Trois mètres de vide, parfois bien plus, avant de toucher la neige. Beaucoup s'approchent du bord. Beaucoup font demi-tour. Il n'y a aucune honte.
c9|Au pied des pistes, des milliers de wapitis passent l'hiver dans leur refuge. Les orignaux, eux, traversent la route sans regarder. Ici, les invités, c'est nous.
c10|Dernière étape : l'Utah. Alta. Près de quatorze mètres de neige par an. Une poudreuse si sèche, qu'elle ne fait même pas de bruit.
c11|Et ce mur, face au village, c'est High Rustler. Trois cents mètres d'un seul trait. Juste à côté, Snowbird, ses barres rocheuses, et son tunnel creusé dans la montagne, qui débouche en plein soleil.
c12|Les plus : les quatre montagnes dont on rêve, dans un seul voyage. Les moins : Alta interdit le snowboard. Et le retour est rude. Onze cents kilomètres en deux jours.
d1|Itinéraire numéro deux. Benjam Préjent. Celui-là échange une montagne contre une vallée.
d2|La Lamar Valley, au nord de Yellowstone. La seule route du parc qui reste ouverte aux voitures en hiver.
d3|Les bisons creusent la neige à coups de tête, pour atteindre l'herbe. Ils ne fuient pas la tempête. Ils lui font face, et ils attendent que l'hiver se lasse.
d4|Et parfois, à l'aube, il y a ça.
d5|Ces hurlements ont été enregistrés ici, à Yellowstone. Les loups en avaient disparu. Ils y sont revenus en mille neuf cent quatre-vingt-quinze. Et février, la saison des amours, est l'un des meilleurs moments pour les apercevoir.
d6|Le renard, lui, chasse à l'oreille. Il entend une souris bouger, sous la neige.
d7|Les plus : une vraie journée sauvage, sept jours de ski, et de la marge sur la route. Les moins : pas d'Utah, un seul jour à Jackson, et un pass Yellowstone à deux cent cinquante dollars.
e1|Itinéraire numéro trois. Allons, allons. La boucle des gourmands. Six stations américaines, trois mille quatre cent quarante kilomètres.
e2|On garde les quatre légendes, et sur le chemin du retour, on ajoute Snowbasin. C'est ici que s'est courue la descente olympique de deux mille deux. La piste s'appelle Grizzly. Et elle porte bien son nom.
e3|En face, sur le Grand Lac Salé, une île. Antelope Island. Plus de cinq cents bisons y vivent en liberté, entre l'eau salée et le ciel.
e4|Les plus : l'Utah en version longue, un immense parking gratuit, et la piste des Jeux. Les moins : un seul jour à Alta ou Snowbird, et un rythme qui ne pardonne pas le mauvais temps.
f1|Itinéraire numéro quatre. Candice Baloche. Le plus court. À peine plus de trois mille kilomètres. Le plus doux, aussi. En apparence.
f2|Après Big Sky, Targhee et Jackson, on remonte finir au Canada, dans le parc national de Banff.
f3|Sunshine Village. Ici commence Delirium Dive. Le portillon ne s'ouvre que si votre détecteur d'avalanche lui répond. Pelle, sonde, partenaire. Sans ça, la montagne reste fermée.
f4|Puis Lake Louise. Ses combes sauvages, sa neige sèche. Et au pied du glacier Victoria, un lac gelé, sur lequel on marche.
f5|Les plus : près de neuf cents kilomètres de marge, et une dernière matinée sans stress. Les moins : pas d'Utah, moins de neige qu'au sud. Et un froid qui mord : jusqu'à moins vingt-cinq.
g1|Et puis, il y a le cinquième. Why are you gay? Le plus fou. Sept stations. Trois mille quatre cent quatre-vingt-neuf kilomètres.
g2|Jour deux : on skie à Banff, puis on roule six cent quarante-deux kilomètres. Jour trois : six cent neuf de plus, avec Big Sky au milieu. On skie, on roule. On dort... plus tard.
g3|Les plus : sept montagnes en un seul voyage. Une histoire à raconter toute sa vie. Les moins : aucune marge si la tempête arrive, et trois conducteurs indispensables.
h1|Alors. Lequel ?
h2|Pour les loups et les bisons : le deux. Pour l'Utah en grand : le trois. Pour respirer : le quatre. Pour la légende, et pour les cernes : le cinq.
h3|Moi, je prendrais le premier. Quatre montagnes, deux jours pour chacune. Parce qu'une montagne, ça ne se coche pas. Ça s'apprivoise.
h4|Mais quelle que soit la route : lisez le bulletin d'avalanche. Gardez vos distances avec les animaux. Et si la montagne dit non, écoutez-la.
h5|Quelque part, là-haut, il s'est remis à neiger. À vous de tracer la ligne.
'''.strip().split('\n')]
