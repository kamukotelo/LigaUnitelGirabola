// 20.ª jornada · Petro de Luanda–Sagrada Esperança
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-20-3',
  round: 20,
  homeTeamId: 'petro',
  awayTeamId: 'sagrada',
  // Hora 17:30 → 17:45 (jogos do Petro em casa) a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, WhatsApp, 29/12/2026, 12:09); data, estádio e transmissão sem alteração.
  schedule: { date: '2027-02-14T17:45:00+01:00', stadium: 'Estádio 11 de Novembro', scheduleStatus: 'official', broadcaster: 'Zsports', source: 'Hora 17:45: Diretor de Competições DCE/ANCAF (Emanuel Valodia, WhatsApp, 29/12/2026); restante: Mapa da 20.ª jornada — imagens recebidas em 28/12/2026' },
});
