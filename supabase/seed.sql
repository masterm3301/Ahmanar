-- Starting content for Amanar. Run once, after schema.sql.
-- Cities are real content. Experiences are EXAMPLES (is_sample = true): the site
-- labels them as examples, and the admin page can delete them all in one click.

begin;

insert into public.cities (slug, name, kicker, tagline, intro, highlights, best_time, getting_there, budget, photo, sort) values
('chefchaouen', 'Chefchaouen', 'Culture & photography',
 'Wander the blue medina, hike to the Spanish Mosque at sunset, and slow down in the Rif mountains.',
 array['Every shade of blue you can imagine, painted onto a mountain town in the Rif. Chefchaouen is small, calm and very photogenic — the place travelers plan two days for and stay five.',
       'The pace is slow on purpose. Come down from the hikes, order a nous-nous, and watch the town turn indigo at dusk.'],
 '[{"title":"Blue medina photo walk","text":"Wander without a map; the light is best before 9am."},
   {"title":"Spanish Mosque at sunset","text":"An easy 30-minute hike to the classic view over the whole town."},
   {"title":"Ras El Maa","text":"Where the town meets the mountain spring, and locals come to cool off."},
   {"title":"Plaza Uta el-Hammam","text":"The café-lined square under the kasbah, perfect for watching the world over tea."},
   {"title":"Talassemtane National Park","text":"Fir forests and God''s Bridge, a natural stone arch, an easy day trip away."},
   {"title":"Fresh goat cheese","text":"The Rif specialty, best from the morning market."}]',
 'April–June and September–October: green valleys and mild days. Winters are wet and surprisingly cold.',
 'No airport or train. Take a bus from Tangier (about 2.5 hours) or Fès (about 4 hours), and book a day ahead in high season.',
 'One of Morocco''s most affordable stops: guesthouses in the medina from around 200 MAD.',
 'images/chefchaouen.jpg', 1),

('marrakech', 'Marrakech', 'City life & food',
 'Get lost in Jemaa el-Fna, haggle in the souks, and recover on a rooftop with a view of the Koutoubia.',
 array['They call it the Red City, but Marrakech is every color at once: pink walls, green gardens, blue Majorelle, golden light on the Koutoubia at sunset.',
       'It''s Morocco''s most intense city — loud, warm, theatrical — and the easiest place to fall into an adventure within an hour of landing.'],
 '[{"title":"Jemaa el-Fna at dusk","text":"Storytellers, musicians and food stalls fire up all at once as the sun drops."},
   {"title":"Get lost in the souks","text":"Leather, lanterns, spices, carpets. Getting lost is the point; haggling is the sport."},
   {"title":"Bahia Palace & Ben Youssef Madrasa","text":"Zellige and carved cedar at their finest, best early before the crowds."},
   {"title":"Jardin Majorelle","text":"The cobalt-blue garden made famous by Yves Saint Laurent. Book tickets online."},
   {"title":"Rooftop café hour","text":"Mint tea with a Koutoubia view while the swifts circle at sunset."},
   {"title":"Ourika Valley","text":"Waterfalls and Amazigh villages, an easy day trip from the medina."}]',
 'March–May and October–November: warm days, cool nights. Summer regularly passes 40°C.',
 'Marrakech–Menara airport (RAK) has direct flights from much of Europe. Trains connect from Casablanca in about 3 hours.',
 'Something for everyone: cheap dorm beds and street food, and good mid-range riads around 400–800 MAD a night.',
 'images/marrakech.jpg', 2),

('merzouga', 'Merzouga', 'Sahara adventure',
 'Ride into the golden dunes, sleep in a desert camp, and count shooting stars in a very dark sky.',
 array['The dunes of Erg Chebbi rise about 150 meters out of flat stone desert like a sea that froze mid-wave. Camel caravans, desert camps, and silence so complete you can hear your own heartbeat.',
       'Almost everyone comes with a group: sharing the trip cuts the cost and makes for a better campfire.'],
 '[{"title":"Camel trek at golden hour","text":"Ride into the dunes as the sand turns from gold to orange to red."},
   {"title":"Night in a desert camp","text":"Drums around the fire and tagine under the stars."},
   {"title":"Sandboarding on Erg Chebbi","text":"Snowboarding''s warmer, softer cousin. Falling is part of the fun."},
   {"title":"Stargazing","text":"Very little light pollution: the Milky Way from horizon to horizon on a clear night."},
   {"title":"Khamlia village","text":"A home of Gnawa music. Catch a live session with tea between sets."},
   {"title":"Sunrise from the high dunes","text":"Set the alarm, climb in the dark, watch the desert light up."}]',
 'October–April. Summer passes 45°C; winter days are lovely but nights drop near freezing, so pack warm layers.',
 'Most travelers share a 2–3 day trip from Marrakech (about 9 hours by road) or Fès (about 7 hours).',
 'Shared desert trips with a camp night run from roughly 800–1,500 MAD per person.',
 'images/dunes.jpg', 3),

