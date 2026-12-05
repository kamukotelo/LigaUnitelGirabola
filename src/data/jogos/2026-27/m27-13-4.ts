// 13.ª jornada · Kabuscorp SC–Académica do Lobito
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-13-4',
  round: 13,
  homeTeamId: 'kabuscorp',
  awayTeamId: 'lobito',
  schedule: { date: '2026-12-05T15:30:00+01:00', stadium: 'Estádio França N’dalu', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026; estádio indicado na mensagem Futebol Total enviada pelo administrador em 16/11/2026', stadiumException: 'Jogo no Estádio França N’dalu em vez do Estádio 22 de Junho habitual do Kabuscorp, conforme mensagem Futebol Total enviada pelo administrador em 16/11/2026' },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 99), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Sanda Mateus Miguel Kitu', assistants: ['Natarino António Soares', 'Nelson Lutumba Quiala'], fourth: 'Bernardo Francisco Moreira' },
  // Escalações e treinadores: Lineup Geral da 13.ª jornada (DCE/ANCAF, 05/12/2026).
  coaches: { home: 'Mário Catala', away: 'Agostinho Tramagal' },
  lineups: {
    home: [
      { name: 'Efonge', number: 1, position: 'GK', isStarter: true, playerId: 'brudel-kabuscorp' },
      { name: 'Henock', number: 16, position: 'DEF', isStarter: true, playerId: 'fifa-1mppsb5' },
      { name: 'Zamorano', number: 2, position: 'DEF', isStarter: true, playerId: 'fifa-1k4a836' },
      { name: 'Ady Boyo', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1snb179' },
      { name: 'Bayala', number: 7, position: 'FWD', isStarter: true, playerId: 'fifa-1n3uhm6' },
      { name: 'Cuca', number: 10, position: 'MID', isStarter: true, playerId: 'fifa-1k2pk58' },
      { name: 'Téo', number: 11, position: 'DEF', isStarter: true, playerId: 'fifa-1lgpb81' },
      { name: 'Danilson', number: 15, position: 'MID', isStarter: true, playerId: 'fifa-1jm7zr2' },
      { name: 'Benarfa', number: 18, position: 'FWD', isStarter: true, playerId: 'fifa-1jrku39' },
      { name: 'Jó Paciência', number: 19, position: 'FWD', isStarter: true, playerId: 'fifa-1jm8hd7' },
      { name: 'Abidal', number: 28, position: 'DEF', isStarter: true, playerId: 'fifa-1qxnl72' },
      { name: 'Mualucano', number: 22, position: 'GK', isStarter: false, playerId: 'fifa-1jrtva7' },
      { name: 'Aldair', number: 4, position: 'DEF', isStarter: false, playerId: 'fifa-1lgpgy7' },
      { name: 'Crespo', number: 14, position: 'DEF', isStarter: false, playerId: 'fifa-1k1sen7' },
      { name: 'Mona', number: 17, position: 'FWD', isStarter: false, playerId: 'fifa-1jxicb5' },
      { name: 'Tula', number: 20, position: 'MID', isStarter: false, playerId: 'fifa-1jwts88' },
      { name: 'Joelson', number: 27, position: 'MID', isStarter: false, playerId: 'fifa-1pnr1r0' },
      { name: 'Miguel', number: 31, position: 'FWD', isStarter: false },
      { name: 'Diógenes', number: 32, position: 'MID', isStarter: false, playerId: 'fifa-1jrtxh4' },
      { name: 'Jojó', number: 35, position: 'MID', isStarter: false, playerId: 'fifa-1tgwgg5' },
    ],
    away: [
      { name: 'Gui', number: 12, position: 'GK', isStarter: true, playerId: 'guilherme-lobito' },
      { name: 'Valdez', number: 34, isStarter: true },
      { name: 'Lourenço', number: 5, position: 'MID', isStarter: true, playerId: 'lourenco-lobito' },
      { name: 'Elieve', number: 9, isStarter: true, playerId: 'elieve-lobito' },
      { name: 'Muenho', number: 13, position: 'DEF', isStarter: true, playerId: 'fifa-1jrj1l5' },
      { name: 'Guilherme', number: 18, position: 'DEF', isStarter: true, playerId: 'fifa-1pu18x2' },
      { name: 'Bebucho', number: 19, position: 'FWD', isStarter: true, playerId: 'antonio-lobito' },
      { name: 'Chonene', number: 23, isStarter: true },
      { name: 'Luizinho Panda', number: 31, position: 'MID', isStarter: true, playerId: 'fifa-1l60xh8' },
      { name: 'Didi Craque', number: 32, position: 'MID', isStarter: true, playerId: 'fifa-1ndemr2' },
      { name: 'Fernando', number: 36, position: 'DEF', isStarter: true, playerId: 'fifa-1nyjxj8' },
      { name: 'Caxito', number: 30, position: 'GK', isStarter: false, playerId: 'caxito-lobito' },
      { name: 'Cachi', number: 7, position: 'MID', isStarter: false, playerId: 'januario-lobito' },
      { name: 'Higino', number: 10, position: 'MID', isStarter: false, playerId: 'ezequiel-lobito' },
      { name: 'Florentino', number: 11, position: 'FWD', isStarter: false, playerId: 'kaporal' },
      { name: 'Sabonês', number: 17, position: 'FWD', isStarter: false, playerId: 'sabones-lobito' },
      { name: 'Wilson', number: 25, position: 'DEF', isStarter: false, playerId: 'wilson-david-lobito' },
      { name: 'Farrada', number: 26, position: 'DEF', isStarter: false, playerId: 'fifa-1nc8yh3' },
      { name: 'Jorge', number: 28, position: 'DEF', isStarter: false, playerId: 'jorge-28-lobito' },
      { name: 'Valério', number: 29, position: 'MID', isStarter: false, playerId: 'valerio-lobito' },
    ],
  },
  // Resultado e marcadores: captura da Sofascore enviada pelo utilizador (05/12/2026, 20:47): 3-1, intervalo 0-1.
  // «Elieve Duarte» = Elieve (#9); «Mona Maleco» = Mona (#17, suplente na ficha).
  result: { status: 'finished', homeScore: 3, awayScore: 1, halfTimeScore: '0-1', updatedAt: '2026-12-05T20:47:00+01:00' },
  events: [
    { minute: 10, type: 'goal', team: 'away', player: 'Elieve', number: 9, playerId: 'elieve-lobito', detail: '0-1' },
    { minute: 54, type: 'goal', team: 'home', player: 'Benarfa', number: 18, playerId: 'fifa-1jrku39', detail: '1-1' },
    { minute: 62, type: 'goal', team: 'home', player: 'Benarfa', number: 18, playerId: 'fifa-1jrku39', detail: '2-1' },
    { minute: 77, type: 'goal', team: 'home', player: 'Mona', number: 17, playerId: 'fifa-1jxicb5', detail: '3-1' },
  ],
});
