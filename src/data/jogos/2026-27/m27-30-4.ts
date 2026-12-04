// 30.ª jornada · Recreativo do Libolo–Desportivo da Lunda Sul
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-30-4',
  round: 30,
  homeTeamId: 'libolo',
  awayTeamId: 'lundasul',
  // Estádio Mário Pacheco → Estádio do Sagrada Esperança (inversão do campo, contrapartida do m27-15-4) e quadro
  // «Inversão do campo», a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, 04/12/2026); data e hora
  // continuam provisórias (Programa da 2.ª volta fixa só o fim de semana).
  schedule: { date: '2027-05-15T14:00:00+00:00', stadium: 'Estádio do Sagrada Esperança', scheduleStatus: 'provisional', source: 'Estádio do Sagrada Esperança (inversão do campo): Diretor de Competições DCE/ANCAF (Emanuel Valodia, 04/12/2026); fim de semana: Programa da 2.ª volta DCE/ANCAF 2026-27', stadiumException: 'Jogo do Libolo no Estádio do Sagrada Esperança (casa do Lunda Sul) em vez do Estádio Mário Pacheco, por inversão do campo (o m27-15-4 passou para o Mário Pacheco), a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, 04/12/2026)', fieldInversionNote: true },
});
