// 12.ª jornada · FC Luanda–Desportivo da Lunda Sul
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-12-7',
  round: 12,
  homeTeamId: 'fcluanda',
  awayTeamId: 'lundasul',
  schedule: { date: '2026-11-29T15:30:00+01:00', stadium: 'Estádio França N’dalu', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Resultado e marcador: captura da Sofascore enviada pelo utilizador (29/11/2026, 20:10): 0-1, intervalo 0-0,
  // Manucho 59' (#19 do Lunda Sul nas fichas anteriores).
  result: { status: 'finished', homeScore: 0, awayScore: 1, halfTimeScore: '0-0', updatedAt: '2026-11-29T20:10:00+01:00' },
  events: [
    { minute: 59, type: 'goal', team: 'away', player: 'Manucho', number: 19, playerId: 'manucho-lunda-sul', detail: '0-1' },
  ],
});
