// 13.ª jornada · Kabuscorp SC–Académica do Lobito
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-13-4',
  round: 13,
  homeTeamId: 'kabuscorp',
  awayTeamId: 'lobito',
  schedule: { date: '2026-12-05T15:30:00+01:00', stadium: 'Estádio França N’dalu', scheduleStatus: 'official', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026; estádio indicado na mensagem Futebol Total enviada pelo administrador em 16/11/2026', stadiumException: 'Jogo no Estádio França N’dalu em vez do Estádio 22 de Junho habitual do Kabuscorp, conforme mensagem Futebol Total enviada pelo administrador em 16/11/2026' },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 99), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Sanda Mateus Miguel Kitu', assistants: ['Natarino António Soares', 'Nelson Lutumba Quiala'], fourth: 'Bernardo Francisco Moreira' },
});
