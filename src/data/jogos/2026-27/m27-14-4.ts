// 14.ª jornada · Estrela 1.º de Maio–Wiliete de Benguela
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-14-4',
  round: 14,
  homeTeamId: 'primeiromaio',
  awayTeamId: 'wiliete',
  // Zsports retirada: «sem transmissão tv», Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 07/12/2026); data, hora e estádio sem alteração.
  schedule: { date: '2026-12-13T15:30:00+01:00', stadium: 'Estádio Municipal de Benguela', scheduleStatus: 'official', source: 'Sem transmissão televisiva (Rádio 5): Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 07/12/2026); Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Estádio da lista oficial de estádios das equipas (28/09/2026).
  // Resultado e marcador: captura da app de resultados enviada pelo utilizador (13/12/2026, 21:59): 0-1, intervalo 0-0, Mabululu 90'+1. A confirmar no relatório do árbitro.
  result: { status: 'finished', homeScore: 0, awayScore: 1, halfTimeScore: '0-0', updatedAt: '2026-12-13T17:30:00+01:00' },
  events: [
    { minute: 91, type: 'goal', team: 'away', player: 'Mabululu', number: 9, playerId: 'mabululu-wiliete', detail: "90'+1 · 0-1" },
  ],
});
