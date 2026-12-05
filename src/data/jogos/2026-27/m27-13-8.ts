// 13.ª jornada · Sagrada Esperança–FC Luanda
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-13-8',
  round: 13,
  homeTeamId: 'sagrada',
  awayTeamId: 'fcluanda',
  schedule: { date: '2026-12-05T15:00:00+01:00', stadium: 'Estádio do Sagrada Esperança', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 98), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Aldair Quissanga Rodrigues Carmelino', assistants: ['Nery Domingos Pereira Amador da Silva', 'Januário Simões Francisco'], fourth: 'Donaciano Mulumba' },
  // Resultado e marcadores: captura da Sofascore enviada pelo utilizador (05/12/2026, 20:47): 3-0, intervalo 0-0.
  // «L. Tati» = Luís Tati (#20); «M. Dala» = Melono Dala (#11); Dabanda (#7).
  result: { status: 'finished', homeScore: 3, awayScore: 0, halfTimeScore: '0-0', updatedAt: '2026-12-05T20:47:00+01:00' },
  events: [
    { minute: 56, type: 'goal', team: 'home', player: 'Luís Tati', number: 20, playerId: 'luis-tati-sagrada', detail: '1-0' },
    { minute: 81, type: 'goal', team: 'home', player: 'Melono Dala', number: 11, playerId: 'melono-sagrada', detail: '2-0' },
    { minute: 84, type: 'goal', team: 'home', player: 'Dabanda', number: 7, playerId: 'dabanda-sagrada', detail: '3-0' },
  ],
});
