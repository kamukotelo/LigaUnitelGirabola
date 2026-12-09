// 12.ª jornada · Bravos do Maquis–Wiliete de Benguela
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-12-6',
  round: 12,
  homeTeamId: 'bravos',
  awayTeamId: 'wiliete',
  // Data 25/11 → 09/12 (quarta) e Estádio Mundunduleno → Estádio Nacional de Ombaka a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026); hora sem alteração.
  // Quadro «Inversão do campo» a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026, 16:38–16:43):
  // «os dois jogos serão em Estádios da equipa adversária».
  // Hora 15:00 → 16:00, indicação do utilizador (07/12/2026); data, estádio e transmissão sem alteração.
  schedule: { date: '2026-12-09T16:00:00+01:00', stadium: 'Estádio Nacional de Ombaka', scheduleStatus: 'official', source: 'Hora 16:00: indicação do utilizador (07/12/2026); data e estádio: Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026); antes: Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026', stadiumException: 'Jogo do Bravos do Maquis no Estádio Nacional de Ombaka (Benguela) em vez do Estádio Mundunduleno, a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026)', fieldInversionNote: true },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 96), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Bernardo Hossi Nangolo', assistants: ['António Emiliano Livongue', 'Adolfo Luís Mutenha'], fourth: 'João Chipombe' },
  // Resultado e marcadores: captura da Sofascore enviada pelo utilizador (09/12/2026, 19:59). A Sofascore põe o Wiliete
  // como visitado (o jogo foi em Ombaka); no registo oficial a casa é o Bravos: Bravos 2-1 Wiliete, intervalo 1-1.
  // «T. Fota» 5' = Fota/Tiago (#15), «Tony Jose» 48' = Toni (#25), Mabululu 34' (#9). A captura mostra um vermelho aos 80'
  // sem equipa nem jogador: fica de fora até ao relatório do árbitro.
  result: { status: 'finished', homeScore: 2, awayScore: 1, halfTimeScore: '1-1', updatedAt: '2026-12-09T19:59:00+01:00' },
  events: [
    { minute: 5, type: 'goal', team: 'home', player: 'Fota', number: 15, playerId: 'tiago-bravos', detail: '1-0' },
    { minute: 34, type: 'goal', team: 'away', player: 'Mabululu', number: 9, playerId: 'mabululu-wiliete', detail: '1-1' },
    { minute: 48, type: 'goal', team: 'home', player: 'Toni', number: 25, playerId: 'fifa-1v0f2v0', detail: '2-1' },
  ],
  // Escalações e treinadores: Lineup Geral da 12.ª jornada, FC Bravos do Maquis–Wiliete (DCE/ANCAF, 09/12/2026).
  // A folha dá «Abraão» ao n.º 8 e ao n.º 6; nas fichas anteriores o 8 é Ju Cabral e o 6 é Abraão: o 8 fica sem ligação
  // ao plantel até confirmação. A folha indica «Nuno Sumbo» como 4.º árbitro (FCMS n.º 96: João Chipombe); mantém-se o FCMS.
  coaches: { home: 'Sandro Mendes', away: 'Beto Bianchi' },
  lineups: {
    home: [
      { name: 'Nathan', number: 22, position: 'GK', isStarter: true, playerId: 'nathan-bravos' },
      { name: 'Caiser', number: 5, isStarter: true, playerId: 'caiser-bravos' },
      { name: 'Danilson', number: 2, position: 'DEF', isStarter: true, playerId: 'denilson-bravos' },
      { name: 'Cueta', number: 7, position: 'MID', isStarter: true, playerId: 'cueta-bravos' },
      { name: 'Abraão', number: 8, isStarter: true },
      { name: 'Tiago', number: 15, position: 'FWD', isStarter: true, playerId: 'tiago-bravos' },
      { name: 'Osah', number: 16, isStarter: true, playerId: 'fifa-1mrrs47' },
      { name: 'Lopes', number: 18, isStarter: true, playerId: 'antonio-lopes-bravos' },
      { name: 'André', number: 21, isStarter: true, playerId: 'fifa-1mqv606' },
      { name: 'Toni', number: 25, position: 'MID', isStarter: true, playerId: 'fifa-1v0f2v0' },
      { name: 'Milson', number: 29, isStarter: true, playerId: 'fifa-1m8y3d4' },
      { name: 'Saidy', number: 12, position: 'GK', isStarter: false, playerId: 'saidi-bravos' },
      { name: 'Abraão', number: 6, position: 'MID', isStarter: false, playerId: 'abrao-bravos' },
      { name: 'Higino', number: 10, position: 'MID', isStarter: false, playerId: 'higino-bravos' },
      { name: 'Eduwine', number: 17, position: 'FWD', isStarter: false, playerId: 'eduwine-bravos' },
      { name: 'Jorginho', number: 19, position: 'FWD', isStarter: false, playerId: 'jorginho-bravos' },
      { name: 'Lito', number: 23, position: 'FWD', isStarter: false, playerId: 'lito-bravos' },
      { name: 'Caprego', number: 24, position: 'DEF', isStarter: false, playerId: 'caprego-bravos' },
      { name: 'Manico', number: 26, position: 'DEF', isStarter: false, playerId: 'manico-bravos' },
      { name: 'Dabanda', number: 27, position: 'DEF', isStarter: false, playerId: 'dabanda-bravos' },
    ],
    away: [
      { name: 'Nayan', number: 1, position: 'GK', isStarter: true, playerId: 'fifa-1pkwt84' },
      { name: 'Mabululu', number: 9, position: 'FWD', isStarter: true, playerId: 'mabululu-wiliete' },
      { name: 'Silva', number: 3, position: 'DEF', isStarter: true, playerId: 'fifa-1ljz6e0' },
      { name: 'Janderson', number: 6, position: 'MID', isStarter: true, playerId: 'janderson-wiliete' },
      { name: 'Karanga', number: 7, position: 'MID', isStarter: true, playerId: 'fifa-1jsjbh0' },
      { name: 'Mindinho', number: 10, position: 'MID', isStarter: true, playerId: 'fifa-1jru7c5' },
      { name: 'Gibelé', number: 11, position: 'FWD', isStarter: true, playerId: 'fifa-1jsj8t3' },
      { name: 'Balsa', number: 15, position: 'DEF', isStarter: true, playerId: 'fifa-1jjfij0' },
      { name: 'Júnior Goiano', number: 27, position: 'DEF', isStarter: true, playerId: 'fifa-1pnmj53' },
      { name: 'Bito', number: 28, position: 'MID', isStarter: true, playerId: 'fifa-1jrxs05' },
      { name: 'Sidibé', number: 30, position: 'MID', isStarter: true, playerId: 'fifa-1qvfjm7' },
      { name: 'Elber', number: 31, position: 'GK', isStarter: false, playerId: 'fifa-1jm7y97' },
      { name: 'Wiwi', number: 5, position: 'DEF', isStarter: false, playerId: 'fifa-1jsrpl0' },
      { name: 'Macaiabo', number: 16, position: 'MID', isStarter: false, playerId: 'fifa-1k1jsj8' },
      { name: 'Bello', number: 18, position: 'FWD', isStarter: false, playerId: 'bello-lukman-wiliete' },
      { name: 'Merdi', number: 22, isStarter: false },
      { name: 'Ning', number: 25, position: 'FWD', isStarter: false, playerId: 'fifa-1jwu0l8' },
      { name: 'Nelo', number: 26, position: 'DEF', isStarter: false, playerId: 'fifa-1jz4n21' },
      { name: 'Célio Zua', number: 32, position: 'MID', isStarter: false, playerId: 'fifa-1m95s64' },
      { name: 'Valter Monteiro', number: 35, position: 'MID', isStarter: false, playerId: 'valter-monteiro' },
    ],
  },
});
