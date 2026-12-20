// 15.ª jornada · FC Cabinda–CR Caála
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-15-1',
  round: 15,
  homeTeamId: 'cabinda',
  awayTeamId: 'caala',
  // Estádio França N’dalu → Estádio do Tafe, estádio da casa do FC Cabinda (DCE/ANCAF, 05/11/2026).
  schedule: { date: '2026-12-19T15:00:00+01:00', stadium: 'Estádio do Tafe', scheduleStatus: 'official', source: 'Estádio do Tafe: Diretor de Competições DCE/ANCAF (Emanuel Valodia, 05/11/2026); Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Resultado e marcadores: captura da Sofascore enviada pelo utilizador (20/12/2026, 10:50): 1-1, intervalo 1-0.
  // Mário Chiwale Caluaco da Silva 26' (#24, FC Cabinda) e Tchaba 71' (#3, CR Caála), pelas fichas anteriores.
  result: { status: 'finished', homeScore: 1, awayScore: 1, halfTimeScore: '1-0', updatedAt: '2026-12-20T10:50:00+01:00' },
  events: [
    { minute: 26, type: 'goal', team: 'home', player: 'Mário da Silva', number: 24, playerId: 'fifa-1ljjyh4', detail: '1-0' },
    { minute: 71, type: 'goal', team: 'away', player: 'Tchaba', number: 3, playerId: 'fifa-1lb66s2', detail: '1-1' },
  ],
});
