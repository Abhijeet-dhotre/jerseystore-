(() => {
      // =======================================================================
      // 1. RACKS & TEAMS DATA
      // =======================================================================
      const JERSEY_TEXTURES = {
  "real_madrid_home": "/images/rail__real-madrid-26-27-home__front.webp",
  "real_madrid_away": "/images/rail__real-madrid-away__front.webp",
  "real_madrid_third": "/images/rail__real-madrid-26-27-away__front.webp",
  "como": "/images/rail__como-1907-26-27-home__front.webp",
  "man_utd": "/images/rail__manchester-united-26-27-home__front.webp",
  "man_city": "/images/rail__manchester-city-26-27-home__front.webp",
  "bayern": "/images/rail__bayern-munich-26-27-home__front.webp",
  "argentina": "/images/rail__argentina__front.webp",
  "portugal": "/images/rail__portugal__front.webp",
  "brazil": "/images/rail__brazil__front.webp",
  "arsenal": "/images/rail__arsenal__front.webp",
  "liverpool": "/images/rail__liverpool__front.webp",
  "ac_milan": "/images/rail__ac-milan__front.webp",
  "al_nassr": "/images/rail__al-nassr__front.webp",
  "aston_villa": "/images/rail__aston-villa__front.webp",
  "barcelona": "/images/rail__barcelona__front.webp",
  "spain": "/images/rail__spain__front.webp",
  "psg": "/images/rail__psg__front.webp",
  "india_odi": "/images/rail__india-cricket-odi__front.webp",
  "india_test": "/images/rail__india-cricket-test__front.webp",
  "chelsea": "/images/rail__chelsea__front.webp",
  "juventus": "/images/rail__juventus__front.webp",
  "inter_milan": "/images/rail__inter-milan__front.webp",
  "dortmund": "/images/rail__borussia-dortmund__front.webp",
  "as_roma": "/images/rail__as-roma__front.webp",
  "napoli": "/images/rail__napoli__front.webp",
  "ajax": "/images/rail__ajax__front.webp",
  "celtic": "/images/rail__celtic__front.webp",
  "boca": "/images/rail__boca-juniors__front.webp",
  "venezia": "/images/rail__venezia__front.webp",
  "france": "/images/rail__france__front.webp",
  "japan": "/images/rail__japan__front.webp",
  "inter_miami_home": "/images/rail__inter-miami-home__front.webp",
  "inter_miami_away": "/images/rail__inter-miami-away__front.webp",
  "real_madrid_pink": "/images/rail__real-madrid-special__front.webp"
};

      const JERSEY_BACK_TEXTURES = {
  "real_madrid_home": "/images/rail__real-madrid-26-27-home__back.webp",
  "real_madrid_away": "/images/rail__real-madrid-away__back.webp",
  "real_madrid_third": "/images/rail__real-madrid-26-27-away__back.webp",
  "como": "/images/rail__como-1907-26-27-home__back.webp",
  "man_utd": "/images/rail__manchester-united-26-27-home__back.webp",
  "man_city": "/images/rail__manchester-city-26-27-home__back.webp",
  "bayern": "/images/rail__bayern-munich-26-27-home__back.webp",
  "argentina": "/images/rail__argentina__back.webp",
  "portugal": "/images/rail__portugal__back.webp",
  "brazil": "/images/rail__brazil__back.webp",
  "arsenal": "/images/rail__arsenal__back.webp",
  "liverpool": "/images/rail__liverpool__back.webp",
  "ac_milan": "/images/rail__ac-milan__back.webp",
  "al_nassr": "/images/rail__al-nassr__back.webp",
  "aston_villa": "/images/rail__aston-villa__back.webp",
  "barcelona": "/images/rail__barcelona__back.webp",
  "spain": "/images/rail__spain__back.webp",
  "psg": "/images/rail__psg__back.webp",
  "india_odi": "/images/rail__india-cricket-odi__back.webp",
  "india_test": "/images/rail__india-cricket-test__back.webp",
  "chelsea": "/images/rail__chelsea__back.webp",
  "juventus": "/images/rail__juventus__back.webp",
  "inter_milan": "/images/rail__inter-milan__back.webp",
  "dortmund": "/images/rail__borussia-dortmund__back.webp",
  "as_roma": "/images/rail__as-roma__back.webp",
  "napoli": "/images/rail__napoli__back.webp",
  "ajax": "/images/rail__ajax__back.webp",
  "celtic": "/images/rail__celtic__back.webp",
  "boca": "/images/rail__boca-juniors__back.webp",
  "venezia": "/images/rail__venezia__back.webp",
  "france": "/images/rail__france__back.webp",
  "japan": "/images/rail__japan__back.webp",
  "inter_miami_home": "/images/rail__inter-miami-home__back.webp",
  "inter_miami_away": "/images/rail__inter-miami-away__back.webp",
  "real_madrid_pink": "/images/rail__real-madrid-special__back.webp"
};

      const EXTRA_PREVIEWS = {
  "france": [
    "/images/rail-preview__france-home-2026__preview-1.webp",
    "/images/rail-preview__france-home-2026__preview-2.webp",
    "/images/rail-preview__france-home-2026__preview-3.webp",
    "/images/rail-preview__france-home-2026__preview-4.webp",
    "/images/rail-preview__france-home-2026__preview-5.webp",
    "/images/rail-preview__france-home-2026__preview-6.webp",
    "/images/rail-preview__france-home-2026__preview-7.webp",
    "/images/rail-preview__france-home-2026__preview-8.webp",
    "/images/rail-preview__france-home-2026__preview-9.webp"
  ],
  "barcelona": [
    "/images/bestseller__barcelona-home-25-26__front.webp",
    "/images/bestseller__barcelona-home-25-26__back.webp"
  ],
  "barcelona_mint": [
    "/images/new-arrival__barcelona-third-25-26__front.webp",
    "/images/new-arrival__barcelona-third-25-26__back.webp"
  ],
  "barcelona_mint_cutout": [
    "/images/new-arrival__barcelona-third-25-26__cutout-1.webp",
    "/images/new-arrival__barcelona-third-25-26__cutout-2.webp"
  ],
  "real_madrid_third": [
    "/images/new-arrival__real-madrid-26-27-away__front.webp",
    "/images/new-arrival__real-madrid-26-27-away__back.webp"
  ],
  "real_madrid_home": [
    "/images/bestseller__real-madrid-26-27-home__front.webp",
    "/images/bestseller__real-madrid-26-27-home__back.webp"
  ],
  "real_madrid_2627_third": [
    "/images/new-arrival__real-madrid-26-27-third__front.webp",
    "/images/new-arrival__real-madrid-26-27-third__back.webp"
  ],
  "como": [
    "/images/new-arrival__como-1907-26-27-home__front.webp",
    "/images/new-arrival__como-1907-26-27-home__back.webp"
  ],
  "como_2627_away": [
    "/images/new-arrival__como-1907-26-27-away__front.webp",
    "/images/new-arrival__como-1907-26-27-away__back.webp"
  ],
  "man_utd": [
    "/images/new-arrival__manchester-united-26-27-home__front.webp",
    "/images/new-arrival__manchester-united-26-27-home__back.webp"
  ],
  "man_utd_2526_away": [
    "/images/new-arrival__manchester-united-25-26-away__front.webp",
    "/images/new-arrival__manchester-united-25-26-away__back.webp"
  ],
  "man_utd_2526_third": [
    "/images/new-arrival__manchester-united-25-26-third__front.webp",
    "/images/new-arrival__manchester-united-25-26-third__back.webp"
  ],
  "man_city": [
    "/images/new-arrival__manchester-city-26-27-home__front.webp",
    "/images/new-arrival__manchester-city-26-27-home__back.webp"
  ],
  "man_city_2627_away": [
    "/images/new-arrival__manchester-city-26-27-away__front.webp",
    "/images/new-arrival__manchester-city-26-27-away__back.webp"
  ],
  "bayern": [
    "/images/new-arrival__bayern-munich-26-27-home__front.webp",
    "/images/new-arrival__bayern-munich-26-27-home__back.webp"
  ],
  "bayern_2627_away": [
    "/images/new-arrival__bayern-munich-26-27-away__front.webp",
    "/images/new-arrival__bayern-munich-26-27-away__back.webp"
  ],
  "argentina": [
    "/images/bestseller__argentina-fifa-world-cup-2026__front.webp",
    "/images/bestseller__argentina-fifa-world-cup-2026__back.webp"
  ],
  "messi_farewell": [
    "/images/bestseller__messi-farewell-edition__front.webp",
    "/images/bestseller__messi-farewell-edition__back.webp"
  ],
  "portugal_away": [
    "/images/bestseller__portugal-away-2026__front.webp",
    "/images/bestseller__portugal-away-2026__back.webp"
  ],
  "portugal": [
    "/images/bestseller__portugal-home-2026__front.webp",
    "/images/bestseller__portugal-home-2026__back.webp"
  ],
  "argentina_away_2026": [
    "/images/new-arrival__argentina-away-2026__front.webp",
    "/images/new-arrival__argentina-away-2026__back.webp"
  ],
  "brazil": [
    "/images/new-arrival__brazil-2026-world-cup-home__front.webp",
    "/images/new-arrival__brazil-2026-world-cup-home__back.webp"
  ],
  "brazil_away_2026": [
    "/images/new-arrival__brazil-2026-world-cup-away__front.webp",
    "/images/new-arrival__brazil-2026-world-cup-away__back.webp"
  ],
  "arsenal": [
    "/images/new-arrival__arsenal-26-27-home__front.webp",
    "/images/new-arrival__arsenal-26-27-home__back.webp"
  ],
  "arsenal_away_2627": [
    "/images/new-arrival__arsenal-26-27-away__front.webp",
    "/images/new-arrival__arsenal-26-27-away__back.webp"
  ],
  "liverpool": [
    "/images/new-arrival__liverpool-fc-26-27-home__front.webp",
    "/images/new-arrival__liverpool-fc-26-27-home__back.webp"
  ],
  "liverpool_away_2526": [
    "/images/new-arrival__liverpool-fc-25-26-away__front.webp",
    "/images/new-arrival__liverpool-fc-25-26-away__back.webp"
  ],
  "ac_milan": [
    "/images/new-arrival__ac-milan-26-27-home__front.webp",
    "/images/new-arrival__ac-milan-26-27-home__back.webp"
  ]
};

      const RACKS = [
        {
          id: 'la-liga',
          label: 'La Liga',
          defaultIndex: 0,
          teams: [
            { name: 'Real Madrid 26/27 Away', word: 'MADRID', textureKey: 'real_madrid_third', bg: '#FFFFFF', wordColor: '#0E4D45', textMode: 'ink', jerseyColor: '#0E4D45', swatchColor: '#0E4D45', kitsCount: 1, basePrice: 999, kits: [{ label: 'Away 26/27', color: '#0E4D45', price: 899 }] },
            { name: 'Bayern Munich 26/27 Home', word: 'BAYERN', textureKey: 'bayern', bg: '#FFFFFF', wordColor: '#DC052D', textMode: 'ink', jerseyColor: '#DC052D', swatchColor: '#DC052D', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 26/27', color: '#DC052D', price: 899 }] },
            { name: 'PSG', word: 'PARIS', textureKey: 'psg', bg: '#FFFFFF', wordColor: '#004170', textMode: 'ink', jerseyColor: '#0B234A', swatchColor: '#0B234A', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#0B234A', price: 899 }] },
            { name: 'AC Milan', word: 'MILAN', textureKey: 'ac_milan', bg: '#0D0D0F', wordColor: '#FB090B', textMode: 'cream', jerseyColor: '#9E1B20', swatchColor: '#9E1B20', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 26/27', color: '#9E1B20', price: 899 }] },
            { name: 'Chelsea', word: 'CHELSEA', textureKey: 'chelsea', bg: '#0B1E2C', wordColor: '#034694', textMode: 'cream', jerseyColor: '#034694', swatchColor: '#034694', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#034694', price: 899 }] },
            { name: 'Barcelona', word: 'BARCELONA', textureKey: 'barcelona', bg: '#0A205E', wordColor: '#C8102E', textMode: 'cream', jerseyColor: '#15326B', swatchColor: '#15326B', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#15326B', price: 899 }] }
          ]
        },
        {
          id: 'premier-league',
          label: 'Premier League',
          defaultIndex: 2,
          teams: [
            { name: 'Manchester United 26/27 Home', word: 'UNITED', textureKey: 'man_utd', bg: '#0D0D0F', wordColor: '#DA291C', textMode: 'cream', jerseyColor: '#DA291C', swatchColor: '#DA291C', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 26/27', color: '#DA291C', price: 899 }] },
            { name: 'Manchester City 26/27 Home', word: 'CITY', textureKey: 'man_city', bg: '#0B1E2C', wordColor: '#6CABDD', textMode: 'cream', jerseyColor: '#6CABDD', swatchColor: '#6CABDD', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 26/27', color: '#6CABDD', price: 899 }] },
            { name: 'Arsenal', word: 'ARSENAL', textureKey: 'arsenal', bg: '#FFFFFF', wordColor: '#EF0107', textMode: 'ink', jerseyColor: '#D91920', swatchColor: '#D91920', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 26/27', color: '#D91920', price: 899 }] },
            { name: 'Liverpool', word: 'LIVERPOOL', textureKey: 'liverpool', bg: '#FFFFFF', wordColor: '#C8102E', textMode: 'ink', jerseyColor: '#C8102E', swatchColor: '#C8102E', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 26/27', color: '#C8102E', price: 899 }] },
            { name: 'Real Madrid Special', word: 'MADRID', textureKey: 'real_madrid_pink', bg: '#160A10', wordColor: '#C21E56', textMode: 'cream', jerseyColor: '#B0214D', swatchColor: '#B0214D', kitsCount: 1, basePrice: 999, kits: [{ label: 'Special Edition 25/26', color: '#B0214D', price: 899 }] },
            { name: 'Aston Villa', word: 'VILLA', textureKey: 'aston_villa', bg: '#FFFFFF', wordColor: '#670E36', textMode: 'ink', jerseyColor: '#670E36', swatchColor: '#670E36', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#670E36', price: 899 }] }
          ]
        },
        {
          id: 'serie-a',
          label: 'Serie A',
          defaultIndex: 0,
          teams: [
            { name: 'Real Madrid Special', word: 'MADRID', textureKey: 'real_madrid_pink', bg: '#160A10', wordColor: '#C21E56', textMode: 'cream', jerseyColor: '#B0214D', swatchColor: '#B0214D', kitsCount: 1, basePrice: 999, kits: [{ label: 'Special Edition 25/26', color: '#B0214D', price: 899 }] },
            { name: 'Inter Milan', word: 'INTER', textureKey: 'inter_milan', bg: '#0B1E2C', wordColor: '#1B56B8', textMode: 'cream', jerseyColor: '#010E80', swatchColor: '#010E80', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#010E80', price: 899 }] },
            { name: 'Juventus', word: 'JUVE', textureKey: 'juventus', bg: '#0D0D0F', wordColor: '#EAE6DC', textMode: 'cream', jerseyColor: '#1A1A1A', swatchColor: '#1A1A1A', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#1A1A1A', price: 899 }] },
            { name: 'AS Roma', word: 'ROMA', textureKey: 'as_roma', bg: '#FFFFFF', wordColor: '#8E1F2F', textMode: 'ink', jerseyColor: '#8E1F2F', swatchColor: '#8E1F2F', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#8E1F2F', price: 899 }] },
            { name: 'Napoli', word: 'NAPOLI', textureKey: 'napoli', bg: '#0B1E2C', wordColor: '#12A0D7', textMode: 'cream', jerseyColor: '#12A0D7', swatchColor: '#12A0D7', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#12A0D7', price: 899 }] },
            { name: 'Como 1907 26/27 Home', word: 'COMO', textureKey: 'como', bg: '#FFFFFF', wordColor: '#0055A4', textMode: 'ink', jerseyColor: '#0055A4', swatchColor: '#0055A4', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 26/27', color: '#0055A4', price: 899 }] }
          ]
        },
        {
          id: 'europe',
          label: 'Europe',
          defaultIndex: 0,
          teams: [
            { name: 'Real Madrid 26/27 Home', word: 'MADRID', textureKey: 'real_madrid_home', bg: '#0B1E2C', wordColor: '#C9A24B', textMode: 'cream', jerseyColor: '#F4F4F2', swatchColor: '#F4F4F2', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 26/27', color: '#F4F4F2', price: 899 }] },
            { name: 'Borussia Dortmund', word: 'BVB', textureKey: 'dortmund', bg: '#0D0D0F', wordColor: '#FDE100', textMode: 'cream', jerseyColor: '#FDE100', swatchColor: '#FDE100', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#FDE100', price: 899 }] },
            { name: 'Real Madrid Away', word: 'MADRID', textureKey: 'real_madrid_away', bg: '#FFFFFF', wordColor: '#1B2A4A', textMode: 'ink', jerseyColor: '#1B2A4A', swatchColor: '#1B2A4A', kitsCount: 1, basePrice: 999, kits: [{ label: 'Away 25/26', color: '#1B2A4A', price: 899 }] },
            { name: 'Ajax', word: 'AJAX', textureKey: 'ajax', bg: '#FFFFFF', wordColor: '#D2122E', textMode: 'ink', jerseyColor: '#D2122E', swatchColor: '#D2122E', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#D2122E', price: 899 }] },
            { name: 'Celtic', word: 'CELTIC', textureKey: 'celtic', bg: '#FFFFFF', wordColor: '#018749', textMode: 'ink', jerseyColor: '#018749', swatchColor: '#018749', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#018749', price: 899 }] }
          ]
        },
        {
          id: 'world-cult',
          label: 'World & Cult',
          defaultIndex: 0,
          teams: [
            { name: 'Al Nassr', word: 'NASSR', textureKey: 'al_nassr', bg: '#0B1E2C', wordColor: '#F7D117', textMode: 'cream', jerseyColor: '#F7D117', swatchColor: '#F7D117', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#F7D117', price: 899 }] },
            { name: 'Inter Miami Home', word: 'MIAMI', textureKey: 'inter_miami_home', bg: '#0D0D0F', wordColor: '#F59BB3', textMode: 'cream', jerseyColor: '#F59BB3', swatchColor: '#F59BB3', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#F59BB3', price: 899 }] },
            { name: 'Inter Miami Away', word: 'MIAMI', textureKey: 'inter_miami_away', bg: '#0B0B0D', wordColor: '#F472B6', textMode: 'cream', jerseyColor: '#141416', swatchColor: '#141416', kitsCount: 1, basePrice: 999, kits: [{ label: 'Away 25/26', color: '#141416', price: 899 }] },
            { name: 'Boca Juniors', word: 'BOCA', textureKey: 'boca', bg: '#0B1E2C', wordColor: '#F3B229', textMode: 'cream', jerseyColor: '#0033A0', swatchColor: '#0033A0', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#0033A0', price: 899 }] },
            { name: 'Venezia', word: 'VENEZIA', textureKey: 'venezia', bg: '#0D0D0F', wordColor: '#E07A22', textMode: 'cream', jerseyColor: '#141414', swatchColor: '#141414', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 25/26', color: '#141414', price: 899 }] }
          ]
        },
        {
          id: 'national-teams',
          label: 'National Teams',
          defaultIndex: 0,
          teams: [
            { name: 'Argentina', word: 'ARGENTINA', textureKey: 'argentina', bg: '#FFFFFF', wordColor: '#2B8FD4', textMode: 'ink', jerseyColor: '#6CB4E8', swatchColor: '#6CB4E8', kitsCount: 1, basePrice: 999, kits: [{ label: 'FIFA World Cup 2026', color: '#6CB4E8', price: 899 }] },
            { name: 'Portugal', word: 'PORTUGAL', textureKey: 'portugal', bg: '#0B2E22', wordColor: '#E31B23', textMode: 'cream', jerseyColor: '#C8102E', swatchColor: '#C8102E', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 2026', color: '#C8102E', price: 899 }] },
            { name: 'Brazil', word: 'BRASIL', textureKey: 'brazil', bg: '#0B2E22', wordColor: '#FFDF00', textMode: 'cream', jerseyColor: '#F5D000', swatchColor: '#F5D000', kitsCount: 1, basePrice: 999, kits: [{ label: 'World Cup 2026 Home', color: '#F5D000', price: 899 }] },
            { name: 'Spain', word: 'ESPANA', textureKey: 'spain', bg: '#0D0D0F', wordColor: '#F1BF00', textMode: 'cream', jerseyColor: '#AA151B', swatchColor: '#AA151B', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 2026', color: '#AA151B', price: 899 }] },
            { name: 'France', word: 'FRANCE', textureKey: 'france', bg: '#0B1E2C', wordColor: '#2B6CB0', textMode: 'cream', jerseyColor: '#002395', swatchColor: '#002395', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 2026', color: '#002395', price: 899 }] },
            { name: 'Japan', word: 'JAPAN', textureKey: 'japan', bg: '#0B1E2C', wordColor: '#3B82F6', textMode: 'cream', jerseyColor: '#0B2265', swatchColor: '#0B2265', kitsCount: 1, basePrice: 999, kits: [{ label: 'Home 2026', color: '#0B2265', price: 899 }] }
          ]
        },
        {
          id: 'indian-cricket',
          label: 'Indian Cricket',
          defaultIndex: 0,
          teams: [
            { name: 'India Cricket ODI', word: 'INDIA', textureKey: 'india_odi', bg: '#071B33', wordColor: '#FF9933', textMode: 'cream', jerseyColor: '#1368CE', swatchColor: '#1368CE', kitsCount: 1, basePrice: 999, kits: [{ label: 'ODI 2025/26', color: '#1368CE', price: 899 }] },
            { name: 'India Cricket Test', word: 'INDIA', textureKey: 'india_test', bg: '#0B1E2C', wordColor: '#1E40AF', textMode: 'cream', jerseyColor: '#F5F3EB', swatchColor: '#F5F3EB', kitsCount: 1, basePrice: 999, kits: [{ label: 'Test Whites', color: '#F5F3EB', price: 899 }] }
          ]
        }
      ];

      // Owner 2027-01-03: 3D rail only these 7 jerseys
      (function(){var allow=['bayern','real_madrid_third','al_nassr','ac_milan','psg','chelsea','barcelona'];
        var kept=[]; RACKS.forEach(function(r){r.teams.forEach(function(t){if(allow.indexOf(t.textureKey)>-1&&!kept.some(function(k){return k.textureKey===t.textureKey;}))kept.push(t);});});
        kept.sort(function(a,b){return allow.indexOf(a.textureKey)-allow.indexOf(b.textureKey);});
        RACKS.length=0; RACKS.push({id:'la-liga',label:'3D Rail',defaultIndex:0,teams:kept});})();
      const SIZES = ['S', 'M', 'L', 'XL', '2XL'];
      const PRINT_EXTRA_PRICE = 250;
      const BADGE_EXTRA_PRICE = 150;
      const RACK_BADGES = {
        'La Liga': ['La Liga Patch', 'UCL Patch'],
        'Premier League': ['PL Patch', 'UCL Patch'],
        'Serie A': ['Serie A Patch', 'UCL Patch'],
        'Europe': ['League Patch', 'UCL Patch'],
        'World & Cult': ['League Patch', 'Cup Patch'],
        'National Teams': ['World Cup Patch', 'Continental Patch'],
        'Indian Cricket': ['ICC Patch', 'Champions Patch']
      };

      const state = {
        rackIndex: 0,
        teamIndex: 0, // Liverpool default on load
        detailOpen: false,
        selectedKitIndex: 0,
        selectedVersion: 'master-half',
        selectedSize: null,
        customPrintEnabled: false,
        customName: '',
        customNumber: '',
        selectedBadges: [],
        active2DProduct: null,
        paymentMethod: 'upi',
        bag: [],
        wishlist: new Set(),
        detailRotY: 0,
        isDraggingDetail: false,
        lastDragX: 0,
        scrubSuppressedUntilMove: false,
        lastPointerClientX: null,
        // Live pointer brush for interactive cloth ripple
        pointerNDCX: 0,
        pointerNDCY: 0,
        pointerVelX: 0,
        pointerVelY: 0,
        pointerInside: false
      };

      const getRack = () => RACKS[state.rackIndex];
      const getTeam = () => getRack().teams[state.teamIndex];
      const formatINR = (n) => '₹' + Number(n).toLocaleString('en-IN');

      const heroStage = document.getElementById('heroStage');
      const heroBgLayer = document.getElementById('heroBgLayer');
      const rackTabsContainer = document.getElementById('rackTabsContainer');
      const railScene = document.getElementById('railScene');
      const giantWordEl = document.getElementById('giantWord');
      const teamNameDisplay = document.getElementById('teamNameDisplay');
      const teamMetaDisplay = document.getElementById('teamMetaDisplay');
      const swatchStrip = document.getElementById('swatchStrip');
      const prevTeamBtn = document.getElementById('prevTeamBtn');
      const nextTeamBtn = document.getElementById('nextTeamBtn');
      const prevRackBtn = document.getElementById('prevRackBtn');
      const nextRackBtn = document.getElementById('nextRackBtn');
      const takeDownBtn = document.getElementById('takeDownBtn');
      const backToRailBtn = document.getElementById('backToRailBtn');
      const tagTeamTitle = document.getElementById('tagTeamTitle');
      const tagKitCount = document.getElementById('tagKitCount');
      const tagPrice = document.getElementById('tagPrice');
      const kitChipsRow = document.getElementById('kitChipsRow');
      const sizeChipsRow = document.getElementById('sizeChipsRow');
      const versionChipsRow = document.getElementById('versionChipsRow');
      const customPrintToggle = document.getElementById('customPrintToggle');
      const customInputsRow = document.getElementById('customInputsRow');
      const customNameInput = document.getElementById('customNameInput');
      const customNumberInput = document.getElementById('customNumberInput');
      const badgeChipsRow = document.getElementById('badgeChipsRow');
      const swingTagHole = document.getElementById('swingTagHole');
      const addToBagBtn = document.getElementById('addToBagBtn');
      const bagCountBadge = document.getElementById('bagCountBadge');
      const canvasEl = document.getElementById('jersey-canvas');

      // =======================================================================
      // SHARED APP BRIDGE (exposes state & helpers to rail3d.js, checkout.js, auth.js)
      // =======================================================================
      const BAG_STORAGE_KEY = 'pereira_jerseys_v2_bag';

      function loadBagFromStorage() {
        try {
          const raw = localStorage.getItem(BAG_STORAGE_KEY);
          if (!raw) return [];
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
          return [];
        }
      }

      function saveBagToStorage() {
        try {
          localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(state.bag || []));
        } catch (_) {}
      }

      state.bag = loadBagFromStorage();

      // Safe 3D wrappers (Three.js failure will NEVER break login, bag, or checkout)
      function isPortraitMobileLayout(w, h) {
        return w <= 820 && h >= w * 1.05;
      }
      function updateGiantWordSize() {
        if (window.Pereira3D && typeof window.Pereira3D.updateGiantWordSize === 'function') {
          window.Pereira3D.updateGiantWordSize();
        }
      }
      function resizeThree() {
        if (window.Pereira3D && typeof window.Pereira3D.resizeThree === 'function') {
          window.Pereira3D.resizeThree();
        }
      }
      function applyRackColors() {
        if (window.Pereira3D && typeof window.Pereira3D.applyRackColors === 'function') {
          window.Pereira3D.applyRackColors();
        }
        update2DFallbackImage();
      }
      function computeTargets(immediate = false) {
        if (window.Pereira3D && typeof window.Pereira3D.computeTargets === 'function') {
          window.Pereira3D.computeTargets(immediate);
        }
        update2DFallbackImage();
      }
      function initThree() {
        if (window.Pereira3D && typeof window.Pereira3D.init === 'function') {
          window.Pereira3D.init();
        }
      }
      function update2DFallbackImage() {
        const fbImg = document.getElementById('rail2dFallbackImg');
        if (!fbImg) return;
        const t = getTeam();
        if (!t) return;
        const src = (EXTRA_PREVIEWS[t.textureKey] && EXTRA_PREVIEWS[t.textureKey][0]) || JERSEY_TEXTURES[t.textureKey] || '';
        if (src && fbImg.getAttribute('src') !== src) {
          fbImg.src = src;
          fbImg.alt = t.name;
        }
      }
      function renderBagModal() {
        saveBagToStorage();
        if (window.PereiraCheckout && typeof window.PereiraCheckout.renderBagModal === 'function') {
          window.PereiraCheckout.saveBagToStorage(); renderBagModal();
        } else if (bagCountBadge) {
          const totalQty = state.bag.reduce((s, it) => s + (it.qty || 1), 0);
          bagCountBadge.textContent = String(totalQty);
        }
      }
      function setCheckoutView(step) {
        if (window.PereiraCheckout && typeof window.PereiraCheckout.setCheckoutView === 'function') {
          window.PereiraCheckout.setCheckoutView(step);
        }
      }
      function showToast(msg) {
        const t = document.getElementById('avvToast');
        if (!t) return;
        t.textContent = msg;
        t.classList.add('show');
        clearTimeout(window.__pjToastTimer);
        window.__pjToastTimer = setTimeout(() => t.classList.remove('show'), 2600);
      }


      
// =======================================================================
      // 4. UI RENDERING & THEME TRANSITIONS
      // =======================================================================
      function applyTheme() {
        const team = getTeam();
        const isCreamText = team.textMode === 'cream';
        const textColor = isCreamText ? '#FFFFFF' : '#111317';
        const borderColor = isCreamText ? 'rgba(245, 239, 224, 0.38)' : 'rgba(17, 19, 23, 0.28)';

        document.documentElement.style.setProperty('--theme-text', textColor);
        document.documentElement.style.setProperty('--theme-border', borderColor);
        document.documentElement.style.setProperty('--theme-word', team.wordColor);
        heroStage.classList.toggle('dark-theme', isCreamText);

        if (team.bg.startsWith('linear-gradient')) {
          heroStage.style.backgroundColor = team.bgSolid || '#CC5381';
          heroBgLayer.style.background = team.bg;
          heroBgLayer.style.opacity = '1';
        } else {
          heroStage.style.backgroundColor = team.bg;
          heroBgLayer.style.opacity = '0';
        }

        if (giantWordEl.textContent !== team.word) {
          giantWordEl.textContent = team.word;
        }
        updateGiantWordSize();
        giantWordEl.style.color = team.wordColor;

        teamNameDisplay.textContent = team.name;
        const kCnt = team.kitsCount || (team.kits ? team.kits.length : 1); const bPrice = team.basePrice || (team.kits && team.kits[0] ? team.kits[0].price : 999); teamMetaDisplay.textContent = `${kCnt} ${kCnt === 1 ? 'kit' : 'kits'} from ${formatINR(bPrice)}`;

        const btns = swatchStrip.querySelectorAll('.swatch-btn');
        btns.forEach((b, idx) => {
          b.classList.toggle('active', idx === state.teamIndex);
          b.setAttribute('aria-selected', String(idx === state.teamIndex));
        });
        prevTeamBtn.disabled = false;
        nextTeamBtn.disabled = false;
      }

      function renderRackTabs() {
        rackTabsContainer.innerHTML = '';
        const NAV = [
          { label: 'Season 26-27 Kits', seasonPreview: true },
          { label: 'Player Version', pagePreview: 'player' },
          { label: 'Fan Set', pagePreview: 'fanset' },
          { label: 'Retro Jerseys', pagePreview: 'retro' },
          { label: 'International Kits', intlPreview: true },
          { label: 'Full Sleeves', pagePreview: 'full' },
          { label: 'Clearance Sale', pagePreview: 'clearance' },
          { label: 'Winter Collection', pagePreview: 'winter' },
          { label: 'Cricket', pagePreview: 'cricket' }
        ];
        NAV.forEach((item) => {
          const idx = item.rackId ? RACKS.findIndex(r => r.id === item.rackId) : -1;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'rack-tab' + (idx >= 0 && idx === state.rackIndex ? ' active' : '');
          btn.textContent = item.label;
          btn.setAttribute('role', 'tab');
          btn.setAttribute('aria-selected', String(idx >= 0 && idx === state.rackIndex));
          btn.addEventListener('click', () => {
            if (item.seasonPreview) { if (window.openSeasonPreview) window.openSeasonPreview(); }
            else if (item.intlPreview) { if (window.openIntlPreview) window.openIntlPreview(); }
            else if (item.pagePreview) { var fn=window['open'+item.pagePreview.charAt(0).toUpperCase()+item.pagePreview.slice(1)+'Preview']; if(fn) fn(); }
            else if (idx >= 0) selectRack(idx);
            else { const t = document.getElementById(item.scrollId); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
          });
          rackTabsContainer.appendChild(btn);
        });
      }

      function renderSwatches() {
        swatchStrip.innerHTML = '';
        const rack = getRack();
        rack.teams.forEach((team, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'swatch-btn' + (idx === state.teamIndex ? ' active' : '');
          btn.style.backgroundColor = team.swatchColor || team.jerseyColor;
          btn.title = team.name;
          btn.setAttribute('aria-label', team.name);
          btn.addEventListener('click', () => {
            state.scrubSuppressedUntilMove = true;
            state.lastPointerClientX = null;
            selectTeam(idx);
          });
          swatchStrip.appendChild(btn);
        });
      }

      const VERSION_PRICES = [
        { id: 'master-half', label: 'Master Half Sleeve', verLabel: 'Master Version Half Sleeve', price: 899 },
        { id: 'master-full', label: 'Master Full Sleeve', verLabel: 'Master Version Full Sleeve', price: 899 }
      ];
      function getDetailPrice(kit) {
        const base = (VERSION_PRICES.find(v => v.id === state.selectedVersion) || VERSION_PRICES[0]).price;
        const versionExtra = 0;
        const printExtra = state.customPrintEnabled ? PRINT_EXTRA_PRICE : 0;
        const badgesExtra = (state.selectedBadges ? state.selectedBadges.length : 0) * BADGE_EXTRA_PRICE;
        return base + versionExtra + printExtra + badgesExtra;
      }

      function resetCustomization() {
        state.customPrintEnabled = false;
        state.customName = '';
        state.customNumber = '';
        state.selectedBadges = [];
        if (customNameInput) customNameInput.value = '';
        if (customNumberInput) customNumberInput.value = '';
      }

      function getActiveDetailTeam() {
        if (state.active2DProduct) {
          const p = state.active2DProduct;
          return {
            name: p.team,
            word: p.word || p.team.toUpperCase(),
            bg: p.bg || '#061B4D',
            wordColor: p.wordColor || '#22B5BF',
            textureKey: p.textureKey || '',
            thumbUrl: p.imgFront || '',
            rackName: p.rackName || 'La Liga',
            kits: [{ label: p.kitLabel || 'Third 25/26', color: p.kitColor || '#22B5BF', price: p.price || 999 }]
          };
        }
        return getTeam();
      }

      function renderDetailPanel() {
        const team = getActiveDetailTeam();
        const kit = team.kits[state.selectedKitIndex] || team.kits[0];
        const totalPrice = getDetailPrice(kit);

        tagTeamTitle.textContent = team.name;
        tagKitCount.textContent = `${kit.label} kit`;
        tagPrice.textContent = formatINR(totalPrice);
        if (swingTagHole) {
          swingTagHole.style.backgroundColor = team.bgSolid || (team.bg && team.bg.startsWith('#') ? team.bg : '#0B4635');
        }

        if (state.selectedSize) {
          addToBagBtn.classList.remove('needs-size');
          addToBagBtn.textContent = `Add to bag`;
        } else {
          addToBagBtn.classList.add('needs-size');
          addToBagBtn.textContent = 'Pick a size first';
        }

        // Kit chips with color swatch square
        kitChipsRow.innerHTML = '';
        team.kits.forEach((k, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'kit-chip' + (idx === state.selectedKitIndex ? ' selected' : '');
          const shortLabel = k.label.split(' ')[0];
          btn.innerHTML = `<span class="kit-swatch-dot" style="background:${k.color};"></span><span>${shortLabel}</span>`;
          btn.title = k.label;
          btn.addEventListener('click', () => {
            state.selectedKitIndex = idx;
            applyRackColors();
            renderDetailPanel();
          });
          kitChipsRow.appendChild(btn);
        });

        // Version chips: Fan vs Player
        if (versionChipsRow) {
          versionChipsRow.innerHTML = '';
          const versions = VERSION_PRICES;
          versions.forEach(v => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'version-chip' + (state.selectedVersion === v.id ? ' selected' : '');
            btn.innerHTML = `<span>${v.label}</span><span class="ver-price">${formatINR(v.price)}</span>`;
            btn.addEventListener('click', () => {
              state.selectedVersion = v.id;
              renderDetailPanel();
            });
            versionChipsRow.appendChild(btn);
          });
        }

        // Size chips (S..2XL)
        sizeChipsRow.innerHTML = '';
        SIZES.forEach(sz => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'size-chip' + (sz === state.selectedSize ? ' selected' : '');
          btn.textContent = sz;
          btn.addEventListener('click', () => {
            state.selectedSize = sz;
            renderDetailPanel();
          });
          sizeChipsRow.appendChild(btn);
        });

        // Customization: Name & Number toggle state
        if (customPrintToggle && customInputsRow) {
          customPrintToggle.classList.toggle('active', state.customPrintEnabled);
          customPrintToggle.setAttribute('aria-expanded', state.customPrintEnabled ? 'true' : 'false');
          customInputsRow.classList.toggle('open', state.customPrintEnabled);
          if (customNameInput && customNameInput.value !== state.customName) customNameInput.value = state.customName;
          if (customNumberInput && customNumberInput.value !== state.customNumber) customNumberInput.value = state.customNumber;
        }

        // Official Badges chips (context-aware per league/nation rack)
        if (badgeChipsRow) {
          const rackName = (state.active2DProduct && state.active2DProduct.rackName) || getRack().name;
          const badgeOptions = RACK_BADGES[rackName] || ['League Patch', 'Cup Patch'];
          badgeChipsRow.innerHTML = '';
          badgeOptions.forEach(badgeName => {
            const isSel = state.selectedBadges.includes(badgeName);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'badge-opt-chip' + (isSel ? ' selected' : '');
            btn.innerHTML = `<span>${badgeName}</span><span class="badge-opt-price">+₹${BADGE_EXTRA_PRICE}</span>`;
            btn.addEventListener('click', () => {
              const idx = state.selectedBadges.indexOf(badgeName);
              if (idx >= 0) state.selectedBadges.splice(idx, 1);
              else state.selectedBadges.push(badgeName);
              renderDetailPanel();
            });
            badgeChipsRow.appendChild(btn);
          });
        }
              if (typeof renderMobileBuyView === 'function' && document.body.classList.contains('mob-buy-open')) renderMobileBuyView();
      }

      function selectTeam(index) {
        const rack = getRack();
        const clamped = Math.max(0, Math.min(rack.teams.length - 1, index));
        if (clamped === state.teamIndex && !state.detailOpen) return;
        state.teamIndex = clamped;
        state.selectedKitIndex = 0;
        resetCustomization();
        applyTheme();
        computeTargets(false);
        if (state.detailOpen) {
          applyRackColors();
          renderDetailPanel();
        }
      }

      function selectRack(rackIdx, initialTeamIdx = null, slideDir = 0) {
        const wrapped = (rackIdx + RACKS.length) % RACKS.length;
        state.rackIndex = wrapped;
        const maxIdx = RACKS[wrapped].teams.length - 1;
        state.teamIndex = (typeof initialTeamIdx === 'number')
          ? Math.max(0, Math.min(maxIdx, initialTeamIdx))
          : RACKS[wrapped].defaultIndex;
        state.selectedKitIndex = 0;
        // Buy routes: rack switch during jumpToShowcaseItem must not pop
        // the /<slug>/buy history entry (closeDetail() would history.back()
        // and skip the previous jersey on browser Back).
        if (state.detailOpen) closeDetail(true);
        renderRackTabs();
        renderSwatches();
        applyRackColors();
        applyTheme();
        computeTargets(slideDir === 0);
        if (slideDir !== 0 && window.Pereira3D && window.Pereira3D.slideInOffset) window.Pereira3D.slideInOffset(slideDir);
        const activeTab = rackTabsContainer.querySelector('.rack-tab.active');
        if (activeTab && activeTab.scrollIntoView && !document.body.classList.contains('mob-buy-open') && rackTabsContainer.scrollWidth > rackTabsContainer.clientWidth + 2) {
          activeTab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      }

      function stepTeam(delta) {
        const rack = getRack();
        const nextIdx = state.teamIndex + delta;
        if (nextIdx >= rack.teams.length) {
          selectRack(state.rackIndex + 1, 0, 1);
        } else if (nextIdx < 0) {
          const prevRackIdx = (state.rackIndex - 1 + RACKS.length) % RACKS.length;
          selectRack(prevRackIdx, RACKS[prevRackIdx].teams.length - 1, -1);
        } else {
          selectTeam(nextIdx);
        }
      }

      const previewRailEl = document.getElementById('previewRail');
      const previewLightbox = document.getElementById('previewLightbox');
      const lbStage = document.getElementById('lbStage');
      const lbTitle = document.getElementById('lbTitle');
      const lbCounter = document.getElementById('lbCounter');
      const lbSideLabel = document.getElementById('lbSideLabel');
      const lbMainImg = document.getElementById('lbMainImg');
      const lbStrip = document.getElementById('lbStrip');
      const lbZoomPct = document.getElementById('lbZoomPct');
      const lbZoomHint = document.getElementById('lbZoomHint');
      let lbImages = [];
      let lbIndex = 0;
      let lbTeamName = '';
      let lbZoom = 1;
      let lbOriginX = 50;
      let lbOriginY = 50;

      function applyLightboxZoom() {
        const isZoomed = lbZoom > 1.01;
        lbStage?.classList.toggle('is-zoomed', isZoomed);
        if (lbMainImg) {
          lbMainImg.style.transformOrigin = `${lbOriginX}% ${lbOriginY}%`;
          lbMainImg.style.transform = `scale(${lbZoom.toFixed(2)})`;
        }
        if (lbZoomPct) lbZoomPct.textContent = Math.round(lbZoom * 100) + '%';
        if (lbZoomHint) {
          lbZoomHint.textContent = isZoomed
            ? 'Move cursor to inspect · Click to reset'
            : 'Click image to zoom · Scroll to adjust';
        }
      }

      function resetLightboxZoom() {
        lbZoom = 1;
        lbOriginX = 50;
        lbOriginY = 50;
        applyLightboxZoom();
      }

      function setZoomOriginFromEvent(clientX, clientY) {
        if (!lbStage) return;
        const rect = lbStage.getBoundingClientRect();
        lbOriginX = Math.max(0, Math.min(100, ((clientX - rect.left) / Math.max(1, rect.width)) * 100));
        lbOriginY = Math.max(0, Math.min(100, ((clientY - rect.top) / Math.max(1, rect.height)) * 100));
      }

      function updateLightboxView() {
        if (!lbImages.length) return;
        lbIndex = ((lbIndex % lbImages.length) + lbImages.length) % lbImages.length;
        lbMainImg.src = lbImages[lbIndex];
        lbTitle.textContent = lbTeamName;
        lbCounter.textContent = `${lbIndex + 1} / ${lbImages.length}`;
        if (lbSideLabel) lbSideLabel.textContent = `All Photos (${lbImages.length})`;
        resetLightboxZoom();
        lbStrip.querySelectorAll('.lb-strip-btn').forEach((btn, i) => {
          const isAct = i === lbIndex;
          btn.classList.toggle('active', isAct);
          if (isAct) btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        });
      }

      function openLightbox(images, startIdx, teamName) {
        if (!images || !images.length) return;
        lbImages = images;
        lbIndex = startIdx || 0;
        lbTeamName = teamName || 'Jersey';
        lbStrip.innerHTML = '';
        lbImages.forEach((url, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'lb-strip-btn' + (i === lbIndex ? ' active' : '');
          btn.innerHTML = `<img src="${url}" alt="${lbTeamName} preview ${i + 1}" />`;
          btn.addEventListener('click', () => { lbIndex = i; updateLightboxView(); });
          lbStrip.appendChild(btn);
        });
        updateLightboxView();
        previewLightbox.classList.add('open');
        pushOverlayHistory('lightbox');
      }

      function closeLightbox() {
        resetLightboxZoom();
        previewLightbox.classList.remove('open');
      }

      // Amazon-style click-to-zoom + hover pan + wheel zoom + zoom +/- buttons
      lbStage?.addEventListener('click', (e) => {
        if (e.target.closest('.lb-nav')) return;
        setZoomOriginFromEvent(e.clientX, e.clientY);
        lbZoom = lbZoom > 1.05 ? 1 : 2.4;
        applyLightboxZoom();
      });

      lbStage?.addEventListener('mousemove', (e) => {
        if (lbZoom <= 1.05) return;
        setZoomOriginFromEvent(e.clientX, e.clientY);
        applyLightboxZoom();
      });

      lbStage?.addEventListener('wheel', (e) => {
        e.preventDefault();
        setZoomOriginFromEvent(e.clientX, e.clientY);
        const step = e.deltaY < 0 ? 0.35 : -0.35;
        lbZoom = Math.max(1, Math.min(3.5, lbZoom + step));
        applyLightboxZoom();
      }, { passive: false });

      document.getElementById('lbZoomInBtn')?.addEventListener('click', () => {
        lbZoom = Math.min(3.5, lbZoom + 0.5);
        applyLightboxZoom();
      });
      document.getElementById('lbZoomOutBtn')?.addEventListener('click', () => {
        lbZoom = Math.max(1, lbZoom - 0.5);
        applyLightboxZoom();
      });

      document.getElementById('lbCloseBtn')?.addEventListener('click', closeLightbox);
      document.getElementById('lbPrevBtn')?.addEventListener('click', (e) => { e.stopPropagation(); lbIndex--; updateLightboxView(); });
      document.getElementById('lbNextBtn')?.addEventListener('click', (e) => { e.stopPropagation(); lbIndex++; updateLightboxView(); });
      previewLightbox?.addEventListener('click', (e) => {
        if (e.target === previewLightbox) closeLightbox();
      });

      // Mobile touch swipe (when 1x) + drag pan (when zoomed)
      let lbTouchX = 0;
      lbStage?.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          lbTouchX = e.touches[0].clientX;
          if (lbZoom > 1.05) {
            setZoomOriginFromEvent(e.touches[0].clientX, e.touches[0].clientY);
            applyLightboxZoom();
          }
        }
      }, { passive: true });
      lbStage?.addEventListener('touchmove', (e) => {
        if (lbZoom > 1.05 && e.touches && e.touches[0]) {
          setZoomOriginFromEvent(e.touches[0].clientX, e.touches[0].clientY);
          applyLightboxZoom();
        }
      }, { passive: true });
      lbStage?.addEventListener('touchend', (e) => {
        if (lbZoom > 1.05 || !e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - lbTouchX;
        if (Math.abs(dx) > 42) {
          lbIndex += dx < 0 ? 1 : -1;
          updateLightboxView();
        }
      }, { passive: true });

      const detailPhotoStage = document.getElementById('detailPhotoStage');
      const detailPhotoFrame = document.getElementById('detailPhotoFrame');
      const detailPhotoImg = document.getElementById('detailPhotoImg');
      const detailPhotoPrev = document.getElementById('detailPhotoPrev');
      const detailPhotoNext = document.getElementById('detailPhotoNext');
      const detailPhotoCounter = document.getElementById('detailPhotoCounter');
      const detailPhotoBack3d = document.getElementById('detailPhotoBack3d');
      let activeDetailPhotos = [];
      let activePhotoIdx = -1;
      let inlinePhotoZoomed = false;

      function setInlinePhotoMode(idx) {
        activePhotoIdx = idx;
        inlinePhotoZoomed = false;
        if (detailPhotoFrame) detailPhotoFrame.classList.remove('zoomed');
        if (detailPhotoImg) {
          detailPhotoImg.style.transform = 'scale(1)';
          detailPhotoImg.style.transformOrigin = 'center center';
        }
        if (idx >= 0 && activeDetailPhotos[idx]) {
          railScene.classList.add('photo-mode');
          const useCutout = Boolean(state.active2DProduct && state.active2DProduct.stageCutouts && state.active2DProduct.stageCutouts[idx]);
          if (detailPhotoFrame) detailPhotoFrame.classList.toggle('cutout-mode', useCutout);
          if (detailPhotoImg) detailPhotoImg.src = useCutout ? state.active2DProduct.stageCutouts[idx] : activeDetailPhotos[idx];
          if (detailPhotoCounter) detailPhotoCounter.textContent = `${idx + 1}/${activeDetailPhotos.length}`;
          const multi = activeDetailPhotos.length > 1;
          if (detailPhotoPrev) detailPhotoPrev.style.display = multi ? 'inline-flex' : 'none';
          if (detailPhotoNext) detailPhotoNext.style.display = multi ? 'inline-flex' : 'none';
          if (detailPhotoBack3d) detailPhotoBack3d.style.display = state.active2DProduct ? 'none' : 'inline-block';
        } else {
          railScene.classList.remove('photo-mode');
          if (detailPhotoFrame) detailPhotoFrame.classList.remove('cutout-mode');
        }
        if (previewRailEl) {
          const btn3d = previewRailEl.querySelector('.preview-3d-btn');
          if (btn3d) btn3d.classList.toggle('active', activePhotoIdx === -1);
          previewRailEl.querySelectorAll('.preview-thumb-btn').forEach((b, i) => {
            b.classList.toggle('active', i === activePhotoIdx);
          });
        }
      }

      if (detailPhotoBack3d) {
        detailPhotoBack3d.addEventListener('click', (e) => {
          e.stopPropagation();
          setInlinePhotoMode(-1);
        });
      }
      if (detailPhotoPrev) {
        detailPhotoPrev.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!activeDetailPhotos.length) return;
          setInlinePhotoMode((activePhotoIdx - 1 + activeDetailPhotos.length) % activeDetailPhotos.length);
        });
      }
      if (detailPhotoNext) {
        detailPhotoNext.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!activeDetailPhotos.length) return;
          setInlinePhotoMode((activePhotoIdx + 1) % activeDetailPhotos.length);
        });
      }
      if (detailPhotoFrame && detailPhotoImg) {
        detailPhotoFrame.addEventListener('click', (e) => {
          e.stopPropagation();
          inlinePhotoZoomed = !inlinePhotoZoomed;
          detailPhotoFrame.classList.toggle('zoomed', inlinePhotoZoomed);
          if (inlinePhotoZoomed) {
            const rect = detailPhotoFrame.getBoundingClientRect();
            const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
            const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
            detailPhotoImg.style.transformOrigin = `${px}% ${py}%`;
            detailPhotoImg.style.transform = 'scale(1.85)';
          } else {
            detailPhotoImg.style.transformOrigin = 'center center';
            detailPhotoImg.style.transform = 'scale(1)';
          }
        });
        detailPhotoFrame.addEventListener('mousemove', (e) => {
          if (!inlinePhotoZoomed) return;
          const rect = detailPhotoFrame.getBoundingClientRect();
          const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
          const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
          detailPhotoImg.style.transformOrigin = `${px}% ${py}%`;
        });
        let inlineTouchX = 0;
        detailPhotoFrame.addEventListener('touchstart', (e) => {
          if (e.touches && e.touches[0]) inlineTouchX = e.touches[0].clientX;
        }, { passive: true });
        detailPhotoFrame.addEventListener('touchend', (e) => {
          if (inlinePhotoZoomed || activeDetailPhotos.length < 2 || !e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - inlineTouchX;
          if (Math.abs(dx) > 36) {
            setInlinePhotoMode((activePhotoIdx + (dx < 0 ? 1 : -1) + activeDetailPhotos.length) % activeDetailPhotos.length);
          }
        }, { passive: true });
      }
      if (detailPhotoStage) {
        detailPhotoStage.addEventListener('click', (e) => {
          if (e.target === detailPhotoStage) closeDetail();
        });
      }

      window.__pjRacks=RACKS; window.__pjRailTextures=JERSEY_TEXTURES;
      function getDetailPhotos() {
        const team = getActiveDetailTeam();
        const raw = state.active2DProduct
          ? [state.active2DProduct.imgFront, state.active2DProduct.imgBack, ...(state.active2DProduct.previewImages || [])]
          : [...((team && team.textureKey && EXTRA_PREVIEWS[team.textureKey]) || []), ...((team && window.__railRealPhotos && window.__railRealPhotos[team.textureKey]) || [])];
        var out=[...new Set(raw.filter(Boolean))];
        var ttl=((state.active2DProduct&&state.active2DProduct.title)||(team&&team.name)||'').toLowerCase();
        if(ttl.indexOf('real madrid')>-1&&ttl.indexOf('away')>-1)out=out.slice(0,2);
        return out;
      }
      function renderPreviewRail() {
        if (!previewRailEl) return;
        const is2D = Boolean(state.active2DProduct);
        const team = getActiveDetailTeam();
        const imgs = getDetailPhotos();
        activeDetailPhotos = imgs;
        const railKey = imgs[0] || '';
        if (previewRailEl.dataset.key !== railKey) { previewRailEl.dataset.key = railKey; delete previewRailEl.dataset.expanded; }
        previewRailEl.innerHTML = '';
        if (!imgs.length) {
          setInlinePhotoMode(-1);
          previewRailEl.classList.remove('has-previews');
          return;
        }
        previewRailEl.classList.add('has-previews');

        const pcPhotosFirst = window.innerWidth > 900 && !is2D && window.__photosFirst; window.__photosFirst = false;
        // Top tile: 3D View toggle button (hidden for 2D-only products, last on PC from cards)
        if (!is2D && !pcPhotosFirst) {
          const btn3d = document.createElement('button');
          btn3d.type = 'button';
          btn3d.className = 'preview-3d-btn active';
          btn3d.setAttribute('aria-label', 'Switch to interactive 3D jersey view');
          btn3d.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg><span>3D</span>`;
          btn3d.addEventListener('click', (e) => {
            e.stopPropagation();
            setInlinePhotoMode(-1);
          });
          previewRailEl.appendChild(btn3d);
        }

        // Amazon-style: 3 thumbnails + N+ tile, tap N+ expands all
        const showAllThumbs = previewRailEl.dataset.expanded === '1';
        const visibleImgs = showAllThumbs ? imgs : imgs.slice(0, 3);
        visibleImgs.forEach((srcUrl, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'preview-thumb-btn';
          btn.setAttribute('aria-label', `View photo ${i + 1}`);
          btn.innerHTML = `<img src="${srcUrl}" alt="${team.name} photo ${i + 1}" />`;
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            setInlinePhotoMode(i);
          });
          previewRailEl.appendChild(btn);
        });
        if (!showAllThumbs && imgs.length > 3) {
          const more = document.createElement('button');
          more.type = 'button';
          more.className = 'preview-more-pill';
          more.textContent = (imgs.length - 3) + '+';
          more.setAttribute('aria-label', 'Show all ' + imgs.length + ' photos');
          more.addEventListener('click', (e) => { e.stopPropagation(); previewRailEl.dataset.expanded = '1'; renderPreviewRail(); });
          previewRailEl.appendChild(more);
        }

        if (pcPhotosFirst) {
          const btn3d = document.createElement('button');
          btn3d.type = 'button';
          btn3d.className = 'preview-3d-btn';
          btn3d.setAttribute('aria-label', 'Switch to interactive 3D jersey view');
          btn3d.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg><span>3D</span>`;
          btn3d.addEventListener('click', (e) => { e.stopPropagation(); setInlinePhotoMode(-1); });
          previewRailEl.appendChild(btn3d);
        }
        setInlinePhotoMode(is2D || pcPhotosFirst ? 0 : -1);
      }

      function openDetail2D(item) {
        const wasOpen = state.detailOpen;
        state.active2DProduct = item;
        state.detailOpen = true;
        state.selectedKitIndex = 0;
        state.selectedVersion = 'master-half';
        state.selectedSize = null;
        resetCustomization();
        railScene.classList.add('detail-open');
        if (heroBgLayer && item.bg) heroBgLayer.style.background = item.bg;
        if (giantWordEl && item.word) {
          giantWordEl.textContent = item.word;
          giantWordEl.style.color = item.wordColor || '#22B5BF';
          updateGiantWordSize();
        }
        renderDetailPanel();
        renderPreviewRail();
        if (typeof openMobileBuyViewIfNeeded === 'function') openMobileBuyViewIfNeeded();
        // Global gallery enrichment: every entry path (section card, search,
        // direct route, showcase) gets all Supabase preview photos, even if
        // that caller only passed front/back.
        if ((!item.previewImages || !item.previewImages.length) && item.title && window.PereiraAuth && window.PereiraAuth.supabase) {
          const titleAtOpen = item.title;
          window.PereiraAuth.supabase.from('products').select('preview_images,img_front_url,img_back_url')
            .ilike('title', titleAtOpen).limit(1).then((res) => {
              const row = res && res.data && res.data[0];
              if (!row || state.active2DProduct !== item) return;
              if (row.preview_images && row.preview_images.length) {
                item.previewImages = row.preview_images;
                renderPreviewRail();
                if (typeof refreshMobileBuyView === 'function') refreshMobileBuyView();
                else if (typeof openMobileBuyViewIfNeeded === 'function') openMobileBuyViewIfNeeded();
              }
            }).catch(() => {});
        }
        computeTargets(false);
        requestAnimationFrame(() => { if (state.detailOpen) computeTargets(false); });
        if (!wasOpen) pushOverlayHistory('detail');
      }

      let ignoringNextPop = false;
      function pushOverlayHistory(tag) {
        try {
          if (!history.state || history.state.overlay !== tag) {
            history.pushState({ overlay: tag }, '');
          }
        } catch (e) {}
      }
      function popOverlayHistoryIfTop(tag) {
        try {
          // Buy routes: direct-load buy page has no in-app entry to pop;
          // buy-routes.js routes to the jersey's section instead.
          if (tag === 'detail' && window.__pjHandleDetailClose && window.__pjHandleDetailClose()) return;
          if (history.state && history.state.overlay === tag) {
            ignoringNextPop = true;
            history.back();
            setTimeout(() => { ignoringNextPop = false; }, 120);
          }
        } catch (e) {}
      }

      function openDetail() {
        const wasOpen = state.detailOpen;
        state.active2DProduct = null;
        state.detailOpen = true;
        state.selectedKitIndex = 0;
        state.selectedVersion = 'master-half';
        state.selectedSize = null;
        state.detailRotY = 0;
        railScene.classList.add('detail-open');
        applyRackColors();
        renderDetailPanel();
        renderPreviewRail();
        if (typeof openMobileBuyViewIfNeeded === 'function') openMobileBuyViewIfNeeded();
        computeTargets(false);
        requestAnimationFrame(() => { if (state.detailOpen) computeTargets(false); });
        if (!wasOpen) pushOverlayHistory('detail');
      }
      function closeDetail(fromPopState = false) {
        if (!state.detailOpen) return;
        const was2D = Boolean(state.active2DProduct);
        state.active2DProduct = null;
        setInlinePhotoMode(-1);
        state.detailOpen = false;
        if (was2D) applyTheme();
        state.detailRotY = 0;
        state.pointerInside = false;
        state.scrubSuppressedUntilMove = true;
        state.lastPointerClientX = null;
        railScene.classList.remove('detail-open');
        if (typeof closeMobileBuyView === 'function') closeMobileBuyView();
        applyRackColors();
        computeTargets(false);
        if (!fromPopState) popOverlayHistoryIfTop('detail');
      }

      // Phone hardware / gesture Back button handler
      window.addEventListener('popstate', () => {
        if (ignoringNextPop) {
          ignoringNextPop = false;
          return;
        }
        if (previewLightbox && previewLightbox.classList.contains('open')) {
          closeLightbox();
          return;
        }
        const mm = document.getElementById('mobileMenuModal');
        if (mm && mm.classList.contains('open')) {
          mm.classList.remove('open');
          return;
        }
        if (bagModal && bagModal.classList.contains('open')) {
          if (typeof checkoutStep !== 'undefined' && checkoutStep === 'checkout' && typeof setCheckoutView === 'function') {
            setCheckoutView('bag');
          } else {
            document.getElementById('bagModal')?.classList.remove('open');
          }
          return;
        }
        if (findTeamModal && findTeamModal.classList.contains('open')) {
          findTeamModal.classList.remove('open');
          return;
        }
        if (state.detailOpen) {
          closeDetail(true);
        }
      });

      // =======================================================================
      // 5. SIGNATURE INTERACTIONS (Scrub + Cloth Brush + Pull-Up Drag)
      // =======================================================================
      let pointerDown = false;
      let pointerStartX = 0;
      let pointerStartY = 0;

      canvasEl.addEventListener('mouseleave', () => {
        state.pointerInside = false;
      });

      let lastTouchTime = 0;
      const isCoarsePointer = () => window.matchMedia && window.matchMedia('(hover: none)').matches;

      canvasEl.addEventListener('mousemove', (e) => {
        // Ignore synthetic compatibility mouse events fired by mobile browsers right after touch
        if (performance.now() - lastTouchTime < 800 || isCoarsePointer()) return;
        const rect = canvasEl.getBoundingClientRect();
        const newNDCX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const newNDCY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        if (state.pointerInside) {
          state.pointerVelX = Math.max(-0.6, Math.min(0.6, (newNDCX - state.pointerNDCX) * 6.0));
          state.pointerVelY = Math.max(-0.6, Math.min(0.6, (newNDCY - state.pointerNDCY) * 6.0));
        }
        state.pointerNDCX = newNDCX;
        state.pointerNDCY = newNDCY;
        state.pointerInside = true;

        if (state.detailOpen) {
          if (state.isDraggingDetail) {
            const dx = e.clientX - state.lastDragX;
            state.lastDragX = e.clientX;
            state.detailRotY += dx * 0.012;
            computeTargets(false);
          }
          return;
        }

        if (state.scrubSuppressedUntilMove) {
          if (state.lastPointerClientX === null) {
            state.lastPointerClientX = e.clientX;
            return;
          }
          if (Math.abs(e.clientX - state.lastPointerClientX) < 16) return;
          state.scrubSuppressedUntilMove = false;
        }
        state.lastPointerClientX = e.clientX;

        const targetIdx = pickJerseyAtPointer(e.clientX, e.clientY);
        if (targetIdx >= 0 && targetIdx !== state.teamIndex) {
          selectTeam(targetIdx);
        }
      });

      canvasEl.addEventListener('mousedown', (e) => {
        if (performance.now() - lastTouchTime < 800) return;
        pointerDown = true;
        pointerStartX = e.clientX;
        pointerStartY = e.clientY;
        if (state.detailOpen) {
          state.isDraggingDetail = true;
          state.lastDragX = e.clientX;
        }
      });

      function hitTestJersey(clientX, clientY) { return (window.Pereira3D && window.Pereira3D.hitTestJersey) ? window.Pereira3D.hitTestJersey(clientX, clientY) : -1; }
      function pickJerseyAtPointer(clientX, clientY) { return (window.Pereira3D && window.Pereira3D.pickJerseyAtPointer) ? window.Pereira3D.pickJerseyAtPointer(clientX, clientY) : -1; }

      window.addEventListener('mouseup', (e) => {
        if (performance.now() - lastTouchTime < 800) {
          pointerDown = false;
          state.isDraggingDetail = false;
          return;
        }
        if (pointerDown && state.detailOpen) {
          const dy = Math.abs(e.clientY - pointerStartY);
          const dx = Math.abs(e.clientX - pointerStartX);
          if (dx < 10 && dy < 10 && e.target === canvasEl) {
            if (hitTestJersey(e.clientX, e.clientY) < 0) {
              closeDetail();
            }
          }
        } else if (pointerDown && !state.detailOpen) {
          const dy = Math.abs(e.clientY - pointerStartY);
          const dx = Math.abs(e.clientX - pointerStartX);
          if (dy < 12 && dx < 12) {
            // Clicking directly on ANY shirt selects it and zooms into the studio environment!
            const hitIdx = hitTestJersey(e.clientX, e.clientY);
            if (hitIdx >= 0) {
              state.teamIndex = hitIdx;
              state.selectedKitIndex = 0;
              applyTheme();
              openDetail();
            }
          }
        }
        pointerDown = false;
        state.isDraggingDetail = false;
      });

      let touchStartX = 0;
      let touchStartY = 0;
      let touchStartScrollY = 0;
      canvasEl.addEventListener('touchstart', (e) => {
        lastTouchTime = performance.now();
        if (!e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchStartScrollY = window.scrollY;
        if (state.detailOpen) {
          state.isDraggingDetail = true;
          state.lastDragX = touchStartX;
        }
      }, { passive: true });

      canvasEl.addEventListener('touchmove', (e) => {
        if (!e.touches.length) return;
        if (state.detailOpen && state.isDraggingDetail) {
          const dx = e.touches[0].clientX - state.lastDragX;
          state.lastDragX = e.touches[0].clientX;
          state.detailRotY += dx * 0.014;
          computeTargets(false);
        }
      }, { passive: true });

      canvasEl.addEventListener('touchend', (e) => {
        lastTouchTime = performance.now();
        state.isDraggingDetail = false;
        if (!e.changedTouches.length) return;
        const endX = e.changedTouches[0].clientX;
        const endY = e.changedTouches[0].clientY;
        const dx = endX - touchStartX;
        const dy = touchStartY - endY;
        const scrollDelta = Math.abs(window.scrollY - touchStartScrollY);

        if (state.detailOpen) {
          if (document.body.classList.contains('mob-buy-open')) return;
          // Tapping empty studio space around the 3D jersey returns to the rail
          if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && scrollDelta < 8) {
            if (hitTestJersey(endX, endY) < 0) {
              closeDetail();
            }
          }
          return;
        }

        // Ignore vertical page scrolling completely so scrolling to Shop by Favourite never opens detail view
        if (scrollDelta >= 8) return;

        if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          stepTeam(dx < 0 ? 1 : -1);
        } else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
          // Only a clean stationary tap on a jersey opens the detail view
          const hitIdx = hitTestJersey(endX, endY);
          if (hitIdx >= 0) {
            state.teamIndex = hitIdx;
            state.selectedKitIndex = 0;
            applyTheme();
            openDetail();
          } else {
            const targetIdx = pickJerseyAtPointer(endX, endY);
            if (targetIdx >= 0) selectTeam(targetIdx);
          }
        }
      }, { passive: true });

      // =======================================================================
      // 6. CONTROLS, MODALS & BAG
      // =======================================================================
      prevTeamBtn.addEventListener('click', () => {
        state.scrubSuppressedUntilMove = true;
        state.lastPointerClientX = null;
        stepTeam(-1);
      });

      nextTeamBtn.addEventListener('click', () => {
        state.scrubSuppressedUntilMove = true;
        state.lastPointerClientX = null;
        stepTeam(1);
      });

      prevRackBtn.addEventListener('click', () => selectRack(state.rackIndex - 1));
      nextRackBtn.addEventListener('click', () => selectRack(state.rackIndex + 1));
      takeDownBtn.addEventListener('click', openDetail);
      backToRailBtn.addEventListener('click', closeDetail);

      // iPhone-style bottom-sheet drag-to-dismiss & rubber-band pull gesture
      (function initSheetDrag() {
        const wrapEl = document.getElementById('swingTagWrap');
        const handleEl = document.getElementById('sheetDragHandle');
        const headerEl = wrapEl ? wrapEl.querySelector('.tag-header') : null;
        if (!wrapEl || !handleEl) return;

        let dragging = false;
        let startY = 0;
        let lastY = 0;
        let lastT = 0;
        let curDy = 0;
        let velY = 0;

        function startDrag(clientY) {
          if (!state.detailOpen) return;
          dragging = true;
          startY = clientY;
          lastY = clientY;
          lastT = performance.now();
          curDy = 0;
          velY = 0;
          handleEl.classList.add('dragging');
          wrapEl.style.transition = 'none';
        }

        function moveDrag(clientY) {
          if (!dragging) return;
          const now = performance.now();
          const dtMs = Math.max(1, now - lastT);
          velY = (clientY - lastY) / dtMs;
          lastY = clientY;
          lastT = now;
          const rawDy = clientY - startY;
          // Direct 1:1 follow downward, smooth iOS rubber-band resistance upward
          curDy = rawDy >= 0 ? rawDy : Math.max(-28, rawDy * 0.25);
          wrapEl.style.transform = `translateY(${curDy}px)`;
        }

        function endDrag() {
          if (!dragging) return;
          dragging = false;
          handleEl.classList.remove('dragging');
          wrapEl.style.transition = '';
          wrapEl.style.transform = '';
          if (curDy > 72 || velY > 0.45) {
            closeDetail();
          }
        }

        [handleEl, headerEl].forEach(el => {
          if (!el) return;
          el.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches[0]) startDrag(e.touches[0].clientY);
          }, { passive: true });
          el.addEventListener('touchmove', (e) => {
            if (!dragging || !e.touches || !e.touches[0]) return;
            e.preventDefault();
            moveDrag(e.touches[0].clientY);
          }, { passive: false });
          el.addEventListener('touchend', endDrag, { passive: true });
          el.addEventListener('touchcancel', endDrag, { passive: true });

          el.addEventListener('mousedown', (e) => {
            if (window.innerWidth > 820 && window.innerHeight > 520) return;
            startDrag(e.clientY);
          });
        });

        window.addEventListener('mousemove', (e) => {
          if (dragging) moveDrag(e.clientY);
        });
        window.addEventListener('mouseup', () => {
          if (dragging) endDrag();
        });

        // Quick tap on the grabber handle also dismisses cleanly
        handleEl.addEventListener('click', () => {
          if (Math.abs(curDy) < 6) closeDetail();
        });
      })();

      if (customPrintToggle) {
        customPrintToggle.addEventListener('click', () => {
          state.customPrintEnabled = !state.customPrintEnabled;
          if (!state.customPrintEnabled) {
            state.customName = '';
            state.customNumber = '';
            if (customNameInput) customNameInput.value = '';
            if (customNumberInput) customNumberInput.value = '';
          }
          renderDetailPanel();
          if (state.customPrintEnabled && customNameInput) {
            setTimeout(() => customNameInput.focus(), 40);
          }
        });
      }
      if (customNameInput) {
        customNameInput.addEventListener('input', (e) => {
          state.customName = e.target.value.replace(/[^a-zA-Z0-9 .'-]/g, '').toUpperCase().slice(0, 14);
          e.target.value = state.customName;
        });
      }
      if (customNumberInput) {
        customNumberInput.addEventListener('input', (e) => {
          state.customNumber = e.target.value.replace(/[^0-9]/g, '').slice(0, 2);
          e.target.value = state.customNumber;
        });
      }

      addToBagBtn.addEventListener('click', () => {
        if (!state.selectedSize) {
          sizeChipsRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
          addToBagBtn.textContent = 'Select a size above ↑';
          setTimeout(() => {
            if (!state.selectedSize) addToBagBtn.textContent = 'Pick a size first';
          }, 1100);
          return;
        }
        if (state.customPrintEnabled && !state.customName.trim() && !state.customNumber.trim()) {
          if (customNameInput) customNameInput.focus();
          addToBagBtn.textContent = 'Enter name or number ↑';
          setTimeout(() => {
            if (state.detailOpen) addToBagBtn.textContent = state.selectedSize ? 'Add to bag' : 'Pick a size first';
          }, 1200);
          return;
        }
        const team = getActiveDetailTeam();
        const kit = team.kits[state.selectedKitIndex] || team.kits[0];
        const finalPrice = getDetailPrice(kit);
        const verLabel = (VERSION_PRICES.find(v => v.id === state.selectedVersion) || VERSION_PRICES[0]).verLabel;
        const printLabel = state.customPrintEnabled
          ? [state.customName.trim(), state.customNumber.trim() ? '#' + state.customNumber.trim() : ''].filter(Boolean).join(' ')
          : '';
        const badgesList = [...state.selectedBadges];
        const badgesKey = badgesList.slice().sort().join('|');
        const existingItem = state.bag.find(
          it => it.team === team.name
            && it.kitLabel === kit.label
            && it.verLabel === verLabel
            && it.size === state.selectedSize
            && (it.printLabel || '') === printLabel
            && (it.badgesKey || '') === badgesKey
        );
        if (existingItem) {
          existingItem.qty = (existingItem.qty || 1) + 1;
        } else {
          state.bag.push({
            id: Date.now() + Math.random(),
            team: team.name,
            kit: `${kit.label} · ${verLabel}`,
            kitLabel: kit.label,
            verLabel: verLabel,
            size: state.selectedSize,
            printLabel: printLabel,
            badges: badgesList,
            badgesKey: badgesKey,
            price: finalPrice,
            qty: 1,
            color: kit.color,
            textureKey: team.textureKey || '',
            thumbUrl: team.thumbUrl || ''
          });
        }
        bagCountBadge.textContent = String(state.bag.reduce((sum, it) => sum + (it.qty || 1), 0));
        addToBagBtn.textContent = 'Added to bag ✓';
        setTimeout(() => {
          if (state.detailOpen) {
            addToBagBtn.textContent = state.selectedSize ? 'Add to bag' : 'Pick a size first';
          }
        }, 1100);
      });

      const brandLogoBtn = document.getElementById('brandLogoBtn');
      if (brandLogoBtn) {
        brandLogoBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const mm = document.getElementById('mobileMenuModal');
          if (mm) mm.classList.remove('open');
          const pl = document.getElementById('previewLightbox');
          if (pl) pl.classList.remove('open');
          if (typeof findTeamModal !== 'undefined' && findTeamModal) findTeamModal.classList.remove('open');
          if (typeof bagModal !== 'undefined' && bagModal) document.getElementById('bagModal')?.classList.remove('open');
          if (state.detailOpen) closeDetail();
          if (state.rackIndex !== 0) selectRack(0, 0);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
          link.classList.add('active');
          const nav = link.dataset.nav;
          if (nav === 'home' || nav === 'rail') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            if (state.detailOpen) closeDetail();
          } else if (nav === 'football') {
            selectRack(0);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      });

      const findTeamModal = document.getElementById('findTeamModal');
      const teamSearchInput = document.getElementById('teamSearchInput');
      const teamSearchResults = document.getElementById('teamSearchResults');
      const srchLeaguePills = document.getElementById('srchLeaguePills');
      const srchClearBtn = document.getElementById('srchClearBtn');
      const srchTrendingRow = document.getElementById('srchTrendingRow');
      const srchResultCount = document.getElementById('srchResultCount');
      const srchActiveFilter = document.getElementById('srchActiveFilter');
      let srchSelectedRack = 'all';

      function renderSearchLeaguePills() {
        if (!srchLeaguePills) return;
        srchLeaguePills.innerHTML = '';
        const allBtn = document.createElement('button');
        allBtn.type = 'button';
        allBtn.className = 'srch-pill' + (srchSelectedRack === 'all' ? ' active' : '');
        allBtn.textContent = 'All';
        allBtn.addEventListener('click', () => {
          srchSelectedRack = 'all';
          renderSearchLeaguePills();
          renderTeamSearch(teamSearchInput.value);
        });
        srchLeaguePills.appendChild(allBtn);

        RACKS.forEach((rack) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'srch-pill' + (srchSelectedRack === rack.id ? ' active' : '');
          btn.textContent = rack.label;
          btn.addEventListener('click', () => {
            srchSelectedRack = rack.id;
            renderSearchLeaguePills();
            renderTeamSearch(teamSearchInput.value);
          });
          srchLeaguePills.appendChild(btn);
        });
      }

      function renderTeamSearch(query = '') {
        const q = query.trim().toLowerCase();
        if (srchClearBtn) srchClearBtn.classList.toggle('visible', q.length > 0);
        if (srchTrendingRow) srchTrendingRow.style.display = q.length > 0 ? 'none' : 'flex';

        teamSearchResults.innerHTML = '';
        let matchCount = 0;

        const seenSrch = new Set();
        const LEAGUE_OF = (name) => {
          if (/Real Madrid|Barcelona/.test(name)) return 'La Liga';
          if (/Manchester|Arsenal|Liverpool|Chelsea|Aston/.test(name)) return 'Premier League';
          if (/Milan|Juventus|Roma|Napoli|Como/.test(name)) return 'Serie A';
          if (/Bayern|Dortmund|PSG|Ajax|Celtic/.test(name)) return 'Europe';
          if (/Argentina|Portugal|Brazil|Spain|France|Japan/.test(name)) return 'National Teams';
          if (/India/.test(name)) return 'Indian Cricket';
          return 'World & Cult';
        };
        RACKS.forEach((rack, rIdx) => {
          rack.teams.forEach((team, tIdx) => {
            const league = LEAGUE_OF(team.name);
            if (srchSelectedRack !== 'all') {
              const want = (RACKS.find(r => r.id === srchSelectedRack) || {}).label;
              if (league !== want) return;
            }
            if (seenSrch.has(team.name)) return;
            seenSrch.add(team.name);
            const kitLabel = (team.kits && team.kits[0] && team.kits[0].label) ? team.kits[0].label : '25/26 Kit';
            const hay = `${team.name} ${team.word || ''} ${league} ${kitLabel}`.toLowerCase();
            if (q && !hay.includes(q)) return;

            matchCount++;
            const price = 899;
            const texUrl = team.textureKey && JERSEY_TEXTURES[team.textureKey];

            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'srch-card';
            card.innerHTML = `
              <div class="srch-card-img-box">
                ${
                  (team.textureKey && EXTRA_PREVIEWS[team.textureKey] && EXTRA_PREVIEWS[team.textureKey][0])
                    ? `<img src="${EXTRA_PREVIEWS[team.textureKey][0]}" alt="${team.name}" loading="lazy" />`
                    : (texUrl
                        ? `<div class="jersey-cutout-wrap"><img class="jersey-cutout-img" src="${texUrl}" alt="${team.name}" loading="lazy" /></div>`
                        : `<span class="co-thumb-fallback" style="background:${team.swatchColor}"></span>`)
                }
                <span class="srch-card-league">${league}</span>
              </div>
              <div class="srch-card-info">
                <div class="srch-card-name">${team.name}</div>
                <div class="srch-card-sub">
                  <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${kitLabel}</span>
                  <span class="srch-card-price">${formatINR(price)}</span>
                </div>
              </div>
            `;
            card.addEventListener('click', () => {
              findTeamModal.classList.add('srch-closing');
              setTimeout(() => {
                findTeamModal.classList.remove('open');
                findTeamModal.classList.remove('srch-closing');
                if (state.detailOpen) closeDetail();
                state.rackIndex = rIdx;
                state.teamIndex = tIdx;
                state.selectedKitIndex = 0;
                renderRackTabs();
                renderSwatches();
                applyRackColors();
                applyTheme();
                window.scrollTo(0, 0);
                window.__photosFirst = true;
                requestAnimationFrame(() => { openDetail(); computeTargets(false); });
              }, 280);
            });
            teamSearchResults.appendChild(card);
          });
        });

        if (srchResultCount) srchResultCount.textContent = `${matchCount} ${matchCount === 1 ? 'jersey' : 'jerseys'}`;
        if (srchActiveFilter) {
          const activeRackObj = RACKS.find(r => r.id === srchSelectedRack);
          srchActiveFilter.textContent = activeRackObj ? activeRackObj.label : 'All Leagues';
        }

        if (matchCount === 0) {
          teamSearchResults.style.display = 'block';
          teamSearchResults.innerHTML = `
            <div class="srch-empty">
              <h4>No jerseys found for "${query.trim()}"</h4>
              <p>Try another club name, national team, or switch back to All Leagues.</p>
              <button type="button" class="srch-pill active" id="srchResetEmptyBtn">Show all jerseys</button>
            </div>
          `;
          document.getElementById('srchResetEmptyBtn')?.addEventListener('click', () => {
            teamSearchInput.value = '';
            srchSelectedRack = 'all';
            renderSearchLeaguePills();
            renderTeamSearch('');
            teamSearchInput.focus();
          });
        } else {
          teamSearchResults.style.display = 'grid';
        }
      }

      const openFindModal = () => {
        teamSearchInput.value = '';
        srchSelectedRack = 'all';
        renderSearchLeaguePills();
        renderTeamSearch('');
        findTeamModal.classList.add('open');
        pushOverlayHistory('search');
        setTimeout(() => teamSearchInput.focus(), 80);
      };

      srchClearBtn?.addEventListener('click', () => {
        teamSearchInput.value = '';
        renderTeamSearch('');
        teamSearchInput.focus();
      });

      document.querySelectorAll('[data-srch-quick]').forEach(btn => {
        btn.addEventListener('click', () => {
          srchSelectedRack = 'all';
          renderSearchLeaguePills();
          teamSearchInput.value = btn.dataset.srchQuick;
          renderTeamSearch(teamSearchInput.value);
        });
      });

      document.getElementById('findTeamBtn')?.addEventListener('click', openFindModal);
      document.getElementById('openSearchBtn').addEventListener('click', openFindModal);
      teamSearchInput.addEventListener('input', (e) => renderTeamSearch(e.target.value));

      
document.querySelectorAll('[data-close-modal]').forEach(btn => {
        btn.addEventListener('click', () => {
          document.getElementById(btn.dataset.closeModal).classList.remove('open');
        });
      });

      [findTeamModal, document.getElementById('bagModal')].filter(Boolean).forEach(modal => {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) modal.classList.remove('open');
        });
      });

      // Mobile Floating Menu System
      const mobileMenuModal = document.getElementById('mobileMenuModal');
      const mmLeaguesList = document.getElementById('mmLeaguesList');
      const mmPanels = {
        main: document.getElementById('mmPanelMain'),
        leagues: document.getElementById('mmPanelLeagues'),
        collections: document.getElementById('mmPanelCollections'),
        contact: document.getElementById('mmPanelContact'),
        login: document.getElementById('mmPanelLogin')
      };

      function showMobileMenuPanel(key) {
        Object.entries(mmPanels).forEach(([k, el]) => {
          if (el) el.classList.toggle('active', k === key);
        });
      }

      function closeMobileMenu() {
        mobileMenuModal?.classList.remove('open');
      }

      function openMobileMenu() {
        if (mmLeaguesList && !mmLeaguesList.children.length) {
          RACKS.forEach((rack, rIdx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mm-sub-item';
            btn.innerHTML = `<span>${rack.label}</span><span class="mm-sub-count">${rack.teams.length} kits</span>`;
            btn.addEventListener('click', () => {
              closeMobileMenu();
              if (state.detailOpen) closeDetail();
              selectRack(rIdx);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            mmLeaguesList.appendChild(btn);
          });
        }
        showMobileMenuPanel('main');
        mobileMenuModal?.classList.add('open');
        pushOverlayHistory('menu');
      }

      document.getElementById('openMenuBtn')?.addEventListener('click', openMobileMenu);
      document.getElementById('closeMobileMenuBtn')?.addEventListener('click', closeMobileMenu);
      mobileMenuModal?.addEventListener('click', (e) => {
        if (e.target === mobileMenuModal) closeMobileMenu();
      });

      document.getElementById('mobileSearchBtn')?.addEventListener('click', () => {
        document.getElementById('openSearchBtn')?.click();
      });

      document.querySelectorAll('[data-mm-sub]').forEach(btn => {
        btn.addEventListener('click', () => showMobileMenuPanel(btn.dataset.mmSub));
      });
      document.querySelectorAll('[data-mm-back]').forEach(btn => {
        btn.addEventListener('click', () => showMobileMenuPanel('main'));
      });

      document.querySelectorAll('[data-mm-action]').forEach(btn => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.mmAction;
          closeMobileMenu();
          if (act === 'home' || act === 'rail') {
            if (state.detailOpen) closeDetail();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else if (act === 'all') {
            document.getElementById('openSearchBtn')?.click();
          } else if (act === 'favourites') {
            if (state.detailOpen) closeDetail();
            document.querySelector('.fav')?.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });

      document.querySelectorAll('[data-mm-jump-rack]').forEach(btn => {
        btn.addEventListener('click', () => {
          const rackId = btn.dataset.mmJumpRack;
          const teamName = btn.dataset.mmJumpTeam;
          const rIdx = RACKS.findIndex(r => r.id === rackId);
          closeMobileMenu();
          if (state.detailOpen) closeDetail();
          if (rIdx >= 0) {
            selectRack(rIdx);
            const tIdx = RACKS[rIdx].teams.findIndex(t => t.name === teamName);
            if (tIdx >= 0) selectTeam(tIdx);
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      document.getElementById('mmInstaBtn')?.addEventListener('click', () => {
        closeMobileMenu();
        if (typeof showToast === 'function') showToast('Follow @pereirajerseys on Instagram');
      });

      document.getElementById('mmLoginSubmitBtn')?.addEventListener('click', () => {
        const email = (document.getElementById('mmLoginPhone')?.value || '').trim();
        const st = document.getElementById('mmLoginStatus');
        if (window.PereiraAuth?.getSession?.()) {
          closeMobileMenu();
          window.PereiraAuth.openAccount?.();
          return;
        }
        if (!email || !email.includes('@')) {
          if (st) { st.style.color = '#DC2626'; st.textContent = 'Please enter a valid email address.'; }
          return;
        }
        if (st) st.textContent = '';
        closeMobileMenu();
        window.PereiraAuth?.openLogin?.(email);
      });

      window.addEventListener('keydown', (e) => {
        const __t = e.target;
        if (e.key !== 'Escape' && __t && (__t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(__t.tagName || ''))) return;
        if (mobileMenuModal && mobileMenuModal.classList.contains('open')) {
          if (e.key === 'Escape') { closeMobileMenu(); return; }
        }
        if (previewLightbox && previewLightbox.classList.contains('open')) {
          if (e.key === 'Escape') { closeLightbox(); return; }
          if (e.key === 'ArrowLeft') { lbIndex--; updateLightboxView(); return; }
          if (e.key === 'ArrowRight') { lbIndex++; updateLightboxView(); return; }
        }
        if (e.key === 'Escape') {
          findTeamModal.classList.remove('open');
          document.getElementById('bagModal')?.classList.remove('open');
          if (state.detailOpen) closeDetail();
        } else if (!state.detailOpen && e.key === 'ArrowLeft') {
          stepTeam(-1);
        } else if (!state.detailOpen && e.key === 'ArrowRight') {
          stepTeam(1);
        }
      });

      window.addEventListener('resize', resizeThree);
      window.addEventListener('orientationchange', () => setTimeout(resizeThree, 120));
      let lastVvW = window.innerWidth;
      let lastVvH = window.innerHeight;
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => {
          const nw = Math.round(window.visualViewport.width);
          const nh = Math.round(window.visualViewport.height);
          if (Math.abs(nw - lastVvW) >= 8 || Math.abs(nh - lastVvH) >= 48) {
            lastVvW = nw;
            lastVvH = nh;
            resizeThree();
          }
        });
      }

      // =======================================================================
      // 7. INITIALIZE (Fully composed on load — Liverpool selected)
      // =======================================================================
      renderRackTabs();
      renderSwatches();
      applyTheme();
      initThree();
      (async function pjRailSync(){
        try{
          var url=window.__PJ_SUPABASE_URL,key=window.__PJ_SUPABASE_KEY; if(!url||!key)return;
          var h={apikey:key,Authorization:'Bearer '+key};
          var rs=await fetch(url+'/rest/v1/store_settings?id=eq.1&select=rail_order',{headers:h});
          if(rs.ok){var rows=await rs.json();var ord=rows&&rows[0]&&rows[0].rail_order;
            if(ord){RACKS.forEach(function(r){var list=ord[r.id];if(!list||!list.length)return;
              r.teams.sort(function(a,b){var ia=list.indexOf(a.textureKey+'|'+a.name),ib=list.indexOf(b.textureKey+'|'+b.name);return (ia<0?999:ia)-(ib<0?999:ib);});});
              selectRack(state.rackIndex,0);}}
          var rp=await fetch(url+'/rest/v1/products?active=eq.true&select=title,team,categories,img_front_url,img_back_url,preview_images&limit=1000',{headers:h});
          if(!rp.ok)return; var prods=await rp.json();
          var ALIAS={psg:['psg','par'],man_utd:['manchester united','man united'],man_city:['manchester city','man city'],bayern:['bayern'],ac_milan:['ac milan','milan'],inter_milan:['inter'],real_madrid_home:['real madrid'],real_madrid_away:['real madrid'],real_madrid_third:['real madrid'],real_madrid_pink:['real madrid'],como:['como'],aston_villa:['aston villa'],al_nassr:['al nassr'],india_odi:['india'],india_test:['india'],inter_miami_home:['inter miami'],inter_miami_away:['inter miami'],dortmund:['dortmund'],as_roma:['roma'],boca:['boca'],venezia:['venezia'],celtic:['celtic'],ajax:['ajax'],napoli:['napoli'],juventus:['juventus']};
          window.__railRealPhotos={}; window.__railAudit=[];
          RACKS.forEach(function(r){r.teams.forEach(function(t){
            var name=(t.name+' '+(t.kits&&t.kits[0]?t.kits[0].label:'')).toLowerCase();
            var kit=/away/.test(name)?'away':/third/.test(name)?'third':/test/.test(name)?'test':/odi/.test(name)?'odi':'home';
            var terms=ALIAS[t.textureKey]||[t.name.toLowerCase().replace(/ 26\/27.*/,'').replace(/ home| away| third/g,'')];
            var best=null,bs=0;
            prods.forEach(function(pr){var title=(pr.title||'').toLowerCase(),team=(pr.team||'').toLowerCase();
              if(/fan set|shorts|badge|full sleeve|retro|jacket|windbreaker|hoodie|training/.test(title))return; var cats=pr.categories||[]; if(cats.indexOf('retro')>-1||cats.indexOf('full-sleeves')>-1)return;
              var sc=0; terms.forEach(function(x){if(title.indexOf(x)>-1||team.indexOf(x)>-1)sc+=10;});
              if(!sc)return;
              if(title.indexOf(kit)>-1)sc+=5; else if(kit==='home'&&!/away|third/.test(title))sc+=2; else sc-=20;
              if(/26-27|26\/27/.test(name)&&/26-27/.test(title))sc+=3;
              if(/25-26|25\/26/.test(name)&&/25-26/.test(title))sc+=3;
              if(sc>bs){bs=sc;best=pr;}});
            if(best&&bs>=12){window.__railRealPhotos[t.textureKey]=[best.img_front_url,best.img_back_url].filter(Boolean);
              window.__railAudit.push({rail:t.name,matched:best.title,score:bs});}
            else window.__railAudit.push({rail:t.name,matched:null,score:bs});
          });});
          if(state.detailOpen)renderPreviewRail();
        }catch(e){}
      })();
      // =======================================================================
      // 8. SHOP BY FAVOURITE (Football Clubs & National Teams)
      // =======================================================================
      const badgeSets = {
    clubs: [
      { name:"Real Madrid", logo:"/images/logo__real-madrid__crest.svg", tall:1, size:68, dy:-8 },
      { name:"Barcelona", logo:"/images/logo__barcelona__crest.svg", size:69 },
      { name:"Man Utd", logo:"/images/logo__man-utd__crest.svg", size:69 },
      { name:"Liverpool", logo:"/images/logo__liverpool__crest.svg", tall:1, size:71 },
      { name:"Arsenal", logo:"/images/logo__arsenal__crest.svg", tall:1, size:68 },
      { name:"Man City", logo:"/images/logo__man-city__crest.svg", size:75 },
      { name:"Chelsea", logo:"/images/logo__chelsea__crest.svg", size:75 },
      { name:"PSG", logo:"/images/logo__psg__crest.svg", size:75 },
      { name:"Bayern", logo:"/images/logo__bayern__crest.svg", size:75 },
      { name:"Inter Miami", logo:"/images/logo__inter-miami__crest.svg", size:75 },
      { name:"Al Nassr", logo:"/images/logo__al-nassr__crest.svg", size:75 },
      { name:"AC Milan", logo:"/images/logo__ac-milan__crest.svg", tall:1, size:62, dy:-12 },
      { name:"Inter", logo:"/images/logo__inter__crest.svg", size:75 },
      { name:"Juventus", logo:"/images/logo__juventus__crest.svg", tall:1, size:61 },
      { name:"Borussia Dortmund", logo:"/images/logo__dortmund__crest.png", size:75 },
      { name:"Atletico Madrid", logo:"/images/logo__atletico-madrid__crest.svg", tall:1, size:68 },
      { name:"Newcastle United", logo:"/images/logo__newcastle-united__crest.png", size:75 },
      { name:"Ajax", logo:"/images/logo__ajax__crest.png", size:75 },
      { name:"Como 1907", logo:"/images/logo__como-1907__crest.png", size:75 },
      { name:"Aston Villa", logo:"/images/logo__aston-villa__crest.png", tall:1, size:68 },
      { name:"AS Roma", logo:"/images/logo__as-roma__crest.png", tall:1, size:68 },
      { name:"Napoli", logo:"/images/logo__napoli__crest.png", size:75 },
      { name:"Everton", logo:"/images/logo__everton__crest.png", size:75 }
    ],
    nations: [
      { name:"Argentina", logo:"/images/nation-logo__argentina__crest.png", tall:1, size:69 },
      { name:"Brazil", logo:"/images/nation-logo__brazil__crest.png", tall:1, size:68 },
      { name:"Portugal", logo:"/images/nation-logo__portugal__crest.png", tall:1, size:68 },
      { name:"France", logo:"/images/nation-logo__france__crest.png", tall:1, size:70 },
      { name:"England", logo:"/images/nation-logo__england__crest.png", tall:1, size:69 },
      { name:"Spain", logo:"/images/nation-logo__spain__crest.png", tall:1, size:70 },
      { name:"Germany", logo:"/images/nation-logo__germany__crest.png", tall:1, size:67 },
      { name:"Netherlands", logo:"/images/nation-logo__netherlands__crest.png", tall:1, size:68 },
      { name:"Belgium", logo:"/images/nation-logo__belgium__crest.png", tall:1, size:70 },
      { name:"Croatia", logo:"/images/nation-logo__croatia__crest.png", tall:1, size:67 },
      { name:"Uruguay", logo:"/images/nation-logo__uruguay__crest.png", tall:1, size:69 },
      { name:"Morocco", logo:"/images/nation-logo__morocco__crest.png", tall:1, size:68 },
      { name:"Japan", logo:"/images/nation-logo__japan__crest.png", tall:1, size:68 },
      { name:"South Korea", logo:"/images/nation-logo__south-korea__crest.png", tall:1, size:70 },
      { name:"USA", logo:"/images/nation-logo__usa__crest.png", tall:1, size:68 },
      { name:"Mexico", logo:"/images/nation-logo__mexico__crest.png", tall:1, size:68 },
      { name:"India", logo:"/images/nation-logo__india__crest.png", tall:1, size:68 }
    ]
      };

      const avvToast = document.getElementById('avvToast');
      let avvToastTimer = null;
      function showFavToast(msg) {
        if (!avvToast) return;
        avvToast.textContent = msg;
        avvToast.classList.add('show');
        clearTimeout(avvToastTimer);
        avvToastTimer = setTimeout(() => avvToast.classList.remove('show'), 2600);
      }

      const BADGE_ALIASES = { 'Man Utd': 'Manchester United', 'Man City': 'Manchester City', 'Bayern': 'Bayern Munich', 'Inter': 'Inter Milan', 'Atletico': 'Atletico Madrid', 'Spurs': 'Tottenham' };
      function findTeamOnRail(badgeName) {
        const target = (BADGE_ALIASES[badgeName] || badgeName).toLowerCase();
        for (let r = 0; r < RACKS.length; r++) {
          const teams = RACKS[r].teams || [];
          for (let t = 0; t < teams.length; t++) {
            if (teams[t].name.toLowerCase() === target) {
              return { rackIdx: r, teamIdx: t, teamName: teams[t].name };
            }
          }
        }
        return null;
      }

      const badgeRow = document.getElementById('badgeRow');
      const tabClubs = document.getElementById('tabClubs');
      const tabNations = document.getElementById('tabNations');

      function renderBadges(setName) {
        if (!badgeRow) return;
        badgeRow.innerHTML = '';
        badgeRow.setAttribute('aria-label', setName === 'clubs' ? 'Football clubs' : 'National teams');
        const track = document.createElement('div');
        track.className = 'badge-track';
        badgeSets[setName].forEach((b) => {
          const match = findTeamOnRail(b.name);
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'badge-item' + (match ? ' in-rail' : '');
          item.setAttribute('aria-label', match ? 'View ' + b.name + ' on the rail' : b.name + ' kits coming soon');
          item.title = match ? 'Jump to ' + match.teamName + ' on the rail' : b.name + ' — dropping soon';

          const circle = document.createElement('span');
          circle.className = 'badge-circle';
          if (b.logo) {
            const img = document.createElement('img');
            img.className = 'badge-logo';
            if (b.size) img.style.height = b.size + '%';
            if (b.dy) img.style.transform = 'translateY(' + b.dy + '%)';
            img.loading = 'lazy'; img.decoding = 'async'; img.src = b.logo;
            img.alt = b.name + ' crest';
            img.loading = 'lazy';
            circle.appendChild(img);
          }

          const label = document.createElement('span');
          label.className = 'badge-label';
          label.textContent = b.name;

          item.appendChild(circle);
          item.appendChild(label);
          item.addEventListener('click', () => {
            if (match) {
              document.getElementById('heroStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
              selectRack(match.rackIdx);
              selectTeam(match.teamIdx);
              showFavToast('Showing ' + match.teamName + ' on the rail');
            } else {
              showFavToast(b.name + ' kits dropping soon — ask on WhatsApp');
            }
          });
          track.appendChild(item);
        });
        badgeRow.appendChild(track);
        badgeRow.scrollLeft = 0;
      }

      if (badgeRow && tabClubs && tabNations) {
        renderBadges('clubs');
        let activeBadgeSet = 'clubs';
        function switchBadgeSet(setName) {
          if (setName === activeBadgeSet) return;
          activeBadgeSet = setName;
          tabClubs.setAttribute('aria-selected', setName === 'clubs' ? 'true' : 'false');
          tabNations.setAttribute('aria-selected', setName === 'nations' ? 'true' : 'false');
          badgeRow.classList.add('fading');
          setTimeout(() => {
            renderBadges(setName);
            badgeRow.classList.remove('fading');
          }, 180);
        }
        tabClubs.addEventListener('click', () => switchBadgeSet('clubs'));
        tabNations.addEventListener('click', () => switchBadgeSet('nations'));
      }


      // Editorial Showcase Carousels (Exact-Match UI with Real Club Crest Placeholders)

      // =======================================================================
      // MOBILE-ONLY EDITORIAL BUYING PAGE CONTROLLER
      // =======================================================================
      const mobileBuyPage = document.getElementById('mobileBuyPage');
      const mbpHero = document.getElementById('mbpHero');
      const mbpHeroWord = document.getElementById('mbpHeroWord');
      const mbpCanvasSlot = document.getElementById('mbpCanvasSlot');
      const mbpPhotoLayer = document.getElementById('mbpPhotoLayer');
      const mbpPhotoImg = document.getElementById('mbpPhotoImg');
      const mbpBackBtn = document.getElementById('mbpBackBtn');
      const mbpZoomBtn = document.getElementById('mbpZoomBtn');
      const mbpPrevBtn = document.getElementById('mbpPrevBtn');
      const mbpNextBtn = document.getElementById('mbpNextBtn');
      const mbpDotsPill = document.getElementById('mbpDotsPill');
      const mbpRotateHint = document.getElementById('mbpRotateHint');
      const mbpTitle = document.getElementById('mbpTitle');
      const mbpPrice = document.getElementById('mbpPrice');
      const mbpKitSection = document.getElementById('mbpKitSection');
      const mbpKitLabel = document.getElementById('mbpKitLabel');
      const mbpKitRow = document.getElementById('mbpKitRow');
      const mbpVersionRow = document.getElementById('mbpVersionRow');
      const mbpSizeLabel = document.getElementById('mbpSizeLabel');
      const mbpSizeGrid = document.getElementById('mbpSizeGrid');
      const mbpSizeChartBtn = document.getElementById('mbpSizeChartBtn');
      const mbpCustomToggle = document.getElementById('mbpCustomToggle');
      const mbpCustomBox = document.getElementById('mbpCustomBox');
      const mbpCustomName = document.getElementById('mbpCustomName');
      const mbpCustomNum = document.getElementById('mbpCustomNum');
      const mbpBadgesRow = document.getElementById('mbpBadgesRow');
      const mbpQtyMinus = document.getElementById('mbpQtyMinus');
      const mbpQtyPlus = document.getElementById('mbpQtyPlus');
      const mbpQtyVal = document.getElementById('mbpQtyVal');
      const mbpCtaStack = document.getElementById('mbpCtaStack');
      const mbpAddCartBtn = document.getElementById('mbpAddCartBtn');
      const mbpBuyNowBtn = document.getElementById('mbpBuyNowBtn');
      const mbpStickyBar = document.getElementById('mbpStickyBar');
      const mbpStickyCartBtn = document.getElementById('mbpStickyCartBtn');
      const mbpDescBody = document.getElementById('mbpDescBody');
      const mbpShareBtn = document.getElementById('mbpShareBtn');
      const mbpRelatedGrid = document.getElementById('mbpRelatedGrid');
      const sizeChartModal = document.getElementById('sizeChartModal');
      const sizeChartClose = document.getElementById('sizeChartClose');

      let mbpQty = 1;
      let mbpSlides = [];
      let mbpSlideIdx = 0;

      function formatRsDecimal(num) {
        return 'Rs. ' + Number(num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }

      function buildMbpSlides() {
        const is2D = Boolean(state.active2DProduct);
        const team = getActiveDetailTeam();
        const slides = [];
        if (is2D) {
          const cuts = state.active2DProduct.stageCutouts || [];
          const imgs = getDetailPhotos();
          imgs.forEach((srcUrl, i) => {
            slides.push({ type: 'photo', src: cuts[i] || srcUrl, lightboxSrc: srcUrl, cutout: Boolean(cuts[i]) });
          });
        } else {
          const extras = (team && team.textureKey && EXTRA_PREVIEWS[team.textureKey]) || [];
          extras.forEach(srcUrl => {
            slides.push({ type: 'photo', src: srcUrl, lightboxSrc: srcUrl, cutout: false });
          });
          slides.push({ type: '3d' });
        }
        return slides;
      }

      function renderMbpSlide(idx) {
        if (!mbpSlides.length) return;
        if (typeof resetMbpZoom === 'function') resetMbpZoom(false);
        mbpSlideIdx = ((idx % mbpSlides.length) + mbpSlides.length) % mbpSlides.length;
        const slide = mbpSlides[mbpSlideIdx];
        if (slide.type === '3d') {
          if (mbpPhotoLayer) mbpPhotoLayer.classList.remove('active', 'cutout');
          if (mbpCanvasSlot) mbpCanvasSlot.style.visibility = 'visible';
        } else {
          if (mbpPhotoImg) mbpPhotoImg.src = slide.src;
          if (mbpPhotoLayer) {
            mbpPhotoLayer.classList.add('active');
            mbpPhotoLayer.classList.toggle('cutout', Boolean(slide.cutout));
          }
          if (mbpCanvasSlot) mbpCanvasSlot.style.visibility = 'hidden';
        }
        const hasMultiSlides = mbpSlides.length > 1;
        const on3DSlide = slide.type === '3d';
        if (mbpPrevBtn) mbpPrevBtn.style.display = (hasMultiSlides && on3DSlide) ? 'inline-flex' : 'none';
        if (mbpNextBtn) mbpNextBtn.style.display = 'none';

        if (mbpDotsPill && mbpRotateHint) {
          if (hasMultiSlides) {
            mbpDotsPill.style.display = 'inline-flex';
            mbpRotateHint.style.display = 'none';
            mbpDotsPill.innerHTML = '';
            mbpSlides.forEach((sl, i) => {
              const dot = document.createElement('button');
              dot.type = 'button';
              dot.className = (sl.type === '3d' ? 'mbp-dot mbp-dot-3d' : 'mbp-dot') + (i === mbpSlideIdx ? ' active' : '');
              if (sl.type === '3d') dot.textContent = '3D';
              dot.setAttribute('aria-label', sl.type === '3d' ? '3D view' : `Photo ${i + 1}`);
              dot.addEventListener('click', () => renderMbpSlide(i));
              mbpDotsPill.appendChild(dot);
            });
          } else {
            mbpDotsPill.style.display = 'none';
            mbpRotateHint.style.display = slide.type === '3d' ? 'block' : 'none';
          }
        }
      }

      function renderMbpRelated() {
        if (!mbpRelatedGrid) return;
        const curName = getActiveDetailTeam().name;
        const picks = [
          {
            title: 'Barcelona Home 25/26',
            price: 899,
            rackId: 'la-liga',
            teamName: 'Barcelona',
            img: (EXTRA_PREVIEWS.barcelona && EXTRA_PREVIEWS.barcelona[0]) || ''
          },
          {
            title: 'Barcelona Third 25/26',
            price: 899,
            is2DOnly: true,
            name: 'Barcelona Third',
            word: 'BARCELONA',
            wordColor: '#1E8A94',
            bg: 'radial-gradient(circle at 50% 44%, #102B48 0%, #071222 100%)',
            rackName: 'La Liga',
            kitLabel: 'Third 25/26',
            color: '#63CDD1',
            img: (EXTRA_PREVIEWS.barcelona_mint && EXTRA_PREVIEWS.barcelona_mint[0]) || '',
            imgFront: (EXTRA_PREVIEWS.barcelona_mint && EXTRA_PREVIEWS.barcelona_mint[0]) || '',
            imgBack: (EXTRA_PREVIEWS.barcelona_mint && EXTRA_PREVIEWS.barcelona_mint[1]) || '',
            stageCutouts: EXTRA_PREVIEWS.barcelona_mint_cutout || []
          },
          {
            title: 'Real Madrid 26/27 Home',
            price: 899,
            rackId: 'la-liga',
            teamName: 'Real Madrid 26/27 Home',
            img: (EXTRA_PREVIEWS.real_madrid_home && EXTRA_PREVIEWS.real_madrid_home[0]) || ''
          },
          {
            title: 'France Home 24/25',
            price: 899,
            rackId: 'national-teams',
            teamName: 'France',
            img: (EXTRA_PREVIEWS.france && EXTRA_PREVIEWS.france[0]) || ''
          },
          {
            title: 'Arsenal 26/27 Home',
            price: 899,
            rackId: 'premier-league',
            teamName: 'Arsenal',
            img: (EXTRA_PREVIEWS.arsenal && EXTRA_PREVIEWS.arsenal[0]) || ''
          }
        ].filter(p => (p.teamName || p.name) !== curName).slice(0, 4);

        mbpRelatedGrid.innerHTML = '';
        picks.forEach(item => {
          const card = document.createElement('div');
          card.className = 'mbp-rel-card';
          const badgeMatch = (typeof badgeSets !== 'undefined')
            ? [...(badgeSets.clubs || []), ...(badgeSets.nations || [])].find(b => b.name === item.crestKey)
            : null;
          const mediaHtml = item.img
            ? `<img src="${item.img}" alt="${item.title}" />`
            : (badgeMatch && badgeMatch.logo
              ? `<img class="mbp-rel-crest" src="${badgeMatch.logo}" alt="${item.title}" />`
              : `<span style="color:#FFF;font-weight:800;font-size:16px;">${item.title.slice(0, 3).toUpperCase()}</span>`);
          card.innerHTML = `
            <div class="mbp-rel-media">
              ${mediaHtml}
              <button type="button" class="mbp-rel-quick" aria-label="Quick add ${item.title}">
                <svg viewBox="0 0 24 24"><path d="M6 8h12l1.2 12.5H4.8L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
              </button>
            </div>
            <div class="mbp-rel-name">${item.title}</div>
            <div class="mbp-rel-price">${formatRsDecimal(item.price)}</div>
          `;
          card.querySelector('.mbp-rel-quick').addEventListener('click', (e) => {
            e.stopPropagation();
            const existing = state.bag.find(it => it.team === (item.teamName || item.name) && it.size === 'M' && it.verLabel === 'Fan Version' && !it.printLabel && !it.badgesKey);
            if (existing) {
              existing.qty = (existing.qty || 1) + 1;
            } else {
              state.bag.push({
                id: Date.now() + Math.random(),
                team: item.teamName || item.name,
                kit: `${item.kitLabel || 'Home 25/26'} · Fan Version`,
                kitLabel: item.kitLabel || 'Home 25/26',
                verLabel: 'Fan Version',
                size: 'M',
                printLabel: '',
                badges: [],
                badgesKey: '',
                price: item.price,
                qty: 1,
                color: item.color || '#111827',
                thumbUrl: item.img || ''
              });
            }
            bagCountBadge.textContent = String(state.bag.reduce((sum, it) => sum + (it.qty || 1), 0));
            showToast(`Added ${item.title} (M) to bag`);
          });
          card.addEventListener('click', () => {
            if (item.is2DOnly) {
              openDetail2D(item);
            } else {
              let rIdx = RACKS.findIndex(r => r.id === item.rackId);
              let tIdx = rIdx >= 0 ? RACKS[rIdx].teams.findIndex(t => t.name === item.teamName || t.name.startsWith(item.teamName)) : -1;
              if (rIdx < 0 || tIdx < 0) {
                for (let ri = 0; ri < RACKS.length; ri++) {
                  const ti = RACKS[ri].teams.findIndex(t => t.name === item.teamName || t.name.startsWith(item.teamName));
                  if (ti >= 0) { rIdx = ri; tIdx = ti; break; }
                }
              }
              if (rIdx >= 0 && tIdx >= 0) {
                state.active2DProduct = null;
                state.rackIndex = rIdx;
                state.teamIndex = tIdx;
                state.selectedKitIndex = 0;
                state.detailRotY = 0;
                renderRackTabs();
                renderSwatches();
                applyRackColors();
                applyTheme();
                openDetail();
                computeTargets(true);
              }
            }
            if (mobileBuyPage) mobileBuyPage.scrollTo({ top: 0, behavior: 'smooth' });
          });
          mbpRelatedGrid.appendChild(card);
        });
      }

      function renderMobileBuyView() {
        if (!mobileBuyPage) return;
        const team = getActiveDetailTeam();
        const kit = team.kits[state.selectedKitIndex] || team.kits[0];
        if (!state.selectedSize) state.selectedSize = 'S';
        const unitPrice = getDetailPrice(kit);

        if (mbpHero) {
          mbpHero.style.background = (state.active2DProduct && state.active2DProduct.bg)
            || (team.bg && team.bg.startsWith('linear-gradient') ? team.bg : `radial-gradient(circle at 50% 42%, ${team.bgSolid || team.bg || '#1C2D42'} 0%, #09111D 100%)`);
        }
        if (mbpHeroWord) {
          mbpHeroWord.textContent = team.word || team.name;
          mbpHeroWord.style.color = team.wordColor || '#FFFFFF';
        }
        if (mbpTitle) mbpTitle.textContent = `${team.name} ${kit.label}`;
        if (mbpPrice) mbpPrice.textContent = formatRsDecimal(unitPrice);
        if (mbpDescBody) {
          mbpDescBody.textContent = `${team.name} ${kit.label} kit engineered with breathable matchday polyester, crisp club detailing, and tailored comfort for Indian weather.`;
        }

        // Kits
        if (mbpKitSection && mbpKitRow) {
          mbpKitSection.style.display = team.kits.length > 1 ? 'block' : 'none';
          if (mbpKitLabel) mbpKitLabel.textContent = kit.label.split(' ')[0];
          mbpKitRow.innerHTML = '';
          team.kits.forEach((k, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mbp-kit-btn' + (idx === state.selectedKitIndex ? ' selected' : '');
            btn.innerHTML = `<span class="kit-swatch-dot" style="background:${k.color};"></span><span>${k.label.split(' ')[0]}</span>`;
            btn.addEventListener('click', () => {
              state.selectedKitIndex = idx;
              applyRackColors();
              renderDetailPanel();
            });
            mbpKitRow.appendChild(btn);
          });
        }

        // Versions
        if (mbpVersionRow) {
          mbpVersionRow.innerHTML = '';
          VERSION_PRICES.forEach(v => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mbp-ver-btn' + (state.selectedVersion === v.id ? ' selected' : '');
            btn.innerHTML = `<span>${v.label}</span><span>${formatINR(v.price)}</span>`;
            btn.addEventListener('click', () => {
              state.selectedVersion = v.id;
              renderDetailPanel();
            });
            mbpVersionRow.appendChild(btn);
          });
        }

        // Sizes (strictly S..2XL)
        if (mbpSizeLabel) mbpSizeLabel.textContent = state.selectedSize || 'S';
        if (mbpSizeGrid) {
          mbpSizeGrid.innerHTML = '';
          SIZES.forEach(sz => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mbp-size-btn' + (sz === state.selectedSize ? ' selected' : '');
            btn.textContent = sz;
            btn.addEventListener('click', () => {
              state.selectedSize = sz;
              renderDetailPanel();
            });
            mbpSizeGrid.appendChild(btn);
          });
        }

        // Customization sync
        if (mbpCustomToggle && mbpCustomBox) {
          mbpCustomToggle.classList.toggle('active', state.customPrintEnabled);
          mbpCustomBox.classList.toggle('open', state.customPrintEnabled);
          if (mbpCustomName && mbpCustomName.value !== state.customName) mbpCustomName.value = state.customName;
          if (mbpCustomNum && mbpCustomNum.value !== state.customNumber) mbpCustomNum.value = state.customNumber;
        }
        if (mbpBadgesRow) {
          const rackName = (state.active2DProduct && state.active2DProduct.rackName) || getRack().name;
          const badgeOptions = RACK_BADGES[rackName] || ['League Patch', 'Cup Patch'];
          mbpBadgesRow.innerHTML = '';
          badgeOptions.forEach(bName => {
            const isSel = state.selectedBadges.includes(bName);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mbp-badge-btn' + (isSel ? ' selected' : '');
            btn.innerHTML = `<span>${isSel ? '✓ ' : '+ '}${bName}</span><span style="opacity:0.75;">+₹${BADGE_EXTRA_PRICE}</span>`;
            btn.addEventListener('click', () => {
              if (state.selectedBadges.includes(bName)) {
                state.selectedBadges = state.selectedBadges.filter(x => x !== bName);
              } else {
                state.selectedBadges.push(bName);
              }
              renderDetailPanel();
            });
            mbpBadgesRow.appendChild(btn);
          });
        }

        if (mbpQtyVal) mbpQtyVal.textContent = String(mbpQty);
      }

      function addCurrentMobileSelectionToBag(openCheckoutAfter = false) {
        if (!state.selectedSize) state.selectedSize = 'S';
        if (state.customPrintEnabled && !state.customName.trim() && !state.customNumber.trim()) {
          if (mbpCustomName) mbpCustomName.focus();
          showToast('Enter custom name or number');
          return false;
        }
        const team = getActiveDetailTeam();
        const kit = team.kits[state.selectedKitIndex] || team.kits[0];
        const finalPrice = getDetailPrice(kit);
        const verLabel = (VERSION_PRICES.find(v => v.id === state.selectedVersion) || VERSION_PRICES[0]).verLabel;
        const printLabel = state.customPrintEnabled
          ? [state.customName.trim(), state.customNumber.trim() ? '#' + state.customNumber.trim() : ''].filter(Boolean).join(' ')
          : '';
        const badgesList = [...state.selectedBadges];
        const badgesKey = badgesList.slice().sort().join('|');
        const existingItem = state.bag.find(
          it => it.team === team.name
            && it.kitLabel === kit.label
            && it.verLabel === verLabel
            && it.size === state.selectedSize
            && (it.printLabel || '') === printLabel
            && (it.badgesKey || '') === badgesKey
        );
        if (existingItem) {
          existingItem.qty = (existingItem.qty || 1) + mbpQty;
        } else {
          state.bag.push({
            id: Date.now() + Math.random(),
            team: team.name,
            kit: `${kit.label} · ${verLabel}`,
            kitLabel: kit.label,
            verLabel: verLabel,
            size: state.selectedSize,
            printLabel: printLabel,
            badges: badgesList,
            badgesKey: badgesKey,
            price: finalPrice,
            qty: mbpQty,
            color: kit.color,
            textureKey: team.textureKey || '',
            thumbUrl: team.thumbUrl || ''
          });
        }
        bagCountBadge.textContent = String(state.bag.reduce((sum, it) => sum + (it.qty || 1), 0));
        if (openCheckoutAfter) {
          saveBagToStorage(); renderBagModal();
          setCheckoutView('checkout');
          bagModal.classList.add('open');
          pushOverlayHistory('bag');
        } else {
          showToast(`Added ${mbpQty} × ${team.name} (${state.selectedSize}) to cart`);
        }
        return true;
      }

      let mbpCloseTimer = null;
      let mbpOpenToken = 0;

      function restoreCanvasToRail() {
        if (canvasEl && canvasEl.parentElement !== railScene) {
          const refNode = document.getElementById('brassRailWrap');
          if (refNode && refNode.nextSibling) {
            railScene.insertBefore(canvasEl, refNode.nextSibling);
          } else {
            railScene.appendChild(canvasEl);
          }
        }
        requestAnimationFrame(() => {
          resizeThree();
          computeTargets(false);
        });
      }

      function openMobileBuyViewIfNeeded() {
        if (!isPortraitMobileLayout(window.innerWidth, window.innerHeight)) return;
        if (mbpCloseTimer) {
          clearTimeout(mbpCloseTimer);
          mbpCloseTimer = null;
        }
        const token = ++mbpOpenToken;
        mbpQty = 1;
        if (!state.selectedSize) state.selectedSize = 'S';
        if (mbpStickyBar) mbpStickyBar.classList.remove('visible');
        if (mobileBuyPage) mobileBuyPage.scrollTop = 0;

        mbpSlides = buildMbpSlides();
        const needs3DCanvas = mbpSlides.some(sl => sl.type === '3d');
        if (needs3DCanvas && canvasEl && mbpCanvasSlot && canvasEl.parentElement !== mbpCanvasSlot) {
          mbpCanvasSlot.appendChild(canvasEl);
        }
        renderMbpSlide(0);
        renderMobileBuyView();
        renderMbpRelated();

        const revealBuyPage = () => {
          if (token !== mbpOpenToken) return;
          if (needs3DCanvas) {
            resizeThree();
            computeTargets(true);
          }
          requestAnimationFrame(() => {
            if (token !== mbpOpenToken) return;
            document.body.classList.add('mob-buy-open');
            if (needs3DCanvas) {
              requestAnimationFrame(() => {
                resizeThree();
                computeTargets(true);
              });
            }
          });
        };

        // Pre-decode first real photo (capped at 90ms) so it paints immediately with zero blank flash
        const firstSlide = mbpSlides[0];
        if (firstSlide && firstSlide.type === 'photo' && mbpPhotoImg && typeof mbpPhotoImg.decode === 'function') {
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            revealBuyPage();
          };
          const cap = setTimeout(done, 90);
          mbpPhotoImg.decode().then(() => { clearTimeout(cap); done(); }).catch(() => { clearTimeout(cap); done(); });
        } else {
          revealBuyPage();
        }
      }

      function closeMobileBuyView() {
        mbpOpenToken++;
        if (!document.body.classList.contains('mob-buy-open')) return;
        const showing3D = mbpPhotoLayer && !mbpPhotoLayer.classList.contains('active');
        document.body.classList.remove('mob-buy-open');
        if (mbpStickyBar) mbpStickyBar.classList.remove('visible');
        if (mbpCloseTimer) {
          clearTimeout(mbpCloseTimer);
          mbpCloseTimer = null;
        }
        if (showing3D) {
          mbpCloseTimer = setTimeout(() => {
            mbpCloseTimer = null;
            if (!document.body.classList.contains('mob-buy-open')) restoreCanvasToRail();
          }, 290);
        } else {
          restoreCanvasToRail();
        }
      }

      // Wire mobile buying page interactions
      mbpBackBtn?.addEventListener('click', () => closeDetail());
      // Two-finger pinch-to-zoom + pan while zoomed + clean instant swipe at 1x
      let mbpZoomScale = 1;
      let mbpZoomTx = 0;
      let mbpZoomTy = 0;
      let mbpPinchActive = false;
      let mbpWasPinching = false;
      let mbpPinchStartDist = 0;
      let mbpPinchStartScale = 1;
      let mbpPinchStartMidX = 0;
      let mbpPinchStartMidY = 0;
      let mbpPinchStartTx = 0;
      let mbpPinchStartTy = 0;
      let mbpPanActive = false;
      let mbpPanStartX = 0;
      let mbpPanStartY = 0;
      let mbpPanStartTx = 0;
      let mbpPanStartTy = 0;
      let mbpSwipeStartX = 0;
      let mbpSwipeStartY = 0;

      function applyMbpZoomTransform(animate = false) {
        if (!mbpPhotoImg || !mbpPhotoLayer) return;
        mbpZoomScale = Math.max(1, Math.min(3.5, mbpZoomScale));
        const w = mbpPhotoLayer.clientWidth || 1;
        const h = mbpPhotoLayer.clientHeight || 1;
        const maxTx = Math.max(0, (w * (mbpZoomScale - 1)) / 2);
        const maxTy = Math.max(0, (h * (mbpZoomScale - 1)) / 2);
        mbpZoomTx = Math.max(-maxTx, Math.min(maxTx, mbpZoomTx));
        mbpZoomTy = Math.max(-maxTy, Math.min(maxTy, mbpZoomTy));
        mbpPhotoImg.style.transition = animate ? 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
        if (mbpZoomScale > 1.01) {
          mbpPhotoImg.style.transform = `translate3d(${mbpZoomTx.toFixed(1)}px, ${mbpZoomTy.toFixed(1)}px, 0) scale(${mbpZoomScale.toFixed(3)})`;
          mbpPhotoLayer.classList.add('zoomed');
        } else {
          mbpZoomScale = 1;
          mbpZoomTx = 0;
          mbpZoomTy = 0;
          mbpPhotoImg.style.transform = '';
          mbpPhotoLayer.classList.remove('zoomed');
        }
      }

      function resetMbpZoom(animate = false) {
        mbpZoomScale = 1;
        mbpZoomTx = 0;
        mbpZoomTy = 0;
        mbpPinchActive = false;
        mbpPanActive = false;
        applyMbpZoomTransform(animate);
      }

      mbpPhotoLayer?.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches.length) return;
        if (e.touches.length === 2) {
          e.preventDefault();
          const t0 = e.touches[0];
          const t1 = e.touches[1];
          const rect = mbpPhotoLayer.getBoundingClientRect();
          mbpPinchActive = true;
          mbpWasPinching = true;
          mbpPanActive = false;
          mbpPinchStartDist = Math.max(1, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
          mbpPinchStartScale = mbpZoomScale;
          mbpPinchStartMidX = (t0.clientX + t1.clientX) * 0.5 - (rect.left + rect.width * 0.5);
          mbpPinchStartMidY = (t0.clientY + t1.clientY) * 0.5 - (rect.top + rect.height * 0.5);
          mbpPinchStartTx = mbpZoomTx;
          mbpPinchStartTy = mbpZoomTy;
        } else if (e.touches.length === 1) {
          const t0 = e.touches[0];
          if (mbpZoomScale > 1.02) {
            mbpPanActive = true;
            mbpPanStartX = t0.clientX;
            mbpPanStartY = t0.clientY;
            mbpPanStartTx = mbpZoomTx;
            mbpPanStartTy = mbpZoomTy;
          } else {
            mbpWasPinching = false;
            mbpSwipeStartX = t0.clientX;
            mbpSwipeStartY = t0.clientY;
          }
        }
      }, { passive: false });

      mbpPhotoLayer?.addEventListener('touchmove', (e) => {
        if (!e.touches || !e.touches.length) return;
        if (e.touches.length === 2 && mbpPinchActive) {
          e.preventDefault();
          const t0 = e.touches[0];
          const t1 = e.touches[1];
          const rect = mbpPhotoLayer.getBoundingClientRect();
          const dist = Math.max(1, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
          const midX = (t0.clientX + t1.clientX) * 0.5 - (rect.left + rect.width * 0.5);
          const midY = (t0.clientY + t1.clientY) * 0.5 - (rect.top + rect.height * 0.5);
          const nextScale = Math.max(1, Math.min(3.5, mbpPinchStartScale * (dist / mbpPinchStartDist)));
          const ratio = nextScale / Math.max(1, mbpPinchStartScale);
          mbpZoomScale = nextScale;
          mbpZoomTx = midX - (mbpPinchStartMidX - mbpPinchStartTx) * ratio;
          mbpZoomTy = midY - (mbpPinchStartMidY - mbpPinchStartTy) * ratio;
          applyMbpZoomTransform(false);
        } else if (e.touches.length === 1 && mbpPanActive && mbpZoomScale > 1.02) {
          e.preventDefault();
          const t0 = e.touches[0];
          mbpZoomTx = mbpPanStartTx + (t0.clientX - mbpPanStartX);
          mbpZoomTy = mbpPanStartTy + (t0.clientY - mbpPanStartY);
          applyMbpZoomTransform(false);
        }
      }, { passive: false });

      mbpPhotoLayer?.addEventListener('touchend', (e) => {
        if (e.touches && e.touches.length === 1 && mbpPinchActive) {
          mbpPinchActive = false;
          if (mbpZoomScale > 1.02) {
            mbpPanActive = true;
            mbpPanStartX = e.touches[0].clientX;
            mbpPanStartY = e.touches[0].clientY;
            mbpPanStartTx = mbpZoomTx;
            mbpPanStartTy = mbpZoomTy;
          }
          return;
        }
        if (!e.touches || e.touches.length === 0) {
          mbpPinchActive = false;
          mbpPanActive = false;
          if (mbpZoomScale <= 1.05) {
            const wasPinch = mbpWasPinching;
            resetMbpZoom(true);
            if (!wasPinch && mbpSlides.length >= 2 && e.changedTouches && e.changedTouches[0]) {
              const dx = e.changedTouches[0].clientX - mbpSwipeStartX;
              const dy = e.changedTouches[0].clientY - mbpSwipeStartY;
              if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.15) {
                const next = dx < 0 ? mbpSlideIdx + 1 : mbpSlideIdx - 1;
                if (next >= 0 && next < mbpSlides.length) {
                  renderMbpSlide(next);
                }
              }
            }
          }
          mbpWasPinching = false;
        }
      }, { passive: true });

      mbpPhotoLayer?.addEventListener('touchcancel', () => {
        mbpPinchActive = false;
        mbpPanActive = false;
        if (mbpZoomScale <= 1.05) resetMbpZoom(true);
        mbpWasPinching = false;
      }, { passive: true });

      // Back arrow shown only on the final 3D slide so user can return to photos without fighting 3D drag
      mbpPrevBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (mbpSlides.length > 1 && mbpSlideIdx > 0) renderMbpSlide(mbpSlideIdx - 1);
      });
      mbpNextBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (mbpSlides.length > 1 && mbpSlideIdx < mbpSlides.length - 1) renderMbpSlide(mbpSlideIdx + 1);
      });

      mbpCustomToggle?.addEventListener('click', () => {
        state.customPrintEnabled = !state.customPrintEnabled;
        renderDetailPanel();
      });
      mbpCustomName?.addEventListener('input', (e) => {
        state.customName = e.target.value.toUpperCase().replace(/[^A-Z0-9 .'-]/g, '').slice(0, 14);
        e.target.value = state.customName;
        if (customNameInput) customNameInput.value = state.customName;
      });
      mbpCustomNum?.addEventListener('input', (e) => {
        state.customNumber = e.target.value.replace(/[^0-9]/g, '').slice(0, 2);
        e.target.value = state.customNumber;
        if (customNumberInput) customNumberInput.value = state.customNumber;
      });

      mbpQtyMinus?.addEventListener('click', () => {
        mbpQty = Math.max(1, mbpQty - 1);
        if (mbpQtyVal) mbpQtyVal.textContent = String(mbpQty);
      });
      mbpQtyPlus?.addEventListener('click', () => {
        mbpQty = Math.min(10, mbpQty + 1);
        if (mbpQtyVal) mbpQtyVal.textContent = String(mbpQty);
      });

      mbpAddCartBtn?.addEventListener('click', () => addCurrentMobileSelectionToBag(false));
      mbpStickyCartBtn?.addEventListener('click', () => addCurrentMobileSelectionToBag(false));
      mbpBuyNowBtn?.addEventListener('click', () => addCurrentMobileSelectionToBag(true));

      document.querySelectorAll('#mobileBuyPage .mbp-acc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          btn.closest('.mbp-acc-item')?.classList.toggle('open');
        });
      });

      mbpShareBtn?.addEventListener('click', () => {
        const team = getActiveDetailTeam();
        const shareText = `Check out the ${team.name} 25/26 jersey at PEREIRA JERSEYS!`;
        if (navigator.share) {
          navigator.share({ title: team.name, text: shareText, url: window.location.href }).catch(() => {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).catch(() => {});
          showToast('Product link copied!');
        } else {
          showToast('Share ready!');
        }
      });

      mbpSizeChartBtn?.addEventListener('click', () => sizeChartModal?.classList.add('open'));
      sizeChartClose?.addEventListener('click', () => sizeChartModal?.classList.remove('open'));
      sizeChartModal?.addEventListener('click', (e) => {
        if (e.target === sizeChartModal) sizeChartModal.classList.remove('open');
      });

      // Sticky bottom Add-to-cart bar appears after scrolling past main Add to cart button
      mobileBuyPage?.addEventListener('scroll', () => {
        if (!mbpCtaStack || !mbpStickyBar) return;
        const rect = mbpCtaStack.getBoundingClientRect();
        mbpStickyBar.classList.toggle('visible', rect.bottom < 70);
      }, { passive: true });

      (function initDropShowcase() {
        function getClubLogoUrl(clubName) {
          if (typeof badgeSets === 'undefined') return '';
          const all = [...(badgeSets.clubs || []), ...(badgeSets.nations || [])];
          const q = clubName.toLowerCase();
          const hit = all.find(b => b.name.toLowerCase() === q || q.includes(b.name.toLowerCase()) || b.name.toLowerCase().includes(q));
          return hit && hit.logo ? hit.logo : '';
        }

        const BEST_SELLERS = [
          { rackId: 'la-liga', team: 'Real Madrid 26/27 Home', logoKey: 'Real Madrid', title: 'Real Madrid 26/27 Home', price: 899, code: 'RMA', imgFront: EXTRA_PREVIEWS.real_madrid_home[0], imgBack: EXTRA_PREVIEWS.real_madrid_home[1], bgFront: '#111214', bgBack: '#111214' },
          { rackId: 'national-teams', team: 'Argentina', logoKey: 'Argentina', title: 'Argentina FIFA World Cup 2026', price: 899, code: 'ARG', imgFront: EXTRA_PREVIEWS.argentina[0], imgBack: EXTRA_PREVIEWS.argentina[1], bgFront: '#090D18', bgBack: '#090D18' },
          { is2DOnly: true, rackId: 'national-teams', rackName: 'National Teams', team: 'Messi Farewell Edition', kitLabel: 'Farewell Edition', kitColor: '#6CB4E8', logoKey: 'Argentina', title: 'Messi Farewell Edition', price: 899, code: 'ARG', bg: '#1B5A8C', word: 'MESSI', wordColor: '#E8C563', imgFront: EXTRA_PREVIEWS.messi_farewell[0], imgBack: EXTRA_PREVIEWS.messi_farewell[1], bgFront: '#1B5A8C', bgBack: '#1B5A8C' },
          { rackId: 'national-teams', team: 'Portugal', logoKey: 'Portugal', title: 'Portugal Home 2026', price: 899, code: 'POR', imgFront: EXTRA_PREVIEWS.portugal[0], imgBack: EXTRA_PREVIEWS.portugal[1], bgFront: '#5A0810', bgBack: '#5A0810' },
          { is2DOnly: true, rackId: 'national-teams', rackName: 'National Teams', team: 'Portugal Away 2026', kitLabel: 'Away 2026', kitColor: '#56A99C', logoKey: 'Portugal', title: 'Portugal Away 2026', price: 899, code: 'POR', bg: '#5A0810', word: 'PORTUGAL', wordColor: '#56A99C', imgFront: EXTRA_PREVIEWS.portugal_away[0], imgBack: EXTRA_PREVIEWS.portugal_away[1], bgFront: '#5A0810', bgBack: '#5A0810' },
          { rackId: 'la-liga', team: 'Barcelona', logoKey: 'Barcelona', title: 'Barcelona Home 25/26', price: 899, code: 'FCB', imgFront: EXTRA_PREVIEWS.barcelona[0], imgBack: EXTRA_PREVIEWS.barcelona[1], bgFront: '#3C060B', bgBack: '#3C060B' },
          { rackId: 'national-teams', team: 'France', logoKey: 'France', title: 'France Home 2026', price: 899, code: 'FRA', bgFront: 'radial-gradient(circle at 50% 42%, #17347A 0%, #060914 78%)', bgBack: 'radial-gradient(circle at 50% 38%, #24479C 0%, #070C1A 80%)' },
          { rackId: 'indian-cricket', team: 'India Cricket ODI', logoKey: 'India', title: 'India Cricket ODI 25/26', price: 899, code: 'IND', bgFront: 'radial-gradient(circle at 50% 42%, #154B8A 0%, #050D1C 78%)', bgBack: 'radial-gradient(circle at 50% 38%, #1D5EA8 0%, #071224 80%)' }
        ];

        const NEW_ARRIVALS = [
          { rackId: 'la-liga', team: 'Real Madrid 26/27 Home', logoKey: 'Real Madrid', title: 'Real Madrid 26/27 Home', price: 899, code: 'RMA', imgFront: EXTRA_PREVIEWS.real_madrid_home[0], imgBack: EXTRA_PREVIEWS.real_madrid_home[1], bgFront: '#111214', bgBack: '#111214' },
          { rackId: 'la-liga', team: 'Real Madrid 26/27 Away', logoKey: 'Real Madrid', title: 'Real Madrid 26/27 Away', price: 899, code: 'RMA', imgFront: EXTRA_PREVIEWS.real_madrid_third[0], imgBack: EXTRA_PREVIEWS.real_madrid_third[1], bgFront: '#6E070B', bgBack: '#6E070B' },
          { is2DOnly: true, rackId: 'la-liga', rackName: 'La Liga', team: 'Real Madrid 26/27 Third', kitLabel: 'Third 26/27', kitColor: '#8B1D36', logoKey: 'Real Madrid', title: 'Real Madrid 26/27 Third', price: 899, code: 'RMA', bg: '#2A0710', word: 'MADRID', wordColor: '#E5D3B3', imgFront: EXTRA_PREVIEWS.real_madrid_2627_third[0], imgBack: EXTRA_PREVIEWS.real_madrid_2627_third[1], bgFront: '#2A0710', bgBack: '#2A0710' },
          { rackId: 'serie-a', team: 'Como 1907 26/27 Home', logoKey: 'Como', title: 'Como 1907 26/27 Home', price: 899, code: 'COM', imgFront: EXTRA_PREVIEWS.como[0], imgBack: EXTRA_PREVIEWS.como[1], bgFront: '#090D18', bgBack: '#090D18' },
          { is2DOnly: true, rackId: 'serie-a', rackName: 'Serie A', team: 'Como 1907 26/27 Away', kitLabel: 'Away 26/27', kitColor: '#F4F4F2', logoKey: 'Como', title: 'Como 1907 26/27 Away', price: 899, code: 'COM', bg: '#6E070B', word: 'COMO', wordColor: '#F4F4F2', imgFront: EXTRA_PREVIEWS.como_2627_away[0], imgBack: EXTRA_PREVIEWS.como_2627_away[1], bgFront: '#6E070B', bgBack: '#6E070B' },
          { rackId: 'premier-league', team: 'Manchester United 26/27 Home', logoKey: 'Manchester United', title: 'Manchester United 26/27 Home', price: 899, code: 'MUN', imgFront: EXTRA_PREVIEWS.man_utd[0], imgBack: EXTRA_PREVIEWS.man_utd[1], bgFront: '#2E0509', bgBack: '#2E0509' },
          { is2DOnly: true, rackId: 'premier-league', rackName: 'Premier League', team: 'Manchester United 25/26 Away', kitLabel: 'Away 25/26', kitColor: '#F3EEE4', logoKey: 'Manchester United', title: 'Manchester United 25/26 Away', price: 899, code: 'MUN', bg: '#6E070B', word: 'UNITED', wordColor: '#F3EEE4', imgFront: EXTRA_PREVIEWS.man_utd_2526_away[0], imgBack: EXTRA_PREVIEWS.man_utd_2526_away[1], bgFront: '#6E070B', bgBack: '#6E070B' },
          { is2DOnly: true, rackId: 'premier-league', rackName: 'Premier League', team: 'Manchester United 25/26 Third', kitLabel: 'Third 25/26', kitColor: '#1246B8', logoKey: 'Manchester United', title: 'Manchester United 25/26 Third', price: 899, code: 'MUN', bg: '#090D18', word: 'UNITED', wordColor: '#1246B8', imgFront: EXTRA_PREVIEWS.man_utd_2526_third[0], imgBack: EXTRA_PREVIEWS.man_utd_2526_third[1], bgFront: '#090D18', bgBack: '#090D18' },
          { rackId: 'premier-league', team: 'Manchester City 26/27 Home', logoKey: 'Man City', title: 'Manchester City 26/27 Home', price: 899, code: 'MCI', imgFront: EXTRA_PREVIEWS.man_city[0], imgBack: EXTRA_PREVIEWS.man_city[1], bgFront: '#5A0810', bgBack: '#5A0810' },
          { is2DOnly: true, rackId: 'premier-league', rackName: 'Premier League', team: 'Manchester City 26/27 Away', kitLabel: 'Away 26/27', kitColor: '#D6B97A', logoKey: 'Man City', title: 'Manchester City 26/27 Away', price: 899, code: 'MCI', bg: '#160A0B', word: 'CITY', wordColor: '#D6B97A', imgFront: EXTRA_PREVIEWS.man_city_2627_away[0], imgBack: EXTRA_PREVIEWS.man_city_2627_away[1], bgFront: '#160A0B', bgBack: '#160A0B' },
          { rackId: 'europe', team: 'Bayern Munich 26/27 Home', logoKey: 'Bayern', title: 'Bayern Munich 26/27 Home', price: 899, code: 'FCB', imgFront: EXTRA_PREVIEWS.bayern[0], imgBack: EXTRA_PREVIEWS.bayern[1], bgFront: '#2E0509', bgBack: '#2E0509' },
          { is2DOnly: true, rackId: 'europe', rackName: 'Europe', team: 'Bayern Munich 26/27 Away', kitLabel: 'Away 26/27', kitColor: '#F4F4F2', logoKey: 'Bayern', title: 'Bayern Munich 26/27 Away', price: 899, code: 'FCB', bg: '#090D18', word: 'BAYERN', wordColor: '#F4F4F2', imgFront: EXTRA_PREVIEWS.bayern_2627_away[0], imgBack: EXTRA_PREVIEWS.bayern_2627_away[1], bgFront: '#090D18', bgBack: '#090D18' },
          { rackId: 'national-teams', team: 'Argentina', logoKey: 'Argentina', title: 'Argentina FIFA World Cup 2026', price: 899, code: 'ARG', imgFront: EXTRA_PREVIEWS.argentina[0], imgBack: EXTRA_PREVIEWS.argentina[1], bgFront: '#090D18', bgBack: '#090D18' },
          { is2DOnly: true, rackId: 'national-teams', rackName: 'National Teams', team: 'Argentina Away 2026', kitLabel: 'FIFA World Cup 2026 Away', kitColor: '#1E6CE0', logoKey: 'Argentina', title: 'Argentina Away 2026', price: 899, code: 'ARG', bg: '#0A1A2E', word: 'ARGENTINA', wordColor: '#3B9EFF', imgFront: EXTRA_PREVIEWS.argentina_away_2026[0], imgBack: EXTRA_PREVIEWS.argentina_away_2026[1], bgFront: '#0A1A2E', bgBack: '#0A1A2E' },
          { rackId: 'national-teams', team: 'Brazil', logoKey: 'Brazil', title: 'Brazil 2026 World Cup Home', price: 899, code: 'BRA', imgFront: EXTRA_PREVIEWS.brazil[0], imgBack: EXTRA_PREVIEWS.brazil[1], bgFront: '#0D2618', bgBack: '#0D2618' },
          { is2DOnly: true, rackId: 'national-teams', rackName: 'National Teams', team: 'Brazil 2026 World Cup Away', kitLabel: 'World Cup 2026 Away', kitColor: '#1E4ED8', logoKey: 'Brazil', title: 'Brazil 2026 World Cup Away', price: 899, code: 'BRA', bg: '#0A162B', word: 'BRASIL', wordColor: '#38BDF8', imgFront: EXTRA_PREVIEWS.brazil_away_2026[0], imgBack: EXTRA_PREVIEWS.brazil_away_2026[1], bgFront: '#0A162B', bgBack: '#0A162B' },
          { rackId: 'premier-league', team: 'Arsenal', logoKey: 'Arsenal', title: 'Arsenal 26/27 Home', price: 899, code: 'ARS', imgFront: EXTRA_PREVIEWS.arsenal[0], imgBack: EXTRA_PREVIEWS.arsenal[1], bgFront: '#090D18', bgBack: '#090D18' },
          { is2DOnly: true, rackId: 'premier-league', rackName: 'Premier League', team: 'Arsenal 26/27 Away', kitLabel: 'Away 26/27', kitColor: '#0E1C36', logoKey: 'Arsenal', title: 'Arsenal 26/27 Away', price: 899, code: 'ARS', bg: '#0A1629', word: 'ARSENAL', wordColor: '#F4C430', imgFront: EXTRA_PREVIEWS.arsenal_away_2627[0], imgBack: EXTRA_PREVIEWS.arsenal_away_2627[1], bgFront: '#0A1629', bgBack: '#0A1629' },
          { rackId: 'premier-league', team: 'Liverpool', logoKey: 'Liverpool', title: 'Liverpool FC 26/27 Home', price: 899, code: 'LIV', imgFront: EXTRA_PREVIEWS.liverpool[0], imgBack: EXTRA_PREVIEWS.liverpool[1], bgFront: '#5A0814', bgBack: '#5A0814' },
          { is2DOnly: true, rackId: 'premier-league', rackName: 'Premier League', team: 'Liverpool FC 25/26 Away', kitLabel: 'Away 25/26', kitColor: '#F3EFEA', logoKey: 'Liverpool', title: 'Liverpool FC 25/26 Away', price: 899, code: 'LIV', word: 'LIVERPOOL', wordColor: '#B81D2B', imgFront: EXTRA_PREVIEWS.liverpool_away_2526[0], imgBack: EXTRA_PREVIEWS.liverpool_away_2526[1], bgFront: '#5A0814', bgBack: '#5A0814' },
          { rackId: 'serie-a', team: 'AC Milan', logoKey: 'AC Milan', title: 'AC Milan 26/27 Home', price: 899, code: 'ACM', imgFront: EXTRA_PREVIEWS.ac_milan[0], imgBack: EXTRA_PREVIEWS.ac_milan[1], bgFront: '#12080A', bgBack: '#12080A' },
          { is2DOnly: true, rackId: 'la-liga', rackName: 'La Liga', team: 'Barcelona Third', kitLabel: 'Third 25/26', kitColor: '#22B5BF', logoKey: 'Barcelona', title: 'Barcelona Third 25/26', price: 899, code: 'FCB', bg: '#061B4D', word: 'BARCELONA', wordColor: '#22B5BF', imgFront: EXTRA_PREVIEWS.barcelona_mint[0], imgBack: EXTRA_PREVIEWS.barcelona_mint[1], stageCutouts: EXTRA_PREVIEWS.barcelona_mint_cutout, bgFront: '#061B4D', bgBack: '#061B4D' },
          { rackId: 'la-liga', team: 'Real Madrid Special', logoKey: 'Real Madrid', title: 'Real Madrid Special Edition', price: 899, code: 'RMA', bgFront: 'radial-gradient(circle at 50% 42%, #16336B 0%, #060C1A 78%)', bgBack: 'radial-gradient(circle at 50% 38%, #7D214C 0%, #10080E 80%)' },
          { rackId: 'world-cult', team: 'Inter Miami Away', logoKey: 'Inter Miami', title: 'Inter Miami Away 25/26', price: 899, code: 'MIA', bgFront: 'radial-gradient(circle at 50% 42%, #1B3B5A 0%, #070C12 78%)', bgBack: 'radial-gradient(circle at 50% 38%, #78304D 0%, #0E080B 80%)' },
        ];

        function jumpToShowcaseItem(item) {
          const isMob = isPortraitMobileLayout(window.innerWidth, window.innerHeight);
          if (item.is2DOnly) {
            if (!isMob) window.scrollTo(0, 0);
            openDetail2D(item);
            return;
          }
          let rIdx = RACKS.findIndex(r => r.id === item.rackId);
          if (rIdx < 0) return;
          let tIdx = RACKS[rIdx].teams.findIndex(t => t.name === item.team);
          if (tIdx < 0) {
            // Showcase team may live on another rack (e.g. Bayern Munich
            // 26/27 Home is on la-liga, item says europe): find the actual
            // team instead of opening the rack's first jersey.
            for (let ri = 0; ri < RACKS.length; ri++) {
              const ti = RACKS[ri].teams.findIndex(t => t.name === item.team);
              if (ti >= 0) { rIdx = ri; tIdx = ti; break; }
            }
          }
          selectRack(rIdx, tIdx >= 0 ? tIdx : 0);
          if (!isMob) window.scrollTo(0, 0);
          window.__photosFirst = true;
          openDetail();
          computeTargets(true);
        }

        function jumpToRackItem(item) {
          let rIdx = RACKS.findIndex(r => r.id === item.rackId);
          if (rIdx < 0) return;
          let tIdx = RACKS[rIdx].teams.findIndex(t => t.name === item.team);
          if (tIdx < 0) {
            // Showcase team may live on another rack (e.g. Bayern Munich
            // 26/27 Home is on la-liga, item says europe): find the actual
            // team instead of opening the rack's first jersey.
            for (let ri = 0; ri < RACKS.length; ri++) {
              const ti = RACKS[ri].teams.findIndex(t => t.name === item.team);
              if (ti >= 0) { rIdx = ri; tIdx = ti; break; }
            }
          }
          selectRack(rIdx, tIdx >= 0 ? tIdx : 0);
          window.scrollTo(0, 0);
          window.__photosFirst = true;
          openDetail();
          computeTargets(true);
        }
        const rackItems = [];
        RACKS.forEach(rack => rack.teams.forEach(team => {
          const kit = (team.kits && team.kits[0]) || {};
          const title = kit.label && team.name.toLowerCase().indexOf(kit.label.split(' ')[0].toLowerCase()) > -1
            ? team.name : (team.name + ' ' + (kit.label || '')).trim();
          const prev = EXTRA_PREVIEWS[team.textureKey] || [];
          rackItems.push({ rackId: rack.id, team: team.name, title, price: kit.price || 899, imgFront: prev[0] || '', imgBack: prev[1] || prev[0] || '' });
        }));
        window.__pereiraBuy = { jump: jumpToShowcaseItem, jumpRack: jumpToRackItem, rackItems, items: [...BEST_SELLERS, ...NEW_ARRIVALS], open2D: openDetail2D, close: () => closeDetail(true), isOpen: () => state.detailOpen };

        function updateArrowVisibility(trackId) {
          const track = document.getElementById(trackId);
          if (!track) return;
          const prevBtn = document.querySelector(`[data-drop-prev="${trackId}"]`);
          const nextBtn = document.querySelector(`[data-drop-next="${trackId}"]`);
          if (prevBtn) prevBtn.classList.toggle('hidden', track.scrollLeft <= 6);
          if (nextBtn) nextBtn.classList.toggle('hidden', track.scrollLeft + track.clientWidth >= track.scrollWidth - 8);
        }

        const mobQaModal = document.getElementById('mobQuickAddModal');
        const mobQaClose = document.getElementById('mobQaClose');
        const mobQaThumb = document.getElementById('mobQaThumb');
        const mobQaTitle = document.getElementById('mobQaTitle');
        const mobQaPrice = document.getElementById('mobQaPrice');
        const mobQaSizeVal = document.getElementById('mobQaSizeVal');
        const mobQaSizes = document.getElementById('mobQaSizes');
        const mobQaAddCart = document.getElementById('mobQaAddCart');
        const mobQaBuyNow = document.getElementById('mobQaBuyNow');
        let mobQaItem = null;
        let mobQaSize = 'S';

        function closeMobQuickAdd() {
          mobQaModal?.classList.remove('open');
        }

        function renderMobQaSizes() {
          if (!mobQaSizes) return;
          if (mobQaSizeVal) mobQaSizeVal.textContent = mobQaSize;
          mobQaSizes.innerHTML = '';
          SIZES.forEach(sz => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'mob-qa-sz-btn' + (sz === mobQaSize ? ' selected' : '');
            b.textContent = sz;
            b.addEventListener('click', () => {
              mobQaSize = sz;
              renderMobQaSizes();
            });
            mobQaSizes.appendChild(b);
          });
        }

        function openMobQuickAdd(item, logoUrl) {
          mobQaItem = item;
          mobQaSize = 'S';
          if (mobQaThumb) {
            mobQaThumb.style.background = item.bgFront || '#0D1624';
            mobQaThumb.innerHTML = item.imgFront
              ? `<img src="${item.imgFront}" alt="${item.title}" />`
              : (logoUrl ? `<img class="is-crest" src="${logoUrl}" alt="${item.title}" />` : `<span style="color:#FFF;font-weight:800;font-size:14px;">${item.code || ''}</span>`);
          }
          if (mobQaTitle) mobQaTitle.textContent = item.title;
          if (mobQaPrice) mobQaPrice.textContent = `Rs. ${Number(item.price).toLocaleString('en-IN')}.00`;
          renderMobQaSizes();
          mobQaModal?.classList.add('open');
        }

        function commitMobQuickAdd(openCheckout) {
          if (!mobQaItem) return;
          const teamName = mobQaItem.team || mobQaItem.title;
          const kitLabel = mobQaItem.kitLabel || 'Home 25/26';
          const existing = state.bag.find(
            it => it.team === teamName && it.kitLabel === kitLabel && it.verLabel === 'Fan Version' && it.size === mobQaSize && !it.printLabel && !it.badgesKey
          );
          if (existing) {
            existing.qty = (existing.qty || 1) + 1;
          } else {
            state.bag.push({
              id: Date.now() + Math.random(),
              team: teamName,
              kit: `${kitLabel} · Fan Version`,
              kitLabel: kitLabel,
              verLabel: 'Fan Version',
              size: mobQaSize,
              printLabel: '',
              badges: [],
              badgesKey: '',
              price: mobQaItem.price,
              qty: 1,
              color: mobQaItem.color || '#111827',
              thumbUrl: mobQaItem.imgFront || ''
            });
          }
          bagCountBadge.textContent = String(state.bag.reduce((sum, it) => sum + (it.qty || 1), 0));
          closeMobQuickAdd();
          if (openCheckout) {
            saveBagToStorage(); renderBagModal();
            setCheckoutView('checkout');
            bagModal.classList.add('open');
            pushOverlayHistory('bag');
          } else {
            showToast(`Added ${mobQaItem.title} (${mobQaSize}) to cart`);
          }
        }

        mobQaClose?.addEventListener('click', closeMobQuickAdd);
        mobQaModal?.addEventListener('click', (e) => { if (e.target === mobQaModal) closeMobQuickAdd(); });
        mobQaAddCart?.addEventListener('click', () => commitMobQuickAdd(false));
        mobQaBuyNow?.addEventListener('click', () => commitMobQuickAdd(true));

        function renderDropTrack(trackId, items) {
          const track = document.getElementById(trackId);
          if (!track) return;
          track.innerHTML = '';
          items.forEach(item => {
            const logoUrl = getClubLogoUrl(item.logoKey || item.team);
            const logoMarkup = logoUrl
              ? `<img class="drop-crest-img" src="${logoUrl}" alt="${item.title} crest" loading="lazy" />`
              : `<div class="drop-crest-fallback">${item.code}</div>`;
            const card = document.createElement('article');
            card.className = 'drop-card';
            const isComingSoon = !item.imgFront;
            if (isComingSoon) card.classList.add('is-coming-soon');
            const frontLayerHtml = item.imgFront
              ? `<div class="drop-layer drop-layer-front has-photo" style="background:${item.bgFront};"><img class="drop-photo" src="${item.imgFront}" alt="${item.title} front view" loading="lazy" /></div>`
              : `<div class="drop-layer drop-layer-front" style="background:${item.bgFront};">${logoMarkup}<span class="drop-coming-soon-badge">Coming Soon</span></div>`;
            const backLayerHtml = (item.imgBack || item.imgFront)
              ? `<div class="drop-layer drop-layer-back has-photo" style="background:${item.bgBack};"><img class="drop-photo" src="${item.imgBack || item.imgFront}" alt="${item.title} back view" loading="lazy" /></div>`
              : `<div class="drop-layer drop-layer-back" style="background:${item.bgBack};">${logoMarkup}<span class="drop-coming-soon-badge">Coming Soon</span></div>`;
            card.innerHTML = `
              <div class="drop-media">
                ${frontLayerHtml}
                ${backLayerHtml}
                <span class="drop-gallery-badge" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                </span>
                <button type="button" class="drop-quick-add">+ Quick add</button>
                <button type="button" class="drop-mob-bag-btn" aria-label="Quick add ${item.title}">
                  <svg viewBox="0 0 24 24"><path d="M6 8h12l1.2 12.5H4.8L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
                </button>
              </div>
              <div class="drop-meta">
                <div class="drop-name">${item.title}</div>
                <div class="drop-price">Rs. ${Number(item.price).toLocaleString('en-IN')}.00</div>
              </div>
            `;
            card.addEventListener('click', () => {
              if (isComingSoon) {
                showToast(`${item.title} — Coming Soon!`);
                return;
              }
              jumpToShowcaseItem(item);
            });
            const qaBtn = card.querySelector('.drop-quick-add');
            if (qaBtn) {
              qaBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                jumpToShowcaseItem(item);
              });
            }
            const mobBagBtn = card.querySelector('.drop-mob-bag-btn');
            if (mobBagBtn) {
              mobBagBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openMobQuickAdd(item, logoUrl);
              });
            }
            track.appendChild(card);
          });
          track.addEventListener('scroll', () => updateArrowVisibility(trackId), { passive: true });
          requestAnimationFrame(() => updateArrowVisibility(trackId));
        }

        renderDropTrack('bestSellersTrack', BEST_SELLERS);
        window.__PJ_BUILTIN_NEW_ARRIVALS = NEW_ARRIVALS.slice();
        window.__PJ_BUILTIN_BEST_SELLERS = BEST_SELLERS.slice();
        window.__PJ_REFRESH_NEW_ARRIVALS = function(customDrops) {
          const drops = Array.isArray(customDrops) ? customDrops : [];
          const fresh = drops.filter(d => d.placement === 'new-arrival');
          const best = drops.filter(d => d.placement === 'best-seller');
          renderDropTrack('newArrivalsTrack', fresh.concat(window.__PJ_BUILTIN_NEW_ARRIVALS));
          renderDropTrack('bestSellersTrack', best.concat(window.__PJ_BUILTIN_BEST_SELLERS));
        };
        renderDropTrack('newArrivalsTrack', NEW_ARRIVALS);
        window.addEventListener('resize', () => {
          updateArrowVisibility('bestSellersTrack');
          updateArrowVisibility('newArrivalsTrack');
        });

        document.querySelectorAll('[data-drop-prev]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.dropPrev;
            const el = document.getElementById(id);
            if (el) el.scrollBy({ left: -Math.max(300, el.clientWidth * 0.75), behavior: 'smooth' });
          });
        });
        document.querySelectorAll('[data-drop-next]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.dropNext;
            const el = document.getElementById(id);
            if (el) el.scrollBy({ left: Math.max(300, el.clientWidth * 0.75), behavior: 'smooth' });
          });
        });
      })();


      // =======================================================================
      // STORE POLICIES MODAL (Terms, Shipping, Returns, Privacy)
      // =======================================================================
      const POLICY_CONTENT = {
        terms: {
          title: 'Terms & Conditions',
          html: `
            <p>Welcome to <strong>Pereira Jerseys</strong>. By placing an order on this website, you agree to the terms below.</p>
            <h3>Pricing &amp; Currency</h3>
            <ul>
              <li>All prices are listed in Indian Rupees (INR ₹) and include applicable taxes.</li>
              <li>Fan Version jerseys are ₹XXX and Player Version jerseys are ₹XXX unless otherwise stated on a special drop.</li>
              <li>Custom back name/number printing is ₹XXX per jersey, and sleeve patches are ₹XXX per patch.</li>
              <li>All order totals and promo codes (such as <strong>PEREIRA10</strong> or <strong>FIRST100</strong>) are verified on our server before Razorpay checkout opens.</li>
            </ul>
            <h3>Order Confirmation</h3>
            <p>Orders are confirmed only after Razorpay payment verification is completed via our payment webhook. Unpaid orders remain in <em>Awaiting payment</em> status and are not dispatched.</p>
          `
        },
        shipping: {
          title: 'Shipping Policy',
          html: `
            <h3>Pan-India Express Delivery</h3>
            <ul>
              <li>We currently ship across <strong>India</strong> via tracked courier partners.</li>
              <li>Standard dispatch takes 1–2 business days (2–3 business days for custom printed jerseys).</li>
              <li>Estimated delivery time is <strong>3–5 business days</strong> across metro and tier-1/2 cities.</li>
              <li>Shipping is <strong>FREE</strong> on orders of ₹XXX or more, and ₹XXX for orders below ₹XXX.</li>
            </ul>
            <h3>International Enquiries</h3>
            <p>Online checkout is limited to Indian pincodes (INR). For international shipping quotes, contact us on <a href="https://wa.me/919876543210" target="_blank" rel="noopener">WhatsApp</a>.</p>
          `
        },
        returns: {
          title: 'Returns & Refund Policy',
          html: `
            <h3>3-Day Refund Claim + Unboxing Video</h3>
            <ul>
              <li>Refund claims are accepted only within <strong>3 days of delivery</strong>, with a <strong>proper unboxing video</strong> — one continuous recording, no cuts, from the sealed package to the product clearly visible.</li>
              <li>Send your order ID + unboxing video via <a href="https://wa.me/919876543210" target="_blank" rel="noopener">WhatsApp</a> or <a href="mailto:dummy@gmail.com">dummy@gmail.com</a>. We review the video and inform you if the refund is approved.</li>
              <li>Refund is processed only <strong>after the product is received back</strong> (unused, unwashed, tags intact) and verified, to your original payment method within <strong>10–15 days</strong>.</li>
              <li>Return shipping is paid by the customer, except for wrong/damaged items sent by us.</li>
              <li><strong>Customised jerseys</strong> (name/number print or badges) are non-refundable unless damaged, misprinted, or wrong.</li>
            </ul>
            <p>Full policy: <a href="/refund">store.axrstore.me/refund</a></p>
          `
        },
        privacy: {
          title: 'Privacy Policy',
          html: `
            <p>We collect your name, email address, phone number, delivery address, and order history solely to process orders, provide delivery updates, and manage your Pereira Jerseys account.</p>
            <ul>
              <li>If you sign in with Google, Google shares your name and email address for authentication.</li>
              <li>Payments are processed exclusively through <strong>Razorpay</strong>; we never collect or store card numbers, CVV, or UPI credentials on our servers.</li>
              <li>We do not sell your personal information. For privacy requests or account deletion, email <a href="mailto:dummy@gmail.com">dummy@gmail.com</a>.</li>
            </ul>
          `
        }
      };

      const policyModal = document.getElementById('pjPolicyModal');
      const policyTitle = document.getElementById('pjPolicyTitle');
      const policyBody = document.getElementById('pjPolicyBody');
      function openPolicyModal(key) {
        const doc = POLICY_CONTENT[key];
        if (!doc || !policyModal) return;
        if (policyTitle) policyTitle.textContent = doc.title;
        if (policyBody) policyBody.innerHTML = doc.html;
        policyModal.classList.add('open');
      }
      function closePolicyModal() {
        policyModal?.classList.remove('open');
      }
      document.querySelectorAll('[data-open-policy]').forEach(btn => {
        btn.addEventListener('click', () => openPolicyModal(btn.dataset.openPolicy));
      });
      document.getElementById('pjPolicyCloseBtn')?.addEventListener('click', closePolicyModal);
      policyModal?.addEventListener('click', (e) => { if (e.target === policyModal) closePolicyModal(); });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && policyModal?.classList.contains('open')) closePolicyModal();
      });

      // Expose shared app state & helpers for rail3d.js, checkout.js, auth.js
      window.PereiraApp = {
        RACKS,
        JERSEY_TEXTURES,
        JERSEY_BACK_TEXTURES,
        EXTRA_PREVIEWS,
        SIZES,
        PRINT_EXTRA_PRICE,
        BADGE_EXTRA_PRICE,
        RACK_BADGES,
        state,
        getRack,
        getTeam,
        formatINR,
        saveBagToStorage,
        loadBagFromStorage,
        showToast,
        pushOverlayHistory,
        getHeroStage: () => heroStage,
        getRailScene: () => railScene,
        getCanvasEl: () => canvasEl,
        getGiantWordEl: () => giantWordEl,
        getBagCountBadge: () => bagCountBadge,
        isPortraitMobileLayout
      };

      // Sync initial bag badge count from localStorage
      if (bagCountBadge) {
        const initQty = state.bag.reduce((s, it) => s + (it.qty || 1), 0);
        bagCountBadge.textContent = String(initQty);
      }
    })();
