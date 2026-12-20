// 15.ª jornada · Desportivo da Lunda Sul–Recreativo do Libolo
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-15-4',
  round: 15,
  homeTeamId: 'lundasul',
  awayTeamId: 'libolo',
  // Estádio do Sagrada Esperança → Estádio Mário Pacheco (inversão do campo) e quadro «Inversão do campo», a pedido do
  // Diretor de Competições DCE/ANCAF (Emanuel Valodia, 02/12/2026); data, hora e transmissão sem alteração.
  schedule: { date: '2026-12-20T15:00:00+01:00', stadium: 'Estádio Mário Pacheco', scheduleStatus: 'official', source: 'Diretor de Competições DCE/ANCAF (Emanuel Valodia, 02/12/2026): Estádio Mário Pacheco (inversão do campo); data e hora: Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026', stadiumException: 'Jogo do Lunda Sul no Estádio Mário Pacheco (casa do Libolo) em vez do Estádio do Sagrada Esperança, por inversão do campo, a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, 02/12/2026)', fieldInversionNote: true },
  // Resultado: mensagem do Futebol Total enviada pelo utilizador (20/12/2026, 20:05): 0-0.
  result: { status: 'finished', homeScore: 0, awayScore: 0, halfTimeScore: '0-0', updatedAt: '2026-12-20T20:05:00+01:00' },
});
