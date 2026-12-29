// 16.ª jornada · Petro de Luanda–Desportivo da Lunda Sul
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-16-4',
  round: 16,
  homeTeamId: 'petro',
  awayTeamId: 'lundasul',
  // Hora 17:30 → 17:45 (jogos do Petro em casa) a pedido do Diretor de Competições DCE/ANCAF (Emanuel Valodia, WhatsApp, 29/12/2026, 12:09); data, estádio e transmissão sem alteração.
  schedule: { date: '2027-01-27T17:45:00+01:00', stadium: 'Estádio 11 de Novembro', scheduleStatus: 'official', broadcaster: 'Zsports', source: 'Hora 17:45: Diretor de Competições DCE/ANCAF (Emanuel Valodia, WhatsApp, 29/12/2026); restante: Mapa da 16.ª jornada — imagens recebidas em 28/12/2026' },
});
