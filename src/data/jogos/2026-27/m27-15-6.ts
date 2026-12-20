// 15.ª jornada · Sagrada Esperança–Académica do Lobito
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-15-6',
  round: 15,
  homeTeamId: 'sagrada',
  awayTeamId: 'lobito',
  schedule: { date: '2026-12-19T15:00:00+01:00', stadium: 'Estádio do Sagrada Esperança', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Resultado e marcadores: captura da Sofascore enviada pelo utilizador (20/12/2026, 10:51): 4-0, intervalo 1-0.
  // Mafuta 20' (#24), «M. Dala» = Melono Dala (#11), «D. Kandumba» (#34) e Jorge (#9), pelas fichas anteriores do Sagrada.
  result: { status: 'finished', homeScore: 4, awayScore: 0, halfTimeScore: '1-0', updatedAt: '2026-12-20T10:51:00+01:00' },
  events: [
    { minute: 20, type: 'goal', team: 'home', player: 'Mafuta', number: 24, playerId: 'afonso-sagrada', detail: '1-0' },
    { minute: 50, type: 'goal', team: 'home', player: 'Melono Dala', number: 11, playerId: 'melono-sagrada', detail: '2-0' },
    { minute: 76, type: 'goal', team: 'home', player: 'Kandumba', number: 34, playerId: 'fifa-1jrv034', detail: '3-0' },
    { minute: 86, type: 'goal', team: 'home', player: 'Jorge', number: 9, playerId: 'jorge-sagrada', detail: '4-0' },
  ],
});
