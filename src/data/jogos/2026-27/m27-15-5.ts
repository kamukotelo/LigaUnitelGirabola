// 15.ª jornada · Estrela 1.º de Maio–Desportivo da Huíla
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-15-5',
  round: 15,
  homeTeamId: 'primeiromaio',
  awayTeamId: 'desphuila',
  schedule: { date: '2026-12-20T15:30:00+01:00', stadium: 'Estádio Municipal de Benguela', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Estádio da lista oficial de estádios das equipas (28/09/2026).
  // Resultado: captura da Sofascore enviada pelo utilizador (20/12/2026, 17:56): 0-0, intervalo 0-0.
  result: { status: 'finished', homeScore: 0, awayScore: 0, halfTimeScore: '0-0', updatedAt: '2026-12-20T17:56:00+01:00' },
});
