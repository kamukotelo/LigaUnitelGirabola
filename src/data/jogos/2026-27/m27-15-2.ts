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
});
