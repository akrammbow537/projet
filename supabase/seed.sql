-- Contenu initial confirmé (à exécuter après schema.sql)
insert into public.categories(name, slug, position) values
 ('Actualités du Daara','actualites-du-daara',1),('Communiqués officiels','communiques',2),('Événements','evenements',3),
 ('Activités religieuses','activites-religieuses',4),('Activités du Dieuwrine','activites-du-dieuwrine',5),
 ('Reportages','reportages',6),('Annonces','annonces',7),('Vie du Daara','vie-du-daara',8),('Solidarité','solidarite',9);

insert into public.historical_milestones(period, title, description, position) values
 ('2011','Création du Daara Khitmatoul Khadim','Le Daara est créé sous le ndiguel de Serigne Sidy Makhtar Backé, alors Khalife général des Mourides.',1),
 ('À partir de 2011','Développement des activités','Les activités se développent autour de la mission du Daara : amener les populations de Rufisque à s''intéresser au travail de Serigne Touba.',2),
 ('Thiant annuel','Une rencontre spirituelle','Le Thiant annuel est issu du ndiguel de Cheikh Sidy Makhtar adressé à Serigne Talla.',3);

insert into public.activities(title, slug, position) values
 ('Enseignement religieux','enseignement-religieux',1),
 ('Transmission des enseignements de Serigne Touba','enseignements-de-serigne-touba',2),
 ('Récitation du Saint Coran','recitation-du-coran',3),('Zikr','zikr',4),('Rencontres spirituelles','rencontres-spirituelles',5),
 ('Conférences religieuses','conferences',6),('Causeries','causeries',7),('Activités communautaires','activites-communautaires',8),
 ('Actions sociales','actions-sociales',9),('Activités des talibés','activites-des-talibes',10);
