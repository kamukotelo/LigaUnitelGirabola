// 13.ª jornada · GD Interclube–CR Caála
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-13-1',
  round: 13,
  homeTeamId: 'interclube',
  awayTeamId: 'caala',
  schedule: { date: '2026-12-05T16:00:00+01:00', stadium: 'Estádio 22 de Junho', scheduleStatus: 'official', broadcaster: 'Zsports', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026; estádio indicado na mensagem Futebol Total enviada pelo administrador em 16/11/2026' },
  // Equipa de arbitragem: FCMS «Oficiais da partida» (n.º 101), enviada pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 04/12/2026).
  officials: { referee: 'Chitano Domingos Francisco', assistants: ['Wilson Valdmiro Ntyamba', 'Andália Bimbi Francisco Jeremias'], fourth: 'Rafael Miguel Dala' },
  // Escalações e treinadores: Lineup Geral da 13.ª jornada (DCE/ANCAF, 05/12/2026).
  coaches: { home: 'Divaldo Alves', away: 'Artur Correia' },
  lineups: {
    home: [
      { name: 'Rui', number: 22, position: 'GK', isStarter: true, playerId: 'fifa-1jtvf71' },
      { name: 'Lionel', number: 2, position: 'DEF', isStarter: true, playerId: 'fifa-1pny691' },
      { name: 'Salomão', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1jtv4k9' },
      { name: 'Além', number: 6, position: 'MID', isStarter: true, playerId: 'fifa-1jtv3g3' },
      { name: 'Alcides', number: 14, position: 'MID', isStarter: true, playerId: 'fifa-1kz4cq5' },
      { name: 'Nandinho', number: 25, position: 'DEF', isStarter: true, playerId: 'fifa-1jsrqx5' },
      { name: 'Moisés', number: 28, position: 'DEF', isStarter: true, playerId: 'fifa-1lzlzp0' },
      { name: 'Betinho', number: 29, position: 'FWD', isStarter: true, playerId: 'fifa-1k0sa99' },
      { name: 'Boiado', number: 30, position: 'FWD', isStarter: true, playerId: 'fifa-1jzyk44' },
      { name: 'Caneta', number: 32, position: 'MID', isStarter: true, playerId: 'fifa-1k26vw6' },
      { name: 'Vata', number: 35, position: 'FWD', isStarter: true, playerId: 'fifa-1nw4p04' },
      { name: 'Panzo', number: 12, position: 'GK', isStarter: false, playerId: 'fifa-1jz6pv1' },
      { name: 'Banza', number: 7, position: 'FWD', isStarter: false, playerId: 'patrick-banza-interclube' },
      { name: 'Gaby', number: 8, position: 'MID', isStarter: false, playerId: 'fifa-1qfxvu3' },
      { name: 'Sucuya', number: 10, position: 'FWD', isStarter: false },
      { name: 'Peter Lwasa', number: 11, isStarter: false, playerId: 'peter-lwasa-interclube' },
      { name: 'Walter', number: 20, position: 'FWD', isStarter: false, playerId: 'fifa-1uz41e0' },
      { name: 'Altura', number: 23, position: 'DEF', isStarter: false, playerId: 'fifa-1m7hyz3' },
      { name: 'Toy', number: 26, position: 'DEF', isStarter: false, playerId: 'fifa-1t9mip7' },
      { name: 'Afonso', number: 36, position: 'FWD', isStarter: false, playerId: 'fifa-1ni2dp9' },
    ],
    away: [
      { name: 'Fany', number: 30, position: 'GK', isStarter: true, playerId: 'fifa-1k0ag17' },
      { name: 'Vieira', number: 16, position: 'DEF', isStarter: true, playerId: 'fifa-1jzj8y2' },
      { name: 'Tchaba', number: 3, position: 'DEF', isStarter: true, playerId: 'fifa-1lb66s2' },
      { name: 'Benvindo', number: 4, position: 'MID', isStarter: true, playerId: 'fifa-1jz4pi8' },
      { name: 'Kuxixima', number: 7, position: 'FWD', isStarter: true, playerId: 'cuxixima-caala' },
      { name: 'Valegol', number: 9, position: 'FWD', isStarter: true, playerId: 'fifa-1k0r4w6' },
      { name: 'Jó Vidal', number: 15, position: 'DEF', isStarter: true, playerId: 'fifa-1jsrqb0' },
      { name: 'Putchú', number: 21, position: 'DEF', isStarter: true, playerId: 'fifa-1jzhzh1' },
      { name: 'Neidy Bicho', number: 23, position: 'MID', isStarter: true, playerId: 'lisneu-caala' },
      { name: 'Manucho', number: 27, position: 'FWD', isStarter: true, playerId: 'fifa-1r8lp51' },
      { name: 'Ifoni', number: 28, isStarter: true, playerId: 'ifony-caala' },
      { name: 'Landú', number: 22, position: 'GK', isStarter: false, playerId: 'fifa-1k002p8' },
      { name: 'Cláudio', number: 8, position: 'MID', isStarter: false, playerId: 'fifa-1k0rem6' },
      { name: 'Aisson', number: 10, position: 'MID', isStarter: false, playerId: 'fifa-1jwgzb2' },
      { name: 'Lamine Moro', number: 18, isStarter: false, playerId: 'lamine-moro-caala' },
      { name: 'Be Ngueve', number: 19, position: 'MID', isStarter: false, playerId: 'fifa-1lda172' },
      { name: 'Nelinho', number: 20, position: 'MID', isStarter: false, playerId: 'fifa-1muvv97' },
      { name: 'Félix II', number: 33, position: 'FWD', isStarter: false, playerId: 'fifa-1uy6ar6' },
      { name: 'Caio Pinho', number: 35, isStarter: false },
      { name: 'Yano', number: 38, isStarter: false, playerId: 'adriano-nicolau-caala' },
    ],
  },
  // Resultado e marcador: captura da Sofascore enviada pelo utilizador (05/12/2026, 20:47): 0-1, intervalo 0-1.
  // A captura atribui o golo (19') a «Alberto Calepi», nome que não consta da ficha do Caála (é o nome civil do Deco,
  // do 1.º de Maio): fica por identificar até ao relatório do árbitro.
  result: { status: 'finished', homeScore: 0, awayScore: 1, halfTimeScore: '0-1', updatedAt: '2026-12-05T20:47:00+01:00' },
  events: [
    { minute: 19, type: 'goal', team: 'away', player: 'Por identificar', detail: '0-1 · «Alberto Calepi» na captura' },
  ],
});
