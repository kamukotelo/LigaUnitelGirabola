// 13.ª jornada · FC Cabinda–Estrela 1.º de Maio
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-13-3',
  round: 13,
  homeTeamId: 'cabinda',
  awayTeamId: 'primeiromaio',
  // Estádio França N’dalu → Estádio do Tafe, estádio da casa do FC Cabinda (DCE/ANCAF, 05/11/2026).
  schedule: { date: '2026-12-05T15:00:00+01:00', stadium: 'Estádio do Tafe', scheduleStatus: 'official', source: 'Estádio do Tafe: Diretor de Competições DCE/ANCAF (Emanuel Valodia, 05/11/2026); Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 97), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Nelson Agostinho da Silva', assistants: ['Domingos Jacinto Francisco Ferreira', 'António Domingos Miguel'], fourth: 'Carlos Armando da Silva' },
});
