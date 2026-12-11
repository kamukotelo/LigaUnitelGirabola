// 14.ª jornada · GD Interclube–FC Cabinda
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-14-2',
  round: 14,
  homeTeamId: 'interclube',
  awayTeamId: 'cabinda',
  schedule: { date: '2026-12-11T16:00:00+01:00', stadium: 'Estádio 22 de Junho', scheduleStatus: 'official', broadcaster: 'Zsports', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Escalações, treinadores e equipa de arbitragem: Lineup Geral da 14.ª jornada (DCE/ANCAF, 11/12/2026). A folha só
  // traz nomes curtos dos árbitros; nomes completos como já constam de outros jogos. O FC Cabinda inscreveu 3 suplentes.
  officials: { referee: 'Edson António Esoko', assistants: ['Jerson Emiliano dos Santos', 'Carlos Pereira Gabriel'], fourth: 'António Domingos Miguel' },
  coaches: { home: 'Divaldo Alves', away: 'Luciano Capoco' },
  lineups: {
    home: [
      { name: 'Rui', number: 22, position: 'GK', isStarter: true, playerId: 'fifa-1jtvf71' },
      { name: 'Lionel', number: 2, position: 'DEF', isStarter: true, playerId: 'fifa-1pny691' },
      { name: 'Salomão', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1jtv4k9' },
      { name: 'Além', number: 6, position: 'MID', isStarter: true, playerId: 'fifa-1jtv3g3' },
      { name: 'Banza', number: 7, position: 'FWD', isStarter: true, playerId: 'patrick-banza-interclube' },
      { name: 'Sucuya', number: 10, position: 'FWD', isStarter: true },
      { name: 'Nandinho', number: 25, position: 'DEF', isStarter: true, playerId: 'fifa-1jsrqx5' },
      { name: 'Toy', number: 26, position: 'DEF', isStarter: true, playerId: 'fifa-1t9mip7' },
      { name: 'Moisés', number: 28, position: 'DEF', isStarter: true, playerId: 'fifa-1lzlzp0' },
      { name: 'Boiado', number: 30, position: 'FWD', isStarter: true, playerId: 'fifa-1jzyk44' },
      { name: 'Vata', number: 35, position: 'FWD', isStarter: true, playerId: 'fifa-1nw4p04' },
      { name: 'Panzo', number: 12, position: 'GK', isStarter: false, playerId: 'fifa-1jz6pv1' },
      { name: 'Peter Lwasa', number: 11, isStarter: false, playerId: 'peter-lwasa-interclube' },
      { name: 'Walter', number: 20, position: 'FWD', isStarter: false, playerId: 'fifa-1uz41e0' },
      { name: 'Altura', number: 23, position: 'DEF', isStarter: false, playerId: 'fifa-1m7hyz3' },
      { name: 'Betinho', number: 29, position: 'FWD', isStarter: false, playerId: 'fifa-1k0sa99' },
      { name: 'Caneta', number: 32, position: 'MID', isStarter: false, playerId: 'fifa-1k26vw6' },
      { name: 'Afonso', number: 36, position: 'FWD', isStarter: false, playerId: 'fifa-1ni2dp9' },
      { name: 'Sandro', number: 37, position: 'MID', isStarter: false, playerId: 'fifa-1jrkqx3' },
      { name: 'Pitroipa', number: 38, position: 'FWD', isStarter: false, playerId: 'fifa-1scciv4' },
    ],
    away: [
      { name: 'José Kidiaba', number: 1, position: 'GK', isStarter: true, playerId: 'cabinda-player-1' },
      { name: 'Lax', number: 2, position: 'DEF', isStarter: true, playerId: 'rodrigo-cabinda' },
      { name: 'Chiquinho', number: 4, position: 'DEF', isStarter: true, playerId: 'fifa-1qtzy92' },
      { name: 'M. Lando', number: 5, position: 'DEF', isStarter: true, playerId: 'marcos-cabinda' },
      { name: 'Fábio', number: 41, isStarter: true },
      { name: 'Luyeye', number: 13, position: 'MID', isStarter: true, playerId: 'luyeye-cabinda' },
      { name: 'Mário da Silva', number: 24, position: 'MID', isStarter: true, playerId: 'fifa-1ljjyh4' },
      { name: 'Pinó', number: 39, position: 'MID', isStarter: true, playerId: 'pino-cabinda' },
      { name: 'Ary Chato', number: 38, position: 'FWD', isStarter: true, playerId: 'ary-chato-cabinda' },
      { name: 'Dadá', number: 30, position: 'FWD', isStarter: true, playerId: 'pedro-da-silva-cabinda' },
      { name: 'Morata Kapata', number: 9, position: 'FWD', isStarter: true, playerId: 'antonio-kapata-cabinda' },
      { name: 'Queba', number: 15, position: 'MID', isStarter: false, playerId: 'cornelio-cabinda' },
      { name: 'Rodilson', number: 10, position: 'MID', isStarter: false, playerId: 'fifa-1thxac4' },
      { name: 'Bilele', number: 35, position: 'FWD', isStarter: false, playerId: 'bilele-cabinda' },
    ],
  },
  // Resultado e marcador: texto enviado pelo utilizador (11/12/2026): 1-0, Betinho 51' (g.p.). Betinho (#29, suplente na ficha).
  result: { status: 'finished', homeScore: 1, awayScore: 0, halfTimeScore: '0-0', updatedAt: '2026-12-11T18:00:00+01:00' },
  events: [
    { minute: 51, type: 'goal', team: 'home', player: 'Betinho', number: 29, playerId: 'fifa-1k0sa99', detail: 'Grande penalidade · 1-0' },
  ],
});
