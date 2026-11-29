// 12.ª jornada · Estrela 1.º de Maio–GD Interclube
import { defineMatch } from '../tipos';

export default defineMatch({
  id: 'm27-12-2',
  round: 12,
  homeTeamId: 'primeiromaio',
  awayTeamId: 'interclube',
  schedule: { date: '2026-11-29T15:30:00+01:00', stadium: 'Estádio Municipal de Benguela', scheduleStatus: 'official', broadcaster: 'Zsports', source: 'Mapa oficial DCE/ANCAF — 11.ª a 15.ª jornadas (Eng. Valódia), recebido em 29/10/2026' },
  // Estádio da lista oficial de estádios das equipas (28/09/2026).
  // Equipa de arbitragem do «Lineup Geral» oficial da 12.ª jornada (recebido a 29/11/2026; nomes completos das fichas anteriores).
  officials: { referee: 'Bernardo Kenge Mário', assistants: ['João Manuel Fula António', 'António Domingos Miguel'], fourth: 'Nuno Eduardo Sumbo' },
  // Resultado e marcadores: captura da Sofascore enviada pelo utilizador (29/11/2026, 20:10): 1-1, intervalo 0-0,
  // Além 60' (#6, Interclube) e Tchutchu 66' (#22, 1.º de Maio), ambos titulares na ficha.
  result: { status: 'finished', homeScore: 1, awayScore: 1, halfTimeScore: '0-0', updatedAt: '2026-11-29T20:10:00+01:00' },
  events: [
    { minute: 60, type: 'goal', team: 'away', player: 'Além', number: 6, playerId: 'fifa-1jtv3g3', detail: '0-1' },
    { minute: 66, type: 'goal', team: 'home', player: 'Tchutchu', number: 22, playerId: 'fifa-1nb4bp9', detail: '1-1' },
  ],
  // Onze inicial, suplentes e treinadores do mesmo «Lineup Geral» (29/11/2026). A ficha não marca capitães.
  // Michel (#12, guarda-redes do 1.º de Maio) ainda sem ficha de jogador.
  coaches: { home: 'Mavi Lopes', away: 'Divaldo Alves' },
  lineups: {
    home: [
      { name: 'Michel', number: 12, position: 'GK', isStarter: true },
      { name: 'Márcio', number: 7, position: 'DEF', isStarter: true, playerId: 'fifa-1jyn4k6' },
      { name: 'Moisés', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1k1hkv2' },
      { name: 'Bicho', number: 6, position: 'MID', isStarter: true, playerId: 'fifa-1jxhxl1' },
      { name: 'Deco', number: 9, position: 'FWD', isStarter: true, playerId: 'fifa-1jsrcp9' },
      { name: 'Marcos', number: 17, isStarter: true, playerId: 'marquinhos-primeiromaio' },
      { name: 'Jesus Moloko', number: 21, isStarter: true, playerId: 'jesus-moloko-primeiromaio' },
      { name: 'Tchutchu', number: 22, position: 'MID', isStarter: true, playerId: 'fifa-1nb4bp9' },
      { name: 'Balaka', number: 24, position: 'DEF', isStarter: true, playerId: 'fifa-1jz4j23' },
      { name: 'Dani', number: 28, position: 'DEF', isStarter: true, playerId: 'fifa-1lsutx8' },
      { name: 'Messito', number: 34, position: 'MID', isStarter: true, playerId: 'fifa-1malez5' },
      { name: 'Super', number: 1, position: 'GK', isStarter: false, playerId: 'fifa-1k1sg53' },
      { name: 'Dey', number: 2, position: 'DEF', isStarter: false, playerId: 'fifa-1m9iby1' },
      { name: 'Malamba', number: 8, position: 'MID', isStarter: false, playerId: 'fifa-1k176e0' },
      { name: 'Messi', number: 10, isStarter: false, playerId: 'kessie-messi-primeiromaio' },
      { name: 'Nixon', number: 11, isStarter: false, playerId: 'nixon-primeiromaio' },
      { name: 'Geúda', number: 18, position: 'MID', isStarter: false, playerId: 'fifa-1jzjeu2' },
      { name: 'Cláudio', number: 30, isStarter: false, playerId: 'claudio-primeiromaio' },
      { name: 'Ngala', number: 33, position: 'DEF', isStarter: false, playerId: 'fifa-1nb49x0' },
      { name: 'Kimmich', number: 37, position: 'MID', isStarter: false, playerId: 'fifa-1kf4ix9' },
    ],
    away: [
      { name: 'Rui', number: 22, position: 'GK', isStarter: true, playerId: 'fifa-1jtvf71' },
      { name: 'Lionel', number: 2, position: 'DEF', isStarter: true, playerId: 'fifa-1pny691' },
      { name: 'Salomão', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1jtv4k9' },
      { name: 'Além', number: 6, position: 'MID', isStarter: true, playerId: 'fifa-1jtv3g3' },
      { name: 'Peter Lwasa', number: 11, isStarter: true, playerId: 'peter-lwasa-interclube' },
      { name: 'Alcides', number: 14, position: 'MID', isStarter: true, playerId: 'fifa-1kz4cq5' },
      { name: 'Nandinho', number: 25, position: 'DEF', isStarter: true, playerId: 'fifa-1jsrqx5' },
      { name: 'Moisés', number: 28, position: 'DEF', isStarter: true, playerId: 'fifa-1lzlzp0' },
      { name: 'Betinho', number: 29, position: 'FWD', isStarter: true, playerId: 'fifa-1k0sa99' },
      { name: 'Boiado', number: 30, position: 'FWD', isStarter: true, playerId: 'fifa-1jzyk44' },
      { name: 'Caneta', number: 32, position: 'MID', isStarter: true, playerId: 'fifa-1k26vw6' },
      { name: 'Panzo', number: 12, position: 'GK', isStarter: false, playerId: 'fifa-1jz6pv1' },
      { name: 'Banza', number: 7, position: 'FWD', isStarter: false, playerId: 'patrick-banza-interclube' },
      { name: 'Gaby', number: 8, position: 'MID', isStarter: false, playerId: 'fifa-1qfxvu3' },
      { name: 'Jamanta', number: 18, position: 'DEF', isStarter: false, playerId: 'fifa-1jtuys4' },
      { name: 'Altura', number: 23, position: 'DEF', isStarter: false, playerId: 'fifa-1m7hyz3' },
      { name: 'Toy', number: 26, position: 'DEF', isStarter: false, playerId: 'fifa-1t9mip7' },
      { name: 'Beny', number: 27, position: 'DEF', isStarter: false, playerId: 'fifa-1k1ket3' },
      { name: 'Vata', number: 35, position: 'FWD', isStarter: false, playerId: 'fifa-1nw4p04' },
      { name: 'Sandro', number: 37, position: 'MID', isStarter: false, playerId: 'fifa-1jrkqx3' },
    ],
  },
});
