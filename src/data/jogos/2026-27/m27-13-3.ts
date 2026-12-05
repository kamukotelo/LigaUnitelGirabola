// 13.ª jornada · FC Cabinda–Estrela 1.º de Maio
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-13-3',
  round: 13,
  homeTeamId: 'cabinda',
  awayTeamId: 'primeiromaio',
  // Estádio França N’dalu → Estádio do Tafe, estádio da casa do FC Cabinda (DCE/ANCAF, 05/11/2026).
  schedule: { date: '2026-12-05T15:00:00+01:00', stadium: 'Estádio do Tafe', scheduleStatus: 'official', source: 'Estádio do Tafe: Diretor de Competições DCE/ANCAF (Emanuel Valodia, 05/11/2026); Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 97), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Nelson Agostinho da Silva', assistants: ['Domingos Jacinto Francisco Ferreira', 'António Domingos Miguel'], fourth: 'Carlos Armando da Silva' },
  // Escalações e treinadores: Lineup Geral da 13.ª jornada (DCE/ANCAF, 05/12/2026).
  // A folha repete «33 Ngala» também entre os suplentes do 1.º de Maio; ficou só como titular.
  coaches: { home: 'Luciano Capoco', away: 'Adírio Simões' },
  lineups: {
    home: [
      { name: 'José Kidiaba', number: 1, position: 'GK', isStarter: true, playerId: 'cabinda-player-1' },
      { name: 'Lax', number: 2, position: 'DEF', isStarter: true, playerId: 'rodrigo-cabinda' },
      { name: 'M. Lando', number: 5, position: 'DEF', isStarter: true, playerId: 'marcos-cabinda' },
      { name: 'Morata Kapata', number: 9, position: 'FWD', isStarter: true, playerId: 'antonio-kapata-cabinda' },
      { name: 'Luyeye', number: 13, position: 'MID', isStarter: true, playerId: 'luyeye-cabinda' },
      { name: 'Queba', number: 15, position: 'MID', isStarter: true, playerId: 'cornelio-cabinda' },
      { name: 'Júlio', number: 17, position: 'DEF', isStarter: true, playerId: 'julio-cabinda' },
      { name: 'Mário da Silva', number: 24, position: 'MID', isStarter: true, playerId: 'fifa-1ljjyh4' },
      { name: 'João', number: 25, position: 'DEF', isStarter: true, playerId: 'joao-cambo-cabinda' },
      { name: 'Dadá', number: 30, position: 'FWD', isStarter: true, playerId: 'pedro-da-silva-cabinda' },
      { name: 'Pinó', number: 39, position: 'MID', isStarter: true, playerId: 'pino-cabinda' },
      { name: 'Chicapa', number: 12, position: 'GK', isStarter: false, playerId: 'francisco-cabinda' },
      { name: 'Rodilson', number: 10, position: 'MID', isStarter: false, playerId: 'fifa-1thxac4' },
      { name: 'Simão', number: 14, position: 'FWD', isStarter: false, playerId: 'simao-gomes-cabinda' },
      { name: 'Fernando', number: 21, position: 'MID', isStarter: false, playerId: 'fernando-cabinda' },
      { name: 'Jaime', number: 26, position: 'MID', isStarter: false, playerId: 'jaime-cabinda' },
      { name: 'Gilson Kibuco', number: 34, isStarter: false },
      { name: 'Bilele', number: 35, position: 'FWD', isStarter: false, playerId: 'bilele-cabinda' },
      { name: 'Ary Chato', number: 38, position: 'FWD', isStarter: false, playerId: 'ary-chato-cabinda' },
      { name: 'Fábio', number: 41, isStarter: false },
    ],
    away: [
      { name: 'Super', number: 1, position: 'GK', isStarter: true, playerId: 'fifa-1k1sg53' },
      { name: 'Márcio', number: 7, position: 'DEF', isStarter: true, playerId: 'fifa-1jyn4k6' },
      { name: 'Moisés', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1k1hkv2' },
      { name: 'Bicho', number: 6, position: 'MID', isStarter: true, playerId: 'fifa-1jxhxl1' },
      { name: 'Deco', number: 9, position: 'FWD', isStarter: true, playerId: 'fifa-1jsrcp9' },
      { name: 'Deninho', number: 14, position: 'MID', isStarter: true, playerId: 'fifa-1mqvbd5' },
      { name: 'Tchutchu', number: 22, position: 'MID', isStarter: true, playerId: 'fifa-1nb4bp9' },
      { name: 'Balaka', number: 24, position: 'DEF', isStarter: true, playerId: 'fifa-1jz4j23' },
      { name: 'Jesus Cristo', number: 27, isStarter: true, playerId: 'jesus-cristo-primeiromaio' },
      { name: 'Ngala', number: 33, position: 'DEF', isStarter: true, playerId: 'fifa-1nb49x0' },
      { name: 'Messito', number: 34, position: 'MID', isStarter: true, playerId: 'fifa-1malez5' },
      { name: 'Kanhi', number: 56, position: 'GK', isStarter: false, playerId: 'fifa-1nb4dq1' },
      { name: 'Dey', number: 2, position: 'DEF', isStarter: false, playerId: 'fifa-1m9iby1' },
      { name: 'Malamba', number: 8, position: 'MID', isStarter: false, playerId: 'fifa-1k176e0' },
      { name: 'Marcos', number: 17, isStarter: false, playerId: 'marquinhos-primeiromaio' },
      { name: 'Luís Profi', number: 19, position: 'MID', isStarter: false, playerId: 'fifa-1kztk20' },
      { name: 'Dalton', number: 23, isStarter: false, playerId: 'dalton-primeiromaio' },
      { name: 'Edu', number: 26, position: 'DEF', isStarter: false, playerId: 'fifa-1jz4fg4' },
      { name: 'Cláudio', number: 30, isStarter: false, playerId: 'claudio-primeiromaio' },
    ],
  },
  // Resultado e marcadores: captura da Sofascore enviada pelo utilizador (05/12/2026, 20:46): 1-3, intervalo 0-0.
  // «Lando» = M. Lando (#5); «Cláudio» (#30, suplente na ficha).
  result: { status: 'finished', homeScore: 1, awayScore: 3, halfTimeScore: '0-0', updatedAt: '2026-12-05T20:46:00+01:00' },
  events: [
    { minute: 46, type: 'goal', team: 'away', player: 'Deco', number: 9, playerId: 'fifa-1jsrcp9', detail: '0-1' },
    { minute: 54, type: 'goal', team: 'away', player: 'Jesus Cristo', number: 27, playerId: 'jesus-cristo-primeiromaio', detail: '0-2' },
    { minute: 73, type: 'goal', team: 'home', player: 'M. Lando', number: 5, playerId: 'marcos-cabinda', detail: '1-2' },
    { minute: 84, type: 'goal', team: 'away', player: 'Cláudio', number: 30, playerId: 'claudio-primeiromaio', detail: '1-3' },
  ],
});
