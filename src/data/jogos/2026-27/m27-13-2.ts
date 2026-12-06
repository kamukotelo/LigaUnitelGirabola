// 13.ª jornada · São Salvador–Recreativo do Libolo
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-13-2',
  round: 13,
  homeTeamId: 'saosalvador',
  awayTeamId: 'libolo',
  schedule: { date: '2026-12-06T15:00:00+01:00', stadium: 'Estádio Álvaro Buta', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 102), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Paulo Sérgio Moreira', assistants: ['Segunda Chisseque Francisco', 'Lídio Chicomo Cuimbra'], fourth: 'Bernardo Kenge Mário' },
  // Resultado e marcadores: captura da Sofascore enviada pelo utilizador (06/12/2026, 18:16): 1-1, intervalo 1-1.
  // Anderson Mputa 7' (#26, São Salvador). «Marcos Kipulu» 34' ligado a Marcos (#3), o único Marcos inscrito pelo Libolo
  // (nas fichas anteriores aparece como «Marcos Benua»): confirmar no Relatório do Árbitro.
  result: { status: 'finished', homeScore: 1, awayScore: 1, halfTimeScore: '1-1', updatedAt: '2026-12-06T18:16:00+01:00' },
  events: [
    { minute: 7, type: 'goal', team: 'home', player: 'Anderson Mputa', number: 26, playerId: 'fifa-1k2pyw6', detail: '1-0' },
    { minute: 34, type: 'goal', team: 'away', player: 'Marcos', number: 3, playerId: 'marcos-libolo', detail: '1-1' },
  ],
});
