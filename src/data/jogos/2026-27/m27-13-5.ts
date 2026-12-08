// 13.ª jornada · Wiliete de Benguela–Petro de Luanda
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-13-5',
  round: 13,
  homeTeamId: 'wiliete',
  awayTeamId: 'petro',
  // Data e hora 02/12, 18:00 → 24/12 (quinta), 17:00 a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026); estádio e transmissão sem alteração.
  // 24/12, 17:00 retirado: «data a anunciar», Diretor de Competições DCE/ANCAF (Emanuel Valodia, 30/11/2026). A data abaixo é só
  // a última marcada e não era mostrada enquanto `postponed` esteve ativo.
  // Nova data: quarta 23/12, 15:30, Diretor de Competições DCE/ANCAF (Emanuel Valodia, 07/12/2026); estádio e transmissão sem alteração.
  // Hora 15:30 → 16:00: versão corrigida do comunicado da DCE de 07/12/2026 (recebida a 08/12/2026).
  schedule: { date: '2026-12-23T16:00:00+01:00', stadium: 'Estádio Nacional de Ombaka', scheduleStatus: 'official', broadcaster: 'Zsports', source: 'Comunicado da Direção de Competições da ANCAF de 07/12/2026 (oficialização da data, versão corrigida): quarta 23/12, 16:00; antes: data a anunciar (30/11/2026); Diretor de Competições DCE/ANCAF (Emanuel Valodia, grupo DCE, 18/11/2026); antes: Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
});