('essaouira', 'Essaouira', 'Coast & music',
 'Ocean breeze, fresh seafood, kitesurfing, and Gnawa music in a laid-back fortified medina.',
 array['Three hours from Marrakech, the temperature drops ten degrees and the pace drops twenty. Essaouira is a fortified Atlantic town of blue boats, gulls and salt air.',
       'The trade winds that once powered its port now power one of Africa''s best kitesurfing scenes.'],
 '[{"title":"Walk the Skala ramparts","text":"18th-century sea walls lined with brass cannons and Atlantic spray."},
   {"title":"Seafood at the port","text":"Pick your fish and have it grilled on the spot."},
   {"title":"Kitesurf or windsurf","text":"Wind for much of the year, and beach schools that take complete beginners."},
   {"title":"Gnawa music nights","text":"The home of the Gnawa World Music Festival has live rhythms all year."},
   {"title":"Place Moulay Hassan","text":"The town''s living room: coffee, musicians, and nowhere to be."},
   {"title":"Sidi Kaouki beach","text":"A wilder stretch of sand about 25 minutes south."}]',
 'Pleasant all year. April–October is prime, and the windiest.',
 'Buses from Marrakech take about 3 hours. There''s also a small airport with a few European routes.',
 'Easy on the wallet: medina guesthouses from around 250 MAD and great-value seafood.',
 'images/essaouira.jpg', 4),

('fes', 'Fès', 'History & crafts',
 'Step into a vast living medina: tanneries, artisan workshops, and 1,200 years of history.',
 array['Fès el-Bali is one of the largest car-free urban areas in the world — thousands of alleys where donkeys still deliver the goods and artisans work the way their great-grandparents did.',
       'It''s the city that rewards a local guide more than any other in Morocco.'],
 '[{"title":"Get lost in Fès el-Bali","text":"Surrender to the maze; it always spits you out somewhere interesting."},
   {"title":"Chouara tanneries","text":"Centuries-old dye pits, seen from the leather-shop terraces with a sprig of mint for the smell."},
   {"title":"Al Quaraouiyine & Bou Inania Madrasa","text":"One of the world''s oldest universities and a beautiful carved courtyard."},
   {"title":"Artisan quarters","text":"Watch coppersmiths, weavers and zellige cutters, and buy straight from the source."},
   {"title":"Marinid Tombs at sunset","text":"The hilltop ruin with the best panorama of the medina."},
   {"title":"Fassi food","text":"Bissara for breakfast, pastilla for lunch, and the honey souk in between."}]',
 'March–May and September–November. Summer inside the medina walls gets fierce.',
 'Direct trains from Casablanca and Rabat, buses from Chefchaouen (about 4 hours), and Fès–Saïss airport.',
 'Restored riads usually cost less than in Marrakech, and a local guide for the day is money well spent.',
 'images/fes.jpg', 5),

('imlil', 'Imlil & the High Atlas', 'Nature & trekking',
 'Walk between Amazigh villages, aim for Mount Toubkal, and share bread and honey in the high valleys.',
 array['Ninety minutes from Marrakech''s traffic, the High Atlas delivers snow-capped peaks, walnut-shaded valleys, and villages stacked up the hillsides.',
       'Hiking is better with company, and Imlil is where most trails — and most groups — begin.'],
 '[{"title":"Summit Mount Toubkal","text":"North Africa''s highest peak (4,167 m), a two-day trek with a local guide."},
   {"title":"Valley walks from Imlil","text":"Easy half-day trails through villages, orchards and old irrigation channels."},
   {"title":"Tea with a local family","text":"Bread, honey, walnuts, and hospitality in a village home."},
   {"title":"Ourika Valley waterfalls","text":"The classic day trip: falls, riverside tagines, mountain air."},
   {"title":"Mule trek to a mountain lodge","text":"Let a mule carry the bags to a kasbah with a sunset terrace."},
   {"title":"Ouirgane","text":"Quieter valleys with Atlas views and no long drive."}]',
 'April–June and September–October for trekking. Toubkal needs winter gear from December to March.',
 'Shared grand taxi or private transfer from Marrakech to Imlil, about 1.5 hours.',
 'Village gîtes and mountain refuges from around 150 MAD; guided two-day Toubkal treks from around 1,000 MAD.',
 'images/imlil.jpg', 6),

