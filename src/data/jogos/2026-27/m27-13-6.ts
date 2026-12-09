// 13.ª jornada · Desportivo da Lunda Sul–CD 1.º de Agosto
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-13-6',
  round: 13,
  homeTeamId: 'lundasul',
  awayTeamId: 'dago',
  // Data quarta 02/12 → terça 08/12 a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026); hora, estádio e transmissão sem alteração.
  schedule: { date: '2026-12-08T15:30:00+01:00', stadium: 'Estádio do Sagrada Esperança', scheduleStatus: 'official', broadcaster: 'Zsports', source: 'Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026); antes: Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 103), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Chitano Domingos Francisco', assistants: ['Wilson Valdmiro Ntyamba', 'João Manuel Fula António'], fourth: 'Alzandre Diógenes Muiamba Capola' },
  // Resultado: captura da Sofascore enviada pelo utilizador (09/12/2026, 11:27): 0-0, intervalo 0-0.
  result: { status: 'finished', homeScore: 0, awayScore: 0, halfTimeScore: '0-0', updatedAt: '2026-12-09T11:27:00+01:00' },
  // Onze inicial, suplentes e treinadores do «Lineup Geral» oficial da 13.ª jornada (recebido a 08/12/2026); árbitros
  // iguais à nomeação. A ficha não marca capitães. Jairo (#38, Lunda Sul) ainda sem ficha de jogador.
  coaches: { home: 'Maurílio Silva', away: 'Filipe Nzanza' },
  lineups: {
    home: [
      { name: 'Kacusso', number: 12, position: 'GK', isStarter: true, playerId: 'cacusso' },
      { name: 'Mussá', number: 20, position: 'FWD', isStarter: true, playerId: 'mussa-lunda-sul' },
      { name: 'Hanilton', number: 3, position: 'DEF', isStarter: true, playerId: 'fifa-1k1k2v2' },
      { name: 'Platini', number: 6, position: 'MID', isStarter: true, playerId: 'platini' },
      { name: 'Ximba', number: 16, position: 'MID', isStarter: true, playerId: 'ximba' },
      { name: 'Manucho', number: 19, position: 'FWD', isStarter: true, playerId: 'manucho-lunda-sul' },
      { name: 'Dieu', number: 25, position: 'DEF', isStarter: true, playerId: 'dieu' },
      { name: 'Sozito', number: 26, position: 'DEF', isStarter: true, playerId: 'sozito' },
      { name: 'Joca', number: 27, position: 'FWD', isStarter: true, playerId: 'joca-lunda-sul' },
      { name: 'Kibuata', number: 28, position: 'DEF', isStarter: true, playerId: 'kibuata' },
      { name: 'Jairo', number: 38, isStarter: true },
      { name: 'Bicho', number: 1, position: 'GK', isStarter: false, playerId: 'fifa-1k0s9k6' },
      { name: 'Nono', number: 2, position: 'DEF', isStarter: false, playerId: 'nono' },
      { name: 'Vado', number: 8, position: 'MID', isStarter: false, playerId: 'vado-lunda-sul' },
      { name: 'Magrinho', number: 11, position: 'FWD', isStarter: false, playerId: 'magrinho' },
      { name: 'Banana', number: 14, position: 'DEF', isStarter: false, playerId: 'nacavuza-lunda-sul' },
      { name: 'Jepson', number: 17, position: 'FWD', isStarter: false, playerId: 'jepson' },
      { name: 'Jack', number: 32, isStarter: false, playerId: 'fifa-1mptgz2' },
      { name: 'Jota', number: 36, position: 'FWD', isStarter: false, playerId: 'jota-lunda-sul' },
      { name: 'Cláudio', number: 37, isStarter: false, playerId: 'fifa-1sc99s4' },
    ],
    away: [
      { name: 'Diego', number: 12, position: 'GK', isStarter: true, playerId: 'diego-lopes-dago' },
      { name: 'Macaia', number: 16, position: 'DEF', isStarter: true, playerId: 'macaia-dago' },
      { name: 'Milton', number: 2, position: 'DEF', isStarter: true, playerId: 'milton-dago' },
      { name: 'Mabilson', number: 7, position: 'MID', isStarter: true, playerId: 'mabilson-dago' },
      { name: 'Axel', number: 8, position: 'FWD', isStarter: true, playerId: 'axel-dago' },
      { name: 'Calebi', number: 10, position: 'MID', isStarter: true, playerId: 'calebi-dago' },
      { name: 'Fernando', number: 11, position: 'FWD', isStarter: true, playerId: 'fernando-dago' },
      { name: 'Venâncio', number: 15, position: 'MID', isStarter: true, playerId: 'venancio-dago' },
      { name: 'Paxe', number: 19, position: 'DEF', isStarter: true, playerId: 'fifa-1pxu511' },
      { name: 'Tombé', number: 20, position: 'MID', isStarter: true, playerId: 'tombe-dago' },
      { name: 'Josué', number: 34, isStarter: true, playerId: 'josue-mungwengi-dago' },
      { name: 'Nuno', number: 1, position: 'GK', isStarter: false, playerId: 'nuno-dago' },
      { name: 'Mabelé', number: 3, position: 'DEF', isStarter: false, playerId: 'simao-dianzenza' },
      { name: 'Bruno', number: 6, position: 'FWD', isStarter: false, playerId: 'bruno-dago' },
      { name: 'Rupson', number: 9, position: 'FWD', isStarter: false, playerId: 'rupson-dago' },
      { name: 'Paulo', number: 21, position: 'DEF', isStarter: false, playerId: 'paulo-costa-dago' },
      { name: 'Érique', number: 24, position: 'DEF', isStarter: false, playerId: 'fifa-1pxwmn6' },
      { name: 'Castro', number: 27, position: 'MID', isStarter: false, playerId: 'castro-dago' },
      { name: 'Félix Bulaya', number: 28, position: 'DEF', isStarter: false, playerId: 'bulaya-dago' },
      { name: 'Benção', number: 36, position: 'DEF', isStarter: false, playerId: 'bencao-dago' },
    ],
  },
});
