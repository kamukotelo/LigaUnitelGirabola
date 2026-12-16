// 15.ª jornada · Wiliete de Benguela–GD Interclube
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-15-3',
  round: 15,
  homeTeamId: 'wiliete',
  awayTeamId: 'interclube',
  // Hora 18:00 → 17:00 a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026, 17:12); data, estádio e transmissão sem alteração.
  schedule: { date: '2026-12-16T17:00:00+01:00', stadium: 'Estádio Nacional de Ombaka', scheduleStatus: 'official', broadcaster: 'Zsports', source: 'Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026, 17:12): 17:00; data, estádio e Zsports: Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Escalações, treinadores e equipa de arbitragem: Lineup Geral da 15.ª jornada (DCE/ANCAF, 16/12/2026). A folha só
  // traz nomes curtos dos árbitros; nomes completos como já constam de outros jogos. Treinador do Wiliete na folha:
  // Mário Soares. A folha não indica capitães.
  officials: { referee: 'Gilberto Bernardino Kativa', assistants: ['Jerson Emiliano dos Santos', 'Jeremias Sessenta Cafussa'], fourth: 'Flamel Victorino Matos' },
  coaches: { home: 'Mário Soares', away: 'Divaldo Alves' },
  lineups: {
    home: [
      { name: 'Nayan', number: 1, position: 'GK', isStarter: true, playerId: 'fifa-1pkwt84' },
      { name: 'Mabululu', number: 9, position: 'FWD', isStarter: true, playerId: 'mabululu-wiliete' },
      { name: 'Wiwi', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1jsrpl0' },
      { name: 'Karanga', number: 7, position: 'MID', isStarter: true, playerId: 'fifa-1jsjbh0' },
      { name: 'Mule', number: 8, position: 'MID', isStarter: true, playerId: 'fifa-1k39nk6' },
      { name: 'Mindinho', number: 10, position: 'MID', isStarter: true, playerId: 'fifa-1jru7c5' },
      { name: 'Gibelé', number: 11, position: 'FWD', isStarter: true, playerId: 'fifa-1jsj8t3' },
      { name: 'Giovani', number: 17, position: 'DEF', isStarter: true, playerId: 'fifa-1jwu6z0' },
      { name: 'Júnior Goiano', number: 27, position: 'DEF', isStarter: true, playerId: 'fifa-1pnmj53' },
      { name: 'Bito', number: 28, position: 'MID', isStarter: true, playerId: 'fifa-1jrxs05' },
      { name: 'Julinho', number: 29, isStarter: true, playerId: 'julinho-wiliete' },
      { name: 'Elber', number: 31, position: 'GK', isStarter: false, playerId: 'fifa-1jm7y97' },
      { name: 'Janderson', number: 6, position: 'MID', isStarter: false, playerId: 'janderson-wiliete' },
      { name: 'Buba Jammeh', number: 14, isStarter: false },
      { name: 'Bello', number: 18, position: 'FWD', isStarter: false, playerId: 'bello-lukman-wiliete' },
      { name: 'Merdi', number: 22, isStarter: false },
      { name: 'Ning', number: 25, position: 'FWD', isStarter: false, playerId: 'fifa-1jwu0l8' },
      { name: 'Nelo', number: 26, position: 'DEF', isStarter: false, playerId: 'fifa-1jz4n21' },
      { name: 'Sidibé', number: 30, position: 'MID', isStarter: false, playerId: 'fifa-1qvfjm7' },
      { name: 'Valter Monteiro', number: 35, position: 'MID', isStarter: false, playerId: 'valter-monteiro' },
    ],
    away: [
      { name: 'Rui', number: 22, position: 'GK', isStarter: true, playerId: 'fifa-1jtvf71' },
      { name: 'Lionel', number: 2, position: 'DEF', isStarter: true, playerId: 'fifa-1pny691' },
      { name: 'Salomão', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1jtv4k9' },
      { name: 'Peter Lwasa', number: 11, isStarter: true, playerId: 'peter-lwasa-interclube' },
      { name: 'Alcides', number: 14, position: 'MID', isStarter: true, playerId: 'fifa-1kz4cq5' },
      { name: 'Nandinho', number: 25, position: 'DEF', isStarter: true, playerId: 'fifa-1jsrqx5' },
      { name: 'Moisés', number: 28, position: 'DEF', isStarter: true, playerId: 'fifa-1lzlzp0' },
      { name: 'Betinho', number: 29, position: 'FWD', isStarter: true, playerId: 'fifa-1k0sa99' },
      { name: 'Boiado', number: 30, position: 'FWD', isStarter: true, playerId: 'fifa-1jzyk44' },
      { name: 'Caneta', number: 32, position: 'MID', isStarter: true, playerId: 'fifa-1k26vw6' },
      { name: 'Pitroipa', number: 38, position: 'FWD', isStarter: true, playerId: 'fifa-1scciv4' },
      { name: 'Panzo', number: 12, position: 'GK', isStarter: false, playerId: 'fifa-1jz6pv1' },
      { name: 'Sucuya', number: 10, position: 'FWD', isStarter: false },
      { name: 'Anderson', number: 17, position: 'MID', isStarter: false, playerId: 'fifa-1muazf5' },
      { name: 'Altura', number: 23, position: 'DEF', isStarter: false, playerId: 'fifa-1m7hyz3' },
      { name: 'Toy', number: 26, position: 'DEF', isStarter: false, playerId: 'fifa-1t9mip7' },
      { name: 'Beny', number: 27, position: 'DEF', isStarter: false, playerId: 'fifa-1k1ket3' },
      { name: 'Vata', number: 35, position: 'FWD', isStarter: false, playerId: 'fifa-1nw4p04' },
      { name: 'Afonso', number: 36, position: 'FWD', isStarter: false, playerId: 'fifa-1ni2dp9' },
      { name: 'Sandro', number: 37, position: 'MID', isStarter: false, playerId: 'fifa-1jrkqx3' },
    ],
  },
  // Resultado e marcadores: captura de app de resultados enviada pelo utilizador (16/12/2026, 20:02): Wiliete 2-0 Interclube,
  // intervalo 1-0, Julinho 24' e «Ningui» 85'. «Ningui» = Ning (#25, suplente na ficha). Sem cartões nem substituições
  // até chegar o Relatório do Árbitro.
  result: { status: 'finished', homeScore: 2, awayScore: 0, halfTimeScore: '1-0', updatedAt: '2026-12-16T20:02:00+01:00' },
  events: [
    { minute: 24, type: 'goal', team: 'home', player: 'Julinho', number: 29, playerId: 'julinho-wiliete', detail: '1-0' },
    { minute: 85, type: 'goal', team: 'home', player: 'Ning', number: 25, playerId: 'fifa-1jwu0l8', detail: '2-0' },
  ],
});