('taghazout', 'Taghazout', 'Surf & sunsets',
 'Easygoing waves, rooftop yoga, and a fishing village that surfers never quite leave.',
 array['A small fishing village north of Agadir that became Morocco''s surf capital. Mornings are for the water, afternoons for the rooftops.',
       'There are waves for everyone here, from gentle beach breaks for a first lesson to famous points like Anchor Point.'],
 '[{"title":"Your first surf lesson","text":"Sandy beach breaks nearby are friendly to complete beginners."},
   {"title":"Watch Anchor Point","text":"On a good winter swell, the show from the rocks is free."},
   {"title":"Paradise Valley","text":"Palm-lined rock pools in the hills, a popular half-day trip."},
   {"title":"Sunset on the rooftops","text":"The whole village stops for it."},
   {"title":"Fish by the boats","text":"Grilled sardines with bread and not much else."},
   {"title":"Tamraght","text":"The quieter neighbor, a short ride down the coast."}]',
 'October–March for bigger waves; summer is calmer and good for learning.',
 'Fly to Agadir, then about 45 minutes by taxi or local bus.',
 'Surf hostels from around 150 MAD a night; group lessons with gear usually 250–400 MAD.',
 'images/taghazout.jpg', 7);

-- Next given weekday (1 = Monday ... 7 = Sunday) at a Morocco local time,
-- plus a number of weeks. Always at least a day away.
create function pg_temp.slot(dow int, at_time time, weeks int) returns timestamptz language sql as $$
  select ((d + ((dow - extract(isodow from d)::int + 7) % 7) + weeks * 7) + at_time)
         at time zone 'Africa/Casablanca'
  from (select (now() at time zone 'Africa/Casablanca')::date + 1 as d) t;
$$;

insert into public.experiences
 (title, summary, description, city_slug, activity, starts_at, duration_label, group_size, price_mad, badge, included, host_name, host_bio, photo, status, is_sample) values
('Camel trek and a night under the Sahara stars',
 'Ride into the dunes at sunset, share a fire and music at a desert camp, and wake up for sunrise together.',
 E'We meet in Merzouga in the afternoon, leave the bags that stay behind, and ride into Erg Chebbi as the light turns. The camp is about an hour and a half in.\n\nDinner is a shared tagine, then drums around the fire. If the sky is clear, lie back: there is very little light out here. We wake before dawn to climb a dune for sunrise, and we''re back in the village for breakfast.\n\nBring warm layers (desert nights are cold), a headlamp, and a scarf for the wind.',
 'merzouga', 'desert', pg_temp.slot(5, '15:30', 1), '2 days', 12, 1200, '', array['Camel trek','Night in a shared camp','Dinner and breakfast','Sandboards'],
 'Karim', 'Camp host in Merzouga. His family has run desert camps for three generations.', 'images/merzouga.jpg', 'published', true),

('Sunrise hike in the High Atlas',
 'An early valley walk from Imlil through walnut groves and villages, with breakfast at a family home.',
 E'A steady, moderate loop of about 10 km with 500 m of climbing. We start early to catch first light on the peaks, pass through two villages, and stop for bread, honey, walnuts and tea with a family on the way down.\n\nYou need real shoes and a warm layer. You don''t need to be an athlete: we walk at the pace of the group.',
 'imlil', 'hiking', pg_temp.slot(6, '06:30', 0), '6 h', 8, 350, 'Free cancellation', array['Local mountain guide','Breakfast with a family','Tea on the trail'],
 'Amanar crew', 'Organised by the Amanar team with local guides.', 'images/imlil.jpg', 'published', true),

('Surf morning + tagine lunch',
 'Two hours in the water with an instructor, then a long lunch by the beach.',
 E'Made for beginners and almost-beginners. We start on the sand, then spend around two hours in the water with one instructor for every five people. Boards and wetsuits are included.\n\nAfterwards we dry off over a shared tagine and plan the next session.',
 'taghazout', 'surf', pg_temp.slot(7, '10:00', 0), '4 h', 10, 400, 'Beginner friendly', array['Board and wetsuit','Instructor','Tagine lunch'],
 'Amanar crew', 'Organised by the Amanar team with a local surf school.', 'images/surf.jpg', 'published', true),

