// 14.ª jornada · Recreativo do Libolo–Kabuscorp SC
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-14-3',
  round: 14,
  homeTeamId: 'libolo',
  awayTeamId: 'kabuscorp',
  schedule: { date: '2026-12-12T15:00:00+01:00', stadium: 'Estádio Mário Pacheco', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Estádio da lista oficial de estádios das equipas (28/09/2026).
  // Escalações, treinadores e equipa de arbitragem: Lineup Geral da 14.ª jornada (DCE/ANCAF, 12/12/2026). A folha só
  // traz nomes curtos dos árbitros; nomes completos como já constam de outros jogos.
  officials: { referee: 'Donaciano Mulumba', assistants: ['Alzandre Diógenes Muiamba Capola', 'Manuel Dulo Cabaça'], fourth: 'Nelson João Milagre' },
  coaches: { home: 'Osvaldo Roque', away: 'Mário Catala' },
  lineups: {
    home: [
      { name: 'Valdez', number: 1, position: 'GK', isStarter: true, playerId: 'valdez-libolo' },
      { name: 'Andeloy', number: 10, position: 'MID', isStarter: true, playerId: 'andeloy-libolo' },
      { name: 'Marcos', number: 3, position: 'DEF', isStarter: true, playerId: 'marcos-libolo' },
      { name: 'Toti', number: 4, position: 'DEF', isStarter: true, playerId: 'toti-libolo' },
      { name: 'Chimito', number: 6, position: 'MID', isStarter: true, playerId: 'chimito-libolo' },
      { name: 'Tchube', number: 8, position: 'DEF', isStarter: true, playerId: 'tchube-libolo' },
      { name: 'Nelo', number: 14, position: 'MID', isStarter: true, playerId: 'nelo-libolo' },
      { name: 'Amado', number: 18, position: 'FWD', isStarter: true, playerId: 'fifa-1qhqtd1' },
      { name: 'Catraio', number: 24, position: 'DEF', isStarter: true, playerId: 'catraio-libolo' },
      { name: 'Lara', number: 28, position: 'FWD', isStarter: true, playerId: 'lara-libolo' },
      { name: 'Chekinã', number: 33, isStarter: true },
      { name: 'Beny', number: 12, position: 'GK', isStarter: false, playerId: 'beny-libolo' },
      { name: 'Dodó', number: 2, isStarter: false },
      { name: 'Maninho', number: 5, position: 'DEF', isStarter: false, playerId: 'maninho-libolo' },
      { name: 'Robson', number: 9, isStarter: false, playerId: 'robson-libolo' },
      { name: 'Gui', number: 11, isStarter: false, playerId: 'fifa-1mr7m11' },
      { name: 'Jorgito', number: 15, position: 'MID', isStarter: false, playerId: 'jorgito-libolo' },
      { name: 'Miro', number: 25, position: 'DEF', isStarter: false, playerId: 'miro-libolo' },
      { name: 'Cuxixima', number: 27, position: 'FWD', isStarter: false, playerId: 'cuxixima-libolo' },
      { name: 'Dinho', number: 34, isStarter: false },
    ],
    away: [
      { name: 'Efonge', number: 1, position: 'GK', isStarter: true, playerId: 'brudel-kabuscorp' },
      { name: 'Henock', number: 16, position: 'DEF', isStarter: true, playerId: 'fifa-1mppsb5' },
      { name: 'Zamorano', number: 2, position: 'DEF', isStarter: true, playerId: 'fifa-1k4a836' },
      { name: 'Ady Boyo', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1snb179' },
      { name: 'Bayala', number: 7, position: 'FWD', isStarter: true, playerId: 'fifa-1n3uhm6' },
      { name: 'Cuca', number: 10, position: 'MID', isStarter: true, playerId: 'fifa-1k2pk58' },
      { name: 'Danilson', number: 15, position: 'MID', isStarter: true, playerId: 'fifa-1jm7zr2' },
      { name: 'Mona', number: 17, position: 'FWD', isStarter: true, playerId: 'fifa-1jxicb5' },
      { name: 'Benarfa', number: 18, position: 'FWD', isStarter: true, playerId: 'fifa-1jrku39' },
      { name: 'Jó Paciência', number: 19, position: 'FWD', isStarter: true, playerId: 'fifa-1jm8hd7' },
      { name: 'Abidal', number: 28, position: 'DEF', isStarter: true, playerId: 'fifa-1qxnl72' },
      { name: 'JB', number: 12, position: 'GK', isStarter: false, playerId: 'fifa-1jriue5' },
      { name: 'Aldair', number: 4, position: 'DEF', isStarter: false, playerId: 'fifa-1lgpgy7' },
      { name: 'Mbali Cem', number: 8, position: 'MID', isStarter: false, playerId: 'fifa-1v363a9' },
      { name: 'Téo', number: 11, position: 'DEF', isStarter: false, playerId: 'fifa-1lgpb81' },
      { name: 'Crespo', number: 14, position: 'DEF', isStarter: false, playerId: 'fifa-1k1sen7' },
      { name: 'Tula', number: 20, position: 'MID', isStarter: false, playerId: 'fifa-1jwts88' },
      { name: 'Vingumba', number: 29, position: 'FWD', isStarter: false, playerId: 'fifa-1js6m05' },
      { name: 'Diógenes', number: 32, position: 'MID', isStarter: false, playerId: 'fifa-1jrtxh4' },
      { name: 'Platini', number: 39, position: 'FWD', isStarter: false, playerId: 'platini-kabuscorp' },
    ],
  },
  // Resultado, golos e cartões: informe «Final de jogo» enviado pelo utilizador (12/12/2026): 0-4, Jó Paciência 18' e 59',
  // Bayala 31', Benarfa 67'. Cartões a confirmar no Relatório do Árbitro. O informe não diz a equipa de Mbali Cem
  // (#8, suplente do Kabuscorp na ficha). Osvaldo Roque é o treinador do Libolo. Intervalo deduzido dos minutos (0-2).
  // O Relatório pré-jogo FCMS n.º 106 (folha enviada pelo utilizador, 12/12/2026) tem «A» à mão em Daniel Kilola (#15),
  // Mbali Mongbongo Sem (#8), Diógenes Capemba João (#32) e Amado Tiago Marques Haidara (#18): bate com os amarelos do informe.
  result: { status: 'finished', homeScore: 0, awayScore: 4, halfTimeScore: '0-2', updatedAt: '2026-12-12T17:00:00+01:00' },
  events: [
    { minute: 18, type: 'goal', team: 'away', player: 'Jó Paciência', number: 19, playerId: 'fifa-1jm8hd7', detail: '0-1' },
    { minute: 31, type: 'goal', team: 'away', player: 'Bayala', number: 7, playerId: 'fifa-1n3uhm6', detail: '0-2' },
    { minute: 40, type: 'yellow', team: 'away', player: 'Danilson', number: 15, playerId: 'fifa-1jm7zr2' },
    { minute: 47, type: 'yellow', team: 'home', player: 'Osvaldo Roque', detail: "45'+2 · Treinador" },
    { minute: 50, type: 'yellow', team: 'home', player: 'Amado', number: 18, playerId: 'fifa-1qhqtd1' },
    { minute: 59, type: 'goal', team: 'away', player: 'Jó Paciência', number: 19, playerId: 'fifa-1jm8hd7', detail: '0-3' },
    { minute: 65, type: 'yellow', team: 'away', player: 'Mbali Cem', number: 8, playerId: 'fifa-1v363a9' },
    { minute: 67, type: 'goal', team: 'away', player: 'Benarfa', number: 18, playerId: 'fifa-1jrku39', detail: '0-4' },
    { minute: 93, type: 'yellow', team: 'away', player: 'Diógenes', number: 32, playerId: 'fifa-1jrtxh4', detail: "90'+3" },
  ],
});
