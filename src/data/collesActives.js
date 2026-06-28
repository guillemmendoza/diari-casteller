// Llistat REAL de colles castelleres, tret del directori públic oficial de
// la CCCC (https://castellscat.cat/es/les-colles-listado), consultat el 28
// de juny de 2026. És informació de directori (nom, poble, any de
// fundació) — no surt de l'agenda ni de la BDCJ, així que no té les
// restriccions de les que vam parlar per a dades d'agenda/resultats.
//
// S'actualitzarà de tant en tant a mà; la CCCC no exposa això com a API,
// així que no hi ha sincronització automàtica.

// Colles convencionals actives (membres de ple dret)
export const collesActives = [
  { nom: 'Al·lots de Llevant', poblacio: 'Manacor' },
  { nom: 'Bordegassos de Vilanova', poblacio: 'Vilanova i la Geltrú' },
  { nom: 'Brivalls de Cornudella', poblacio: 'Cornudella de Montsant' },
  { nom: 'Capgrossos de Mataró', poblacio: 'Mataró' },
  { nom: "Castellers d'Altafulla", poblacio: 'Altafulla' },
  { nom: "Castellers d'Andorra", poblacio: 'La Massana' },
  { nom: "Castellers d'Esparreguera", poblacio: 'Esparreguera' },
  { nom: "Castellers d'Esplugues", poblacio: 'Esplugues de Llobregat' },
  { nom: 'Castellers de Badalona', poblacio: 'Badalona' },
  { nom: 'Castellers de Barcelona', poblacio: 'Barcelona' },
  { nom: 'Castellers de Berga', poblacio: 'Berga' },
  { nom: 'Castellers de Caldes de Montbui', poblacio: 'Caldes de Montbui' },
  { nom: 'Castellers de Castellar del Vallès', poblacio: 'Castellar del Vallès' },
  { nom: 'Castellers de Castelldefels', poblacio: 'Castelldefels' },
  { nom: 'Castellers de Cerdanyola', poblacio: 'Cerdanyola del Vallès' },
  { nom: 'Castellers de Cornellà', poblacio: 'Cornellà de Llobregat' },
  { nom: "Castellers de l'Adroc", poblacio: 'Sant Andreu de la Barca' },
  { nom: 'Castellers de la Sagrada Família', poblacio: 'Barcelona' },
  { nom: 'Castellers de la Vila de Gràcia', poblacio: 'Barcelona' },
  { nom: 'Castellers de Lleida', poblacio: 'Lleida' },
  { nom: 'Castellers de Mallorca', poblacio: 'Palma' },
  { nom: 'Castellers de Mediona', poblacio: 'Sant Joan de Mediona' },
  { nom: 'Castellers de Mollet', poblacio: 'Mollet del Vallès' },
  { nom: 'Castellers de Montcada i Reixac', poblacio: 'Montcada i Reixac' },
  { nom: 'Castellers de Sabadell', poblacio: 'Sabadell' },
  { nom: 'Castellers de Sant Adrià', poblacio: 'Sant Adrià de Besòs' },
  { nom: 'Castellers de Sant Cugat', poblacio: 'Sant Cugat del Vallès' },
  { nom: 'Castellers de Sant Feliu', poblacio: 'Sant Feliu de Llobregat' },
  { nom: 'Castellers de Sant Vicenç dels Horts', poblacio: 'Sant Vicenç dels Horts' },
  { nom: 'Castellers de Santa Coloma', poblacio: 'Santa Coloma de Gramenet' },
  { nom: 'Castellers de Santpedor', poblacio: 'Santpedor' },
  { nom: 'Castellers de Sants', poblacio: 'Barcelona' },
  { nom: 'Castellers de Sarrià', poblacio: 'Barcelona' },
  { nom: 'Castellers de Terrassa', poblacio: 'Terrassa' },
  { nom: 'Castellers de Tortosa', poblacio: 'Tortosa' },
  { nom: 'Castellers de Viladecans', poblacio: 'Viladecans' },
  { nom: 'Castellers de Vilafranca', poblacio: 'Vilafranca del Penedès' },
  { nom: 'Castellers del Foix de Cubelles', poblacio: 'Cubelles' },
  { nom: 'Castellers del Pallars', poblacio: 'Sort' },
  { nom: 'Castellers del Poble Sec', poblacio: 'Barcelona' },
  { nom: 'Castellers del Prat de Llobregat', poblacio: 'El Prat de Llobregat' },
  { nom: 'Castellers del Riberal', poblacio: 'Baó' },
  { nom: 'Colla Castellera de Cerdanya', poblacio: 'Puigcerdà' },
  { nom: 'Colla Castellera de Figueres', poblacio: 'Figueres' },
  { nom: "Colla Castellera de l'Alt Maresme i la Selva Marítima", poblacio: 'Palafolls' },
  { nom: "Colla Castellera de l'Esquerra de l'Eixample", poblacio: 'Barcelona' },
  { nom: 'Colla Castellera de Vacarisses', poblacio: 'Vacarisses' },
  { nom: 'Colla Castellera Els Encantats de Begues', poblacio: 'Begues' },
  { nom: 'Colla Castellera Jove de Barcelona', poblacio: 'Barcelona' },
  { nom: 'Colla Castellera La Bisbal del Penedès', poblacio: 'La Bisbal del Penedès' },
  { nom: 'Colla Castellera Sant Pere i Sant Pau', poblacio: 'Tarragona' },
  { nom: 'Colla Jove de Castellers de Sitges', poblacio: 'Sitges' },
  { nom: "Colla Jove de l'Hospitalet", poblacio: "L'Hospitalet de Llobregat" },
  { nom: 'Colla Jove Xiquets de Tarragona', poblacio: 'Tarragona' },
  { nom: 'Colla Joves Xiquets de Valls', poblacio: 'Valls' },
  { nom: 'Colla Vella dels Xiquets de Valls', poblacio: 'Valls' },
  { nom: "Esperxats de l'Estany", poblacio: 'Banyoles' },
  { nom: 'Laietans de Gramenet', poblacio: 'Santa Coloma de Gramenet' },
  { nom: 'Manyacs de Parets', poblacio: 'Parets del Vallès' },
  { nom: 'Margeners de Guissona', poblacio: 'Guissona' },
  { nom: 'Marrecs de Salt', poblacio: 'Salt' },
  { nom: 'Matossers de Molins de Rei', poblacio: 'Molins de Rei' },
  { nom: "Minyons de l'Arboç", poblacio: "L'Arboç" },
  { nom: "Minyons de Santa Cristina d'Aro", poblacio: "Santa Cristina d'Aro" },
  { nom: 'Minyons de Terrassa', poblacio: 'Terrassa' },
  { nom: "Moixiganguers d'Igualada", poblacio: 'Igualada' },
  { nom: 'Nens del Vendrell', poblacio: 'El Vendrell' },
  { nom: 'Nois de la Torre', poblacio: 'Torredembarra' },
  { nom: 'Pallagos del Conflent', poblacio: 'Prades' },
  { nom: "Sagals d'Osona", poblacio: 'Vic' },
  { nom: 'Salats de Súria', poblacio: 'Súria' },
  { nom: 'Tirallongues de Manresa', poblacio: 'Manresa' },
  { nom: 'Torraires de Montblanc', poblacio: 'Montblanc' },
  { nom: 'Vailets de Gelida', poblacio: 'Gelida' },
  { nom: "Xerrics d'Olot", poblacio: 'Olot' },
  { nom: 'Xicots de Vilafranca', poblacio: 'Vilafranca del Penedès' },
  { nom: 'Xics de Granollers', poblacio: 'Granollers' },
  { nom: 'Xiqüelos i Xiqüeles del Delta', poblacio: 'Amposta' },
  { nom: 'Xiquets de Cambrils', poblacio: 'Cambrils' },
  { nom: 'Xiquets de Reus', poblacio: 'Reus' },
  { nom: 'Xiquets de Tarragona', poblacio: 'Tarragona' },
  { nom: 'Xiquets de Vila-seca', poblacio: 'Vila-seca' },
  { nom: 'Xiquets del Serrallo', poblacio: 'Tarragona' },
]