('Cook a tagine with a local family',
 'Shop the medina for ingredients, cook in a family kitchen, and eat what you made.',
 E'We meet in the medina and buy what we need at the stalls: vegetables, preserved lemon, spices. Then it''s into a family kitchen to learn a tagine and two salads, with plenty of tea while it simmers.\n\nVegetarian? Say so in the group chat and we''ll shop for it.',
 'fes', 'food', pg_temp.slot(4, '18:00', 0), '3 h', 6, 300, 'Free cancellation', array['All ingredients','Dinner and mint tea','Recipe to take home'],
 'Youssef', 'Local host who grew up in the Fès medina.', 'images/tagine.jpg', 'published', true),

('Jemaa el-Fna street-food crawl',
 'Six stops around the square, from snail soup to msemen, with someone who knows the good stalls.',
 E'Come hungry. We meet at sunset and eat our way around the square and the lanes behind it: harira, grilled skewers, snail soup for the brave, and something sweet to finish.\n\nWe skip the stalls that shout the loudest.',
 'marrakech', 'food', pg_temp.slot(3, '19:30', 0), '3 h', 10, 250, 'Evening', array['Six food stops','Mint tea','Local guide'],
 'Amanar crew', 'Organised by the Amanar team with a local guide.', 'images/jemaa.jpg', 'published', true),

('Mint tea meetup for new arrivals',
 'Just landed? Meet other travelers and locals over tea on a rooftop.',
 E'The classic icebreaker. No plan, no pitch: one table, a few pots of tea, and people who''d like company for the next few days.\n\nIt''s free to join; everyone pays for their own drinks.',
 'marrakech', 'culture', pg_temp.slot(1, '18:30', 0), '2 h', 12, 0, 'Free', array['A table of friendly people'],
 'Amanar crew', 'Organised by the Amanar team.', 'images/tea.jpg', 'published', true),

('Sunset walk to the Spanish Mosque',
 'An easy 30-minute climb for the best view over the blue city, then dinner together.',
 E'We meet in the medina an hour and a half before sunset and walk up together. It''s a gentle path, fine in trainers.\n\nAfter the light goes we head back down and find a table big enough for everyone. Dinner is optional and paid separately.',
 'chefchaouen', 'hiking', pg_temp.slot(6, '17:00', 1), '3 h', 12, 0, 'Free', array['Guided walk'],
 'Amanar crew', 'Organised by the Amanar team.', 'images/chefchaouen.jpg', 'published', true),

('Gnawa music night',
 'An evening of live Gnawa in the medina: guembri, krakebs, and tea between sets.',
 E'A small venue, a handful of musicians, and a tradition that is on UNESCO''s list of intangible heritage. We meet for a short introduction to what you''re about to hear, then settle in.\n\nIt can go late. Nobody minds if you slip away.',
 'essaouira', 'nightlife', pg_temp.slot(5, '20:30', 0), '3 h', 12, 150, 'Evening', array['Entry','Mint tea','Short introduction'],
 'Amanar crew', 'Organised by the Amanar team with local musicians.', 'images/gnawa.jpg', 'published', true),

('Artisans of Fès: tanneries to brass',
 'Meet the people behind the crafts on a slow walk through the workshops of Fès el-Bali.',
 E'Leather, brass, weaving and zellige, in working shops rather than showrooms. We stop long enough to ask questions, and nobody will pressure you to buy.\n\nWear comfortable shoes: the medina is hilly and the cobbles are uneven.',
 'fes', 'culture', pg_temp.slot(2, '10:00', 1), '4 h', 8, 200, '', array['Local guide','Terrace view of the tanneries','Mint tea'],
 'Youssef', 'Local host who grew up in the Fès medina.', 'images/tannery.jpg', 'published', true),

('Two-day Toubkal trek',
 'North Africa''s highest summit with a certified mountain guide and a night at the refuge.',
 E'Day one: Imlil to the refuge at about 3,200 m, five to six hours of steady walking. Day two: up before dawn for the summit (4,167 m), then all the way back down.\n\nYou should be comfortable walking eight hours a day. In winter you will need crampons and real cold-weather clothing; ask in the chat and we''ll help you rent.',
 'imlil', 'hiking', pg_temp.slot(6, '08:00', 2), '2 days', 8, 1400, '', array['Certified mountain guide','Night at the refuge','All meals on the trek','Mule for bags'],
 'Amanar crew', 'Organised by the Amanar team with certified mountain guides.', 'images/toubkal.jpg', 'published', true);

insert into public.meeting_points (experience_id, details)
select id, 'Example only: the real meeting point goes here.' from public.experiences where is_sample;

-- First experience of the week, until the coming Sunday 20:00 Morocco time.
update public.experiences
set featured_until = pg_temp.slot(7, '20:00', 0)
where title = 'Camel trek and a night under the Sahara stars';

commit;
