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
  // Resultado e eventos: «Lineup Geral 13.ª J Wiliete SC de Benguela» preenchido pela DCE/ANCAF (Eng. Valódia), recebido a 23/12/2026;
  // corrige as mensagens do Futebol Total (saiu Tiago Reis, não Tiago Azulão, aos 54'; Júnior Goiano 85', não 87').
  // Intervalo 0-0: único golo aos 63'.
  result: { status: 'finished', homeScore: 1, awayScore: 0, halfTimeScore: '0-0', updatedAt: '2026-12-23T18:00:00+01:00' },
  events: [
    { minute: 33, type: 'yellow', team: 'away', player: 'Kinito', number: 24, playerId: 'kinito' },
    { minute: 41, type: 'yellow', team: 'home', player: 'Mule', number: 8, playerId: 'fifa-1k39nk6' },
    { minute: 54, type: 'sub', team: 'away', player: 'Vanilson', number: 17, playerId: 'vanilson', playerOut: 'Ilídio Panda' },
    { minute: 54, type: 'sub', team: 'away', player: 'Depú', number: 29, playerId: 'depu', playerOut: 'Tiago Reis' },
    { minute: 61, type: 'sub', team: 'home', player: 'Ning', number: 25, playerId: 'fifa-1jwu0l8', playerOut: 'Valter Monteiro' },
    { minute: 61, type: 'sub', team: 'home', player: 'Buba Jammeh', number: 14, playerOut: 'Mabululu' },
    { minute: 61, type: 'sub', team: 'home', player: 'Sidibé', number: 30, playerId: 'fifa-1qvfjm7', playerOut: 'Merdi' },
    { minute: 63, type: 'goal', team: 'home', player: 'Buba Jammeh', number: 14 },
    { minute: 64, type: 'yellow', team: 'home', player: 'Buba Jammeh', number: 14 },
    { minute: 67, type: 'sub', team: 'away', player: 'Hélder Costa', number: 11, playerId: 'helder-costa', playerOut: 'Aparício' },
    { minute: 78, type: 'sub', team: 'home', player: 'Janderson', number: 6, playerId: 'janderson-wiliete', playerOut: 'Mindinho' },
    { minute: 78, type: 'sub', team: 'away', player: 'Mário Balbúrdia', number: 6, playerId: 'mario-balburdia', playerOut: 'Toro' },
    { minute: 80, type: 'yellow', team: 'away', player: 'Eddie Afonso', number: 25, playerId: 'eddie-afonso' },
    { minute: 80, type: 'yellow', team: 'away', player: 'Mário Balbúrdia', number: 6, playerId: 'mario-balburdia' },
    { minute: 84, type: 'sub', team: 'home', player: 'Julinho', number: 29, playerId: 'julinho-wiliete', playerOut: 'Gibelé' },
    { minute: 85, type: 'yellow', team: 'home', player: 'Júnior Goiano', number: 27, playerId: 'fifa-1pnmj53' },
  ],
  // Escalações, treinadores e equipa de arbitragem: «Lineup Geral 13.ª J Wiliete SC de Benguela» (DCE/ANCAF, recebido a 23/12/2026).
  // Observador de jogo: nomeação enviada pelo Diretor de Competições (Emanuel Valodia, 22/12/2026).
  officials: { referee: 'Chitano Domingos Francisco', assistants: ['Wilson Valdmiro Ntyamba', 'Estanislau Guedes Tavares Muluta Prata'], fourth: 'Gilberto Bernardino Kativa', commissioner: 'Vicente Domingos Napoleão Garcia' },
  coaches: { home: 'Mário Soares', away: 'Alexandre Santos' },
  lineups: {
    home: [
      { name: 'Nayan', number: 1, position: 'GK', isStarter: true, playerId: 'fifa-1pkwt84' },
      { name: 'Mabululu', number: 9, position: 'FWD', isStarter: true, playerId: 'mabululu-wiliete' },
      { name: 'Wiwi', number: 5, position: 'DEF', isStarter: true, playerId: 'fifa-1jsrpl0' },
      { name: 'Karanga', number: 7, position: 'MID', isStarter: true, playerId: 'fifa-1jsjbh0' },
      { name: 'Mule', number: 8, position: 'MID', isStarter: true, playerId: 'fifa-1k39nk6' },
      { name: 'Mindinho', number: 10, position: 'MID', isStarter: true, playerId: 'fifa-1jru7c5' },
      { name: 'Gibelé', number: 11, position: 'FWD', isStarter: true, playerId: 'fifa-1jsj8t3' },
      { name: 'Giovani', number: 17, position: 'DEF', isStarter: true, playerId: 'fifa-1jwu6z0' },
      { name: 'Merdi', number: 22, isStarter: true },
      { name: 'Júnior Goiano', number: 27, position: 'DEF', isStarter: true, playerId: 'fifa-1pnmj53' },
      { name: 'Valter Monteiro', number: 35, position: 'MID', isStarter: true, playerId: 'valter-monteiro' },
      { name: 'Elber', number: 31, position: 'GK', isStarter: false, playerId: 'fifa-1jm7y97' },
      { name: 'Janderson', number: 6, position: 'MID', isStarter: false, playerId: 'janderson-wiliete' },
      { name: 'Buba Jammeh', number: 14, isStarter: false },
      { name: 'Ning', number: 25, position: 'FWD', isStarter: false, playerId: 'fifa-1jwu0l8' },
      { name: 'Nelo', number: 26, position: 'DEF', isStarter: false, playerId: 'fifa-1jz4n21' },
      { name: 'Julinho', number: 29, isStarter: false, playerId: 'julinho-wiliete' },
      { name: 'Sidibé', number: 30, position: 'MID', isStarter: false, playerId: 'fifa-1qvfjm7' },
      { name: 'Célio Zua', number: 32, position: 'MID', isStarter: false, playerId: 'fifa-1m95s64' },
      { name: 'César Cangué', number: 34, position: 'FWD', isStarter: false, playerId: 'fifa-1k36hf0' },
    ],
    away: [
      { name: 'Neblú', number: 22, position: 'GK', isStarter: true, playerId: 'neblu' },
      { name: 'Tiago Azulão', number: 26, position: 'FWD', isStarter: true, playerId: 'tiago-azulao' },
      { name: 'Léo Bolgado', number: 5, position: 'DEF', isStarter: true, playerId: 'leo-bolgado' },
      { name: 'Toro', number: 8, position: 'MID', isStarter: true, playerId: 'jonathan-toro' },
      { name: 'Aparício', number: 10, position: 'MID', isStarter: true, playerId: 'pedro-aparicio' },
      { name: 'Jorge Pereira', number: 20, position: 'MID', isStarter: true, playerId: 'jorge-pereira' },
      { name: 'Tiago Reis', number: 23, position: 'FWD', isStarter: true, playerId: 'tiago-reis' },
      { name: 'Kinito', number: 24, position: 'DEF', isStarter: true, playerId: 'kinito' },
      { name: 'Eddie Afonso', number: 25, position: 'DEF', isStarter: true, playerId: 'eddie-afonso' },
      { name: 'Hossi', number: 27, position: 'DEF', isStarter: true, playerId: 'antonio-hossi' },
      { name: 'Ilídio Panda', number: 33, position: 'FWD', isStarter: true, playerId: 'ilidio-panda' },
      { name: 'Agostinho', number: 30, position: 'GK', isStarter: false, playerId: 'agostinho-calunga' },
      { name: 'Rúben', number: 4, position: 'DEF', isStarter: false, playerId: 'ruben-aderito' },
      { name: 'Mário Balbúrdia', number: 6, position: 'MID', isStarter: false, playerId: 'mario-balburdia' },
      { name: 'Hélder Costa', number: 11, position: 'FWD', isStarter: false, playerId: 'helder-costa' },
      { name: 'Deybi Flores', number: 12, position: 'MID', isStarter: false, playerId: 'deybi-flores' },
      { name: 'Berna', number: 13, position: 'DEF', isStarter: false, playerId: 'berna' },
      { name: 'Vanilson', number: 17, position: 'FWD', isStarter: false, playerId: 'vanilson' },
      { name: 'Depú', number: 29, position: 'FWD', isStarter: false, playerId: 'depu' },
      { name: 'Jairo Muanha', number: 34, position: 'MID', isStarter: false, playerId: 'jairo-muanha' },
    ],
  },
});
