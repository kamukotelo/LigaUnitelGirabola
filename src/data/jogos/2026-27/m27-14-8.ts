// 14.ª jornada · FC Luanda–Bravos do Maquis
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-14-8',
  round: 14,
  homeTeamId: 'fcluanda',
  awayTeamId: 'bravos',
  // Data 13/12 → 11/12 (grupo DCE, 13:05) → sexta 18/12 (mensagem do Diretor, 16:30): Diretor de Competições DCE/ANCAF (Emanuel Valodia, 18/11/2026); hora e estádio sem alteração.
  schedule: { date: '2026-12-18T15:30:00+01:00', stadium: 'Estádio França N’dalu', scheduleStatus: 'official', source: 'Diretor de Competições DCE/ANCAF (Emanuel Valodia, 18/11/2026, 16:30): sexta 18/12 (antes 11/12, grupo DCE 18/11/2026); antes: Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Resultado e marcadores: cartaz «Fim de jogo» (Visualfoot) enviado pelo utilizador (18/12/2026): FC Luanda 3-2 Bravos,
  // golos de Chiquinho (2) e Kaba (FC Luanda), Milson e Jorginho (Bravos). Sem minutos nem intervalo. Chiquinho = #9 do
  // FC Luanda nas fichas; Kaba (#11) ainda sem página de jogador. Tudo a confirmar no Relatório do Árbitro.
  result: { status: 'finished', homeScore: 3, awayScore: 2, updatedAt: '2026-12-18T18:00:00+01:00' },
  events: [
    { type: 'goal', team: 'home', player: 'Chiquinho', number: 9, playerId: 'fifa-1l11132' },
    { type: 'goal', team: 'home', player: 'Chiquinho', number: 9, playerId: 'fifa-1l11132' },
    { type: 'goal', team: 'home', player: 'Kaba', number: 11 },
    { type: 'goal', team: 'away', player: 'Milson', number: 29, playerId: 'fifa-1m8y3d4' },
    { type: 'goal', team: 'away', player: 'Jorginho', number: 19, playerId: 'jorginho-bravos' },
  ],
});
