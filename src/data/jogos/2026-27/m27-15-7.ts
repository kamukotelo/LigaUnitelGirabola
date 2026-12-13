// 15.ª jornada · FC Luanda–Petro de Luanda
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-15-7',
  round: 15,
  homeTeamId: 'fcluanda',
  awayTeamId: 'petro',
  // Terça 15/12 → quarta 16/12 (mesma hora e estádio), indicação do Diretor de Competições (Emanuel Valodia, 05/11/2026).
  // Quarta 16/12 → terça 15/12 (grupo DCE, 13:23) → segunda 14/12 (mensagem do Diretor, 16:04), mesma hora, estádio e Zsports: Diretor de Competições DCE/ANCAF (Emanuel Valodia, 18/11/2026).
  // Segunda 14/12 → domingo 13/12 (mesma hora, estádio e Zsports): Diretor de Competições DCE/ANCAF (Emanuel Valodia, 01/12/2026).
  schedule: { date: '2026-12-13T15:30:00+01:00', stadium: 'Estádio França N’dalu', scheduleStatus: 'official', broadcaster: 'Zsports', source: 'Diretor de Competições DCE/ANCAF (Emanuel Valodia, 01/12/2026): dia 13/12 (antes 14/12, 18/11/2026, 16:04; 15/12, grupo DCE 18/11/2026; 16/12, indicação de 05/11/2026); hora, estádio e Zsports: Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas, recebido em 29/10/2026' },
  // Resultado e marcadores: captura da app de resultados enviada pelo utilizador (13/12/2026, 21:59): 0-4, intervalo 0-1, «D. Flores» 24', «I. Panda» 46',
  // «T. Reis» 69' e 81'. A confirmar no relatório do árbitro.
  result: { status: 'finished', homeScore: 0, awayScore: 4, halfTimeScore: '0-1', updatedAt: '2026-12-13T17:30:00+01:00' },
  events: [
    { minute: 24, type: 'goal', team: 'away', player: 'Deybi Flores', number: 12, playerId: 'deybi-flores', detail: '0-1' },
    { minute: 46, type: 'goal', team: 'away', player: 'Ilídio Panda', number: 33, playerId: 'ilidio-panda', detail: '0-2' },
    { minute: 69, type: 'goal', team: 'away', player: 'Tiago Reis', number: 23, playerId: 'tiago-reis', detail: '0-3' },
    { minute: 81, type: 'goal', team: 'away', player: 'Tiago Reis', number: 23, playerId: 'tiago-reis', detail: '0-4' },
  ],
});
