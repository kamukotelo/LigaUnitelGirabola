// 5.ª jornada · Sagrada Esperança–Petro de Luanda
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-5-3',
  round: 5,
  homeTeamId: 'sagrada',
  awayTeamId: 'petro',
  schedule: { date: '2026-12-09T15:00:00+01:00', stadium: 'Estádio do Sagrada Esperança', scheduleStatus: 'official', broadcaster: 'ZAP', source: 'Data final comunicada pela ANCAF a 30/09/2026; transmissão ZAP: Diretor de Competições DCE/ANCAF (Emanuel Valodia, 02/12/2026)' },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 40), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Nelson Agostinho da Silva', assistants: ['Domingos Jacinto Francisco Ferreira', 'Lourenço Manuel João'], fourth: 'Donaciano Mulumba' },
  // Resultado e marcadores do Petro: mensagem do Futebol Total enviada pelo utilizador (09/12/2026, 21:53): Sagrada 1-3
  // Petro, golos de Tiago Reis (#23), Deybi Flores (#12) e Eddie Afonso (#25). Sem minutos nem intervalo; o marcador do
  // golo do Sagrada ainda não é conhecido. Tudo a confirmar no Relatório do Árbitro.
  result: { status: 'finished', homeScore: 1, awayScore: 3, updatedAt: '2026-12-09T21:53:00+01:00' },
  events: [
    { type: 'goal', team: 'away', player: 'Tiago Reis', number: 23, playerId: 'tiago-reis' },
    { type: 'goal', team: 'away', player: 'Deybi Flores', number: 12, playerId: 'deybi-flores' },
    { type: 'goal', team: 'away', player: 'Eddie Afonso', number: 25, playerId: 'eddie-afonso' },
    { type: 'goal', team: 'home', player: 'Por identificar', detail: 'Golo do Sagrada Esperança (marcador e minuto por confirmar)' },
  ],
});
