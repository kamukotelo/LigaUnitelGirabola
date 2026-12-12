// 14.ª jornada · Académica do Lobito–Desportivo da Lunda Sul
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-14-5',
  round: 14,
  homeTeamId: 'lobito',
  awayTeamId: 'lundasul',
  schedule: { date: '2026-12-12T15:30:00+01:00', stadium: 'Estádio Nacional de Ombaka', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // A Académica recebe no Estádio Nacional de Ombaka (indicação de 28/09/2026).
  // Resultado e marcador: captura da app de resultados enviada pelo utilizador (12/12/2026, 17:54): 0-2, intervalo 0-1,
  // Joca 45'+2. A captura não diz quem marcou o 2.º golo (90'+7): fica por identificar até ao relatório do árbitro.
  result: { status: 'finished', homeScore: 0, awayScore: 2, halfTimeScore: '0-1', updatedAt: '2026-12-12T17:30:00+01:00' },
  events: [
    { minute: 47, type: 'goal', team: 'away', player: 'Joca', number: 27, playerId: 'joca-lunda-sul', detail: "45'+2 · 0-1" },
    { minute: 97, type: 'goal', team: 'away', player: 'Por identificar', detail: "90'+7 · 0-2" },
  ],
});
