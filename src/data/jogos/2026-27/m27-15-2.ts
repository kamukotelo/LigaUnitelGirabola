// 15.ª jornada · São Salvador–Kabuscorp SC
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-15-2',
  round: 15,
  homeTeamId: 'saosalvador',
  awayTeamId: 'kabuscorp',
  // Transmissão Zsports retirada a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, 16/12/2026, ~16:58):
  // «A Zap disse agr mesmo que não irá transmitir esse jogo». Fica a Rádio 5 (por omissão); data, hora e estádio sem alteração.
  schedule: { date: '2026-12-20T15:00:00+01:00', stadium: 'Estádio Álvaro Buta', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026; sem Zsports: Diretor de Competições DCE/ANCAF (Emanuel Valodia, 16/12/2026)' },
  // Resultado e marcadores: captura da Sofascore enviada pelo utilizador (20/12/2026, 17:22): 1-1, intervalo 1-1.
  // «J. Paciência» = Jó Paciência (#19, Kabuscorp) e Samuel (#21, São Salvador), pelas fichas anteriores.
  result: { status: 'finished', homeScore: 1, awayScore: 1, halfTimeScore: '1-1', updatedAt: '2026-12-20T17:22:00+01:00' },
  events: [
    { minute: 16, type: 'goal', team: 'away', player: 'Jó Paciência', number: 19, playerId: 'fifa-1jm8hd7', detail: '0-1' },
    { minute: 33, type: 'goal', team: 'home', player: 'Samuel', number: 21, playerId: 'fifa-1k2pdb8', detail: '1-1' },
  ],
});