// Colles universitàries
export const collesUniversitaries = [
  { nom: 'Arreplegats de la Zona Universitària', poblacio: 'Barcelona' },
  { nom: 'Bergants del Campus de Terrassa', poblacio: 'Terrassa' },
  { nom: "Descargolats de l'EEBE", poblacio: 'Barcelona' },
  { nom: 'Emboirats de la Universitat de Vic', poblacio: 'Vic' },
  { nom: 'Engrescats de URL', poblacio: 'Mataró' },
  { nom: 'Gambirots de la UIB', poblacio: 'Palma' },
  { nom: 'Ganàpies de la UAB', poblacio: 'Cerdanyola del Vallès' },
  { nom: 'Grillats del Campus del Baix Llobregat', poblacio: 'Castelldefels' },
  { nom: 'Llunàtics UPC Vilanova', poblacio: 'Vilanova i la Geltrú' },
  { nom: 'Passerells del TCM', poblacio: 'Mataró' },
  { nom: 'Pataquers de la URV', poblacio: 'Reus' },
  { nom: 'Penjats del Campus de Manresa', poblacio: 'Manresa' },
  { nom: 'Trempats de la UPF', poblacio: 'Barcelona' },
  { nom: 'Xoriguers de la UdG', poblacio: 'Girona' },
]

// Colles en formació (encara no són membres de ple dret)
export const collesEnFormacio = [
  { nom: 'Castellers de la Selva', poblacio: 'Santa Coloma de Farners' },
  { nom: 'Castellers del Baix Montseny', poblacio: 'Sant Celoni' },
  { nom: 'Castellers del Lluçanès', poblacio: 'Prats de Lluçanès' },
]

// Colles de fora de Catalunya ("exterior")
export const collesExterior = [
  { nom: "Castellers d'Estocolm", poblacio: 'Estocolm' },
  { nom: "Castellers d'Éire", poblacio: 'Irlanda' },
  { nom: 'Castellers de Boston', poblacio: 'Boston' },
  { nom: 'Castellers de Lausanne', poblacio: 'Lausana' },
  { nom: 'Castellers de Lo Prado', poblacio: 'Santiago de Xile' },
  { nom: 'Castellers de Montreal', poblacio: 'Montreal' },
  { nom: 'Castellers de París', poblacio: 'París' },
  { nom: 'Castellers de Sydney', poblacio: 'Sydney' },
  { nom: 'Castellers de Zürich', poblacio: 'Zúric' },
  { nom: 'Castellers of London', poblacio: 'Londres' },
  { nom: "Colla Castellera d'Edinburgh", poblacio: 'Edimburg' },
  { nom: 'Colla Castellera de Berlín', poblacio: 'Berlín' },
  { nom: 'Colla Castellera de Madrid', poblacio: 'Madrid' },
  { nom: "Colla Castellera Los Mataresos de l'Alguer", poblacio: "L'Alguer" },
  { nom: 'Euskal Herriko Casteller Taldea', poblacio: 'Vitòria' },
  { nom: 'Mannekes de Brussel·les', poblacio: 'Brussel·les' },
  { nom: 'Xiquets de Copenhagen', poblacio: 'Copenhagen' },
]

// Colles en discontinuïtat (no actives ara mateix, però existeixen per si
// algú vol marcar assistència antiga d'abans que pleguessin)
export const collesDiscontinuades = [
  { nom: 'Castellers de Rubí', poblacio: 'Rubí' },
  { nom: 'Colla Castellera de Gavà', poblacio: 'Gavà' },
]

// Llista plana de noms, ordenada alfabèticament — la fan servir els
// selectors (ColliesPicker, AddDiada) que només necessiten el nom.
export const totesLesColles = [
  ...collesActives,
  ...collesUniversitaries,
  ...collesEnFormacio,
  ...collesExterior,
]
  .map((c) => c.nom)
  .sort((a, b) => a.localeCompare(b, 'ca'))
