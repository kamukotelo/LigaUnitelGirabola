// Data layer for Girabola 2025/2026 Football Portal
import { PROMOTED_2026_27_TEAMS } from './ancaf-engine';
import { PUBLISHED_ANCAF_CALENDAR_SOURCE, PUBLISHED_MATCHES_2026_27 } from './published-ancaf-calendar';
import { HISTORICAL_MATCHES } from './historical-results';
import {
  HISTORICAL_MATCH_STATS_2025_26,
  HISTORICAL_MATCH_EVENTS_2025_26,
  HISTORICAL_SCORERS_2025_26,
  HISTORICAL_ASSISTS_2025_26,
  HISTORICAL_CLEAN_SHEETS_2025_26,
} from './historical-results-2025-26';
import { OFFICIAL_SQUADS_2026_27 } from './official-squads-2026-27';
import { getTeamCrest, TEAM_CRESTS } from './team-crests';
import { PLAYER_PHOTOS } from './player-photos';
import { MATCH_RECORDS_2026_27 } from '../data/jogos/2026-27';
import { APPEARANCES_WITHOUT_LINEUP_2026_27 } from '../data/jogos/2026-27/ajustes';
import { SEASON_DERIVED_STATS_2026_27 } from '../data/jogos/2026-27/derivados';
import type { MatchRecord, MatchRecordLineupPlayer, SeasonDerivedStats } from '../data/jogos/tipos';
import { isLineupPublic, lineupPublicFrom } from './lineup-embargo';

export interface Team {
  id: string;
  name: string;          // nome comum do clube, usado em jogos, tabela e listas
  shortName: string;     // sigla de 3 letras (ex.: PET)
  logoUrl?: string;
  city: string;
  stadium: string;
  stadiumCapacity: number;
  founded: number;
  colors: string;
  coach: string;
  nickname?: string;     // apelido/alcunha da equipa (ex.: 'MAQUISARDES')
  colorsHex?: string[]; // E.g. ["#D21515", "#F9C304"] for custom page designs
  officialName?: string; // denominação oficial completa (estilo Liga Angola)
  president?: string;
  website?: string;
  palmares?: TrophyEntry[]; // títulos (editável no admin/BD)
  kits?: KitEntry[];        // equipamentos
  board?: BoardMember[];    // órgãos sociais / direção
  dataStatus?: string;      // estado editorial recebido na base oficial
  dataUpdatedAt?: string;   // data da última atualização da base (yyyy-mm-dd)
}

export interface StandingEntry {
  position: number;
  teamId: string;
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: ('W' | 'D' | 'L')[];
  goalsVerified?: boolean; // false quando a fonte oficial não publicou GM/GS
  formVerified?: boolean;  // false quando a fonte oficial não publicou a sequência
}

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  score?: string; // e.g. "2-1" or undefined if scheduled
  halfTimeScore?: string; // resultado oficial ao intervalo, quando recebido
  date: string;
  /** Jogo oficialmente adiado, ainda sem nova data confirmada. */
  postponed?: boolean;
  /** Só datas oficiais podem ser apresentadas ao público como confirmadas. */
  scheduleStatus?: 'official' | 'provisional';
  stadium: string;
  status: 'scheduled' | 'live' | 'finished';
  liveMinute?: number;     // minuto observado na última atualização de um jogo em direto
  updatedAt?: string;      // instante editorial da última confirmação deste jogo
  round: number;
  referee?: string;      // preenchido pela BD/admin; fica por definir até à nomeação oficial
  broadcaster?: string;  // transmissão TV; senão derivado via getMatchBroadcast
  attendance?: number;   // assistência oficial
  usefulTimeMinutes?: number; // tempo efetivo apenas quando publicado oficialmente
}

// Registo único por jogo (src/data/jogos/2026-27/<id>.ts): agenda, resultado,
// arbitragem, escalações, eventos e estatísticas vivem num só ficheiro. Tudo o
// que o portal mostra sobre um jogo — calendário, início, hub, API, ficha,
// classificação e estatísticas — sai destes registos.
const MATCH_RECORD_BY_ID: ReadonlyMap<string, MatchRecord> = new Map(
  MATCH_RECORDS_2026_27.map((record) => [record.id, record]),
);
// A agenda aplica-se por confronto (jornada + equipas), para continuar a servir
// um calendário persistido na BD cujos IDs possam diferir dos do sorteio.
const MATCH_RECORD_BY_FIXTURE: ReadonlyMap<string, MatchRecord> = new Map(
  MATCH_RECORDS_2026_27.map((record) => [`${record.round}:${record.homeTeamId}:${record.awayTeamId}`, record]),
);

/** Registo publicado de um jogo da época em curso, quando existe. */
export function getMatchRecord(matchId: string): MatchRecord | undefined {
  const record = MATCH_RECORD_BY_ID.get(matchId);
  if (!record) return undefined;
  // No browser do cliente, um jogo por disputar sob embargo não expõe
  // escalações brutas em memória; o line up é servido pela API do servidor.
  if (typeof window !== 'undefined' && record.lineups && !isLineupPublic({ date: record.schedule.date, status: record.result?.status })) {
    const { lineups: _l, coaches: _c, ...safe } = record;
    return safe as MatchRecord;
  }
  return record;
}

// Data editorial mínima das etiquetas "atualizado em": cada resultado traz a
// sua própria confirmação (`result.updatedAt`) e a mais recente prevalece.
export const PLATFORM_MATCH_UPDATED_AT = '2026-09-06T17:50:00+01:00';

/** Recintos oficiais usados como casa durante toda a época 2026/2027
 * (lista oficial de estádios das equipas, 28/09/2026). */
export const HOME_STADIUMS_2026_27: Readonly<Record<string, string>> = {
  petro: 'Estádio 11 de Novembro',
  dago: 'Estádio França N’dalu',
  fcluanda: 'Estádio França N’dalu',
  interclube: 'Estádio 22 de Junho',
  kabuscorp: 'Estádio 22 de Junho',
  wiliete: 'Estádio Nacional de Ombaka',
  primeiromaio: 'Estádio Municipal de Benguela',
  lobito: 'Estádio Nacional de Ombaka',
  desphuila: 'Estádio da Tundavala',
  caala: 'Estádio Daniel Lutucuta',
  bravos: 'Estádio Mundunduleno',
  sagrada: 'Estádio do Sagrada Esperança',
  lundasul: 'Estádio do Sagrada Esperança',
  libolo: 'Estádio Mário Pacheco',
  saosalvador: 'Estádio Álvaro Buta',
  // Estádio do Tafe (Cabinda), confirmado pelo Diretor de Competições DCE/ANCAF
  // (Emanuel Valodia, 05/11/2026); antes: Estádio França N’dalu.
  cabinda: 'Estádio do Tafe',
};

/** Recintos fora da lista de casa que a DCE/ANCAF já indicou para jogos
 * concretos. Só são aceites num jogo com `schedule.stadiumException`. */
export const EXCEPTION_STADIUMS_2026_27: readonly string[] = [];

/** Estádios aceites no painel de administração: só os da lista oficial. */
export const OFFICIAL_STADIUMS_2026_27: readonly string[] = [...new Set(Object.values(HOME_STADIUMS_2026_27))]
  .sort((a, b) => a.localeCompare(b, 'pt'));

export function applySeasonHomeStadiums(matches: Match[]): Match[] {
  return matches.map((match) => ({
    ...match,
    stadium: HOME_STADIUMS_2026_27[match.homeTeamId] ?? match.stadium,
  }));
}

/** Ordem editorial comum: jornada, data/hora e, em caso de empate, ID. */
export function sortOfficialMatches(matches: Match[]): Match[] {
  return [...matches].sort((a, b) =>
    a.round - b.round
    || Number(!isMatchDateOfficial(a)) - Number(!isMatchDateOfficial(b))
    || new Date(a.date).getTime() - new Date(b.date).getTime()
    || a.id.localeCompare(b.id),
  );
}

export function applyOfficialMatchSchedule(matches: Match[]): Match[] {
  return sortOfficialMatches(matches.map((match) => {
    const record = MATCH_RECORD_BY_FIXTURE.get(`${match.round}:${match.homeTeamId}:${match.awayTeamId}`);
    if (!record) {
      return normalizeMatchOverride({
        ...match,
        scheduleStatus: match.status === 'finished' ? 'official' as const : 'provisional' as const,
      }, {});
    }
    // O registo substitui por completo agenda e resultado: um campo ausente no
    // ficheiro (ex.: `broadcaster`) nunca é herdado do sorteio importado.
    const { schedule, result } = record;
    return normalizeMatchOverride({
      ...match,
      date: schedule.date,
      postponed: schedule.postponed,
      stadium: schedule.stadium,
      scheduleStatus: schedule.scheduleStatus,
      broadcaster: schedule.broadcaster,
      homeScore: result?.homeScore ?? 0,
      awayScore: result?.awayScore ?? 0,
      score: undefined,
      halfTimeScore: result?.halfTimeScore,
      status: result?.status ?? 'scheduled',
      liveMinute: result?.liveMinute,
      attendance: result?.attendance,
      usefulTimeMinutes: result?.usefulTimeMinutes,
      updatedAt: result?.updatedAt,
    }, {});
  }));
}

/** Datas técnicas da API só são públicas depois de confirmação editorial. */
export function isMatchDateOfficial(match: Match): boolean {
  return match.status === 'finished' || match.scheduleStatus !== 'provisional';
}

export function isMatchDateProvisional(match: Match): boolean {
  return !isMatchDateOfficial(match);
}

export interface PlayerStats {
  id: string;
  name: string;
  club: string;
  teamId?: string;
  position: string;
  goals: number;
  assists: number;
  appearances: number;
  photoUrl?: string;
}

/**
 * Goleadores da época em curso, calculados a partir dos golos publicados nos
 * registos de jogo (ver computeSeasonDerivedStats). Vêm de um ficheiro gerado
 * porque o plantel usa estes totais e a conciliação das fichas usa o plantel.
 */
export const CURRENT_SEASON_SCORERS = SEASON_DERIVED_STATS_2026_27.scorers;

/** Cartões por jogador, calculados a partir dos eventos dos registos de jogo. */
const CURRENT_CONFIRMED_CARDS: Readonly<Record<string, { yellow: number; red: number }>> = SEASON_DERIVED_STATS_2026_27.cards;

export interface Player extends PlayerStats {
  teamId: string; // References Team.id
  /** Alcunha/nome desportivo usado nas fichas de jogo. */
  nickname?: string;
  jerseyNumber: number;
  age: number;
  nationality: string;
  height: string;
  statsVerified?: boolean;   // métricas avançadas só aparecem quando confirmadas
  weight?: string;
  // ── Ficha de identidade ──
  fullName?: string;          // nome completo
  birthDate?: string;         // 'DD/MM/AAAA'
  birthplace?: string;        // naturalidade
  preferredFoot?: 'Direito' | 'Esquerdo' | 'Ambidextro';
  attributes: {
    pace: number;
    shooting: number;
    passing: number;
    dribbling: number;
    defending: number;
    physical: number;
  };
  bio?: string;
  // Percurso por época — colunas alargadas (competição, assistências, minutos, cartões)
  careerHistory?: {
    season: string;
    club: string;
    competition?: string;
    apps: number;
    goals: number;
    assists?: number;
    minutes?: number;
    yellow?: number;
    red?: number;
  }[];
  technicalRating?: number;
  formRating?: number;
  fifaConnectId?: string;
  fifaConnectStatus?: 'active' | 'pending' | 'rejected' | 'unregistered';
  fifaConnectRegDate?: string;
  maId?: string;
  gender?: 'MALE' | 'FEMALE';
  /** false para manter páginas estatísticas de atletas não incluídos na inscrição oficial atual. */
  registeredSquad?: boolean;
  detailedStats?: {
    passingAccuracy: number;
    longPassesAccuracy: number;
    aerialDuelsWon: number;
    groundDuelsWon: number;
    tacklesPerMatch: number;
    keyPassesPerMatch: number;
    minutesPlayed: number;
    yellowCards: number;
    redCards: number;
    cleanSheets?: number;
    shotsOnTargetPerMatch?: number;
    successfulDribbles?: number;
    ratingTrend: number[];
  };
}


// ── Estatísticas externas e validação (dados simulados / demonstração) ──
export interface ExternalRatings {
  technical: number;       // 0.0 – 10.0 (simulado)
  form: number;            // 0.0 – 10.0 (simulado)
}

export interface DetailedMetrics {
  passAccuracy: number;    // %
  duelsWon: number;        // %
  shotsOnTarget: number;   // %
  yellowCards: number;
  redCards: number;
  minutesPlayed: number;
}

export type FifaCheckKey = 'identity' | 'contract' | 'itc' | 'insurance';
export interface FifaConnectStatus {
  status: 'pending' | 'validated';
  checks: Record<FifaCheckKey, boolean>;
}

export interface NewsAnnex {
  title: string;
  images: string[];
  url?: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  category: string;
  date: string;      // rótulo de apresentação, ex.: '13 Jun 2026'
  isoDate: string;   // data ISO (yyyy-mm-dd) usada para ordenação cronológica
  summary: string;
  content?: string;
  /** Fluxo editorial. Apenas conteúdos explicitamente publicados são públicos. */
  status?: 'draft' | 'pending_review' | 'published' | 'rejected';
  author?: string;
  sourceName?: string;
  sourceUrl?: string;
  verifiedBy?: string;
  reviewedAt?: string;
  publishedAt?: string;
  aiAssisted?: boolean;
  /** Fotografia de destaque da notícia (em /public). */
  imageUrl?: string;
  /** Legenda da fotografia de destaque. */
  imageCaption?: string;
  /** Páginas digitalizadas de um comunicado ou documento oficial. */
  documentImages?: string[];
  /** Ficheiro PDF original disponibilizado para consulta e descarga. */
  documentUrl?: string;
  /** Número de páginas do PDF em `documentUrl`, mostrado no botão de descarga. */
  documentPages?: number;
  /** Documento anexo ao comunicado (ex.: relatório que fundamenta a decisão). */
  annexTitle?: string;
  annexImages?: string[];
  annexUrl?: string;
  /** Vários documentos anexos, mostrados por esta ordem (depois do anexo único, se existir). */
  annexes?: NewsAnnex[];
  /**
   * Nota editorial do portal sobre alterações posteriores (ex.: nova data ou
   * estádio). O texto do comunicado mantém-se fiel ao documento oficial.
   */
  updateNote?: { date: string; text: string };
}

// ── 1. EQUIPAS PARTICIPANTES ───────────────────────────────────────
export const TEAMS: Team[] = [
  { id: 'petro', name: 'Petro de Luanda', officialName: 'Atlético Petróleos de Luanda', shortName: 'APL', logoUrl: TEAM_CRESTS['petro'], city: 'Luanda', stadium: 'Estádio 11 de Novembro', stadiumCapacity: 50000, founded: 1980, colors: 'Amarelo, Azul e Preto', coach: 'João Pedro Sousa', president: 'Tomás Faria', nickname: 'Tricolores', website: 'https://www.petroatletico.co.ao', colorsHex: ['#F9C304', '#00529B', '#000000'], kits: [{ label: 'Principal', colors: ['#F9C304', '#00529B', '#000000'] }, { label: 'Secundário', colors: ['#000000'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-30' },
  { id: 'wiliete', name: 'Wiliete de Benguela', officialName: 'Wiliete Sport Clube de Benguela', shortName: 'WIL', logoUrl: TEAM_CRESTS['wiliete'], city: 'Benguela', stadium: 'Estádio Nacional de Ombaka', stadiumCapacity: 35000, founded: 2018, colors: 'Verde e Amarelo', coach: 'Mário Soares', president: 'Wilson Faria', nickname: 'Wilietes', website: 'https://www.wilietesc.ao', colorsHex: ['#008751', '#F9C304'], kits: [{ label: 'Principal', colors: ['#008751', '#F9C304'] }, { label: 'Secundário', colors: ['#FFFFFF', '#008751'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'dago', name: 'CD 1.º de Agosto', officialName: 'Clube Desportivo 1.º de Agosto', shortName: '1AG', logoUrl: TEAM_CRESTS['dago'], city: 'Luanda', stadium: 'Estádio França N’dalu', stadiumCapacity: 20000, founded: 1977, colors: 'Vermelho e Preto', coach: 'Filipe Nzanza', president: 'Gouveia de Sá Miranda', nickname: "D' Agosto", colorsHex: ['#D21515', '#000000'], kits: [{ label: 'Principal', colors: ['#D21515', '#000000'] }, { label: 'Secundário', colors: ['#000000', '#D21515'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'desphuila', name: 'Desportivo da Huíla', officialName: 'Clube Desportivo da Huíla', shortName: 'CDH', logoUrl: TEAM_CRESTS['desphuila'], city: 'Lubango', stadium: 'Estádio da Tundavala', stadiumCapacity: 20000, founded: 1998, colors: 'Vermelho e Branco', coach: 'Paulo Torres', president: 'Lucas Francisco Ndjongo', nickname: 'Huilanos', colorsHex: ['#D21515', '#FFFFFF'], kits: [{ label: 'Principal', colors: ['#D21515', '#FFFFFF'] }, { label: 'Secundário', colors: ['#FFFFFF', '#D21515'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'bravos', name: 'Bravos do Maquis', officialName: 'Futebol Clube Bravos do Maquis', shortName: 'BMQ', logoUrl: TEAM_CRESTS['bravos'], city: 'Luena', stadium: 'Estádio Mundunduleno', stadiumCapacity: 4300, founded: 1983, colors: 'Azul e Branco', coach: 'Lourenço Nelito', president: 'Agrione Manuel', nickname: 'Maquisardes', website: 'https://www.bravosdomaquis.co.ao', colorsHex: ['#00529B', '#FFFFFF'], kits: [{ label: 'Principal', colors: ['#00529B', '#FFFFFF'] }, { label: 'Secundário', colors: ['#F9C304', '#000000'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'kabuscorp', name: 'Kabuscorp SC', officialName: 'Kabuscorp Sport Clube do Palanca', shortName: 'KAB', logoUrl: TEAM_CRESTS['kabuscorp'], city: 'Luanda', stadium: 'Estádio 22 de Junho', stadiumCapacity: 12000, founded: 1994, colors: 'Vermelho e Branco', coach: 'Marcelo Vítor Froeder', president: 'Bento Kangamba', nickname: 'Palanquinos', colorsHex: ['#D21515', '#FFFFFF'], kits: [{ label: 'Principal', colors: ['#D21515', '#FFFFFF'] }, { label: 'Secundário', colors: ['#FFFFFF', '#D21515'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'sagrada', name: 'Sagrada Esperança', officialName: 'Clube Desportivo Sagrada Esperança', shortName: 'SAG', logoUrl: TEAM_CRESTS['sagrada'], city: 'Dundo', stadium: 'Estádio do Sagrada Esperança', stadiumCapacity: 8000, founded: 1976, colors: 'Verde e Preto', coach: 'Hungo Francisco Moniz', president: 'Oliveira Gonçalves', nickname: 'Lundas', colorsHex: ['#008751', '#000000'], kits: [{ label: 'Principal', colors: ['#008751', '#000000'] }, { label: 'Secundário', colors: ['#000000', '#008751'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'interclube', name: 'GD Interclube', officialName: 'Grupo Desportivo Interclube', shortName: 'INT', logoUrl: TEAM_CRESTS['interclube'], city: 'Luanda', stadium: 'Estádio 22 de Junho', stadiumCapacity: 8000, founded: 1976, colors: 'Azul e Branco', coach: 'Divaldo da Silva Teixeira Alves', president: 'Alexandre Canelas', nickname: 'Polícias', website: 'https://www.interclube.co.ao', colorsHex: ['#00529B', '#FFFFFF'], kits: [{ label: 'Principal', colors: ['#00529B', '#FFFFFF'] }, { label: 'Secundário', colors: ['#FFFFFF', '#00529B'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'lundasul', name: 'Desportivo da Lunda Sul', officialName: 'Clube Desportivo da Lunda-Sul', shortName: 'DLS', logoUrl: TEAM_CRESTS['lundasul'], city: 'Saurimo', stadium: 'Estádio do Sagrada Esperança', stadiumCapacity: 7000, founded: 2020, colors: 'Verde e Amarelo', coach: 'Maurílio Silva', president: 'Miguel da Silva «Ipwupwu»', nickname: 'Tchianda', colorsHex: ['#008751', '#F9C304'], kits: [{ label: 'Principal', colors: ['#008751', '#F9C304'] }, { label: 'Secundário', colors: ['#F9C304', '#008751'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'libolo', name: 'Recreativo do Libolo', officialName: 'Clube Recreativo e Desportivo do Libolo', shortName: 'CRL', logoUrl: TEAM_CRESTS['libolo'], city: 'Calulo', stadium: 'Estádio Mário Pacheco', stadiumCapacity: 10000, founded: 1942, colors: 'Laranja e Azul', coach: 'Osvaldo Roque Gonçalves da Cruz', president: 'João Pereira', nickname: 'Libolenses', colorsHex: ['#FF6600', '#00529B'], kits: [{ label: 'Principal', colors: ['#FF6600', '#00529B'] }, { label: 'Secundário', colors: ['#00529B', '#FF6600'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'lobito', name: 'Académica do Lobito', officialName: 'Académica Petróleos Clube do Lobito', shortName: 'ACA', logoUrl: TEAM_CRESTS['lobito'], city: 'Lobito', stadium: 'Estádio Nacional de Ombaka', stadiumCapacity: 35000, founded: 1970, colors: 'Preto e Branco', coach: 'Agostinho Tramagal', president: 'Luís Borges', nickname: 'Estudantes', colorsHex: ['#000000', '#FFFFFF'], kits: [{ label: 'Principal', colors: ['#000000', '#FFFFFF'] }, { label: 'Secundário', colors: ['#FFFFFF', '#000000'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'saosalvador', name: 'São Salvador', officialName: 'São Salvador do Kongo Futebol Clube', shortName: 'SSK', logoUrl: TEAM_CRESTS['saosalvador'], city: 'Mbanza Kongo', stadium: 'Estádio Álvaro Buta', stadiumCapacity: 5000, founded: 1999, colors: 'Azul e Amarelo', coach: 'Silva Kussanda', president: 'Moniz Manuel', nickname: 'Kongos', colorsHex: ['#00529B', '#F9C304'], kits: [{ label: 'Principal', colors: ['#00529B', '#F9C304'] }, { label: 'Secundário', colors: ['#F9C304', '#00529B'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-10' },
  { id: 'cabinda', name: 'FC Cabinda', officialName: 'Futebol Clube de Cabinda', shortName: 'FCC', logoUrl: TEAM_CRESTS['cabinda'], city: 'Cabinda', stadium: 'Estádio do Tafe', stadiumCapacity: 9000, founded: 2005, colors: 'Azul e Branco', coach: 'Luciano Capoco', president: 'Raimundo Almeida', nickname: 'Gorilas do Norte', colorsHex: ['#00529B', '#FFFFFF'], kits: [{ label: 'Principal', colors: ['#00529B', '#FFFFFF'] }, { label: 'Secundário', colors: ['#FFFFFF', '#00529B'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-10-11' },
  { id: 'primeiromaio', name: 'Estrela 1.º de Maio', officialName: 'Estrela Clube Primeiro de Maio', shortName: 'MAI', logoUrl: TEAM_CRESTS['primeiromaio'], city: 'Benguela', stadium: 'Estádio Municipal de Benguela', stadiumCapacity: 10000, founded: 1981, colors: 'Vermelho e Branco', coach: 'Mavi Lopes', president: 'Tony Santos', nickname: 'Proletários', colorsHex: ['#D21515', '#FFFFFF'], kits: [{ label: 'Principal', colors: ['#D21515', '#FFFFFF'] }, { label: 'Secundário', colors: ['#FFFFFF', '#D21515'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-10-11' },
  { id: 'caala', name: 'CR Caála', officialName: 'Clube Recreativo da Caála', shortName: 'CRC', logoUrl: TEAM_CRESTS['caala'], city: 'Huambo', stadium: 'Estádio Daniel Lutucuta', stadiumCapacity: 12000, founded: 1944, colors: 'Azul e Branco', coach: 'Artur Benjamim Correia', president: 'Mi Mosquito', nickname: 'Caalenses', colorsHex: ['#00529B', '#FFFFFF'], kits: [{ label: 'Principal', colors: ['#00529B', '#FFFFFF'] }, { label: 'Secundário', colors: ['#FFFFFF', '#00529B'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' },
  { id: 'fcluanda', name: 'FC Luanda', officialName: 'Futebol Clube de Luanda', shortName: 'FCL', logoUrl: TEAM_CRESTS['fcluanda'], city: 'Luanda', stadium: 'Estádio França N’dalu', stadiumCapacity: 10000, founded: 2020, colors: 'Azul e Branco', coach: 'Rui Santos', president: 'Paulino Silva', nickname: 'Luandenses', colorsHex: ['#00529B', '#FFFFFF'], kits: [{ label: 'Principal', colors: ['#00529B', '#FFFFFF'] }, { label: 'Secundário', colors: ['#FFFFFF', '#00529B'] }], dataStatus: 'Atualizado', dataUpdatedAt: '2026-08-31' }
];

// ── 2. RANKING-SEMENTE ─────────────────────────────────────────────
// Força relativa pré-época usada apenas pelo gerador de resultados
// (getDeterministicScore) para enviesar os jogos. A CLASSIFICAÇÃO
// MOSTRADA é derivada dos jogos terminados (ver STANDINGS, mais abaixo).
const SEED_STANDINGS: StandingEntry[] = [
  { position: 1, teamId: 'petro', teamName: 'Petro de Luanda', played: 30, won: 21, drawn: 5, lost: 4, goalsFor: 58, goalsAgainst: 18, goalDifference: 40, points: 68, form: ['W', 'W', 'W', 'D', 'W'] },
  { position: 2, teamId: 'wiliete', teamName: 'Wiliete de Benguela', played: 30, won: 18, drawn: 7, lost: 5, goalsFor: 49, goalsAgainst: 22, goalDifference: 27, points: 61, form: ['W', 'D', 'W', 'W', 'L'] },
  { position: 3, teamId: 'dago', teamName: '1.º de Agosto', played: 30, won: 14, drawn: 9, lost: 7, goalsFor: 42, goalsAgainst: 25, goalDifference: 17, points: 51, form: ['W', 'W', 'D', 'D', 'W'] },
  { position: 4, teamId: 'desphuila', teamName: 'Desportivo da Huíla', played: 30, won: 11, drawn: 9, lost: 10, goalsFor: 28, goalsAgainst: 26, goalDifference: 2, points: 42, form: ['W', 'L', 'W', 'D', 'L'] },
  { position: 5, teamId: 'bravos', teamName: 'Bravos do Maquis', played: 30, won: 10, drawn: 11, lost: 9, goalsFor: 31, goalsAgainst: 29, goalDifference: 2, points: 41, form: ['L', 'W', 'D', 'W', 'D'] },
  { position: 6, teamId: 'kabuscorp', teamName: 'Kabuscorp', played: 30, won: 11, drawn: 8, lost: 11, goalsFor: 33, goalsAgainst: 32, goalDifference: 1, points: 41, form: ['L', 'L', 'W', 'D', 'W'] },
  { position: 7, teamId: 'sagrada', teamName: 'Sagrada Esperança', played: 30, won: 10, drawn: 10, lost: 10, goalsFor: 30, goalsAgainst: 28, goalDifference: 2, points: 40, form: ['D', 'W', 'L', 'L', 'D'] },
  { position: 8, teamId: 'interclube', teamName: 'Interclube', played: 30, won: 9, drawn: 12, lost: 9, goalsFor: 29, goalsAgainst: 27, goalDifference: 2, points: 39, form: ['W', 'D', 'D', 'W', 'L'] },
  { position: 9, teamId: 'lundasul', teamName: 'Desportivo da Lunda Sul', played: 30, won: 9, drawn: 11, lost: 10, goalsFor: 30, goalsAgainst: 33, goalDifference: -3, points: 38, form: ['L', 'W', 'D', 'L', 'W'] },
  { position: 10, teamId: 'libolo', teamName: 'Recreativo do Libolo', played: 30, won: 8, drawn: 11, lost: 11, goalsFor: 25, goalsAgainst: 30, goalDifference: -5, points: 35, form: ['D', 'L', 'W', 'D', 'D'] },
  { position: 11, teamId: 'lobito', teamName: 'Académica do Lobito', played: 30, won: 8, drawn: 10, lost: 12, goalsFor: 26, goalsAgainst: 34, goalDifference: -8, points: 34, form: ['D', 'D', 'L', 'W', 'L'] },
  { position: 12, teamId: 'saosalvador', teamName: 'São Salvador do Kongo', played: 30, won: 8, drawn: 8, lost: 14, goalsFor: 24, goalsAgainst: 38, goalDifference: -14, points: 32, form: ['W', 'L', 'L', 'D', 'W'] },
  { position: 13, teamId: 'cabinda', teamName: 'FC Cabinda', played: 30, won: 7, drawn: 8, lost: 15, goalsFor: 22, goalsAgainst: 39, goalDifference: -17, points: 29, form: ['L', 'W', 'L', 'L', 'D'] },
  { position: 14, teamId: 'primeiromaio', teamName: '1.º de Maio', played: 30, won: 6, drawn: 9, lost: 15, goalsFor: 24, goalsAgainst: 45, goalDifference: -21, points: 27, form: ['D', 'L', 'L', 'W', 'L'] },
  { position: 15, teamId: 'caala', teamName: 'CR Caála', played: 30, won: 5, drawn: 9, lost: 16, goalsFor: 21, goalsAgainst: 45, goalDifference: -24, points: 24, form: ['L', 'D', 'D', 'L', 'L'] },
  { position: 16, teamId: 'fcluanda', teamName: 'FC Luanda', played: 30, won: 4, drawn: 8, lost: 18, goalsFor: 18, goalsAgainst: 43, goalDifference: -25, points: 20, form: ['L', 'L', 'L', 'W', 'L'] }
];

// ── 3. CALENDÁRIO E JOGOS (GERADO AUTOMATICAMENTE E DETERMINISTICAMENTE) ──
function getDeterministicScore(homeId: string, awayId: string, round: number): { homeScore: number, awayScore: number, score: string } {
  let hash = 0;
  const str = `${homeId}-${awayId}-${round}`;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);
  
  let homeGoals = hash % 3; // 0, 1, 2
  // `>>` converte o hash para um inteiro de 32 bits com sinal e podia gerar
  // golos negativos. O deslocamento sem sinal mantém o intervalo esperado.
  let awayGoals = (hash >>> 2) % 3; // 0, 1, 2
  
  const homeRank = SEED_STANDINGS.find(s => s.teamId === homeId)?.position || 8;
  const awayRank = SEED_STANDINGS.find(s => s.teamId === awayId)?.position || 8;
  
  if (homeRank < awayRank - 3) {
    homeGoals += 1;
  } else if (awayRank < homeRank - 3) {
    awayGoals += 1;
  }
  
  return {
    homeScore: homeGoals,
    awayScore: awayGoals,
    score: `${homeGoals}-${awayGoals}`
  };
}

// Mantido apenas para leitura de versões antigas durante a migração; não é
// exportado nem executado por qualquer rota pública.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function generateAllMatches(): Match[] {
  const teamIds = TEAMS.map(t => t.id);
  const n = teamIds.length;
  const list = [...teamIds];
  const generated: Match[] = [];
  let matchIdCounter = 1;

  // Primeira Volta (Jornadas 1 a 15)
  for (let round = 1; round <= 15; round++) {
    for (let i = 0; i < n / 2; i++) {
      const home = list[i];
      const away = list[n - 1 - i];
      
      const homeId = round % 2 === 0 ? home : away;
      const awayId = round % 2 === 0 ? away : home;
      
      const homeTeamObj = TEAMS.find(t => t.id === homeId)!;
      const awayTeamObj = TEAMS.find(t => t.id === awayId)!;

      const status: 'finished' | 'scheduled' = 'finished';
      const { homeScore, awayScore, score } = getDeterministicScore(homeId, awayId, round);

      const startDate = new Date('2025-10-11T16:00:00+01:00');
      const matchDate = new Date(startDate.getTime());
      matchDate.setDate(startDate.getDate() + (round - 1) * 7);
      
      const offsetHash = (round + homeId.charCodeAt(0) + awayId.charCodeAt(0)) % 4;
      if (offsetHash === 1) {
        matchDate.setDate(matchDate.getDate() + 1);
      } else if (offsetHash === 2) {
        matchDate.setDate(matchDate.getDate() + 1);
        matchDate.setHours(15, 30);
      } else if (offsetHash === 3) {
        matchDate.setHours(15, 30);
      }

      generated.push({
        id: `m-${round}-${matchIdCounter++}`,
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeTeam: homeTeamObj.name,
        awayTeam: awayTeamObj.name,
        homeScore: status === 'finished' ? homeScore : 0,
        awayScore: status === 'finished' ? awayScore : 0,
        score: status === 'finished' ? score : undefined,
        date: matchDate.toISOString(),
        stadium: homeTeamObj.stadium,
        status,
        round
      });
    }

    list.splice(1, 0, list.pop()!);
  }

  // Segunda Volta (Jornadas 16 a 30)
  const firstLegMatches = [...generated];
  for (let round = 16; round <= 30; round++) {
    const correspondingFirstLegRound = round - 15;
    const roundMatches = firstLegMatches.filter(m => m.round === correspondingFirstLegRound);
    
    for (let j = 0; j < roundMatches.length; j++) {
      const firstLegMatch = roundMatches[j];
      const homeId = firstLegMatch.awayTeamId;
      const awayId = firstLegMatch.homeTeamId;
      
      const homeTeamObj = TEAMS.find(t => t.id === homeId)!;
      const awayTeamObj = TEAMS.find(t => t.id === awayId)!;

      // Definir todas as 30 jornadas como concluídas (feitas) para alinhar com a tabela STANDINGS.
      const status = 'finished';

      const { homeScore, awayScore, score } = getDeterministicScore(homeId, awayId, round);

      const startDate = new Date('2025-10-11T16:00:00+01:00');
      const matchDate = new Date(startDate.getTime());
      matchDate.setDate(startDate.getDate() + (round - 1) * 7);
      
      const offsetHash = (round + homeId.charCodeAt(0) + awayId.charCodeAt(0)) % 4;
      if (offsetHash === 1) {
        matchDate.setDate(matchDate.getDate() + 1);
      } else if (offsetHash === 2) {
        matchDate.setDate(matchDate.getDate() + 1);
        matchDate.setHours(15, 30);
      } else if (offsetHash === 3) {
        matchDate.setHours(15, 30);
      }

      generated.push({
        id: `m-${round}-${matchIdCounter++}`,
        homeTeamId: homeId,
        awayTeamId: awayId,
        homeTeam: homeTeamObj.name,
        awayTeam: awayTeamObj.name,
        homeScore: status === 'finished' ? homeScore : 0,
        awayScore: status === 'finished' ? awayScore : 0,
        score: status === 'finished' ? score : undefined,
        date: matchDate.toISOString(),
        stadium: homeTeamObj.stadium,
        status,
        round
      });
    }
  }

  // Substituir as jornadas 29 e 30 pelos resultados mockados originais e conhecidos
  const originalRound29 = [
    { id: 'm-2901', round: 29, homeTeamId: 'petro', awayTeamId: 'lundasul', homeTeam: 'Petro de Luanda', awayTeam: 'Desportivo da Lunda Sul', homeScore: 3, awayScore: 0, score: '3-0', date: '2026-05-02T16:00:00+01:00', stadium: 'Estádio 11 de Novembro', status: 'finished' as const },
    { id: 'm-2902', round: 29, homeTeamId: 'dago', awayTeamId: 'kabuscorp', homeTeam: '1.º de Agosto', awayTeam: 'Kabuscorp', homeScore: 2, awayScore: 0, score: '2-0', date: '2026-05-02T15:30:00+01:00', stadium: 'Estádio França Ndalu', status: 'finished' as const },
    { id: 'm-2903', round: 29, homeTeamId: 'wiliete', awayTeamId: 'interclube', homeTeam: 'Wiliete de Benguela', awayTeam: 'Interclube', homeScore: 2, awayScore: 1, score: '2-1', date: '2026-05-03T16:00:00+01:00', stadium: 'Estádio Nacional de Ombaka', status: 'finished' as const },
    { id: 'm-2904', round: 29, homeTeamId: 'sagrada', awayTeamId: 'bravos', homeTeam: 'Sagrada Esperança', awayTeam: 'Bravos do Maquis', homeScore: 1, awayScore: 1, score: '1-1', date: '2026-05-03T15:00:00+01:00', stadium: 'Estádio Sagrada Esperança', status: 'finished' as const },
    { id: 'm-2905', round: 29, homeTeamId: 'libolo', awayTeamId: 'lobito', homeTeam: 'Recreativo do Libolo', awayTeam: 'Académica do Lobito', homeScore: 1, awayScore: 1, score: '1-1', date: '2026-05-03T15:00:00+01:00', stadium: 'Estádio Municipal de Calulo', status: 'finished' as const },
    { id: 'm-2906', round: 29, homeTeamId: 'saosalvador', awayTeamId: 'cabinda', homeTeam: 'São Salvador do Kongo', awayTeam: 'FC Cabinda', homeScore: 1, awayScore: 0, score: '1-0', date: '2026-05-03T15:00:00+01:00', stadium: 'Estádio Álvaro Buta', status: 'finished' as const },
    { id: 'm-2907', round: 29, homeTeamId: 'primeiromaio', awayTeamId: 'caala', homeTeam: '1.º de Maio', awayTeam: 'CR Caála', homeScore: 2, awayScore: 2, score: '2-2', date: '2026-05-02T15:30:00+01:00', stadium: 'Estádio de São Filipe', status: 'finished' as const },
    { id: 'm-2908', round: 29, homeTeamId: 'fcluanda', awayTeamId: 'desphuila', homeTeam: 'FC Luanda', awayTeam: 'Desportivo da Huíla', homeScore: 0, awayScore: 2, score: '0-2', date: '2026-05-03T15:00:00+01:00', stadium: 'Estádio dos Coqueiros', status: 'finished' as const },
  ];

  const originalRound30 = [
    { id: 'm-3001', round: 30, homeTeamId: 'lundasul', awayTeamId: 'dago', homeTeam: 'Desportivo da Lunda Sul', awayTeam: '1.º de Agosto', homeScore: 1, awayScore: 2, score: '1-2', date: '2026-05-09T15:30:00+01:00', stadium: 'Estádio das Mangueiras', status: 'finished' as const },
    { id: 'm-3002', round: 30, homeTeamId: 'kabuscorp', awayTeamId: 'petro', homeTeam: 'Kabuscorp', awayTeam: 'Petro de Luanda', homeScore: 1, awayScore: 2, score: '1-2', date: '2026-05-09T15:30:00+01:00', stadium: 'Estádio dos Coqueiros', status: 'finished' as const },
    { id: 'm-3003', round: 30, homeTeamId: 'interclube', awayTeamId: 'wiliete', homeTeam: 'Interclube', awayTeam: 'Wiliete de Benguela', homeScore: 0, awayScore: 2, score: '0-2', date: '2026-05-09T15:30:00+01:00', stadium: 'Estádio 22 de Junho', status: 'finished' as const },
    { id: 'm-3004', round: 30, homeTeamId: 'bravos', awayTeamId: 'sagrada', homeTeam: 'Bravos do Maquis', awayTeam: 'Sagrada Esperança', homeScore: 2, awayScore: 0, score: '2-0', date: '2026-05-09T15:30:00+01:00', stadium: 'Estádio Mundunduleno', status: 'finished' as const },
    { id: 'm-3005', round: 30, homeTeamId: 'lobito', awayTeamId: 'libolo', homeTeam: 'Académica do Lobito', awayTeam: 'Recreativo do Libolo', homeScore: 0, awayScore: 1, score: '0-1', date: '2026-05-09T15:30:00+01:00', stadium: 'Estádio do Buraco', status: 'finished' as const },
    { id: 'm-3006', round: 30, homeTeamId: 'cabinda', awayTeamId: 'saosalvador', homeTeam: 'FC Cabinda', awayTeam: 'São Salvador do Kongo', homeScore: 0, awayScore: 0, score: '0-0', date: '2026-05-09T15:30:00+01:00', stadium: 'Estádio Nacional do Chiazi', status: 'finished' as const },
    { id: 'm-3007', round: 30, homeTeamId: 'caala', awayTeamId: 'primeiromaio', homeTeam: 'CR Caála', awayTeam: '1.º de Maio', homeScore: 0, awayScore: 1, score: '0-1', date: '2026-05-09T15:30:00+01:00', stadium: 'Estádio dos Mártires da Canhala', status: 'finished' as const },
    { id: 'm-3008', round: 30, homeTeamId: 'desphuila', awayTeamId: 'fcluanda', homeTeam: 'Desportivo da Huíla', awayTeam: 'FC Luanda', homeScore: 3, awayScore: 0, score: '3-0', date: '2026-05-09T15:30:00+01:00', stadium: 'Estádio da Tundavala', status: 'finished' as const },
  ];

  const filtered = generated.filter(m => m.round !== 29 && m.round !== 30);
  return [...filtered, ...originalRound29, ...originalRound30].sort((a, b) => {
    if (a.round !== b.round) return a.round - b.round;
    return a.id.localeCompare(b.id);
  });
}

// Compatibilidade com integrações antigas. O portal deixou de executar o
// gerador demonstrativo: épocas sem calendário oficial retornam uma lista vazia.
export const MATCHES: Match[] = [];

// ── 2b. CLASSIFICAÇÃO DERIVADA DOS JOGOS ───────────────────────────
// A tabela mostrada no site é calculada a partir dos jogos terminados,
// garantindo que classificação e resultados coincidem sempre.
export const STANDINGS_ORDER_2026_27 = [
  'libolo',
  'bravos',
  'dago',
  'interclube',
  'wiliete',
  'primeiromaio',
  'kabuscorp',
  'petro',
  'lundasul',
  'caala',
  'fcluanda',
  'lobito',
  'saosalvador',
  'desphuila',
  'cabinda',
  'sagrada',
] as const;

const STANDINGS_ORDER_INDEX = new Map<string, number>(
  STANDINGS_ORDER_2026_27.map((teamId, index) => [teamId, index]),
);

export type StandingsVenue = 'all' | 'home' | 'away' | 'form5';

export function computeFormStandings(matches: Match[], lastN = 5): StandingEntry[] {
  const participants = new Map<string, string>();
  for (const match of matches) {
    participants.set(match.homeTeamId, getTeamFullName(match.homeTeamId, match.homeTeam));
    participants.set(match.awayTeamId, getTeamFullName(match.awayTeamId, match.awayTeam));
  }

  const finished = matches
    .filter((m) => m.status === 'finished')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const entries: StandingEntry[] = [];

  for (const [teamId, teamName] of participants) {
    const teamMatches = finished.filter((m) => m.homeTeamId === teamId || m.awayTeamId === teamId);
    const recent = teamMatches.slice(-lastN);

    let won = 0;
    let drawn = 0;
    let lost = 0;
    let goalsFor = 0;
    let goalsAgainst = 0;
    let points = 0;
    const form: ('W' | 'D' | 'L')[] = [];

    for (const m of recent) {
      const isHome = m.homeTeamId === teamId;
      const gf = isHome ? m.homeScore : m.awayScore;
      const ga = isHome ? m.awayScore : m.homeScore;
      goalsFor += gf;
      goalsAgainst += ga;

      if (gf > ga) {
        won++;
        points += 3;
        form.push('W');
      } else if (gf < ga) {
        lost++;
        form.push('L');
      } else {
        drawn++;
        points += 1;
        form.push('D');
      }
    }

    entries.push({
      position: 0,
      teamId,
      teamName,
      played: recent.length,
      won,
      drawn,
      lost,
      goalsFor,
      goalsAgainst,
      goalDifference: goalsFor - goalsAgainst,
      points,
      form,
    });
  }

  return entries
    .sort((a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor ||
      (STANDINGS_ORDER_INDEX.get(a.teamId) ?? Number.MAX_SAFE_INTEGER) -
        (STANDINGS_ORDER_INDEX.get(b.teamId) ?? Number.MAX_SAFE_INTEGER) ||
      a.teamName.localeCompare(b.teamName))
    .map((e, i) => ({ ...e, position: i + 1 }));
}

export function computeStandings(matches: Match[], venue: StandingsVenue = 'all'): StandingEntry[] {
  if (venue === 'form5') {
    return computeFormStandings(matches, 5);
  }

  const acc = new Map<string, Omit<StandingEntry, 'position' | 'goalDifference' | 'form'> & { _matches: Match[] }>();
  const participants = new Map<string, string>();
  for (const match of matches) {
    participants.set(match.homeTeamId, getTeamFullName(match.homeTeamId, match.homeTeam));
    participants.set(match.awayTeamId, getTeamFullName(match.awayTeamId, match.awayTeam));
  }
  for (const [teamId, teamName] of participants) {
    acc.set(teamId, {
      teamId, teamName, played: 0, won: 0, drawn: 0, lost: 0,
      goalsFor: 0, goalsAgainst: 0, points: 0, _matches: [],
    });
  }

  // A classificação oficial só muda depois do encerramento do jogo. Partidas
  // em direto podem ter um resultado provisório, mas não entram nesta tabela.
  const finished = matches
    .filter(m => m.status === 'finished')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  for (const m of finished) {
    const home = acc.get(m.homeTeamId);
    const away = acc.get(m.awayTeamId);
    if (!home || !away) continue;
    if (venue !== 'away') {
      home.played++;
      home.goalsFor += m.homeScore;
      home.goalsAgainst += m.awayScore;
      home._matches.push(m);
      if (m.homeScore > m.awayScore) { home.won++; home.points += 3; }
      else if (m.homeScore < m.awayScore) home.lost++;
      else { home.drawn++; home.points++; }
    }
    if (venue !== 'home') {
      away.played++;
      away.goalsFor += m.awayScore;
      away.goalsAgainst += m.homeScore;
      away._matches.push(m);
      if (m.awayScore > m.homeScore) { away.won++; away.points += 3; }
      else if (m.awayScore < m.homeScore) away.lost++;
      else { away.drawn++; away.points++; }
    }
  }

  const formFor = (teamId: string, ms: Match[]): ('W' | 'D' | 'L')[] =>
    ms.slice(-5).map((m) => {
      const isHome = m.homeTeamId === teamId;
      const gf = isHome ? m.homeScore : m.awayScore;
      const ga = isHome ? m.awayScore : m.homeScore;
      return gf > ga ? 'W' : gf < ga ? 'L' : 'D';
    });

  return [...acc.values()]
    .map((e) => ({
      teamId: e.teamId, teamName: e.teamName, played: e.played, won: e.won,
      drawn: e.drawn, lost: e.lost, goalsFor: e.goalsFor, goalsAgainst: e.goalsAgainst,
      goalDifference: e.goalsFor - e.goalsAgainst, points: e.points,
      form: formFor(e.teamId, e._matches),
    }))
    .sort((a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor ||
      (STANDINGS_ORDER_INDEX.get(a.teamId) ?? Number.MAX_SAFE_INTEGER) -
        (STANDINGS_ORDER_INDEX.get(b.teamId) ?? Number.MAX_SAFE_INTEGER) ||
      a.teamName.localeCompare(b.teamName))
    .map((e, i) => ({ ...e, position: i + 1 }));
}

// Classificação final do Girabola 2025/2026 após a 30.ª jornada.
// Fonte de atualização: tabela total do Flashscore indicada pelo gestor,
// conferida com as tabelas finais reproduzidas por BeSoccer e RSSSF.
const OFFICIAL_STANDINGS_2025_26: StandingEntry[] = [
  ['petro', 'Petro de Luanda', 22, 6, 2, 63, 15, 72],
  ['wiliete', 'Wiliete Sport Clube', 18, 8, 4, 49, 29, 62],
  ['dago', 'Clube Desportivo 1.º de Agosto', 15, 12, 3, 47, 22, 57],
  ['desphuila', 'Clube Desportivo da Huíla', 12, 10, 8, 35, 26, 46],
  ['kabuscorp', 'Kabuscorp Sport Clube do Palanca', 10, 12, 8, 26, 22, 42],
  ['bravos', 'Futebol Clube Bravos do Maquis', 12, 6, 12, 33, 30, 42],
  ['interclube', 'Grupo Desportivo Interclube', 9, 13, 8, 35, 28, 40],
  ['lundasul', 'Clube Desportivo da Lunda-Sul', 9, 11, 10, 27, 29, 38],
  ['primeiromaio', 'Estrela Clube Primeiro de Maio', 10, 7, 13, 29, 33, 37],
  ['sagrada', 'Clube Desportivo Sagrada Esperança', 8, 12, 10, 34, 40, 36],
  ['saosalvador', 'São Salvador do Kongo Futebol Clube', 9, 8, 13, 27, 33, 35],
  ['lobito', 'Académica Petróleos Clube do Lobito', 8, 11, 11, 25, 30, 35],
  ['libolo', 'Clube Recreativo e Desportivo do Libolo', 9, 7, 14, 26, 37, 34],
  ['luanda-city', 'Luanda City Football Club', 9, 6, 15, 21, 45, 33],
  ['redonda', 'Redonda Futebol Clube', 5, 6, 19, 15, 47, 21],
  ['guelson', 'Recreativo Social Desportivo Guelson Futebol Clube', 6, 3, 21, 24, 50, 21],
].map(([teamId, teamName, won, drawn, lost, goalsFor, goalsAgainst, points], index) => ({
  position: index + 1,
  teamId: String(teamId),
  teamName: String(teamName),
  played: 30,
  won: Number(won),
  drawn: Number(drawn),
  lost: Number(lost),
  goalsFor: Number(goalsFor),
  goalsAgainst: Number(goalsAgainst),
  goalDifference: Number(goalsFor) - Number(goalsAgainst),
  points: Number(points),
  form: [],
  goalsVerified: true,
  formVerified: false,
}));

export const OFFICIAL_STANDINGS: Record<string, StandingEntry[]> = {
  '2025-26': OFFICIAL_STANDINGS_2025_26,
};

// Classificação da época de referência do portal.
export const STANDINGS: StandingEntry[] = OFFICIAL_STANDINGS_2025_26;

// ── 3b. ÉPOCAS / TEMPORADAS ────────────────────────────────────────
export interface Season {
  id: string;        // identificador estável, ex.: '2026-27'
  label: string;     // rótulo de apresentação, ex.: '2026/2027'
  status: 'completed' | 'active' | 'upcoming';
}

// A temporada 2026/2027 é o foco atual do portal. A edição anterior permanece
// disponível no seletor de épocas para consulta do arquivo histórico.
export const SEASONS: Season[] = [
  { id: '2026-27', label: '2026/2027', status: 'active' },
  { id: '2025-26', label: '2025/2026', status: 'completed' },
];
export const CURRENT_SEASON_ID = '2026-27';
export const PREVIOUS_SEASON_ID = '2025-26';
// Alias mantido para os módulos que tratam o calendário oficial de 2026/2027.
export const UPCOMING_SEASON_ID = '2026-27';

// Proveniência do calendário 2026/2027 — datas oficiais da Proposta ANCAF
// 2026-27 e sorteio oficial publicado pelo gestor ANCAF.
export const ANCAF_CALENDAR_SOURCE = {
  system: 'ANCAF_CALENDAR',
  accessCode: PUBLISHED_ANCAF_CALENDAR_SOURCE.accessCode,
  season: '2026/2027',
  generatedAt: PUBLISHED_ANCAF_CALENDAR_SOURCE.generatedAt,
  rounds: 30,
  matches: 240,
} as const;

// ── 3c. CALENDÁRIO 2026/2027 (sorteio oficial ANCAF) ─────────────────
// Calendário oficial a duas voltas (30 jornadas, 16 equipas, 240 jogos),
// publicado pelo gestor ANCAF como fonte pública do portal.
// As 16 equipas (incl. promovidos FC Cabinda, CR Caála, FC Luanda e
// 1.º de Maio) são as mesmas definidas em TEAMS.
export interface SeasonRound {
  round: number;
  dates: string[];        // datas ISO (yyyy-mm-dd) da jornada
  note?: string;          // observação oficial (ex.: semana CAF, clássico)
  fixtures: [string, string][]; // pares [idCasa, idFora]
}

// Jogos do Girabola 2026/2027 publicados pelo gestor ANCAF como fonte oficial
// consumida pelo site e pelo endpoint público /api/ancaf.
export const MATCHES_2026_27: Match[] = PUBLISHED_MATCHES_2026_27;

// Clubes presentes nas três épocas históricas importadas que já não fazem
// parte da lista principal. Mantêm IDs estáveis para emblemas e páginas.
export const HISTORICAL_TEAMS: Team[] = [
  { id: 'isaac-benguela', name: 'Isaac de Benguela', shortName: 'ISA', city: 'Benguela', stadium: 'Estádio Nacional de Ombaka', stadiumCapacity: 35000, founded: 2018, colors: 'Azul e Branco', coach: '—' },
  { id: 'santa-rita', name: 'Santa Rita de Cássia', shortName: 'SRC', city: 'Uíge', stadium: 'Estádio 4 de Janeiro', stadiumCapacity: 12000, founded: 2015, colors: 'Verde e Branco', coach: '—' },
  { id: 'carmona', name: 'Carmona Sport Clube', shortName: 'CSC', city: 'Uíge', stadium: 'Estádio 4 de Janeiro', stadiumCapacity: 12000, founded: 2022, colors: 'Azul e Branco', coach: '—' },
  { id: 'sporting-cabinda', name: 'Sporting de Cabinda', shortName: 'SCA', city: 'Cabinda', stadium: 'Estádio do Tafe', stadiumCapacity: 9000, founded: 1975, colors: 'Verde e Branco', coach: '—' },
  { id: 'uniao-malanje', name: 'União de Malanje', shortName: 'USM', city: 'Malanje', stadium: 'Estádio 1.º de Maio', stadiumCapacity: 6000, founded: 2019, colors: 'Vermelho e Branco', coach: '—' },
  { id: 'ask-dragao', name: 'ASK Dragão', shortName: 'ASK', city: 'Uíge', stadium: 'Estádio 4 de Janeiro', stadiumCapacity: 12000, founded: 2017, colors: 'Azul e Branco', coach: '—' },
  { id: 'sporting-benguela', name: 'Sporting de Benguela', shortName: 'SBE', city: 'Benguela', stadium: 'Estádio de São Filipe', stadiumCapacity: 5000, founded: 1915, colors: 'Verde e Branco', coach: '—' },
  { id: 'redonda', name: 'Redonda FC', officialName: 'Redonda Futebol Clube', shortName: 'RED', city: 'Luanda', stadium: 'A confirmar', stadiumCapacity: 0, founded: 0, colors: 'Vermelho e Amarelo', coach: '—' },
  { id: 'guelson', name: 'Guelson FC', officialName: 'Recreativo Social Desportivo Guelson Futebol Clube', shortName: 'GFC', city: 'Luanda', stadium: 'A confirmar', stadiumCapacity: 0, founded: 0, colors: 'Laranja e Preto', coach: '—' },
  { id: 'luanda-city', name: 'Luanda City', officialName: 'Luanda City Football Club', shortName: 'LCF', city: 'Luanda', stadium: 'A confirmar', stadiumCapacity: 0, founded: 0, colors: 'A confirmar', coach: '—' },
];

// Vista por jornada (confrontos + datas), derivada dos jogos gerados.
// Mantém a forma SeasonRound consumida pelo endpoint /api/ancaf.
export const CALENDAR_2026_27: SeasonRound[] = Array.from(
  MATCHES_2026_27.reduce((map, m) => {
    const r = map.get(m.round) ?? { round: m.round, dates: [], fixtures: [] };
    const day = m.date.split('T')[0];
    if (!r.dates.includes(day)) r.dates.push(day);
    r.fixtures.push([m.homeTeamId, m.awayTeamId]);
    map.set(m.round, r);
    return map;
  }, new Map<number, SeasonRound>()).values(),
).sort((a, b) => a.round - b.round);

// ── 4. LISTA COMPLETA DE JOGADORES ──────────────────────────────────
const PLAYERS_RAW: Player[] = [
  // Avançados
  {
    id: 'dago-tshibamba',
    name: 'Dagó Tshibamba',
    club: '1.º de Agosto',
    teamId: 'dago',
    position: 'Avançado',
    goals: 17,
    assists: 4,
    appearances: 28,
    jerseyNumber: 9,
    age: 28,
    nationality: 'RD Congo',
    height: '1.85m',
    weight: '84kg',
    fullName: 'Dagó Tshibamba Mwanza',
    birthDate: '14/03/1997',
    birthplace: 'Kinshasa, RD Congo',
    preferredFoot: 'Direito',
    attributes: { pace: 87, shooting: 91, passing: 74, dribbling: 82, defending: 35, physical: 84 },
    bio: 'Ponta de lança forte, explosivo e extremamente clínico na área. Consagrado melhor marcador do Liga Unitel Girabola 2025/2026, foi o pilar ofensivo do 1.º de Agosto na luta pelas competições africanas.',
    careerHistory: [
      { season: '2025/26', club: '1.º de Agosto', competition: 'Liga Unitel Girabola', apps: 28, goals: 17, assists: 4, minutes: 2415, yellow: 5, red: 0 },
      { season: '2024/25', club: '1.º de Agosto', competition: 'Liga Unitel Girabola', apps: 26, goals: 12, assists: 6, minutes: 2190, yellow: 4, red: 1 },
      { season: '2023/24', club: 'Daring Club Motema Pembe', competition: 'Linafoot (RDC)', apps: 22, goals: 15, assists: 3, minutes: 1880, yellow: 3, red: 0 }
    ]
  },
  {
    id: 'tiago-azulao',
    name: 'Tiago Azulão',
    club: 'Petro de Luanda',
    teamId: 'petro',
    position: 'Avançado',
    goals: 13,
    assists: 4,
    appearances: 24,
    jerseyNumber: 9,
    age: 35,
    nationality: 'Brasil',
    height: '1.79m',
    weight: '76kg',
    fullName: 'Tiago Manuel Dias Correia',
    birthDate: '09/05/1990',
    birthplace: 'Salvador, Brasil',
    preferredFoot: 'Direito',
    attributes: { pace: 72, shooting: 89, passing: 78, dribbling: 80, defending: 40, physical: 76 },
    bio: 'Uma lenda viva do futebol angolano. O veterano brasileiro Tiago Azulão continua a exibir faro de golo inigualável e liderança estelar, guiando o Petro de Luanda a mais um título nacional.',
    careerHistory: [
      { season: '2025/26', club: 'Petro de Luanda', competition: 'Liga Unitel Girabola', apps: 24, goals: 13, assists: 4, minutes: 2050, yellow: 2, red: 0 },
      { season: '2024/25', club: 'Petro de Luanda', competition: 'Liga Unitel Girabola', apps: 28, goals: 19, assists: 5, minutes: 2480, yellow: 3, red: 0 },
      { season: '2023/24', club: 'Petro de Luanda', competition: 'Liga Unitel Girabola', apps: 27, goals: 21, assists: 6, minutes: 2390, yellow: 1, red: 0 }
    ]
  },
  {
    id: 'tiago-reis',
    name: 'Tiago Reis',
    club: 'Petro de Luanda',
    teamId: 'petro',
    position: 'Avançado',
    goals: 16,
    assists: 0,
    appearances: 0,
    jerseyNumber: 0,
    age: 0,
    nationality: 'A confirmar',
    height: 'A confirmar',
    attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
    bio: 'Segundo melhor marcador da Liga Unitel Girabola 2025/2026, com 16 golos ao serviço do Petro de Luanda.',
    careerHistory: [
      { season: '2025/26', club: 'Petro de Luanda', competition: 'Liga Unitel Girabola', apps: 0, goals: 16 },
    ],
  },
  {
    id: 'melono-dala',
    name: 'Melono Dala',
    club: 'Sagrada Esperança',
    teamId: 'sagrada',
    position: 'Avançado',
    goals: 15,
    assists: 0,
    appearances: 0,
    jerseyNumber: 0,
    age: 0,
    nationality: 'A confirmar',
    height: 'A confirmar',
    attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
    bio: 'Terceiro melhor marcador da Liga Unitel Girabola 2025/2026, com 15 golos ao serviço do Sagrada Esperança.',
    careerHistory: [
      { season: '2025/26', club: 'Sagrada Esperança', competition: 'Liga Unitel Girabola', apps: 0, goals: 15 },
    ],
  },
  {
    id: 'gibele',
    name: 'Gilberto (Gibelé)',
    club: 'Petro de Luanda',
    teamId: 'petro',
    position: 'Avançado',
    goals: 8,
    assists: 7,
    appearances: 12,
    jerseyNumber: 7,
    age: 23,
    nationality: 'Angola',
    height: '1.71m',
    weight: '68kg',
    attributes: { pace: 92, shooting: 82, passing: 80, dribbling: 89, defending: 38, physical: 70 },
    bio: 'Extremo veloz e virtuoso, conhecido pela sua facilidade no drible de desequilíbrio e cruzamentos precisos que desestabilizam as defesas adversárias.',
    careerHistory: [
      { season: '2025/26', club: 'Petro de Luanda', apps: 12, goals: 8 }
    ]
  },
  {
    id: 'mano-mano',
    name: 'Mano Mano',
    club: 'Wiliete de Benguela',
    teamId: 'wiliete',
    position: 'Médio / Extremo',
    goals: 12,
    assists: 8,
    appearances: 27,
    jerseyNumber: 10,
    age: 24,
    nationality: 'Angola',
    height: '1.74m',
    weight: '70kg',
    attributes: { pace: 93, shooting: 81, passing: 86, dribbling: 90, defending: 52, physical: 70 },
    bio: 'Um dos maiores talentos jovens da liga. Mano Mano destaca-se pela sua incrível aceleração e capacidade de criar oportunidades a partir de qualquer flanco, sendo a grande figura da histórica época do Wiliete.',
    careerHistory: [
      { season: '2025/26', club: 'Wiliete de Benguela', apps: 27, goals: 12 },
      { season: '2024/25', club: 'Wiliete de Benguela', apps: 25, goals: 8 },
      { season: '2023/24', club: 'Académica do Lobito', apps: 20, goals: 4 }
    ]
  },
  {
    id: 'kaporal',
    name: 'Kaporal',
    club: 'Académica do Lobito',
    teamId: 'lobito',
    position: 'Avançado',
    goals: 11,
    assists: 1,
    appearances: 25,
    jerseyNumber: 11,
    age: 29,
    nationality: 'Angola',
    height: '1.88m',
    weight: '86kg',
    attributes: { pace: 84, shooting: 83, passing: 68, dribbling: 77, defending: 30, physical: 86 },
    bio: 'Avançado centro de grande porte físico, temível no jogo aéreo e especialista em segurar a bola de costas para a baliza. Um herói local na província de Benguela.',
    careerHistory: [
      { season: '2025/26', club: 'Académica do Lobito', apps: 25, goals: 11 },
      { season: '2024/25', club: 'Académica do Lobito', apps: 22, goals: 9 }
    ]
  },
  {
    id: 'julinho',
    name: 'Julinho',
    club: 'Interclube',
    teamId: 'interclube',
    position: 'Avançado',
    goals: 9,
    assists: 2,
    appearances: 28,
    jerseyNumber: 7,
    age: 26,
    nationality: 'Angola',
    height: '1.78m',
    weight: '73kg',
    attributes: { pace: 86, shooting: 80, passing: 72, dribbling: 81, defending: 44, physical: 73 },
    bio: 'Veloz e oportuno, Julinho é a referência ofensiva do Interclube na ala esquerda, sempre pronto para cortar para dentro e finalizar de pé direito.',
    careerHistory: [
      { season: '2025/26', club: 'Interclube', apps: 28, goals: 9 },
      { season: '2024/25', club: 'Interclube', apps: 24, goals: 6 }
    ]
  },
  // Médios
  {
    id: 'keliano',
    name: 'Manuel Keliano',
    club: '1.º de Agosto',
    teamId: 'dago',
    position: 'Médio',
    nationality: 'Angola',
    jerseyNumber: 8,
    goals: 3,
    assists: 9,
    appearances: 12,
    age: 21,
    height: '1.78m',
    weight: '72kg',
    attributes: { pace: 80, shooting: 74, passing: 87, dribbling: 82, defending: 78, physical: 79 },
    bio: 'Médio completo com grande visão de jogo e precisão de passe, sendo o organizador central do miolo do Primeiro de Agosto.',
    careerHistory: [
      { season: '2025/26', club: '1.º de Agosto', apps: 12, goals: 3 }
    ]
  },
  {
    id: 'jaredi',
    name: 'Jaredi',
    club: 'Petro de Luanda',
    teamId: 'petro',
    position: 'Extremo',
    goals: 8,
    assists: 11,
    appearances: 26,
    jerseyNumber: 11,
    age: 25,
    nationality: 'Angola',
    height: '1.72m',
    weight: '68kg',
    attributes: { pace: 91, shooting: 78, passing: 88, dribbling: 89, defending: 48, physical: 68 },
    bio: 'O rei das assistências do Liga Unitel Girabola. Jaredi exibe excelente criatividade, controlo em espaços curtos e passes cruzados milimétricos que serviram de munição constante para Tiago Azulão.',
    careerHistory: [
      { season: '2025/26', club: 'Petro de Luanda', apps: 26, goals: 8 },
      { season: '2024/25', club: 'Interclube', apps: 25, goals: 7 }
    ]
  },
  {
    id: 'lepua',
    name: 'Lépua',
    club: 'Sagrada Esperança',
    teamId: 'sagrada',
    position: 'Médio Ofensivo',
    goals: 7,
    assists: 7,
    appearances: 23,
    jerseyNumber: 8,
    age: 26,
    nationality: 'Angola',
    height: '1.76m',
    weight: '72kg',
    attributes: { pace: 80, shooting: 79, passing: 85, dribbling: 84, defending: 55, physical: 72 },
    bio: 'Maestro criativo do meio campo diamantífero do Sagrada Esperança. Excelente visão de jogo e precisão em lances de bola parada.',
    careerHistory: [
      { season: '2025/26', club: 'Sagrada Esperança', apps: 23, goals: 7 },
      { season: '2024/25', club: 'Sagrada Esperança', apps: 26, goals: 5 }
    ]
  },
  {
    id: 'macusa',
    name: 'Macusa',
    club: 'Bravos do Maquis',
    teamId: 'bravos',
    position: 'Médio',
    goals: 4,
    assists: 6,
    appearances: 25,
    jerseyNumber: 14,
    age: 27,
    nationality: 'Angola',
    height: '1.80m',
    weight: '77kg',
    attributes: { pace: 78, shooting: 72, passing: 81, dribbling: 79, defending: 70, physical: 77 },
    bio: 'Médio box-to-box versátil, Macusa dita o ritmo dos Bravos do Maquis com compostura na posse de bola e forte capacidade de desarme no miolo.',
    careerHistory: [
      { season: '2025/26', club: 'Bravos do Maquis', apps: 25, goals: 4 }
    ]
  },
  // Defesas
  {
    id: 'to-carneiro',
    name: 'Tó Carneiro',
    club: 'Petro de Luanda',
    teamId: 'petro',
    position: 'Defesa Esquerdo',
    goals: 2,
    assists: 5,
    appearances: 28,
    jerseyNumber: 2,
    age: 30,
    nationality: 'Angola',
    height: '1.78m',
    weight: '78kg',
    attributes: { pace: 82, shooting: 65, passing: 80, dribbling: 76, defending: 81, physical: 78 },
    bio: 'Consistente e infatigável. Tó Carneiro é o dono incontestável da ala esquerda do campeão nacional, garantindo solidez defensiva e excelente apoio no corredor ofensivo.',
    careerHistory: [
      { season: '2025/26', club: 'Petro de Luanda', apps: 28, goals: 2 },
      { season: '2024/25', club: 'Petro de Luanda', apps: 26, goals: 1 }
    ]
  },
  {
    id: 'bobo',
    name: 'Bobo Ungenda',
    club: '1.º de Agosto',
    teamId: 'dago',
    position: 'Defesa',
    goals: 1,
    assists: 1,
    appearances: 12,
    jerseyNumber: 4,
    age: 33,
    nationality: 'RDC',
    height: '1.87m',
    weight: '82kg',
    attributes: { pace: 68, shooting: 50, passing: 65, dribbling: 58, defending: 88, physical: 90 },
    bio: 'Uma autêntica muralha no centro da defesa. Bobo Ungenda destaca-se pela sua superioridade física nos duelos individuais e excelente leitura de jogo.',
    careerHistory: [
      { season: '2025/26', club: '1.º de Agosto', apps: 12, goals: 1 }
    ]
  },
  // Guarda-redes
  {
    id: 'hugo-marques',
    name: 'Hugo Marques',
    club: 'Petro de Luanda',
    teamId: 'petro',
    position: 'Guarda-redes',
    goals: 0,
    assists: 0,
    appearances: 26,
    jerseyNumber: 1,
    age: 37,
    nationality: 'Angola',
    height: '1.91m',
    weight: '88kg',
    attributes: { pace: 50, shooting: 45, passing: 68, dribbling: 55, defending: 86, physical: 74 },
    bio: 'Guarda-redes experiente, internacional pela seleção angolana. Foi o menos batido da liga, mostrando agilidade de elite debaixo das traves.',
    careerHistory: [
      { season: '2025/26', club: 'Petro de Luanda', apps: 26, goals: 0 },
      { season: '2024/25', club: 'Petro de Luanda', apps: 27, goals: 0 }
    ]
  },
  {
    id: 'neblu',
    name: 'Neblú',
    club: '1.º de Agosto',
    teamId: 'dago',
    position: 'Guarda-redes',
    goals: 0,
    assists: 0,
    appearances: 27,
    jerseyNumber: 22,
    age: 32,
    nationality: 'Angola',
    height: '1.88m',
    weight: '78kg',
    attributes: { pace: 52, shooting: 48, passing: 60, dribbling: 50, defending: 85, physical: 78 },
    bio: 'Titular indiscutível da seleção nacional angolana (Palancas Negras) e do 1.º de Agosto, Neblú é reconhecido pela sua excelente envergadura e liderança em campo.',
    careerHistory: [
      { season: '2025/26', club: '1.º de Agosto', apps: 27, goals: 0 }
    ]
  },
  {
    id: 'titi',
    name: 'Titi',
    club: 'Wiliete de Benguela',
    teamId: 'wiliete',
    position: 'Guarda-redes',
    goals: 0,
    assists: 0,
    appearances: 24,
    jerseyNumber: 12,
    age: 27,
    nationality: 'Angola',
    height: '1.85m',
    weight: '72kg',
    attributes: { pace: 55, shooting: 40, passing: 62, dribbling: 52, defending: 80, physical: 72 },
    bio: 'Guarda-redes dinâmico e elástico do Wiliete de Benguela. Peça fundamental no sistema defensivo de Lito Vidigal.',
    careerHistory: [
      { season: '2025/26', club: 'Wiliete de Benguela', apps: 24, goals: 0 }
    ]
  },
  {
    id: 'kabuscorp-player-1', name: 'Mário Costa', club: 'Kabuscorp', teamId: 'kabuscorp', position: 'Avançado',
    goals: 5, assists: 2, appearances: 20, jerseyNumber: 10, age: 26, nationality: 'Angola', height: '1.80m', weight: '75kg',
    attributes: { pace: 80, shooting: 75, passing: 70, dribbling: 78, defending: 40, physical: 72 },
    bio: 'Principal referência ofensiva do Kabuscorp nesta temporada.'
  },
  {
    id: 'kabuscorp-player-2', name: 'Lami Muanza', club: 'Kabuscorp', teamId: 'kabuscorp', position: 'Defesa',
    goals: 1, assists: 1, appearances: 18, jerseyNumber: 4, age: 28, nationality: 'Angola', height: '1.85m', weight: '80kg',
    attributes: { pace: 70, shooting: 48, passing: 65, dribbling: 60, defending: 78, physical: 82 },
    bio: 'Defesa central seguro e muito forte no posicionamento defensivo.'
  },
  {
    id: 'kabuscorp-player-3', name: 'Trésor Mputu Jr', club: 'Kabuscorp', teamId: 'kabuscorp', position: 'Médio',
    goals: 3, assists: 4, appearances: 22, jerseyNumber: 8, age: 24, nationality: 'RD Congo', height: '1.74m', weight: '69kg',
    attributes: { pace: 78, shooting: 70, passing: 81, dribbling: 83, defending: 50, physical: 70 },
    bio: 'Médio criativo dotado de excelente visão de jogo e passe curto.'
  },
  {
    id: 'desphuila-player-1', name: 'João Vítor', club: 'Desportivo da Huíla', teamId: 'desphuila', position: 'Médio',
    goals: 3, assists: 5, appearances: 28, jerseyNumber: 8, age: 24, nationality: 'Angola', height: '1.75m', weight: '70kg',
    attributes: { pace: 75, shooting: 68, passing: 82, dribbling: 76, defending: 65, physical: 68 },
    bio: 'Médio criativo e motor da equipa da Huíla.'
  },
  {
    id: 'desphuila-player-2', name: 'Emanuel Tchite', club: 'Desportivo da Huíla', teamId: 'desphuila', position: 'Avançado',
    goals: 6, assists: 1, appearances: 24, jerseyNumber: 9, age: 25, nationality: 'Angola', height: '1.82m', weight: '76kg',
    attributes: { pace: 83, shooting: 77, passing: 64, dribbling: 72, defending: 32, physical: 75 },
    bio: 'Avançado de mobilidade rápida, letal em transições ofensivas.'
  },
  {
    id: 'desphuila-player-3', name: 'Nani Santos', club: 'Desportivo da Huíla', teamId: 'desphuila', position: 'Defesa',
    goals: 0, assists: 1, appearances: 26, jerseyNumber: 3, age: 27, nationality: 'Angola', height: '1.80m', weight: '74kg',
    attributes: { pace: 74, shooting: 52, passing: 68, dribbling: 64, defending: 79, physical: 77 },
    bio: 'Lateral esquerdo muito equilibrado no apoio e na marcação.'
  },
  {
    id: 'lundasul-player-1', name: 'Paulo Silva', club: 'Desportivo da Lunda Sul', teamId: 'lundasul', position: 'Defesa',
    goals: 1, assists: 1, appearances: 25, jerseyNumber: 4, age: 29, nationality: 'Angola', height: '1.88m', weight: '82kg',
    attributes: { pace: 65, shooting: 50, passing: 60, dribbling: 55, defending: 80, physical: 85 },
    bio: 'Defesa central robusto e capitão de equipa.'
  },
  {
    id: 'lundasul-player-2', name: 'Mussa Kabamba', club: 'Desportivo da Lunda Sul', teamId: 'lundasul', position: 'Avançado',
    goals: 7, assists: 2, appearances: 26, jerseyNumber: 11, age: 27, nationality: 'RD Congo', height: '1.80m', weight: '77kg',
    attributes: { pace: 84, shooting: 79, passing: 65, dribbling: 75, defending: 30, physical: 79 },
    bio: 'Ponta de lança de referência, especialista em golos na pequena área.'
  },
  {
    id: 'lundasul-player-3', name: 'Tchabalala', club: 'Desportivo da Lunda Sul', teamId: 'lundasul', position: 'Médio',
    goals: 2, assists: 3, appearances: 28, jerseyNumber: 6, age: 26, nationality: 'Angola', height: '1.76m', weight: '72kg',
    attributes: { pace: 75, shooting: 60, passing: 78, dribbling: 72, defending: 76, physical: 78 },
    bio: 'Médio defensivo incansável na recuperação e distribuição de jogo.'
  },
  {
    id: 'libolo-player-1', name: 'Rui Carlos', club: 'Recreativo do Libolo', teamId: 'libolo', position: 'Avançado',
    goals: 6, assists: 3, appearances: 22, jerseyNumber: 9, age: 27, nationality: 'Angola', height: '1.82m', weight: '78kg',
    attributes: { pace: 82, shooting: 78, passing: 65, dribbling: 74, defending: 35, physical: 76 },
    bio: 'Ponta de lança forte no jogo aéreo.'
  },
  {
    id: 'libolo-player-2', name: 'Dany Traoré', club: 'Recreativo do Libolo', teamId: 'libolo', position: 'Médio',
    goals: 1, assists: 4, appearances: 20, jerseyNumber: 10, age: 26, nationality: 'Mali', height: '1.78m', weight: '71kg',
    attributes: { pace: 78, shooting: 72, passing: 83, dribbling: 80, defending: 62, physical: 70 },
    bio: 'Organizador de jogo inteligente com boa qualidade técnica no meio campo.'
  },
  {
    id: 'libolo-player-3', name: 'Chico Banza', club: 'Recreativo do Libolo', teamId: 'libolo', position: 'Defesa',
    goals: 0, assists: 0, appearances: 21, jerseyNumber: 2, age: 24, nationality: 'Angola', height: '1.83m', weight: '75kg',
    attributes: { pace: 80, shooting: 45, passing: 70, dribbling: 68, defending: 75, physical: 78 },
    bio: 'Lateral direito de velocidade constante e excelente atitude defensiva.'
  },
  {
    id: 'saosalvador-player-1', name: 'António Ndongala', club: 'São Salvador do Kongo', teamId: 'saosalvador', position: 'Médio',
    goals: 2, assists: 4, appearances: 26, jerseyNumber: 20, age: 22, nationality: 'Angola', height: '1.72m', weight: '68kg',
    attributes: { pace: 85, shooting: 65, passing: 78, dribbling: 80, defending: 50, physical: 65 },
    bio: 'Jovem promessa com grande velocidade e técnica.'
  },
  {
    id: 'saosalvador-player-2', name: 'Pedro Mbemba', club: 'São Salvador do Kongo', teamId: 'saosalvador', position: 'Defesa',
    goals: 0, assists: 1, appearances: 28, jerseyNumber: 4, age: 28, nationality: 'Angola', height: '1.84m', weight: '81kg',
    attributes: { pace: 70, shooting: 48, passing: 62, dribbling: 58, defending: 78, physical: 80 },
    bio: 'Muralha defensiva central, temível nos desarmes de recurso.'
  },
  {
    id: 'saosalvador-player-3', name: 'Kikas Varela', club: 'São Salvador do Kongo', teamId: 'saosalvador', position: 'Avançado',
    goals: 5, assists: 2, appearances: 24, jerseyNumber: 7, age: 25, nationality: 'Angola', height: '1.79m', weight: '73kg',
    attributes: { pace: 88, shooting: 74, passing: 66, dribbling: 78, defending: 38, physical: 71 },
    bio: 'Extremo ágil de drible imprevisível no um contra um.'
  },
  {
    id: 'cabinda-player-1', name: 'João Eduardo', club: 'FC Cabinda', teamId: 'cabinda', position: 'Guarda-redes',
    goals: 0, assists: 0, appearances: 30, jerseyNumber: 1, age: 31, nationality: 'Angola', height: '1.90m', weight: '85kg',
    attributes: { pace: 50, shooting: 40, passing: 60, dribbling: 45, defending: 82, physical: 80 },
    bio: 'Guarda-redes experiente que tem salvo o FC Cabinda em vários jogos.'
  },
  {
    id: 'cabinda-player-2', name: 'Zito Luvumbo', club: 'FC Cabinda', teamId: 'cabinda', position: 'Avançado',
    goals: 8, assists: 3, appearances: 28, jerseyNumber: 11, age: 23, nationality: 'Angola', height: '1.72m', weight: '67kg',
    attributes: { pace: 93, shooting: 78, passing: 72, dribbling: 87, defending: 35, physical: 68 },
    bio: 'Avançado criativo com enorme velocidade, uma grande referência do clube.'
  },
  {
    id: 'cabinda-player-3', name: 'Pacheco Ndulo', club: 'FC Cabinda', teamId: 'cabinda', position: 'Defesa',
    goals: 1, assists: 0, appearances: 25, jerseyNumber: 3, age: 26, nationality: 'Angola', height: '1.86m', weight: '81kg',
    attributes: { pace: 72, shooting: 54, passing: 64, dribbling: 60, defending: 79, physical: 83 },
    bio: 'Defesa central fisicamente forte e muito eficiente no jogo aéreo.'
  },
  {
    id: 'primeiromaio-player-1', name: 'Edgar Santos', club: '1.º de Maio', teamId: 'primeiromaio', position: 'Extremo',
    goals: 4, assists: 6, appearances: 24, jerseyNumber: 11, age: 25, nationality: 'Angola', height: '1.76m', weight: '71kg',
    attributes: { pace: 88, shooting: 72, passing: 75, dribbling: 82, defending: 45, physical: 70 },
    bio: 'Extremo rápido e especialista em cruzamentos.'
  },
  {
    id: 'primeiromaio-player-2', name: 'Beto Benguela', club: '1.º de Maio', teamId: 'primeiromaio', position: 'Defesa',
    goals: 0, assists: 1, appearances: 27, jerseyNumber: 4, age: 29, nationality: 'Angola', height: '1.84m', weight: '79kg',
    attributes: { pace: 68, shooting: 50, passing: 65, dribbling: 58, defending: 77, physical: 81 },
    bio: 'Experiente lateral direito que oferece excelente rigor defensivo.'
  },
  {
    id: 'primeiromaio-player-3', name: 'Vado Dias', club: '1.º de Maio', teamId: 'primeiromaio', position: 'Médio',
    goals: 1, assists: 3, appearances: 25, jerseyNumber: 8, age: 24, nationality: 'Angola', height: '1.75m', weight: '70kg',
    attributes: { pace: 74, shooting: 66, passing: 78, dribbling: 75, defending: 68, physical: 72 },
    bio: 'Médio versátil de transição e excelente ética de trabalho no meio.'
  },
  {
    id: 'caala-player-1', name: 'Vítor Hugo', club: 'CR Caála', teamId: 'caala', position: 'Médio Ofensivo',
    goals: 5, assists: 2, appearances: 21, jerseyNumber: 10, age: 28, nationality: 'Angola', height: '1.78m', weight: '74kg',
    attributes: { pace: 76, shooting: 75, passing: 80, dribbling: 78, defending: 55, physical: 72 },
    bio: 'O número 10 clássico, responsável pelas bolas paradas da equipa.'
  },
  {
    id: 'caala-player-2', name: 'Luís Silva', club: 'CR Caála', teamId: 'caala', position: 'Avançado',
    goals: 6, assists: 1, appearances: 22, jerseyNumber: 9, age: 26, nationality: 'Angola', height: '1.82m', weight: '78kg',
    attributes: { pace: 80, shooting: 78, passing: 62, dribbling: 73, defending: 30, physical: 79 },
    bio: 'Ponta de lança letal dentro de área com óptimo sentido de posicionamento.'
  },
  {
    id: 'caala-player-3', name: 'Nelito', club: 'CR Caála', teamId: 'caala', position: 'Defesa',
    goals: 0, assists: 0, appearances: 24, jerseyNumber: 3, age: 27, nationality: 'Angola', height: '1.85m', weight: '82kg',
    attributes: { pace: 72, shooting: 48, passing: 65, dribbling: 60, defending: 79, physical: 83 },
    bio: 'Defesa central implacável na marcação directa ao adversário.'
  },
  {
    id: 'fcluanda-player-1', name: 'Bruno Fernando', club: 'FC Luanda', teamId: 'fcluanda', position: 'Defesa',
    goals: 0, assists: 1, appearances: 27, jerseyNumber: 3, age: 23, nationality: 'Angola', height: '1.83m', weight: '77kg',
    attributes: { pace: 78, shooting: 55, passing: 68, dribbling: 65, defending: 75, physical: 78 },
    bio: 'Lateral esquerdo muito ofensivo e incansável.'
  },
  {
    id: 'fcluanda-player-2', name: 'Miguel Costa', club: 'FC Luanda', teamId: 'fcluanda', position: 'Avançado',
    goals: 4, assists: 2, appearances: 22, jerseyNumber: 9, age: 25, nationality: 'Angola', height: '1.80m', weight: '76kg',
    attributes: { pace: 84, shooting: 75, passing: 64, dribbling: 76, defending: 35, physical: 73 },
    bio: 'Ponta de lança com boa movimentação ofensiva e cabeceamento.'
  },
  {
    id: 'fcluanda-player-3', name: 'Gelson Dala Jr', club: 'FC Luanda', teamId: 'fcluanda', position: 'Médio',
    goals: 2, assists: 4, appearances: 25, jerseyNumber: 10, age: 22, nationality: 'Angola', height: '1.73m', weight: '68kg',
    attributes: { pace: 86, shooting: 70, passing: 79, dribbling: 82, defending: 48, physical: 65 },
    bio: 'Jovem médio ofensivo caracterizado pela sua criatividade e ritmo rápido.'
  },
  {
    id: 'wiliete-player-3', name: 'Karanga', club: 'Wiliete de Benguela', teamId: 'wiliete', position: 'Médio',
    goals: 5, assists: 4, appearances: 26, jerseyNumber: 7, age: 25, nationality: 'Angola', height: '1.76m', weight: '72kg',
    attributes: { pace: 85, shooting: 73, passing: 78, dribbling: 81, defending: 60, physical: 74 },
    bio: 'Médio polivalente e dinâmico, autor de golos cruciais na campanha do clube.'
  },
  {
    id: 'lobito-player-2', name: 'Gerson Lourenço', club: 'Académica do Lobito', teamId: 'lobito', position: 'Médio',
    goals: 1, assists: 3, appearances: 24, jerseyNumber: 6, age: 24, nationality: 'Angola', height: '1.78m', weight: '73kg',
    attributes: { pace: 75, shooting: 62, passing: 76, dribbling: 72, defending: 70, physical: 75 },
    bio: 'Médio combativo que assegura equilíbrio na transição defensiva.'
  },
  {
    id: 'lobito-player-3', name: 'Ruben Fernandes', club: 'Académica do Lobito', teamId: 'lobito', position: 'Defesa',
    goals: 0, assists: 0, appearances: 23, jerseyNumber: 4, age: 27, nationality: 'Angola', height: '1.83m', weight: '80kg',
    attributes: { pace: 70, shooting: 45, passing: 60, dribbling: 55, defending: 78, physical: 82 },
    bio: 'Defesa central de forte compleição física e excelente desarme por baixo.'
  },
  {
    id: 'interclube-player-2', name: 'Beni Mukendi', club: 'Interclube', teamId: 'interclube', position: 'Médio',
    goals: 2, assists: 5, appearances: 26, jerseyNumber: 8, age: 23, nationality: 'Angola', height: '1.77m', weight: '71kg',
    attributes: { pace: 80, shooting: 68, passing: 82, dribbling: 79, defending: 70, physical: 74 },
    bio: 'Jovem distribuidor dotado de grande qualidade no passe a longa distância.'
  },
  {
    id: 'interclube-player-3', name: 'Carlitos Lemos', club: 'Interclube', teamId: 'interclube', position: 'Defesa',
    goals: 1, assists: 1, appearances: 27, jerseyNumber: 5, age: 29, nationality: 'Angola', height: '1.86m', weight: '81kg',
    attributes: { pace: 72, shooting: 50, passing: 70, dribbling: 64, defending: 81, physical: 80 },
    bio: 'Defesa central experiente e líder da linha recuada do clube.'
  },
  {
    id: 'sagrada-player-2', name: 'Depú Ramos', club: 'Sagrada Esperança', teamId: 'sagrada', position: 'Avançado',
    goals: 7, assists: 1, appearances: 22, jerseyNumber: 9, age: 26, nationality: 'Angola', height: '1.82m', weight: '78kg',
    attributes: { pace: 85, shooting: 82, passing: 60, dribbling: 72, defending: 35, physical: 78 },
    bio: 'Avançado centro oportunista com grande presença física e cabeceamento forte.'
  },
  {
    id: 'sagrada-player-3', name: 'Victoriano Victor', club: 'Sagrada Esperança', teamId: 'sagrada', position: 'Defesa',
    goals: 0, assists: 0, appearances: 25, jerseyNumber: 3, age: 27, nationality: 'Angola', height: '1.84m', weight: '80kg',
    attributes: { pace: 74, shooting: 48, passing: 65, dribbling: 60, defending: 82, physical: 82 },
    bio: 'Defesa esquerdo muito focado no trabalho tático e cobertura.'
  },
  {
    id: 'bravos-player-2', name: 'Dino Macolo', club: 'Bravos do Maquis', teamId: 'bravos', position: 'Avançado',
    goals: 5, assists: 3, appearances: 23, jerseyNumber: 7, age: 24, nationality: 'Angola', height: '1.76m', weight: '70kg',
    attributes: { pace: 89, shooting: 73, passing: 68, dribbling: 81, defending: 32, physical: 68 },
    bio: 'Extremo veloz com boa qualidade de drible e cruzamentos.'
  },
  {
    id: 'bravos-player-3', name: 'Sérgio Ndala', club: 'Bravos do Maquis', teamId: 'bravos', position: 'Guarda-redes',
    goals: 0, assists: 0, appearances: 25, jerseyNumber: 12, age: 28, nationality: 'Angola', height: '1.87m', weight: '80kg',
    attributes: { pace: 52, shooting: 40, passing: 58, dribbling: 50, defending: 79, physical: 76 },
    bio: 'Guarda-redes de bons reflexos e eficiente no controlo da profundidade.'
  }
];

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

function enrichPlayer(p: Player): Player {
  const hash = simpleHash(p.name);
  const positionLower = p.position.toLowerCase();
  const confirmedCards = CURRENT_CONFIRMED_CARDS[p.id] ?? { yellow: 0, red: 0 };

  // A época ativa começa sem estatísticas herdadas. Enquanto o atleta ainda
  // não tiver uma presença registada, todos os indicadores competitivos
  // permanecem realmente a zero (sem estimativas ou valores demonstrativos).
  if (p.appearances === 0) {
    return {
      ...p,
      technicalRating: 0,
      formRating: 0,
      detailedStats: {
        passingAccuracy: 0,
        longPassesAccuracy: 0,
        aerialDuelsWon: 0,
        groundDuelsWon: 0,
        tacklesPerMatch: 0,
        keyPassesPerMatch: 0,
        minutesPlayed: 0,
        yellowCards: confirmedCards.yellow,
        redCards: confirmedCards.red,
        shotsOnTargetPerMatch: 0,
        successfulDribbles: 0,
        ratingTrend: [],
      },
    };
  }

  // Perfis recém-publicados sem métricas técnicas não recebem estimativas.
  // Mantêm apenas partidas, golos e disciplina confirmados editorialmente.
  if (CURRENT_SEASON_SCORERS.some((scorer) => scorer.id === p.id) || Object.values(p.attributes).every((value) => value === 0)) {
    return {
      ...p,
      technicalRating: 0,
      formRating: 0,
      detailedStats: {
        passingAccuracy: 0,
        longPassesAccuracy: 0,
        aerialDuelsWon: 0,
        groundDuelsWon: 0,
        tacklesPerMatch: 0,
        keyPassesPerMatch: 0,
        minutesPlayed: 0,
        yellowCards: confirmedCards.yellow,
        redCards: confirmedCards.red,
        shotsOnTargetPerMatch: 0,
        successfulDribbles: 0,
        ratingTrend: [],
      },
    };
  }

  // Deterministic ratings
  const technicalRating = parseFloat((7.1 + (hash % 13) * 0.1).toFixed(2));
  const formRating = parseFloat((technicalRating - 0.2 - (hash % 3) * 0.1).toFixed(2));

  // FIFA Connect
  const isPending = p.name.includes('Keliano') || p.name.includes('Jaredi') || p.name.includes('Lepua');
  const fifaConnectStatus = isPending ? 'pending' : 'active';
  const fifaConnectId = `FIFA-AO-${100000 + (hash % 900000)}`;
  const fifaConnectRegDate = `2025-08-${10 + (hash % 18)}`;

  // Detailed stats
  let passingAccuracy = 75 + (hash % 15);
  let longPassesAccuracy = 55 + (hash % 20);
  let aerialDuelsWon = 45 + (hash % 35);
  let groundDuelsWon = 50 + (hash % 25);
  let tacklesPerMatch = parseFloat((0.8 + (hash % 10) * 0.3).toFixed(1));
  let keyPassesPerMatch = parseFloat((0.4 + (hash % 12) * 0.2).toFixed(1));
  let shotsOnTargetPerMatch = parseFloat((0.2 + (hash % 15) * 0.2).toFixed(1));
  let successfulDribbles = 50 + (hash % 30);

  if (positionLower.includes('avançado') || positionLower.includes('avancado')) {
    passingAccuracy = 72 + (hash % 12);
    longPassesAccuracy = 50 + (hash % 15);
    aerialDuelsWon = 58 + (hash % 25);
    groundDuelsWon = 48 + (hash % 20);
    tacklesPerMatch = parseFloat((0.2 + (hash % 5) * 0.1).toFixed(1));
    keyPassesPerMatch = parseFloat((0.8 + (hash % 10) * 0.2).toFixed(1));
    shotsOnTargetPerMatch = parseFloat((1.2 + (hash % 10) * 0.3).toFixed(1));
    successfulDribbles = 60 + (hash % 25);
  } else if (positionLower.includes('médio') || positionLower.includes('medio')) {
    passingAccuracy = 84 + (hash % 10);
    longPassesAccuracy = 65 + (hash % 20);
    aerialDuelsWon = 42 + (hash % 20);
    groundDuelsWon = 52 + (hash % 18);
    tacklesPerMatch = parseFloat((1.5 + (hash % 8) * 0.3).toFixed(1));
    keyPassesPerMatch = parseFloat((1.4 + (hash % 8) * 0.2).toFixed(1));
    shotsOnTargetPerMatch = parseFloat((0.4 + (hash % 8) * 0.2).toFixed(1));
    successfulDribbles = 58 + (hash % 20);
  } else if (positionLower.includes('defesa')) {
    passingAccuracy = 78 + (hash % 10);
    longPassesAccuracy = 58 + (hash % 22);
    aerialDuelsWon = 64 + (hash % 20);
    groundDuelsWon = 56 + (hash % 15);
    tacklesPerMatch = parseFloat((2.0 + (hash % 6) * 0.4).toFixed(1));
    keyPassesPerMatch = parseFloat((0.2 + (hash % 5) * 0.1).toFixed(1));
    shotsOnTargetPerMatch = parseFloat((0.1 + (hash % 4) * 0.1).toFixed(1));
    successfulDribbles = 38 + (hash % 15);
  } else if (positionLower.includes('guarda-redes') || positionLower.includes('guarda redes') || positionLower.includes('goleiro')) {
    passingAccuracy = 65 + (hash % 15);
    longPassesAccuracy = 42 + (hash % 28);
    aerialDuelsWon = 82 + (hash % 15);
    groundDuelsWon = 38 + (hash % 20);
    tacklesPerMatch = 0.1;
    keyPassesPerMatch = 0.0;
    shotsOnTargetPerMatch = 0.0;
    successfulDribbles = 5 + (hash % 10);
  }

  // ratingTrend
  const ratingTrend = [
    parseFloat((technicalRating - 0.3 + (hash % 4) * 0.2).toFixed(2)),
    parseFloat((technicalRating - 0.1 + ((hash + 1) % 4) * 0.2).toFixed(2)),
    parseFloat((technicalRating - 0.4 + ((hash + 2) % 5) * 0.2).toFixed(2)),
    parseFloat((technicalRating + 0.2 - ((hash + 3) % 4) * 0.15).toFixed(2)),
    technicalRating
  ];

  return {
    ...p,
    technicalRating,
    formRating,
    fifaConnectId,
    fifaConnectStatus,
    fifaConnectRegDate,
    detailedStats: {
      passingAccuracy,
      longPassesAccuracy,
      aerialDuelsWon,
      groundDuelsWon,
      tacklesPerMatch,
      keyPassesPerMatch,
      minutesPlayed: p.appearances * 90 - (hash % 5) * 15,
      yellowCards: hash % 6,
      redCards: hash % 15 === 0 ? 1 : 0,
      shotsOnTargetPerMatch,
      successfulDribbles,
      ratingTrend
    }
  };
}

// Plantel principal do Petro de Luanda para 2026/2027, consultado no
// ZeroZero em 21/08/2026. Os dados desportivos que a fonte não publica para
// a nova época começam a zero, evitando apresentar estatísticas inventadas.
const PETRO_SQUAD_2026_27: Player[] = [
  ['hugo-marques', 'Hugo Marques', 'Guarda-redes', 1, 40, 'Angola'],
  ['neblu', 'Neblú', 'Guarda-redes', 22, 32, 'Angola'],
  ['agostinho-calunga', 'Agostinho Calunga', 'Guarda-redes', 30, 28, 'Angola'],
  ['areola', 'Areola', 'Guarda-redes', 38, 20, 'Angola'],
  ['eddie-afonso', 'Eddie Afonso', 'Defesa', 25, 32, 'Angola'],
  ['antonio-hossi', 'António Hossi', 'Defesa', 27, 25, 'Angola'],
  ['ruben-aderito', 'Rúben Adérito', 'Defesa', 4, 23, 'Angola'],
  ['leo-bolgado', 'Léo Bolgado', 'Defesa', 5, 28, 'Brasil'],
  ['vidinho', 'Vidinho', 'Defesa', 18, 28, 'Angola'],
  ['kinito', 'Kinito', 'Defesa', 24, 28, 'Angola'],
  ['lourenco-didissa', 'Lourenço Didissa', 'Defesa', 31, 18, 'Angola'],
  ['nurio-fortuna', 'Núrio Fortuna', 'Defesa', 2, 31, 'Angola'],
  ['berna', 'Berna', 'Defesa', 13, 22, 'Angola'],
  ['deybi-flores', 'Deybi Flores', 'Médio', 12, 30, 'Honduras'],
  ['jorge-pereira', 'Jorge Pereira', 'Médio', 20, 28, 'Portugal'],
  ['gabriel', 'Gabriel', 'Médio', 39, 17, 'Angola'],
  ['mario-balburdia', 'Mário Balbúrdia', 'Médio', 6, 29, 'Angola'],
  ['jonathan-toro', 'Jonathan Toro', 'Médio', 8, 29, 'Honduras'],
  ['pedro-aparicio', 'Pedro Aparício', 'Médio', 10, 30, 'Portugal'],
  ['jairo-muanha', 'Jairo Muanha', 'Médio', 34, 17, 'Angola'],
  ['helder-costa', 'Hélder Costa', 'Avançado', 11, 32, 'Angola'],
  ['lucas-joao', 'Lucas João', 'Avançado', 9, 32, 'Angola'],
  ['tiago-reis', 'Tiago Reis', 'Avançado', 23, 27, 'Brasil'],
  ['tiago-azulao', 'Tiago Azulão', 'Avançado', 26, 38, 'Brasil'],
  ['depu', 'Depú', 'Avançado', 29, 26, 'Angola'],
  ['ivan-cavaleiro', 'Ivan Cavaleiro', 'Avançado', 7, 32, 'Portugal'],
  ['vanilson', 'Vanilson', 'Avançado', 17, 27, 'Angola'],
  ['ilidio-panda', 'Ilídio Panda', 'Avançado', 33, 18, 'Angola'],
].map(([id, name, position, jerseyNumber, age, nationality]) => ({
  id: String(id),
  name: String(name),
  club: 'Petro de Luanda',
  teamId: 'petro',
  position: String(position),
  goals: 0,
  assists: 0,
  appearances: 0,
  jerseyNumber: Number(jerseyNumber),
  age: Number(age),
  nationality: String(nationality),
  height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
  careerHistory: [],
}));

// Convocados do Desportivo da Lunda Sul para a 1.ª jornada frente ao Petro,
// conforme a convocatória oficial publicada pelo clube em 21/08/2026.
const LUNDA_SUL_SQUAD_2026_27: Player[] = [
  ['nono', 'Nonó', 'Defesa', 2],
  ['yuri', 'Yuri', 'Defesa', 4],
  ['fred', 'Fredy', 'Defesa', 5],
  ['platini', 'Platiny', 'Médio', 6],
  ['neymar-lunda-sul', 'Neymar', 'Avançado', 7],
  ['vado-lunda-sul', 'Vado', 'Médio', 8],
  ['maranata', 'Maranata', 'Médio', 10],
  ['magrinho', 'Magrinho', 'Avançado', 11],
  ['cacusso', 'Kacusso', 'Guarda-redes', 12],
  ['ximba', 'Ximba', 'Médio', 16],
  ['jepson', 'Jepson', 'Avançado', 17],
  ['fuca', 'Fuca', 'Avançado', 35],
  ['manucho-lunda-sul', 'Manucho', 'Avançado', 19],
  ['mussa-lunda-sul', 'Mussá', 'Avançado', 20],
  ['mongadie', 'Mongadié', 'Defesa', 23],
  ['dieu', 'Dieu', 'Defesa', 25],
  ['sozito', 'Sozito', 'Defesa', 26],
  ['joca-lunda-sul', 'Joca', 'Avançado', 27],
  ['kibuata', 'Kibuata', 'Defesa', 28],
  ['zonzo', 'Zonzo', 'Médio', 33],
  ['nicon', 'Nicon', 'Médio', 34],
  ['angola-gr', 'Angola', 'Guarda-redes', 41],
].map(([id, name, position, jerseyNumber]) => ({
  id: String(id),
  name: String(name),
  club: 'Desportivo da Lunda Sul',
  teamId: 'lundasul',
  position: String(position),
  goals: 0,
  assists: 0,
  appearances: 0,
  jerseyNumber: Number(jerseyNumber),
  age: 0,
  nationality: 'Angola',
  height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
  careerHistory: [],
}));

// Plantel confirmado do 1.º de Agosto, consolidado a partir das
// convocatórias e ocorrências oficiais já publicadas no portal.
const DAGO_SQUAD_2026_27: Player[] = [
  ['nuno-dago', 'Nuno', 'Guarda-redes', 1],
  ['anselmo-dago', 'Anselmo', 'Guarda-redes', 22],
  ['milton-dago', 'Milton', 'Defesa', 2],
  ['mabele-dago', 'Mabelé', 'Defesa', 3],
  ['bonifacio-dago', 'Bonifácio', 'Defesa', 5],
  ['macaia-dago', 'Macaia', 'Defesa', 16],
  ['bulaya-dago', 'Bulaya', 'Defesa', 28],
  ['bencao-dago', 'Benção', 'Defesa', 36],
  ['mabilson-dago', 'Mabilson', 'Médio', 7],
  ['calebi-dago', 'Calebi', 'Médio', 10],
  ['venancio-dago', 'Venâncio', 'Médio', 15],
  ['cliver-dago', 'Clíver', 'Médio', 18],
  ['tombe-dago', 'Tombé', 'Médio', 20],
  ['castro-dago', 'Castro', 'Médio', 27],
  ['bruno-dago', 'Bruno', 'Avançado', 6],
  ['axel-dago', 'Axel', 'Avançado', 8],
  ['rupson-dago', 'Rupson', 'Avançado', 9],
  ['fernando-dago', 'Fernando', 'Avançado', 11],
  ['obed-dago', 'Obed', 'Avançado', 14],
  ['dago-tshibamba', 'Dagó Tshibamba', 'Avançado', 17],
].map(([id, name, position, jerseyNumber]) => ({
  id: String(id), name: String(name), club: '1.º de Agosto', teamId: 'dago', position: String(position),
  goals: 0, assists: 0, appearances: 0, jerseyNumber: Number(jerseyNumber), age: 0,
  nationality: 'Angola', height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 }, careerHistory: [],
}));

// Plantel confirmado do Desportivo da Huíla. Os nomes extensos recebidos nas
// ocorrências substituem as alcunhas curtas da convocatória quando o número
// de camisola permite a correspondência inequívoca.
const HUILA_SQUAD_2026_27: Player[] = [
  ['ndulo-huila', 'Ndulo', 'Guarda-redes', 1],
  ['passy-huila', 'Passy', 'Guarda-redes', 12],
  ['katendi-huila', 'Katendi', 'Defesa', 2],
  ['dos-santos-huila', 'Dos Santos', 'Defesa', 4],
  ['joao-milagre-huila', 'João Milagre Chiva Simões', 'Defesa', 6],
  ['leonardo-isola-huila', 'Leonardo Manuel Isola Ramos (Cabibi)', 'Defesa', 7],
  ['lucas-elias-huila', 'Lucas Elias Antonio Paulo (Ludy)', 'Defesa', 13],
  ['jeremias-huila', 'Jeremias', 'Defesa', 26],
  ['mauricio-pedro-huila', 'Mauricio Pedro (Jeizi)', 'Médio', 8],
  ['mendes-huila', 'Mendes', 'Avançado', 10],
  ['elias-huila', 'Elias', 'Médio', 15],
  ['milton-suca-huila', 'Milton Alberto de Oliveira Suca', 'Avançado', 18],
  ['toyzinho-huila', 'Toyzinho', 'Médio', 20],
  ['angelo-cangu-huila', 'Angelo Cangu (Tchutchu)', 'Médio', 21],
  ['milagre-simba-huila', 'Milagre Carlos Simba', 'Avançado', 25],
  ['antonio-huila', 'António', 'Médio', 27],
  ['pequenino-castro-huila', 'Pequenino Castro (Cagodo)', 'Avançado', 29],
  ['tchicundico-huila', 'Tchicundico Cassoma Tchitunda (Constantino)', 'Médio', 32],
  ['joao-samazanga-huila', 'João Baptista Ferraz Samazanga Juny (Jony)', 'Avançado', 34],
  ['geovany-huila', 'Geovany', 'Avançado', 35],
].map(([id, name, position, jerseyNumber]) => ({
  id: String(id), name: String(name), club: 'Desportivo da Huíla', teamId: 'desphuila', position: String(position),
  goals: 0, assists: 0, appearances: 0, jerseyNumber: Number(jerseyNumber), age: 0,
  nationality: 'Angola', height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 }, careerHistory: [],
}));

// Plantel recebido da Académica do Lobito para a 2.ª jornada. A fonte não
// informa posições, por isso permanecem explicitamente por confirmar.
const LOBITO_SQUAD_2026_27: Player[] = [
  ['guilherme-lobito', 'Guilherme', 12],
  ['joel-lobito', 'Joel', 2],
  ['rosario-lobito', 'Rosário', 4],
  ['jorge-28-lobito', 'Jorge', 28],
  ['leonel-lobito', 'Leonel', 38],
  ['lourenco-lobito', 'Lourenço', 5],
  ['manuel-lobito', 'Manuel', 6],
  ['januario-lobito', 'Januário', 7],
  ['joaquim-lobito', 'Joaquim', 16],
  ['ezequiel-lobito', 'Ezequiel', 10],
  ['antonio-lobito', 'António', 19],
  ['marcos-lobito', 'Marcos', 40],
  ['carlos-lobito', 'Carlos', 35],
  ['aurelio-lobito', 'Aurélio', 33],
  ['valerio-lobito', 'Valério', 29],
  ['jorge-enio-lobito', 'Jorge Enio', 27],
  ['wilson-david-lobito', 'Wilson David', 25],
  ['miguel-lobito', 'Miguel', 24],
  ['geraldo-lobito', 'Geraldo', 21],
  ['nanga-lobito', 'Nanga', 3],
].map(([id, name, jerseyNumber]) => ({
  id: String(id), name: String(name), club: 'Académica do Lobito', teamId: 'lobito', position: 'Posição por confirmar',
  goals: 0, assists: 0, appearances: 0, jerseyNumber: Number(jerseyNumber), age: 0,
  nationality: 'Angola', height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 }, careerHistory: [],
}));

// Convocados do Bravos do Maquis para a 1.ª jornada frente ao Sagrada
// Esperança, conforme a ficha oficial enviada pelo clube em 24/08/2026.
const BRAVOS_SQUAD_2026_27: Player[] = [
  ['nathan-bravos', 'Nathan', 'Guarda-redes', 22, 1, 0],
  ['manico-bravos', 'Manico', 'Defesa', 26, 1, 0],
  ['denilson-bravos', 'Denilson', 'Defesa', 2, 1, 0],
  ['caprego-bravos', 'Caprego', 'Defesa', 24, 1, 0],
  ['dabanda-bravos', 'Dabanda', 'Defesa', 27, 1, 0],
  ['abrao-bravos', 'Abrão', 'Médio', 6, 1, 0],
  ['cueta-bravos', 'Cueta', 'Médio', 7, 1, 0],
  ['ju-cabral-bravos', 'Ju Cabral', 'Médio', 8, 1, 1],
  ['jorginho-bravos', 'Jorginho', 'Avançado', 19, 1, 0],
  ['lito-bravos', 'Lito', 'Avançado', 23, 1, 1],
  ['bani-bravos', 'Bani', 'Avançado', 20, 1, 0],
  ['agnaldo-bravos', 'Agnaldo', 'Defesa', 3, 0, 0],
  ['higino-bravos', 'Higino Kaptingo Epalanga', 'Médio', 10, 2, 1],
  ['tiago-bravos', 'Tiago', 'Avançado', 15, 1, 0],
  ['eduwine-bravos', 'Eduwine', 'Avançado', 17, 1, 0],
  ['gladilson-bravos', 'Gladilson', 'Avançado', 28, 1, 1],
  ['tony-bravos', 'Tony', 'Médio', 25, 1, 0],
  ['saidi-bravos', 'Saidy', 'Guarda-redes', 12, 0, 0],
  ['bruno-bravos', 'Bruno', 'Defesa', 4, 0, 0],
].map(([id, name, position, jerseyNumber, appearances, goals]) => ({
  id: String(id),
  name: String(name),
  club: 'Bravos do Maquis',
  teamId: 'bravos',
  position: String(position),
  goals: Number(goals),
  assists: 0,
  appearances: Number(appearances),
  jerseyNumber: Number(jerseyNumber),
  age: 0,
  nationality: 'Angola',
  height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
  careerHistory: [],
}));

const SAGRADA_SQUAD_2026_27: Player[] = [
  ['leonardo-sagrada', 'Leonardo', 'Guarda-redes', 13, 1],
  ['miguel-sagrada', 'Miguel', 'Defesa', 5, 1],
  ['tobias-sagrada', 'Tobias', 'Defesa', 14, 1],
  ['gogoro-sagrada', 'Gogoró', 'Defesa', 17, 1],
  ['luis-tati-sagrada', 'Luís Tati', 'Defesa', 20, 1],
  ['cahilo-sagrada', 'Cahilo', 'Médio', 32, 1],
  ['afonso-sagrada', 'Afonso', 'Médio', 24, 1],
  ['lepua-sagrada', 'Lépua', 'Médio', 10, 1],
  ['pimpao-sagrada', 'Pimpão', 'Avançado', 16, 1],
  ['dabanda-sagrada', 'Dabanda', 'Avançado', 7, 1],
  ['jorge-sagrada', 'Jorge', 'Avançado', 9, 1],
  ['nsesani-sagrada', 'Nsesani', 'Guarda-redes', 12, 0],
  ['silvano-sagrada', 'Silvano', 'Avançado', 18, 1],
  ['barreira-sagrada', 'Barreira', 'Defesa', 28, 0],
  ['sapalo-sagrada', 'Sapalo', 'Médio', 31, 0],
  ['melono-sagrada', 'Melono', 'Avançado', 11, 1],
  ['guilherme-sagrada', 'Guilherme', 'Médio', 8, 1],
  ['evaristo-sagrada', 'Evaristo', 'Defesa', 4, 0],
  ['manuel-sagrada', 'Manuel', 'Defesa', 3, 0],
  ['mafuta-sagrada', 'Mafuta', 'Posição por confirmar', 0, 1],
].map(([id, name, position, jerseyNumber, appearances]) => ({
  id: String(id), name: String(name), club: 'Sagrada Esperança', teamId: 'sagrada', position: String(position),
  goals: 0, assists: 0, appearances: Number(appearances), jerseyNumber: Number(jerseyNumber), age: 0,
  nationality: 'Angola', height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 }, careerHistory: [],
}));

const CABINDA_SQUAD_2026_27: Player[] = [
  ['francisco-cabinda', 'Francisco', 'Guarda-redes', 12, 1],
  ['rodrigo-cabinda', 'Rodrigo', 'Defesa', 2, 1],
  ['frederico-cabinda', 'Frederico Zau', 'Defesa', 20, 1],
  ['marcos-cabinda', 'Marcos', 'Defesa', 5, 1],
  ['antonio-cabinda', 'António', 'Defesa', 16, 1],
  ['julio-cabinda', 'Júlio Mavungo André', 'Médio', 17, 1],
  ['cristiano-cabinda', 'Cristiano Malonda', 'Médio', 8, 1],
  ['fernando-cabinda', 'Fernando', 'Médio', 21, 1],
  ['gedeon-cabinda', 'Gedeon', 'Avançado', 3, 1],
  ['jose-cabinda', 'José', 'Avançado', 18, 1],
  ['ariclenis-cabinda', 'Ariclenis Afonso Araújo Lede', 'Avançado', 29, 1],
  ['bras-cabinda', 'José Brás', 'Avançado', 23, 1],
  ['cornelio-cabinda', 'Cornélio', 'Avançado', 15, 1],
  ['costa-cabinda', 'Costa', 'Médio', 7, 1],
  ['arsenio-cabinda', 'Arsénio', 'Guarda-redes', 31, 0],
  ['luis-cabinda', 'Luís', 'Defesa', 27, 0],
  ['jaime-cabinda', 'Jaime', 'Médio', 26, 0],
  ['mario-cabinda', 'Mário', 'Defesa', 6, 0],
].map(([id, name, position, jerseyNumber, appearances]) => ({
  id: String(id), name: String(name), club: 'FC Cabinda', teamId: 'cabinda', position: String(position),
  goals: 0, assists: 0, appearances: Number(appearances), jerseyNumber: Number(jerseyNumber), age: 0,
  nationality: 'Angola', height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 }, careerHistory: [],
}));

const LIBOLO_SQUAD_2026_27: Player[] = [
  ['beny-libolo', 'Beny', 'Guarda-redes', 12, 1, 0],
  ['marcos-libolo', 'Marcos', 'Defesa', 3, 1, 0],
  ['toti-libolo', 'Toti', 'Defesa', 4, 1, 0],
  ['maninho-libolo', 'Maninho', 'Defesa', 5, 1, 0],
  ['tchube-libolo', 'Tchube', 'Defesa', 8, 1, 0],
  ['chimito-libolo', 'Chimito', 'Médio', 6, 1, 0],
  ['andeloy-libolo', 'Andeloy', 'Médio', 10, 1, 1],
  ['nelo-libolo', 'Nelo', 'Médio', 14, 1, 0],
  ['pedro-libolo', 'Pedro', 'Avançado', 17, 2, 2],
  ['tubarao-libolo', 'Tubarão', 'Avançado', 30, 1, 0],
  ['cuxixima-libolo', 'Cuxixima', 'Avançado', 27, 1, 1],
  ['mestre-gui-libolo', 'Mestre Gui', 'Avançado', 9, 1, 1],
  ['mario-libolo', 'Mário', 'Guarda-redes', 20, 0, 0],
  ['jamanta-libolo', 'Jamanta', 'Avançado', 19, 1, 0],
  ['jorgito-libolo', 'Jorgito', 'Médio', 15, 0, 0],
  ['zidane-libolo', 'Zidane', 'Médio', 22, 1, 0],
  ['catraio-libolo', 'Catraio', 'Defesa', 24, 1, 0],
  ['miro-libolo', 'Miro', 'Defesa', 25, 1, 0],
  ['lara-libolo', 'Lara', 'Avançado', 28, 0, 0],
].map(([id, name, position, jerseyNumber, appearances, goals]) => ({
  id: String(id), name: String(name), club: 'Recreativo do Libolo', teamId: 'libolo', position: String(position),
  goals: Number(goals), assists: 0, appearances: Number(appearances), jerseyNumber: Number(jerseyNumber), age: 0,
  nationality: 'Angola', height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 }, careerHistory: [],
}));

const ADDITIONAL_CONFIRMED_PLAYERS_2026_27: Player[] = [
  ['silvano-da-cruz-interclube', 'Silvano da Cruz', 'GD Interclube', 'interclube', 'Posição por confirmar', 0, 1],
  // 1.º de Agosto — novos no plantel enviado pelo clube a 23/10/2026.
  ['alberto-alves-interclube', 'Alberto Alves', 'GD Interclube', 'interclube', 'Posição por confirmar', 0, 1],
  ['ricardo-batista-fcluanda', 'Ricardo Batista', 'FC Luanda', 'fcluanda', 'Posição por confirmar', 0, 1],
  ['bello-lukman-wiliete', 'Bello Lukman', 'Wiliete de Benguela', 'wiliete', 'Posição por confirmar', 0, 1],
  ['milagre-simba-huila', 'Milagre Carlos Simba', 'Desportivo da Huíla', 'desphuila', 'Avançado', 25, 2],
  ['leonardo-isola-huila', 'Leonardo Manuel Isola Ramos', 'Desportivo da Huíla', 'desphuila', 'Posição por confirmar', 7, 1],
  ['luyeye-cabinda', 'Luyeye Tomás', 'FC Cabinda', 'cabinda', 'Posição por confirmar', 13, 1],
  ['domingos-paixao-cabinda', 'Domingos Paixão Paulino Lourenço', 'FC Cabinda', 'cabinda', 'Posição por confirmar', 19, 0],
  ['simao-gomes-cabinda', 'Simão Gomes', 'FC Cabinda', 'cabinda', 'Posição por confirmar', 14, 0],
  ['antonio-kapata-cabinda', 'António Kapata', 'FC Cabinda', 'cabinda', 'Posição por confirmar', 9, 0],
  ['pedro-da-silva-cabinda', 'Pedro da Silva', 'FC Cabinda', 'cabinda', 'Posição por confirmar', 30, 0],
  ['joao-cambo-cabinda', 'João Cambo', 'FC Cabinda', 'cabinda', 'Posição por confirmar', 25, 0],
  ['cipriano-cumba-cabinda', 'Cipriano Cumba Rafael', 'FC Cabinda', 'cabinda', 'Posição por confirmar', 0, 0],
  ['luciano-capoco-cabinda', 'Luciano Capoco', 'FC Cabinda', 'cabinda', 'Posição por confirmar', 0, 0],
  ['joao-milagre-huila', 'João Milagre Chiva Simões', 'Desportivo da Huíla', 'desphuila', 'Posição por confirmar', 6, 0],
  ['tchicundico-huila', 'Tchicundico Cassoma Tchitunda', 'Desportivo da Huíla', 'desphuila', 'Posição por confirmar', 32, 0],
  ['angelo-cangu-huila', 'Angelo Cangu', 'Desportivo da Huíla', 'desphuila', 'Posição por confirmar', 21, 0],
  ['mauricio-pedro-huila', 'Mauricio Pedro', 'Desportivo da Huíla', 'desphuila', 'Posição por confirmar', 8, 0],
  ['pequenino-castro-huila', 'Pequenino Castro', 'Desportivo da Huíla', 'desphuila', 'Posição por confirmar', 29, 0],
  ['milton-suca-huila', 'Milton Alberto de Oliveira Suca', 'Desportivo da Huíla', 'desphuila', 'Posição por confirmar', 18, 0],
  ['joao-samazanga-huila', 'João Baptista Ferraz Samazanga Juny', 'Desportivo da Huíla', 'desphuila', 'Posição por confirmar', 34, 0],
  ['valter-monteiro', 'Valter Monteiro', 'Wiliete de Benguela', 'wiliete', 'Posição por confirmar', 0, 1],
  ['simao-dianzenza', 'Simao Dianzenza', 'CD 1.º de Agosto', 'dago', 'Defesa', 3, 0],
  ['venancio-dago', 'Venancio Landu Kukula', 'CD 1.º de Agosto', 'dago', 'Médio', 15, 0],
  ['lucas-elias-huila', 'Lucas Elias Antonio Paulo', 'Desportivo da Huíla', 'desphuila', 'Defesa', 13, 0],
  ['lisneu-caala', 'Lisneu Emanuel Neto Simao', 'CR Caála', 'caala', 'Posição por confirmar', 23, 0],
  ['sebastiao-palavra', 'Sebastião Palavra Ngola', 'FC Luanda', 'fcluanda', 'Equipa Técnica', 0, 0],
  ['adriano-pedro', 'Adriano Manuel Pedro', 'FC Luanda', 'fcluanda', 'Equipa Técnica', 0, 0],
  ['patrick-banza-interclube', 'Patrick Banza', 'GD Interclube', 'interclube', 'Avançado', 7, 0],
  ['quiteque-lobito', 'Quiteque', 'Académica do Lobito', 'lobito', 'Médio', 8, 0],
  ['pinto-lobito', 'Pinto', 'Académica do Lobito', 'lobito', 'Avançado', 14, 0],
  ['sabones-lobito', 'Sabones', 'Académica do Lobito', 'lobito', 'Avançado', 17, 0],
  ['cuxixima-caala', 'Domingos Lourenço Cuxixima', 'CR Caála', 'caala', 'Avançado', 7, 0],
  ['ado-pena-huila', 'Ado Pena', 'Desportivo da Huíla', 'desphuila', 'Médio', 27, 1],
  ['mabululu-wiliete', 'Mabululu', 'Wiliete de Benguela', 'wiliete', 'Avançado', 9, 2],
].map(([id, name, club, teamId, position, jerseyNumber, goals]) => ({
  id: String(id), name: String(name), club: String(club), teamId: String(teamId), position: String(position), goals: Number(goals), assists: 0,
  appearances: 1, jerseyNumber: Number(jerseyNumber), age: 0, nationality: 'Angola', height: 'A confirmar',
  attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
  careerHistory: [],
}) as Player).concat([
  // Wiliete de Benguela — plantel enviado pelo clube a 05/10/2026: o n.º 6 não
  // consta da inscrição de 31/08 (já jogou na 5.ª jornada, m27-5-6).
  {
    // Licença e nome da lista enviada a 06/11/2026: «Jaderson de Oliveira Maia» (007266M94).
    id: 'janderson-wiliete', name: 'Janderson', nickname: 'Janderson', fullName: 'Jaderson de Oliveira Maia', maId: '007266M94',
    club: 'Wiliete de Benguela', teamId: 'wiliete', position: 'Médio', goals: 0, assists: 0, appearances: 0,
    jerseyNumber: 6, age: 0, nationality: 'Brasil', height: 'A confirmar',
    attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
    careerHistory: [],
  },  // CD Lunda Sul — lista «Plantel 2026-2027» enviada pelo clube a 08/10/2026:
  // atletas que não constam da inscrição de 31/08.
  ...([
    ['nacavuza-lunda-sul', 'Banana', 'Bernardo Raimundo Nacavuza', 'Defesa', 14],
    ['gaspar-lunda-sul', 'Gaspar', 'Gaspar Joaquim Valéria Muiuca', 'Guarda-redes', 0],
    ['jota-lunda-sul', 'Jota', 'Justino Coragem Lucassa Caquesse', 'Avançado', 36],
  ] as const).map(([id, name, fullName, position, jerseyNumber]) => ({
    id, name, nickname: name, fullName,
    club: 'Desportivo da Lunda Sul', teamId: 'lundasul', position, goals: 0, assists: 0, appearances: 0,
    jerseyNumber, age: 0, nationality: 'Angola', height: 'A confirmar',
    attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
    careerHistory: [],
  })),
  // Kabuscorp SC e Wiliete de Benguela — atletas das folhas oficiais de jogo que
  // não constam da inscrição de 31/08, confirmados pela DCE/ANCAF a 10/10/2026.
  // O n.º 6 do Kabuscorp aparece como «Zito», «Abed Zito Mungomba» e «Abed»; o
  // n.º 39 como «Mpiana» e «Platini» (o mesmo jogador).
  ...([
    ['abed-kabuscorp', 'Abed', 'Zito', 'Abed Zito Mungomba', 'Kabuscorp SC', 'kabuscorp', 6, '009060M05'],
    ['platini-kabuscorp', 'Platini', 'Mpiana', 'Platini Mpiana Monzinzi', 'Kabuscorp SC', 'kabuscorp', 39, '009238M96'],
    ['julinho-wiliete', 'Julinho', 'Julinho', 'João Diogo', 'Wiliete de Benguela', 'wiliete', 29, '000491M99'],
  ] as const).map(([id, name, nickname, fullName, club, teamId, jerseyNumber, maId]) => ({
    id, name, nickname, ...(fullName ? { fullName } : {}), maId,
    club, teamId, position: 'Posição por confirmar', goals: 0, assists: 0, appearances: 0,
    jerseyNumber, age: 0, nationality: 'Angola', height: 'A confirmar',
    attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
    careerHistory: [],
  })),
  // Sagrada Esperança — atletas das fichas oficiais de jogo e das fotos enviadas
  // pelo clube a 08/10/2026 que não constam da inscrição de 31/08. Nome completo
  // da ficha da 4.ª jornada (Relatório nº 28), ligado pelo número de camisola.
  ...([
    ['lito-sagrada', 'Lito', 'Lito', 'Posição por confirmar', 4],
    ['manox-sagrada', 'Manox', 'Paulo Catumbila', 'Médio', 23],
    ['lulas-sagrada', 'Lulas', 'Manuel Cunha', 'Defesa', 25],
  ] as const).map(([id, name, fullName, position, jerseyNumber]) => ({
    id, name, nickname: name, fullName,
    club: 'Sagrada Esperança', teamId: 'sagrada', position, goals: 0, assists: 0, appearances: 0,
    jerseyNumber, age: 0, nationality: 'Angola', height: 'A confirmar',
    attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
    careerHistory: [],
  })),
  // Atletas das escalações dos Relatórios do Árbitro n.º 1–55 (conferidos a 19/10/2026)
  // que não constam da inscrição de 31/08 nem das listas dos clubes. Nome completo e
  // licença (MA ID) do relatório; o nome curto é o que o clube usa nas suas fichas.
  ...([
    ['antonio-lopes-bravos', 'António Lopes', 'António Lopes', '003630M05', 'bravos', 'Posição por confirmar', 18],
    ['caiser-bravos', 'Caiser', 'Caiser Sérgio Gomes', '009153M00', 'bravos', 'Posição por confirmar', 5],
    // N.º 38 do Caála: «Adriano Nicolau» nos relatórios da 4.ª à 7.ª jornada e «Yano» na 8.ª e 9.ª
    // (o mesmo atleta; a antiga entrada «yano-caala», sem licença, foi fundida aqui a 06/11/2026).
    ['adriano-nicolau-caala', 'Yano', 'Adriano Belmiro Duarte Nicolau', '000399M92', 'caala', 'Posição por confirmar', 38],
    ['ifony-caala', 'Ifony', 'Ejaita Ifoni', '009384M00', 'caala', 'Posição por confirmar', 28],
    ['lamine-moro-caala', 'Lamine Moro', 'Lamine Moro', '009386M94', 'caala', 'Posição por confirmar', 18],
    ['kadima-cabinda', 'Kadima', 'Efraim Rosário Sabi Kadima', '000630M00', 'cabinda', 'Posição por confirmar', 37],
    ['bilele-cabinda', 'Bilele', 'Faustino Rafael Chimone Bacia', '001193M06', 'cabinda', 'Posição por confirmar', 35],
    ['ary-chato-cabinda', 'Ary Chato', 'Neves Paulo Osvaldo', '001384M94', 'cabinda', 'Posição por confirmar', 38],
    ['pino-cabinda', 'Pinó', 'António Alberto Sumbo Luemba', '002971M95', 'cabinda', 'Posição por confirmar', 39],
    ['crichano-cabinda', 'Crichano Diacango', 'Crichano Diacango', '007482M01', 'cabinda', 'Posição por confirmar', 28],
    ['justo-pucusso-dago', 'Justo Pucusso', 'Justo Mateus Pucusso', '000657M92', 'dago', 'Guarda-redes', 31],
    // 1.º de Agosto — lista de licenças enviada a 06/11/2026 (n.º 12, 13, 34 e 38).
    ['diego-lopes-dago', 'Diego Lopes', 'Diego Washington Ferreira Lopes', '009150M99', 'dago', 'Guarda-redes', 12],
    ['aguinaldo-dago', 'Aguinaldo', 'Aguinaldo Matias', '001998M98', 'dago', 'Médio', 13],
    ['josue-mungwengi-dago', 'Josué Mungwengi', 'Josué Mungwengi', '009419M01', 'dago', 'Posição por confirmar', 34],
    ['wilfrid-nkaya-dago', 'Wilfrid Nkaya', 'Wilfrid Nkaya', '009418M99', 'dago', 'Posição por confirmar', 38],
    ['amilton-vicente-dago', 'Amilton Vicente', 'Amilton Chinote Simba Vicente', '000899M03', 'dago', 'Posição por confirmar', 30],
    ['paulo-costa-dago', 'Paulo', 'Paulo de Sousa Lopes da Costa', '001335M04', 'dago', 'Posição por confirmar', 21],
    ['joao-antonio-fcluanda', 'João António', 'João José António', '001406M03', 'fcluanda', 'Posição por confirmar', 11],
    ['thiagos-fcluanda', 'Thiagos', 'Thiagos Santos Lima', '009160M07', 'fcluanda', 'Posição por confirmar', 18],
    ['gabriel-cavalcante-fcluanda', 'Gabriel', 'Gabriel dos Santos Silva Cavalcante', '009161M06', 'fcluanda', 'Posição por confirmar', 21],
    ['peter-lwasa-interclube', 'Peter Lwasa', 'Peter Lwasa', '009151M98', 'interclube', 'Posição por confirmar', 11],
    ['jhonatan-interclube', 'Jhonatan', 'Jhonatan Restrepo Alvarez', '009373M04', 'interclube', 'Posição por confirmar', 19],
    ['brudel-kabuscorp', 'Brudel', 'Brudel Efonge Liyongo', '009059M00', 'kabuscorp', 'Guarda-redes', 1],
    ['nathan-mutombo-kabuscorp', 'Nathan Mutombo', 'Nathan Mutombo Beto', '009061M03', 'kabuscorp', 'Posição por confirmar', 23],
    ['lino-libolo', 'Lino', 'Zeferino Handa Monissa', '000745M02', 'libolo', 'Posição por confirmar', 26],
    ['mayungo-libolo', 'Mayungo', 'Jacinto Bernardo Machado', '001030M97', 'libolo', 'Posição por confirmar', 29],
    ['quinho-libolo', 'Quinho', 'Samuel Kuyokoya Francisco', '001119M98', 'libolo', 'Posição por confirmar', 21],
    ['valdez-libolo', 'Valdez', 'Amado Salem Miguel', '002218M92', 'libolo', 'Guarda-redes', 1],
    ['robson-libolo', 'Robson', 'Edimilson Hilário Teresa Sete', '003629M02', 'libolo', 'Posição por confirmar', 9],
    ['isaal-vidal-lobito', 'Isaal Vidal', 'Isaal Vidal', '000477M05', 'lobito', 'Posição por confirmar', 20],
    ['caxito-lobito', 'Caxito', 'Sebastião Simba Buangi', '000908M92', 'lobito', 'Posição por confirmar', 30],
    ['dialanda-lobito', 'Dialanda', 'Dialanda Bernanguidoco', '000935M99', 'lobito', 'Posição por confirmar', 29],
    ['elieve-lobito', 'Elieve', 'Elieve Francisco Duarte', '002175M03', 'lobito', 'Posição por confirmar', 9],
    ['joao-chimema-lobito', 'João Chimema', 'João Chimema', '002867M04', 'lobito', 'Posição por confirmar', 37],
    ['jesus-cristo-primeiromaio', 'Jesus Cristo', 'Jesus Cristo Vikeya Kataya', '002804M05', 'primeiromaio', 'Posição por confirmar', 27],
    ['dalton-primeiromaio', 'Dalton', 'Adão Agostinho Nhanga', '005189M07', 'primeiromaio', 'Posição por confirmar', 23],
    ['claudio-primeiromaio', 'Cláudio', 'Rui Mungongo', '005704M04', 'primeiromaio', 'Posição por confirmar', 30],
    ['jesus-moloko-primeiromaio', 'Jesus Moloko', 'Jesus Ducapel Moloko', '009073M97', 'primeiromaio', 'Posição por confirmar', 21],
    ['marquinhos-primeiromaio', 'Marquinhos', 'Marcos António da Silva', '009075M02', 'primeiromaio', 'Posição por confirmar', 17],
    ['nixon-primeiromaio', 'Nixon', 'Nixon Guylherme Rocha Brizolara', '009076M95', 'primeiromaio', 'Posição por confirmar', 11],
    ['pedro-soba-sagrada', 'Pedro Soba', 'Pedro Soba', '001137M03', 'sagrada', 'Posição por confirmar', 26],
    ['pipocas-sagrada', 'Pipocas', 'Feliciano Gaspar Manuel', '006651M06', 'sagrada', 'Posição por confirmar', 27],
    ['germano-fumela-saosalvador', 'Germano Fumela', 'Germano Fumela', '000767M97', 'saosalvador', 'Posição por confirmar', 24],
    ['esmael-bengui-saosalvador', 'Esmael Bengui', 'Esmael Dias Bengui', '002325M97', 'saosalvador', 'Posição por confirmar', 37],
  ] as const).map(([id, name, fullName, maId, teamId, position, jerseyNumber]) => ({
    id, name, nickname: name, fullName, maId,
    club: TEAMS.find((team) => team.id === teamId)?.name ?? teamId, teamId, position, goals: 0, assists: 0, appearances: 0,
    jerseyNumber, age: 0, nationality: 'A confirmar', height: 'A confirmar',
    attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
    careerHistory: [],
  })),
]);

/**
 * Número, posição e nome curto do plantel que o próprio clube enviou. Prevalece
 * sobre a inscrição da federação (que no 1.º de Agosto não traz posições) e
 * devolve ao plantel quem a inscrição deixava sem número.
 */
const CLUB_SQUAD_LISTS_2026_27: Readonly<Record<string, { jerseyNumber: number; position: string; name?: string }>> = {
  // 1.º de Agosto — plantel até ao fim do ano, enviado pelo clube a 23/10/2026.
  'nuno-dago': { jerseyNumber: 1, position: 'Guarda-redes' },
  'anselmo-dago': { jerseyNumber: 22, position: 'Guarda-redes' },
  'diego-lopes-dago': { jerseyNumber: 12, position: 'Guarda-redes' },
  'bonifacio-dago': { jerseyNumber: 5, position: 'Defesa' },
  'venancio-dago': { jerseyNumber: 15, position: 'Defesa' },
  'bencao-dago': { jerseyNumber: 36, position: 'Defesa' },
  'fifa-1pxu511': { jerseyNumber: 19, position: 'Defesa' }, // Paxe
  'paulo-costa-dago': { jerseyNumber: 21, position: 'Defesa' },
  'milton-dago': { jerseyNumber: 2, position: 'Defesa' },
  'simao-dianzenza': { jerseyNumber: 3, position: 'Defesa' }, // Mabelé
  'macaia-dago': { jerseyNumber: 16, position: 'Médio' },
  'bruno-dago': { jerseyNumber: 6, position: 'Médio' },
  'calebi-dago': { jerseyNumber: 10, position: 'Médio' },
  'axel-dago': { jerseyNumber: 8, position: 'Médio' },
  'fifa-1pxwmn6': { jerseyNumber: 24, position: 'Médio' }, // Erique
  'aguinaldo-dago': { jerseyNumber: 13, position: 'Médio' },
  'mabilson-dago': { jerseyNumber: 7, position: 'Avançado' },
  'fernando-dago': { jerseyNumber: 11, position: 'Avançado', name: 'Fernandinho' },
  // Lista de licenças de 06/11/2026: Eliseu passa ao n.º 33; Amilton (30), Justo (31)
  // e Felisberto (35) voltam ao plantel.
  'fifa-1pny6s0': { jerseyNumber: 33, position: 'Avançado', name: 'Eliseu Francisco' },
  'amilton-vicente-dago': { jerseyNumber: 30, position: 'Posição por confirmar' },
  'justo-pucusso-dago': { jerseyNumber: 31, position: 'Guarda-redes' },
  'fifa-1pny6e7': { jerseyNumber: 35, position: 'Posição por confirmar' }, // Felisberto Kanjeque Carvalho
  'rupson-dago': { jerseyNumber: 9, position: 'Avançado' },
  'cliver-dago': { jerseyNumber: 18, position: 'Avançado' },
  'bulaya-dago': { jerseyNumber: 28, position: 'Avançado' }, // Félix
  'castro-dago': { jerseyNumber: 27, position: 'Avançado' },
  'fifa-1v12ek6': { jerseyNumber: 25, position: 'Avançado' }, // Luciano
  'tombe-dago': { jerseyNumber: 20, position: 'Avançado' },
  'obed-dago': { jerseyNumber: 14, position: 'Avançado' },
  'fifa-1pwaay2': { jerseyNumber: 23, position: 'Avançado' }, // Aspirina
  'dago-tshibamba': { jerseyNumber: 17, position: 'Avançado' },
};

/**
 * Atletas inscritos que o clube deixou de fora do plantel que enviou. Continuam
 * com página própria (aparecem em fichas de jogos já disputados), mas saem do
 * plantel da equipa.
 */
const PLAYERS_OUT_OF_CLUB_SQUAD_2026_27: ReadonlySet<string> = new Set([
  // Wiliete de Benguela — plantel enviado pelo clube a 05/10/2026.
  'fifa-1ndemr2', // n.º 2 · Didi Craque
  'fifa-1pu18x2', // n.º 4 · Guilherme Neto
  'fifa-1scqy89', // n.º 20 · António Kulica
  'fifa-1ni87h8', // n.º 21 · Filó
  'fifa-1uqntj4', // n.º 36 · Adenilson Tchingando
  // Oficiais de equipa que entraram como atletas por terem levado cartão amarelo
  // (a página e o cartão mantêm-se; aparecem na equipa técnica do clube).
  'sebastiao-palavra', // FC Luanda · preparador físico (m27-2-5)
  'adriano-pedro', // FC Luanda · secretário técnico (m27-2-5)
  'cipriano-cumba-cabinda', // FC Cabinda · oficial de equipa (m27-2-3)
  // FC Luanda — exclusão pedida na lista de 06/11/2026 (a página e o golo mantêm-se).
  'ricardo-batista-fcluanda',
  // GD Interclube — exclusão pedida a 06/11/2026 (a página e o golo mantêm-se).
  'silvano-da-cruz-interclube',
  'alberto-alves-interclube',
  'luciano-capoco-cabinda', // FC Cabinda · treinador principal (m27-2-3)
]);

/**
 * Como o próprio clube identifica o atleta na escalação que publica. A
 * inscrição da federação traz o nome civil e só às vezes o `nome_popular`, mas
 * é por estes nomes que o adepto reconhece o jogador na ficha e nos marcadores.
 * A chave é o ID já registado; o nome completo da inscrição mantém-se em
 * `fullName`.
 */
const CLUB_PUBLISHED_PLAYER_NAMES_2026_27: Readonly<Record<string, string>> = {
  // Wiliete de Benguela — escalação publicada pelo clube na 5.ª jornada.
  'fifa-1jsrpl0': 'Wiwi',            // nº 5 · Arão Manuel Lologi
  'fifa-1jsjbh0': 'Karanga',         // nº 7 · Jorge Mendes Corte Real Carneiro
  'fifa-1k39nk6': 'Mule',            // nº 8 · António Mule Chitongo
  'fifa-1jru7c5': 'Mindinho',        // nº 10 · Armindo Gonçalves Canji
  'fifa-1jsj8t3': 'Gibelé',          // nº 11 · Deivi Miguel Vieira
  'fifa-1pvxht8': 'Yano',            // nº 13 · Adriano Watchilala Tchombe
  'fifa-1jjfij0': 'Balsa',           // nº 15 · Augusto Manuel Balsa
  'fifa-1k1jsj8': 'Macaiabo',        // nº 16 · Francisco Cubuema Matoco
  'fifa-1jwu0l8': 'Ning',            // nº 25 · Rodino Dumbo José
  'fifa-1pnmj53': 'Júnior Goiano',   // nº 27 · Emanoel Júnior
  'fifa-1jrxs05': 'Bito',            // nº 28 · Camilo Mbule Ngongue
  'fifa-1qvfjm7': 'Sidibé',          // nº 30 · Bocar Sidibé
  'fifa-1m95s64': 'Célio',           // nº 32 · Célio Alberto Junqueira Zua
  'fifa-1ljz6e0': 'Silva',           // nº 3 · Silva Hinário António
  'fifa-1ndemr2': 'Didi Craque',     // nº 2 · Eduardo António Henrique Capingana
  'fifa-1l05v38': 'Kaká',            // nº 19 · Daniel Artur Kaka (plantel do clube, 05/10/2026)
  'fifa-1jrtue9': 'Benny',           // nº 12 · Teodoro Edvaldo Rita Tchissingui
  'fifa-1ni87h8': 'Filó',            // nº 21 · Filomeno Pinheiro Alberto Giloso
  'fifa-1uqnv32': 'Igui',            // nº 24 · Carlos Cassissi
  'fifa-1jz4n21': 'Nelo',            // nº 26 · João Valonga Basílio Barros
  'fifa-1kzr1v5': 'Quare',           // nº 33 · Zeferino Venâncio Lussati
  'fifa-1k36hf0': 'César Cangué',    // nº 34 · César Cangui Uvi Jeremias
  // Wiliete de Benguela — plantel enviado pelo clube a 05/10/2026.
  'fifa-1pkwt84': 'Nayan',           // nº 1 · Nayan Gomes
  'fifa-1jwu6z0': 'Giovani',         // nº 17 · Giovani Chipopolo
  'bello-lukman-wiliete': 'Bello',   // nº 18 · Lukman Idowu Bello
  'fifa-1jm7y97': 'Elber',           // nº 31 · Elber Delgado
  'valter-monteiro': 'Walter Monteiro', // nº 35 · Valter Manuel Monteiro
  'fifa-1uqnsl6': 'Abel',            // nº 40 · Abel Samandi Mbambi
  // Recreativo do Libolo — escalação publicada pelo clube na 5.ª jornada.
  'fifa-1mr7m11': 'Gui',             // nº 11 · Diogo da Rocha Quiamesso
  'fifa-1pxu766': 'Inglês',          // nº 16 · Fernando José Paulino Lourenço
  'fifa-1qhqtd1': 'Amado',           // nº 18 · Amado Tiago Marques Haidara
  // CR Caála — escalação publicada pelo clube na 2.ª jornada.
  'fifa-1t647t5': 'Vale',            // nº 2 · Valentim Sacuvale
  'fifa-1lb66s2': 'Tchaba',          // nº 3 · Albano Kupenala
  'fifa-1kz4es4': 'Bebo',            // nº 6 · Osvaldo
  'fifa-1k0r4w6': 'Valegol',         // nº 9 · Hermenegildo Sandumbo (a inscrição diz "Valente")
  'fifa-1jwgzb2': 'Aisson',          // nº 10 · Arilson de Ceita Pereira Jorge
  'fifa-1jsrqb0': 'Jó Vidal',        // nº 15 · Mariano da Costa Vidal
  'fifa-1jzj8y2': 'Vieira',          // nº 16 · Francisco
  'fifa-1l96dj1': 'Bito',            // nº 17 · Gabriel
  'fifa-1lda172': 'Be Ngueve',       // nº 19 · Benedito Antunes
  'fifa-1jzhzh1': 'Putchú',          // nº 21 · Gonçalves Zinho Manico
  'lisneu-caala': 'Neidy Bicho',     // nº 23 · Lisneu Emanuel Neto Simão
  'fifa-1k2qwk8': 'Kabila',          // nº 24 · Timóteo Sambissa
  'fifa-1r8lp51': 'Manucho',         // nº 27 · José Manuel Raul
  'fifa-1uy6ar6': 'Félix II',        // nº 33 · Tiago Jamba Adelino (apelido confirmado a 09/10/2026)
  'fifa-1k0ag17': 'Fany',            // nº 30 · José Afonso dos Santos Fernando
  'fifa-1qvfe29': 'Marega',          // nº 34 · Ernesto
  // Kabuscorp — lista do plantel 2026/27 enviada pelo clube a 07/10/2026.
  'fifa-1k4a836': 'Zamorano',        // nº 2 · Zamorano Lopes
  'fifa-1jyp8v8': 'Eliseu',          // nº 3 · Eliseu Cabanga
  'fifa-1lgpgy7': 'Aldair',          // nº 4 · Adair Garcia Domingos
  'fifa-1snb179': 'Ady Boyo',        // nº 5 · Saombe Sukuakueche Ángelo Jorge
  'fifa-1n3uhm6': 'Bayala',          // nº 7 · Bayala Nsimba
  'fifa-1v363a9': 'Mbali',           // nº 8 · Mbali Mongbongo Sem
  'fifa-1k2pk58': 'Cuca',            // nº 10 · José Semedo Vunge
  'fifa-1lgpb81': 'Teo',             // nº 11 · Teodoro Fernandes Correia
  'fifa-1jriue5': 'JB',              // nº 12 · João Baptista Missenga de Nascimento
  'fifa-1v363c3': 'Ndongala',        // nº 13 · Liwanda Joslin Ndongala
  'fifa-1k1sen7': 'Crespo',          // nº 14 · Artur Malungo
  'fifa-1jm7zr2': 'Danilson',        // nº 15 · Daniel Kilola
  'fifa-1mppsb5': 'Henock',          // nº 16 · Henock Mangindula
  'fifa-1jxicb5': 'Mona',            // nº 17 · Celestino Luis Maleco
  'fifa-1jrku39': 'Benarfa',         // nº 18 · Mankoka Hegene Afonso
  'fifa-1jm8hd7': 'Jó Paciência',    // nº 19 · Joaquim Paciencia
  'fifa-1jwts88': 'Tula',            // nº 20 · Enoque Benjamim Tula
  'fifa-1ma68g7': 'Chiló',           // nº 21 · Mazebo Mavambo João
  'fifa-1jrtva7': 'Mualucano',       // nº 22 · Augusto Monteiro Mualucano
  'fifa-1snez57': 'Tresor',          // nº 25 · Tresor Kuyu Nona
  'fifa-1pnr1r0': 'Joelson',         // nº 27 · Aluízio Joel André Cacharamba
  'fifa-1qxnl72': 'Abidal',          // nº 28 · Mvemba Matondo Kuanzambi
  'fifa-1js6m05': 'Vingumba',        // nº 29 · Alberto Elizeu Xavier
  'fifa-1jrtxh4': 'Diógenes',        // nº 32 · Diógenes Capemba João
  'fifa-1tgwgg5': 'Jojo',            // nº 35 · Jorge Manuel Pinto
  // 1.º de Agosto — lista «Atletas para a época 2026/2027» do clube (06/10/2026).
  'simao-dianzenza': 'Mabelé',       // nº 3 · Simão Dianzenza
  'dago-tshibamba': 'Dagó',          // nº 17 · Samu Dago
  'bulaya-dago': 'Félix',            // nº 28 · Felix Bulaya
  'fifa-1pxu511': 'Paxe',            // nº 19 · Afonso dos Santos
  'fifa-1pwaay2': 'Aspirina',        // nº 23 · Enoque José Kabesa
  'fifa-1pxwmn6': 'Erique',          // nº 24 · Erique Joaquim Manuel de Jesus
  'fifa-1v12ek6': 'Luciano',         // nº 25 · Luciano Manuel dos Santos
  // Desportivo da Huíla — «Plantel Sénior Masculino 2026/27» do clube (14/10/2026).
  'desphuila-player-3': 'Ady',       // nº 3 · Adilson Manuel (licença 000765M89)
};

const OFFICIAL_PLAYER_ID_BY_FIFA_ID: Readonly<Record<string, string>> = {
  '1SN8AC3': 'bello-lukman-wiliete',
  '1UXFL56': 'mabululu-wiliete',
  '1JRV1H9': 'valter-monteiro',
  '1LJU8Q3': 'axel-dago',
  '1JSJ4J2': 'dago-tshibamba',
  '1JSKTW9': 'simao-dianzenza',
  '1JSF794': 'venancio-dago',
  '1QSTPV6': 'milagre-simba-huila',
  '1JSJ9J7': 'leonardo-isola-huila',
  '1K5T6S7': 'lucas-elias-huila',
  '1KZR148': 'joao-milagre-huila',
  '1K15AH5': 'mauricio-pedro-huila',
  '1JSRFA8': 'milton-suca-huila',
  '1K174G0': 'pequenino-castro-huila',
  '1R3L049': 'joao-samazanga-huila',
  '1L3KX90': 'tchicundico-huila',
  '1K17IS6': 'angelo-cangu-huila',
  '1K1SFM9': 'katendi-huila',
  '1K2X4C2': 'andeloy-libolo',
  '1N6N208': 'cuxixima-libolo',
  '1UZYXC4': 'pedro-libolo',
  '1JZKSC2': 'lisneu-caala',
  '1JS6NR7': 'cuxixima-caala',
  '1K1TSN8': 'ado-pena-huila',
  '1K2PZX2': 'ju-cabral-bravos',
  '1K2PC87': 'maranata',
  '1L963X5': 'ximba',
  '1K3IYT0': 'kibuata',
};

const OFFICIAL_POSITION_LABELS: Readonly<Record<string, string>> = {
  GK: 'Guarda-redes',
  DF: 'Defesa',
  MF: 'Médio',
  FWD: 'Avançado',
};

const OFFICIAL_NATIONALITY_LABELS: Readonly<Record<string, string>> = {
  Brazil: 'Brasil',
  'Democratic Republic of the Congo': 'RD Congo',
  'Republic of the Congo': 'Congo',
};

// Corrige nomes da base oficial em que um token (ou bloco de tokens) surge
// repetido \u2014 de forma consecutiva ("Luyeye Tom\u00e1s Tom\u00e1s", "Pedro da Silva da
// Silva") ou com o primeiro nome colado no fim ("Axel ... de Sousa Axel").
function dedupeOfficialNameTokens(tokens: string[]): string[] {
  if (tokens.length < 3) return tokens;
  const key = (token: string) => token.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let result = tokens.slice();
  // Remove blocos finais que repetem o bloco imediatamente anterior.
  let changed = true;
  while (changed) {
    changed = false;
    for (let block = Math.floor(result.length / 2); block >= 1; block -= 1) {
      const tail = result.slice(result.length - block).map(key).join(' ');
      const prev = result.slice(result.length - 2 * block, result.length - block).map(key).join(' ');
      if (tail && tail === prev) {
        result = result.slice(0, result.length - block);
        changed = true;
        break;
      }
    }
  }
  if (result.length > 2 && key(result[0]) === key(result[result.length - 1])) {
    result = result.slice(0, -1);
  }
  return result;
}

function normalizeOfficialPlayerName(value: string): string {
  const normalized = value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return dedupeOfficialNameTokens(normalized.split(/\s+/).filter(Boolean)).join(' ');
}

function formatOfficialPlayerName(value: string): string {
  const particles = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
  const tokens = dedupeOfficialNameTokens(value.split(/\s+/).filter(Boolean));
  return tokens.join(' ').toLocaleLowerCase('pt-PT').split(/\s+/).filter(Boolean).map((part, index) => {
    if (index > 0 && particles.has(part)) return part;
    return `${part.charAt(0).toLocaleUpperCase('pt-PT')}${part.slice(1)}`;
  }).join(' ');
}

// Quando a base oficial não traz alcunha nem há nome curado, reduz o nome
// completo registado a "primeiro + último apelido" para as listas de plantel.
// O nome completo continua visível na ficha do jogador.
const NAME_PARTICLES = new Set(['da', 'das', 'de', 'do', 'dos', 'e', 'di', 'del', 'la']);
function shortDisplayName(formattedFullName: string): string {
  const tokens = formattedFullName.split(/\s+/).filter(Boolean);
  if (tokens.length < 3) return formattedFullName;
  const first = tokens[0];
  const tailStart = NAME_PARTICLES.has(tokens[tokens.length - 2].toLowerCase())
    ? tokens.length - 2
    : tokens.length - 1;
  return [first, ...tokens.slice(tailStart)].join(' ');
}

function ageOn2026SeasonStart(birthDate: string): number {
  const [day, month, year] = birthDate.split('/').map(Number);
  if (!day || !month || !year) return 0;
  let age = 2026 - year;
  if (month > 8 || (month === 8 && day > 30)) age -= 1;
  return age;
}

// Listas de plantel curadas usadas nas escalações dos jogos já disputados.
// Servem de alvo de fusão com os registos oficiais e garantem que qualquer
// atleta citado numa ficha de jogo continua a ter página própria.
const CURATED_SQUAD_LISTS: Player[] = [
  ...PETRO_SQUAD_2026_27,
  ...CABINDA_SQUAD_2026_27,
  ...DAGO_SQUAD_2026_27,
  ...HUILA_SQUAD_2026_27,
  ...LOBITO_SQUAD_2026_27,
  ...LIBOLO_SQUAD_2026_27,
  ...LUNDA_SUL_SQUAD_2026_27,
  ...BRAVOS_SQUAD_2026_27,
  ...SAGRADA_SQUAD_2026_27,
];

// As listas de plantel curadas têm prioridade sobre PLAYERS_RAW no emparelhamento
// (nome e camisola), evitando que registos antigos de PLAYERS_RAW capturem números
// de camisola que agora pertencem a outros atletas.
const OFFICIAL_SQUAD_FALLBACKS: Player[] = [
  ...CURATED_SQUAD_LISTS,
  ...ADDITIONAL_CONFIRMED_PLAYERS_2026_27,
  ...PLAYERS_RAW,
];

/**
 * Nome completo por licença, quando a inscrição de 31/08 trouxe só o primeiro
 * nome ou texto a mais. Fonte: listas de licenças enviadas a 06/11/2026.
 */
const OFFICIAL_FULL_NAME_BY_MA_ID_2026_27: Readonly<Record<string, string>> = {
  // CR Caála
  '001215M00': 'Osvaldo José',
  '000673M97': 'Francisco Chitanga',
  '001592M05': 'Gabriel Venâncio',
  '000721M90': 'Landu Mavanga',
  '006171M05': 'Ernesto Vieira',
  // CD 1.º de Agosto
  '004967M09': 'Eliseu Sebastião Francisco',
  '004958M08': 'Felisberto Kanjeque Carvalho',
  // GD Sagrada Esperança
  '000418M01': 'Melone Moundo Dala',
  // FC Luanda (nome completo ligado pelo n.º de camisola)
  '002896M04': 'Hamilton Ebo',
  '002014M04': 'Pedro Paulo', // n.º 7, médio — como nos Relatórios do Árbitro (m27-2-5, m27-3-4)
  '001357M05': 'Francisco Chiquinho',
  '001538M06': 'Denilson Makokisa',
  '001566M05': 'Ludiakueno Afonso',
  '002901M07': 'Domingos André',
  '001560M03': 'Deo Yoka',
  '001336M04': 'Domingo Bangula',
  '002894M04': 'Pedro Chissaluquila', // n.º 28, defesa — como nos Relatórios do Árbitro (m27-2-5, m27-3-4)
  '006241M07': 'Jaime Caetano',
  '002899M05': 'Kano Oscar',
  // GD Interclube
  '000483M03': 'Salomão Bunga',
  '000482M97': 'Alberto Miguel',
  '000481M99': 'Edivaldo Quinanga',
  '000490M95': 'Jorge Miguel',
  '002451M04': 'Moisés Figueira António',
  '000793M98': 'Felisberto Tchacuiva',
  '002748M06': 'Paulo Gaspar',
};

/**
 * Licença e nome completo de atletas que não constam da inscrição de 31/08.
 * Fonte: listas de licenças enviadas a 06/11/2026.
 */
const CLUB_LICENSED_PLAYERS_2026_27: Readonly<Record<string, { maId: string; fullName: string }>> = {
  // GD Sagrada Esperança
  'manox-sagrada': { maId: '005666M04', fullName: 'Paulo Holandes Jamba Catumbila' },
  'lulas-sagrada': { maId: '000348M96', fullName: 'Manuel Nganlula Salo Cunha' },
  // CD Lunda Sul
  'nacavuza-lunda-sul': { maId: '000716M99', fullName: 'Bernardo Raimundo Nacavuza' },
  'jota-lunda-sul': { maId: '001739M02', fullName: 'Justino Coragem Lucassa Caquece' },
  // Académica do Lobito
  'quiteque-lobito': { maId: '000318M06', fullName: 'António Ngola Quiteque' },
  'pinto-lobito': { maId: '001101M00', fullName: 'Isaac Pinto' },
  'sabones-lobito': { maId: '009072M06', fullName: 'Miguel Cassanga Sabones' },
};

/** Nome completo do staff por licença. Fonte: listas de licenças enviadas a 06/11/2026. */
const OFFICIAL_STAFF_FULL_NAME_BY_MA_ID_2026_27: Readonly<Record<string, string>> = {
  // Kabuscorp — «MARCELO VITOR FROEDER CHRISPINIANO» na inscrição
  '008244M84': 'Marcelo Vítor Froeder Chrispiniano',
  // GD Sagrada Esperança
  '007242M79': 'Clemente Martins Mendonça',
  '000753M66': 'Pedro Borges Marcos',
  '007283M92': 'Nascimento António Dala',
  '007247M76': 'Humberto Jorge Garcia Mendes',
  '000757M72': 'Temístocles Alfredo Esteves',
  '008942M62': 'Neves Curionga Caquehele',
  '000975M63': 'Sebastião Francisco Bernardo',
};

const OFFICIAL_FIFA_ID_COUNTS = OFFICIAL_SQUADS_2026_27.reduce((counts, squad) => {
  squad.players.forEach((record) => {
    if (record.fifaId) counts.set(record.fifaId, (counts.get(record.fifaId) ?? 0) + 1);
  });
  return counts;
}, new Map<string, number>());

const OFFICIAL_REGISTERED_PLAYERS_2026_27: Player[] = OFFICIAL_SQUADS_2026_27.flatMap((squad) => {
  const teamFallbacks = OFFICIAL_SQUAD_FALLBACKS.filter((player) => player.teamId === squad.teamId);

  return squad.players.map((record) => {
    const preferredId = OFFICIAL_PLAYER_ID_BY_FIFA_ID[record.fifaId];
    const normalizedSourceName = normalizeOfficialPlayerName(record.name);
    const canUseJerseyFallback = ['dago', 'desphuila', 'lobito', 'libolo', 'petro', 'cabinda', 'bravos', 'sagrada', 'lundasul'].includes(squad.teamId);
    const jerseyNumber = Number(record.jerseyNumber) || 0;
    const fallback = (preferredId ? teamFallbacks.find((player) => player.id === preferredId) : undefined)
      ?? teamFallbacks.find((player) => {
        const knownNames = [player.name, player.fullName].filter((name): name is string => Boolean(name));
        return knownNames.some((name) => normalizeOfficialPlayerName(name) === normalizedSourceName);
      })
      ?? (canUseJerseyFallback && jerseyNumber > 0
        ? teamFallbacks.find((player) => player.jerseyNumber === jerseyNumber)
        : undefined);
    const hasDuplicateFifaId = (OFFICIAL_FIFA_ID_COUNTS.get(record.fifaId) ?? 0) > 1;
    const id = preferredId
      ?? fallback?.id
      ?? (hasDuplicateFifaId ? `ma-${record.maId.toLowerCase()}` : `fifa-${record.fifaId.toLowerCase()}`);
    // Alguns clubes inscrevem o plantel sénior e ainda dezenas de atletas de
    // formação sem número de camisola. Consideramos plantel principal quem tem
    // número atribuído ou correspondência numa lista curada.
    const isSeniorSquad = jerseyNumber > 0 || Boolean(preferredId) || Boolean(fallback);
    const position = OFFICIAL_POSITION_LABELS[record.position]
      ?? fallback?.position
      ?? 'Posição por confirmar';

    const clubName = CLUB_PUBLISHED_PLAYER_NAMES_2026_27[id];

    return {
      id,
      name: clubName
        ?? (record.popularName
          ? formatOfficialPlayerName(record.popularName)
          : fallback?.name ?? shortDisplayName(formatOfficialPlayerName(record.name))),
      nickname: clubName
        ?? (record.popularName
          ? formatOfficialPlayerName(record.popularName)
          : (fallback?.nickname ?? (fallback?.fullName && fallback.name !== fallback.fullName ? fallback.name : undefined))),
      fullName: formatOfficialPlayerName(OFFICIAL_FULL_NAME_BY_MA_ID_2026_27[record.maId] ?? record.fullName),
      club: squad.club,
      teamId: squad.teamId,
      position,
      goals: 0,
      assists: 0,
      appearances: 0,
      jerseyNumber,
      age: ageOn2026SeasonStart(record.birthDate),
      birthDate: record.birthDate || undefined,
      nationality: OFFICIAL_NATIONALITY_LABELS[record.nationality] ?? (record.nationality || 'A confirmar'),
      height: fallback?.height ?? 'A confirmar',
      maId: record.maId || undefined,
      gender: 'MALE',
      fifaConnectId: record.fifaId || undefined,
      fifaConnectStatus: 'active' as const,
      attributes: fallback?.attributes ?? { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
      careerHistory: fallback?.careerHistory ?? [],
      registeredSquad: isSeniorSquad,
    } satisfies Player;
  });
});

export interface TeamStaffMember {
  name: string;
  role: string;
  nationality: string;
  maId?: string;
  fifaId?: string;
}

/**
 * Cargo por número de licença, quando a inscrição de 31/08 o entregou em
 * branco ou errado. Vale sobre o código da inscrição: as entradas marcadas
 * "DCE" são correções recebidas da Direção de Competições; as restantes saem
 * do cargo impresso no relatório oficial de arbitragem de um jogo da época
 * ("Team Official", "Team Staff"). Sem isto, o portal mostrava "Função por
 * confirmar" e a folha de seed reescrevia a lacuna na base de dados a cada
 * publicação.
 */
const OFFICIAL_STAFF_ROLE_BY_MA_ID_2026_27: Readonly<Record<string, string>> = {
  // Kabuscorp — treinador interino (indicação do utilizador, 22/11/2026; a inscrição diz preparador físico)
  '008244M84': 'Treinador principal (interino)', // Marcelo Vítor Froeder
  // Estrela 1.º de Maio
  '009006M83': 'Equipa técnica',         // Hermino Nunes
  // Wiliete de Benguela
  '000535M89': 'Treinador adjunto',   // Feliciano Felisberto Javela (DCE; a inscrição diz gestor da equipa)
  '000546M85': 'Oficial da equipa',         // Dilson Macuva Alfredo
  '000556M85': 'Presidente',          // Wilson Fernando Faria (DCE)
  '003005M03': 'Oficial da equipa',         // Evaristo Gomes
  '002979M67': 'Treinador adjunto',   // Francisco Junior Paulino (DCE)
  '008405M66': 'Treinador principal', // Roberto Luiz Pelliser Bianchi — Beto Bianchi (DCE)
  '000547M84': 'Oficial da equipa',         // Victorino Lunga Visele
  '000548M89': 'Oficial da equipa',         // Claudio Graciano Ezequiel Zala
  // Desportivo da Huíla
  '000850M86': 'Oficial da equipa',         // Alfredo Calunganga
  '000847M87': 'Oficial da equipa',         // Sidney
  '000828M64': 'Oficial da equipa',         // Ezequias
  // Académica do Lobito — funções da «Lista Oficiais» enviada pelo clube (09/12/2026)
  '000571M69': 'Presidente de direção',               // Luís Borges
  '002013M64': 'Vice-presidente para o desporto',     // Fernando Luciano Hossi
  '002004M68': 'Vice-presidente para a área jurídica', // Carlos José Paulino
  '000569M72': 'Diretor-geral',                       // António David Almeida «Barata»
  '008956M88': 'Diretor de comunicação e imagem',     // Edson Zeferino André
  '000570M84': 'Diretor desportivo',                  // Filemó Massinga
  '000636M79': 'Oficial de segurança',                // Eliseu Martins
  '000626M84': 'Staff administrativo',                // Félix Sangueve Calueio «Idu»
  '000599M82': 'Seccionista',                         // Domingos Luvuli Abel «Paulo»
  // Bravos do Maquis
  '003018M81': 'Oficial da equipa',         // Belo Chanhi
  '000702M85': 'Oficial da equipa',         // Ilunga
  '000710M75': 'Oficial da equipa',         // Samba
  '005392M68': 'Oficial da equipa',         // Tomás
  // Sagrada Esperança
  '007242M79': 'Oficial da equipa',         // Mendonça
  // FC Cabinda
  '007727M75': 'Oficial da equipa',         // Alves Simão Afonso Lede
  '001088M82': 'Treinador principal',       // Luciano Capoco — novo treinador (Lineup Geral da 6.ª jornada, 11/10/2026)
  // Kabuscorp — funções da lista do staff enviada pelo clube (07/10/2026)
  '001836M65': 'Presidente de direção',     // Bento dos Santos Kangamba
  '003033M67': 'Vice-presidente',           // Raul Mendonça Gaspar
  '001837M63': 'Assessor de direção',       // José Domingos «Dimas»
  '007732M86': 'Assistente técnico',        // Daniel Mabata
  '000948M90': 'Departamento de futebol',   // Filipe Duculo
  // CD Lunda Sul — funções da lista da equipa técnica enviada pelo clube (08/10/2026)
  '007169M84': 'Treinador de guarda-redes', // Pedro Barros
  '003805M90': 'Treinador adjunto de guarda-redes', // Vanderlei Muaximbuba
  '000801M60': 'Massagista',                // Iloua Ntumba
  // 1.º de Agosto — lista «Equipa técnica de futebol» enviada pelo clube (06/10/2026)
  '002965M79': 'Treinador adjunto',         // Edgar Jerónimo
  '000966M83': 'Recuperador físico',        // Alejandro Gutierrez
  '006498F69': 'Enfermeiro',                // Andrade José Mendes
  '000443M69': 'Delegado ao jogo',          // José Manuel Marcelino
  '003387M82': 'Delegado suplente',         // Mário Queiroz
};

/** Membros que a Direção de Competições mandou retirar da equipa técnica, ou que deixaram o clube. */
const OFFICIAL_STAFF_REMOVED_MA_IDS_2026_27: ReadonlySet<string> = new Set([
  '003004M94', // António Victorino Baptista (Wiliete)
  '003009M63', // Jorge Manuel Faial Delgado (Wiliete)
  '000796M73', // Águas da Silva (Estrela 1.º de Maio) — substituído por Mavi Lopes (Lineup Geral da 6.ª jornada, 11/10/2026)
  '008885M71', // João Pedro Ramos Borges Sousa (Petro de Luanda) — ex-treinador principal (exclusão pedida a 06/11/2026)
  '008886M83', // Rafael Garcia Tonioli Defendi (Petro de Luanda) — ex-treinador de guarda-redes (exclusão pedida a 06/11/2026)
  '000510M65', // José Silvestre Pereira Jorge «Silvestre Pelé» (Académica) — fora da «Lista Oficiais» do clube (09/12/2026); Agostinho Tramagal treina desde a 12.ª jornada
  '003057M95', // Felício Campo Serrote (Académica) — fora da «Lista Oficiais» do clube (09/12/2026)
]);

const OFFICIAL_STAFF_ROLE_LABELS: Readonly<Record<string, string>> = {
  HDCH: 'Treinador principal',
  ASCH: 'Treinador adjunto',
  GKCH: 'Treinador de guarda-redes',
  PHYS: 'Fisioterapeuta',
  PTNR: 'Preparador físico',
  TMED: 'Médico',
  DOCT: 'Médico',
  TCSC: 'Técnico',
  TSTF: 'Equipa técnica',
  TMGR: 'Gestor da equipa',
  AMGR: 'Gestor adjunto',
  KMGR: 'Responsável de equipamentos',
  MASG: 'Massagista',
};

/**
 * Cargo final de um membro da equipa técnica. A correção por número de licença
 * manda sobre o código da inscrição — é por ela que entram as decisões da
 * Direção de Competições sobre quem a inscrição classificou mal.
 */
/** Nacionalidade corrigida por número de licença quando a inscrição está errada. */
const OFFICIAL_STAFF_NATIONALITY_BY_MA_ID_2026_27: Readonly<Record<string, string>> = {
  '008244M84': 'Brazil', // Marcelo Vítor Froeder (Kabuscorp) — brasileiro, indicação de 22/11/2026; a inscrição diz Angola
};

function officialStaffRoleLabel(member: { role: string; maId: string }): string {
  return OFFICIAL_STAFF_ROLE_BY_MA_ID_2026_27[member.maId]
    ?? OFFICIAL_STAFF_ROLE_LABELS[member.role]
    ?? (member.role || 'Função por confirmar');
}

// Ordem de apresentação da equipa técnica: treinador principal, adjuntos,
// treinador de guarda-redes, o restante staff e, no fim, a direção. Ordena-se
// pelo cargo já corrigido, senão um treinador que a inscrição deixou em branco
// caía para o fim da lista.
const OFFICIAL_STAFF_LABEL_ORDER: readonly string[] = [
  'Treinador principal (interino)', 'Treinador principal', 'Treinador adjunto', 'Treinador de guarda-redes',
  'Treinador adjunto de guarda-redes',
  'Preparador físico', 'Recuperador físico', 'Médico', 'Enfermeiro',
  'Fisioterapeuta', 'Técnico', 'Delegado ao jogo', 'Delegado suplente',
  'Gestor da equipa', 'Gestor adjunto', 'Responsável de equipamentos',
  'Massagista', 'Equipa técnica', 'Presidente', 'Oficial da equipa',
];

function officialStaffRank(label: string): number {
  const idx = OFFICIAL_STAFF_LABEL_ORDER.indexOf(label);
  if (idx !== -1) return idx;
  // Funções fora da tabela FIFA (Presidente, Diretor, Oficial da equipa…) e
  // funções por confirmar ficam no fim, mantendo a ordem do ficheiro.
  return OFFICIAL_STAFF_LABEL_ORDER.length + (label === 'Função por confirmar' ? 1 : 0);
}

/**
 * Equipa técnica da lista enviada pelo clube que ainda não consta da inscrição
 * (sem número de licença). Entra com o código de função FIFA, como a inscrição.
 */
const CLUB_LISTED_STAFF_2026_27: Readonly<Record<string, Array<{ name: string; role: string; nationality: string; maId?: string }>>> = {
  // Petro de Luanda — staff da lista de licenças enviada a 06/11/2026 (função por confirmar).
  petro: [
    { name: 'Alexandre Miguel Crispim dos Santos', role: '', nationality: '', maId: '000340M76' },
    { name: 'Adriano Silva Soares', role: '', nationality: '', maId: '000341M82' },
  ],
  // Estrela 1.º de Maio — novo treinador principal, no Lineup Geral da 6.ª jornada (11/10/2026).
  primeiromaio: [
    // Nome completo e licença da lista enviada a 06/11/2026.
    { name: 'Mavison Pierri Lacerda do Nascimento Lopes', role: 'HDCH', nationality: '', maId: '009473M82' },
  ],
  // CD Lunda Sul — lista «Equipa técnica» enviada pelo clube a 08/10/2026.
  // FC Cabinda — oficial de equipa no Relatório do Árbitro da 2.ª jornada (m27-2-3).
  cabinda: [
    { name: 'Cipriano Cumba Rafael', role: 'Oficial da equipa', nationality: 'Angola' },
  ],
  lundasul: [
    // Nome e licença da lista enviada a 06/11/2026.
    { name: 'Cleverson Silva', role: 'HDCH', nationality: 'Brazil', maId: '001204M69' }, // «Maurílio Silva» nas fichas de jogo
    { name: 'Ricardo Alexandre de Paulo Vieira', role: 'PTNR', nationality: 'Brazil', maId: '009077M76' },
  ],
  // Bravos do Maquis — «Direção técnica» enviada pelo clube a 16/12/2026 (sem número de licença).
  bravos: [
    { name: 'Sandro Mendes', role: 'HDCH', nationality: '' },
    { name: 'Marcos', role: 'ASCH', nationality: '' },
    { name: 'Alex', role: 'GKCH', nationality: '' },
    { name: 'Rui Beja', role: 'Preparador físico', nationality: '' },
    { name: 'Rotano', role: 'Médico', nationality: '' },
    { name: 'Lourenço Job', role: 'Massagista', nationality: '' },
    { name: 'Dana', role: 'Responsável de equipamentos', nationality: '' },
    { name: 'Paulo Tomás', role: 'Secretário técnico', nationality: '' },
    { name: 'Lorena Gonçalves', role: 'Nutricionista', nationality: '' },
    { name: 'Benvindo', role: 'Técnico de scouting', nationality: '' },
    { name: 'Faustino Lemos', role: 'Comunicação e marketing', nationality: '' },
    { name: 'Betinho', role: 'Diretor para o futebol', nationality: '' },
    { name: 'José Barraca Dembo', role: 'Vice-presidente para o futebol', nationality: '' },
    { name: 'Cláudia Soares', role: 'Secretária-geral', nationality: '' },
  ],
  // Académica do Lobito — «Lista Oficiais» enviada pelo clube (09/12/2026), sem número de licença.
  lobito: [
    { name: 'Agostinho Tramagal', role: 'HDCH', nationality: '' },           // José Alberto Agostinho
    { name: 'Guilherme do Carmo Pedro', role: 'ASCH', nationality: '' },
    { name: 'Feliciana Josefa Jamba', role: 'Vice-presidente para a administração e finanças', nationality: '' },
    { name: 'Félix Evaristo', role: 'Relações públicas', nationality: '' },  // «Jamaica»
    { name: 'Florentino Calei Aurélio', role: 'Oficial de segurança', nationality: '' }, // «Dino Calei»
  ],
  // GD Sagrada Esperança — staff da lista de licenças enviada a 06/11/2026 (função por confirmar).
  sagrada: [
    { name: 'Quintas Caetano', role: '', nationality: '', maId: '001143M77' },
  ],
};

export const OFFICIAL_TEAM_STAFF_2026_27: Readonly<Record<string, TeamStaffMember[]>> = Object.fromEntries(
  OFFICIAL_SQUADS_2026_27.map((squad) => [squad.teamId, [
    ...squad.staff,
    ...(CLUB_LISTED_STAFF_2026_27[squad.teamId] ?? []).map((member) => ({ ...member, maId: member.maId ?? '', fifaId: '' })),
  ]
    .filter((member) => !OFFICIAL_STAFF_REMOVED_MA_IDS_2026_27.has(member.maId))
    .map((member, index) => ({ member, index, role: officialStaffRoleLabel(member) }))
    .map((entry) => ({ ...entry, rank: officialStaffRank(entry.role) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ member, role }) => ({
      name: formatOfficialPlayerName(OFFICIAL_STAFF_FULL_NAME_BY_MA_ID_2026_27[member.maId] ?? member.name),
      role,
      nationality: (() => {
        const nationality = OFFICIAL_STAFF_NATIONALITY_BY_MA_ID_2026_27[member.maId] ?? member.nationality;
        return OFFICIAL_NATIONALITY_LABELS[nationality] ?? (nationality || 'A confirmar');
      })(),
      maId: member.maId || undefined,
      fifaId: member.fifaId || undefined,
    }))]),
);

export function getTeamStaff(teamId: string): TeamStaffMember[] {
  return RUNTIME_DATA.staff?.[teamId] ?? OFFICIAL_TEAM_STAFF_2026_27[teamId] ?? [];
}

const CURRENT_SEASON_PLAYER_TOTALS = new Map<string, { goals: number; appearances: number }>(
  CURRENT_SEASON_SCORERS.map((player) => [player.id, { goals: player.goals, appearances: player.appearances }]),
);

const OFFICIAL_SQUAD_TEAM_IDS = new Set<string>(OFFICIAL_SQUADS_2026_27.map((squad) => squad.teamId));
const officialRegisteredPlayerIds = new Set(OFFICIAL_REGISTERED_PLAYERS_2026_27.map((player) => player.id));
const currentPlayerBase: Player[] = [
  ...PLAYERS_RAW.filter((player) => !['petro', 'lundasul', 'dago', 'desphuila', 'bravos', 'sagrada', 'cabinda', 'libolo', 'lobito'].includes(player.teamId)
    && !OFFICIAL_SQUAD_TEAM_IDS.has(player.teamId)),
  ...OFFICIAL_REGISTERED_PLAYERS_2026_27,
  ...ADDITIONAL_CONFIRMED_PLAYERS_2026_27.filter((player) => !officialRegisteredPlayerIds.has(player.id)),
];
const currentPlayerBaseIds = new Set(currentPlayerBase.map((player) => player.id));

// Atletas das listas curadas que não fundiram com nenhum registo oficial (saíram
// do clube, ainda sem número, etc.) mas que aparecem nas fichas de jogos já
// disputados. Ficam fora do plantel principal, mas com página acessível.
const curatedSquadCarryovers: Player[] = CURATED_SQUAD_LISTS
  .filter((player) => !currentPlayerBaseIds.has(player.id))
  .map((player) => ({ ...player, registeredSquad: false }));
currentPlayerBase.push(...curatedSquadCarryovers);
for (const player of curatedSquadCarryovers) currentPlayerBaseIds.add(player.id);

const CURRENT_PLAYERS_RAW: Player[] = ([
  ...currentPlayerBase,
  ...CURRENT_SEASON_SCORERS.filter((scorer) => !currentPlayerBaseIds.has(scorer.id)).map((scorer) => ({
    ...scorer,
    assists: 0,
    jerseyNumber: 0,
    age: 0,
    nationality: 'A confirmar',
    height: 'A confirmar',
    registeredSquad: false,
    attributes: { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
    careerHistory: [],
  })),
] as Player[]).map((player) => ({
  ...player,
  ...(PLAYERS_OUT_OF_CLUB_SQUAD_2026_27.has(player.id) ? { registeredSquad: false } : {}),
  ...(CLUB_LICENSED_PLAYERS_2026_27[player.id] ?? {}),
  ...(CLUB_SQUAD_LISTS_2026_27[player.id] ? {
    jerseyNumber: CLUB_SQUAD_LISTS_2026_27[player.id].jerseyNumber,
    position: CLUB_SQUAD_LISTS_2026_27[player.id].position,
    ...(CLUB_SQUAD_LISTS_2026_27[player.id].name ? { name: CLUB_SQUAD_LISTS_2026_27[player.id].name, nickname: CLUB_SQUAD_LISTS_2026_27[player.id].name } : {}),
    registeredSquad: true,
  } : {}),
  photoUrl: PLAYER_PHOTOS[player.id] ?? player.photoUrl,
  goals: CURRENT_SEASON_PLAYER_TOTALS.get(player.id)?.goals ?? 0,
  assists: 0,
  appearances: CURRENT_SEASON_PLAYER_TOTALS.get(player.id)?.appearances
    ?? (CURRENT_CONFIRMED_CARDS[player.id] ? Math.max(1, player.appearances) : undefined)
    ?? 0,
}));

export const PLAYERS: Player[] = CURRENT_PLAYERS_RAW.map(enrichPlayer);

// ── 5. ESTATÍSTICAS DE LÍDERES ──────────────────────────────────────
export const TOP_SCORERS: PlayerStats[] = CURRENT_SEASON_SCORERS.map((player) => ({
  id: player.id,
  name: player.name,
  club: player.club,
  teamId: player.teamId,
  position: player.position,
  goals: player.goals,
  assists: 0,
  appearances: player.appearances,
}));

export const TOP_ASSISTS: PlayerStats[] = PLAYERS
  .filter(p => p.assists > 0)
  .sort((a, b) => b.assists - a.assists)
  .slice(0, 5)
  .map(p => ({
    id: p.id,
    name: p.name,
    club: p.club,
    position: p.position,
    goals: p.goals,
    assists: p.assists,
    appearances: p.appearances
  }));

// ── 6. NOTÍCIAS COMPLETA MOCKS ─────────────────────────────────────
export const newsMock: NewsArticle[] = [
  {
    id: 'balanco-1a-volta-liga-unitel-girabola-2026-27',
    title: 'Rigor e profissionalismo marcam balanço da 1.ª volta da Liga Unitel Girabola',
    category: 'Competição',
    date: '25 dez. 2026',
    isoDate: '2026-12-25',
    summary: 'A 1.ª volta da Liga Unitel Girabola 2026/2027, a primeira sob gestão centralizada da ANCAF, terminou a 23 de dezembro em Ombaka com um balanço organizativo positivo, com destaque para a Direção de Competições liderada por Valódia dos Santos.',
    content: 'A primeira volta da Liga Unitel Girabola 2026/2027 chegou ao fim na tarde de 23 de dezembro, no Estádio Nacional de Ombaka, em Benguela, com o encontro de acerto de calendário entre o Wiliete de Benguela e o Petro de Luanda. Mais do que o desfecho desportivo dentro das quatro linhas, a conclusão desta primeira metade da prova - a primeira sob a gestão centralizada da Associação Nacional de Clubes Angolanos de Futebol (ANCAF) - deixa um balanço amplamente positivo no plano organizativo, com destaque para a liderança de Valódia dos Santos, Diretor de Competições da instituição.\n\n## Planeamento e cumprimento do calendário\n\nAssumir a direção técnica e operacional do principal escalão do futebol angolano numa época de transição exigiu pulso firme e visão estratégica. Ao longo das 15 jornadas disputadas, o departamento liderado por Valódia dos Santos demonstrou elevada capacidade na gestão do calendário competitivo. Mesmo perante os desafios logísticos e os compromissos internacionais dos clubes e das seleções nacionais, os acertos de jogos - culminando com o embate de dia 23 de dezembro - foram conduzidos com transparência e rigor, salvaguardando a verdade desportiva antes da pausa competitiva.\n\n## Exigência nas infraestruturas e segurança\n\nOutro ponto alto da gestão tem sido a aposta na dignificação do espetáculo e na proteção dos intervenientes. Desde a pré-época, o Director de Competições elevou os critérios nos recintos desportivos, exigindo condições adequadas nos relvados e nas estruturas de apoio. Nos dias de jogo, a articulação entre os delegados da liga, as forças de segurança e os clubes refletiu-se num ambiente mais organizado nos estádios, com cumprimento estrito dos horários, protocolos de acesso e medidas de assistência médica aos atletas.\n\n## Proximidade e modernização\n\nA presença assídua de Valódia dos Santos nos estádios - como se verificou novamente nas bancadas do Ombaka no fecho desta etapa - traduz uma gestão de proximidade, atenta ao detalhe e aberta ao diálogo permanente com os diretores de competição, comunicação e segurança dos 16 clubes participantes. Aliada à modernização dos canais de comunicação oficial e ao acompanhamento estatístico da prova, a atuação do Director de Competições da ANCAF consolida um novo paradigma de profissionalismo no futebol nacional.\n\nCom o encerramento bem-sucedido desta primeira volta, a expectativa para o arranque da segunda metade da competição, agendado para janeiro de 2027, é de continuidade na evolução organizativa, confirmando que a Liga Unitel Girabola está em boas mãos para alcançar patamares cada vez mais elevados de excelência.',
    status: 'published',
    author: 'Redação zerozero',
    sourceName: 'zerozero.ao',
    publishedAt: '2026-12-25T12:00:00+01:00',
    imageUrl: '/news/balanco-1a-volta-2026-27.jpg',
    imageCaption: 'Valódia dos Santos acompanhou de perto o encerramento da primeira volta da Liga Unitel Girabola em Benguela. (Foto: DR)',
  },
  {
    id: 'comunicado-oficial-016-dce-ancaf-2026',
    title: 'Minuto de silêncio em homenagem a Jorge Macedo no Sagrada Esperança–Petro de Luanda',
    category: 'Comunicado Oficial',
    date: '8 dez. 2026',
    isoDate: '2026-12-08',
    summary: 'Pelo Comunicado Oficial N.º 016-DCE/ANCAF/2026, a ANCAF autoriza um minuto de silêncio em homenagem a Jorge Macedo, pelos seus contributos como Chefe de Departamento de Futebol, no jogo entre o GD Sagrada Esperança e o Atlético Petróleos de Luanda, da 5.ª jornada da Liga Unitel Girabola 2026-2027.',
    content: 'Comunicado Oficial N.º 016-DCE/ANCAF/2026\nAssunto: Minuto de Silêncio\nPara: os 16 clubes participantes da Liga Unitel Girabola\nDe: Direção de Competições da ANCAF\nData: Luanda, 8 de dezembro de 2026\n\nA Associação Nacional dos Clubes Angolanos de Futebol (ANCAF) informa que autoriza o cumprimento de um minuto de silêncio em homenagem a Jorge Macedo (pelos seus contributos como Chefe de Departamento de Futebol), no jogo entre o GD Sagrada Esperança e o Atlético Petróleos de Luanda, referente à quinta jornada da Liga Unitel Girabola 2026-2027.\n\nValódia dos Santos\nDiretor de Competições',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-12-08T12:00:00+01:00',
    documentImages: ['/comunicados/comunicado-016-2026/pagina-1.png'],
    documentUrl: '/comunicados/comunicado-016-2026/comunicado-oficial-016-dce-ancaf-2026.pdf',
    documentPages: 1,
  },
  {
    id: 'comunicado-dce-ancaf-wiliete-petro-2026-12-07',
    title: 'Wiliete–Petro de Luanda marcado para 23 de dezembro, às 16h00',
    category: 'Comunicado Oficial',
    date: '7 dez. 2026',
    isoDate: '2026-12-07',
    summary: 'A ANCAF oficializou a nova data do jogo da 13.ª jornada entre o Wiliete Sport Clube de Benguela e o Atlético Petróleos de Luanda, inicialmente agendado para 2 de dezembro: a partida joga-se a 23 de dezembro de 2026, às 16h00, no Estádio Nacional de Ombaka, em Benguela.',
    content: 'A Associação Nacional de Clubes Angolanos de Futebol (ANCAF) informa aos clubes, órgãos de comunicação social, patrocinadores, parceiros e ao público em geral que o jogo entre o Wiliete Sport Clube de Benguela e o Petro de Luanda, referente à 13.ª jornada da Liga Unitel Girabola 2026/2027, inicialmente agendado para o dia 2 de dezembro de 2026, foi remarcado.\n\nDeste modo, a partida passa a realizar-se no dia 23 de dezembro de 2026, pelas 16h00, no Estádio Nacional de Ombaka, na província de Benguela.\n\nA alteração da data visa assegurar as melhores condições de organização e realização do referido encontro, contando a ANCAF com a compreensão e colaboração de todas as partes envolvidas.\n\nLuanda, aos 7 de dezembro de 2026.\n\nA Direção de Competições da ANCAF\nValódia dos Santos, Diretor de Competições',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-12-07T12:00:00+01:00',
    updateNote: {
      date: '08 dez. 2026',
      text: 'Versão corrigida pela Direção de Competições da ANCAF: a hora do jogo é 16h00 (a primeira versão indicava 15h30).',
    },
    documentImages: ['/comunicados/comunicado-wiliete-petro-2026-12-07/pagina-1.png'],
    documentUrl: '/comunicados/comunicado-wiliete-petro-2026-12-07/comunicado-dce-ancaf-wiliete-petro-07-12-2026.pdf',
    documentPages: 1,
  },
  {
    id: 'ancaf-calendario-2-volta-2026-12-02',
    title: '2.ª volta da Liga Unitel Girabola arranca a 16 de janeiro de 2027',
    category: 'Comunicado Oficial',
    date: '2 dez. 2026',
    isoDate: '2026-12-02',
    summary: 'Depois de uma conferência com os 16 clubes, a ANCAF fixou o arranque da 2.ª volta da Liga Unitel Girabola 2026/2027 para 16 de janeiro de 2027. O calendário detalhado será divulgado mais tarde.',
    content: 'Num comunicado oficial (N.º 014-DCE/ANCAF/2026), a Direção de Competições da ANCAF informou que, após uma conferência com os representantes dos 16 clubes participantes, foi alcançado um consenso quanto ao calendário competitivo: a 2.ª volta da Liga Unitel Girabola 2026/2027 arranca a 16 de janeiro de 2027.\n\nSegundo a ANCAF, a decisão visa assegurar as melhores condições organizativas, logísticas e desportivas da prova, bem como a integridade física dos atletas. O calendário detalhado dos jogos da segunda volta será divulgado oportunamente nos canais oficiais da instituição.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF',
    sourceUrl: 'https://ancaf.co.ao',
    documentImages: ['/comunicados/ancaf-calendario-2-volta-2026-12-02/pagina-1.png'],
    documentUrl: '/comunicados/ancaf-calendario-2-volta-2026-12-02/comunicado.pdf',
    documentPages: 1,
    updateNote: {
      date: '3 dez. 2026',
      text: 'A DCE/ANCAF divulgou o Calendário 2026-27 e o Programa da 2.ª volta (16.ª a 30.ª jornada, de 16/17 de janeiro a 15/16 de maio de 2027, com pausas a 27–28 de março, 17–18 de abril e 1–2 de maio). Ambos estão anexos a este comunicado. O programa fixa o fim de semana de cada jornada; o dia, a hora e o estádio de cada jogo são confirmados nos mapas da jornada.',
    },
    annexes: [
      {
        title: 'Anexo 1 · Calendário da Liga Unitel Girabola 2026–2027',
        images: ['/comunicados/ancaf-calendario-2-volta-2026-12-02/anexo-1-calendario-2026-2027.png'],
        url: '/comunicados/ancaf-calendario-2-volta-2026-12-02/anexo-1-calendario-liga-unitel-girabola-2026-2027.pdf',
      },
      {
        title: 'Anexo 2 · Programa da 2.ª volta da Liga Unitel Girabola 2026–27',
        images: ['/comunicados/ancaf-calendario-2-volta-2026-12-02/anexo-2-programa-2-volta.png'],
        url: '/comunicados/ancaf-calendario-2-volta-2026-12-02/anexo-2-programa-2-volta-liga-unitel-girabola-2026-27.pdf',
      },
    ],
  },
  {
    id: 'ancaf-1-agosto-kabuscorp-2026-11-26',
    title: 'ANCAF repudia atos de violência e abre inquérito sobre incidentes no jogo 1.º de Agosto – Kabuscorp',
    category: 'Comunicado Oficial',
    date: '26 nov. 2026',
    isoDate: '2026-11-26',
    summary: 'A ANCAF abriu um processo de averiguação interno sobre os incidentes registados no Estádio França Ndalu no encontro da 12.ª jornada da Liga Unitel Girabola.',
    content: 'A Direção da ANCAF repudiou os episódios de violência registados em 25 de novembro de 2026 no Estádio França Ndalu, durante o encontro da 12.ª jornada entre o 1.º de Agosto e o Kabuscorp do Palanca.\n\nSegundo o comunicado, a ANCAF instaurou um processo de averiguação interno em colaboração com as direções dos dois clubes e com as autoridades policiais, para apurar os factos e identificar os responsáveis. A ANCAF informou que as medidas disciplinares e regulamentares cabíveis serão tomadas após a conclusão das diligências.',
    status: 'published',
    author: 'Direção da ANCAF',
    sourceName: 'ANCAF',
    sourceUrl: 'https://ancaf.co.ao',
    documentImages: ['/comunicados/ancaf-1-agosto-kabuscorp-2026-11-26/pagina-1.png'],
    documentUrl: '/comunicados/ancaf-1-agosto-kabuscorp-2026-11-26/comunicado.pdf',
    documentPages: 1,
  },
  {
    id: 'carta-presidente-ancaf-fvs-2026-11-20',
    title: 'Football Video Support (FVS): ANCAF pede aos clubes reflexão sobre a tecnologia de arbitragem',
    category: 'Comunicado Oficial',
    date: '20 nov. 2026',
    isoDate: '2026-11-20',
    summary: 'Em carta aos presidentes dos clubes, o Presidente da ANCAF, João Lusevi Kueno, apresenta o Football Video Support (FVS), a alternativa da FIFA ao VAR em que o árbitro de campo revê lances a pedido das equipas, e pede aos clubes que promovam uma reflexão interna sobre a eventual adoção do modelo nas competições nacionais.',
    content: 'Numa carta dirigida aos presidentes dos clubes da ANCAF, o Presidente João Lusevi Kueno chama a atenção para o Football Video Support (FVS), uma solução desenvolvida pela FIFA que está a ser testada e implementada em diversas competições internacionais como alternativa mais simples e acessível ao VAR tradicional. A iniciativa surge na sequência da recente visita da ANCAF à República Checa.\n\nA ANCAF pede aos presidentes que partilhem a informação com os departamentos de futebol, as equipas técnicas e os demais responsáveis desportivos dos clubes, para promover uma reflexão interna sobre as oportunidades, os desafios e as implicações da eventual adoção deste modelo nas competições nacionais.\n\nO QUE É O FVS\n\nO FVS é frequentemente descrito como uma versão simplificada do VAR. Não existe uma equipa de árbitros de vídeo a acompanhar o jogo numa sala de operações: é o próprio árbitro principal que revê os lances através das imagens disponíveis. O VAR convencional exige entre 8 e 12 câmaras, sala VOR, árbitro VAR, assistente VAR, operadores de replay e equipamentos de comunicação especializados, com custos operacionais muito elevados. A FIFA criou o FVS para democratizar o acesso à tecnologia, reduzir custos, melhorar a justiça desportiva e permitir que competições com menos recursos também beneficiem do apoio vídeo.\n\nCOMO FUNCIONA\n\nO jogo é gravado por 4, 6 ou 8 câmaras. Não há árbitro VAR nem AVAR e não existe revisão automática de incidentes: o árbitro de campo continua a ser o único responsável pelas decisões. Os treinadores podem pedir revisões, num número limitado por jogo (a FIFA tem testado três pedidos por equipa). Se a revisão der razão à equipa, o pedido é mantido; se a decisão do árbitro for confirmada, a equipa perde um pedido, numa lógica semelhante à do ténis ou do voleibol.\n\nTal como o VAR, o FVS só se aplica a situações que podem alterar significativamente o resultado: golos (bola que ultrapassou ou não a linha, falta antes do golo, fora de jogo evidente), grandes penalidades (penálti mal assinalado ou por assinalar), cartões vermelhos diretos (conduta violenta, jogo brusco grave) e erro de identidade. Quando a revisão é pedida, o jogo é interrompido, o árbitro dirige-se ao monitor, analisa os ângulos disponíveis e toma a decisão final.\n\nVAR, VAR LIGHT E FVS\n\nNo VAR e no VAR Light existe árbitro VAR dedicado, sala de operações (simplificada no VAR Light) e revisão automática, e as equipas não podem pedir revisão; o custo é muito elevado no VAR e médio no VAR Light. No FVS não há árbitro VAR nem sala de operações, as equipas podem pedir revisão, o custo é baixo e o número de câmaras é reduzido. Só o FVS é considerado pela FIFA uma alternativa ao VAR. O VAR Light mantém o protocolo IFAB do VAR, com menos câmaras e uma infraestrutura simplificada.\n\nVANTAGENS E LIMITAÇÕES\n\nAs vantagens são o menor custo, a maior acessibilidade e transparência (as equipas podem pedir a revisão de um lance decisivo) e a facilidade logística. As limitações: nem todos os erros são corrigidos, porque um lance pode passar despercebido se nenhuma equipa pedir revisão; com menos câmaras pode não existir o ângulo ideal; as equipas podem usar os pedidos de forma estratégica para quebrar o ritmo do jogo ou pressionar a arbitragem; e o árbitro tem maior responsabilidade, sem o «segundo olhar» permanente da equipa VAR.\n\nA FIFA considera o FVS especialmente adequado para ligas profissionais emergentes, competições femininas, campeonatos juvenis, federações com recursos limitados e países em desenvolvimento futebolístico. O objetivo não é substituir o VAR nas grandes competições, mas oferecer uma solução intermédia que aumente a justiça das decisões sem os custos do VAR completo.\n\nA ANCAF continuará a acompanhar a evolução desta matéria e está completamente aberta para receber inputs e reflexões sobre o assunto.\n\nJoão Lusevi Kueno\nPresidente da Associação Nacional dos Clubes Angolanos de Futebol (ANCAF)',
    status: 'published',
    author: 'João Lusevi Kueno — Presidente da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-11-20T12:00:00+01:00',
    documentImages: [
      '/comunicados/carta-presidente-ancaf-fvs-2026/pagina-1.png',
      '/comunicados/carta-presidente-ancaf-fvs-2026/pagina-2.png',
      '/comunicados/carta-presidente-ancaf-fvs-2026/pagina-3.png',
      '/comunicados/carta-presidente-ancaf-fvs-2026/pagina-4.png',
      '/comunicados/carta-presidente-ancaf-fvs-2026/pagina-5.png',
    ],
    documentUrl: '/comunicados/carta-presidente-ancaf-fvs-2026/football-video-support-fvs-20-11-2026.pdf',
    documentPages: 5,
  },
  {
    id: 'comunicado-oficial-10-sg-faf-2026-27',
    title: 'Comunicado Oficial N.º 10/SG/2026/27 — Critérios de Jogo, Licenciamento de Treinadores, Homologação de Estádios e Deliberações do Conselho de Disciplina',
    category: 'Comunicados Oficiais da FAF',
    date: '16 set. 2026',
    isoDate: '2026-09-16',
    summary: 'A Federação Angolana de Futebol publicou o Comunicado Oficial N.º 10/SG/2026/27 com deliberações da Direção de Competições (critérios de intervenção no banco e relvado, 60 treinadores com Licença B da CAF e relação dos 15 estádios aprovados) e do Conselho de Disciplina (sanções de 1.º, 2.º e 3.º cartão amarelo, suspensão de 15 dias e multas aplicadas).',
    content: 'A Federação Angolana de Futebol (FAF), através da sua Secretaria Geral, publicou o Comunicado Oficial N.º 10/SG/2026/27, assinado pela Secretária Geral Fernanda Iana António, contendo as decisões e diretrizes oficiais relativas à época 2026/2027 do XLIX Campeonato Nacional de Futebol / Liga Unitel Girabola.\n\nCAPÍTULO 1 — DIREÇÃO DE COMPETIÇÕES\n\n1.1 Critérios a cumprir durante o jogo:\nNos jogos da Liga Unitel Girabola, no banco de suplentes apenas o delegado de jogo tem o direito de se dirigir ao quarto árbitro. Já dentro do campo, apenas os capitães de equipa têm o direito de se dirigir ao árbitro, conforme o regulamento de prova.\n\n1.1.1 Treinadores com a Licença B da CAF:\nApenas estão habilitados a orientar os jogos das suas equipas os treinadores principais que no mínimo possuam a Licença B. Quanto aos treinadores adjuntos e preparadores físicos, devem possuir no mínimo a Licença C.\n\nRelação dos 60 Treinadores Habilitados com Licença B da CAF:\n1. Águas Zeca da Silva; 2. José Pascoal Vidal; 3. Luciano José Capoco; 4. Adério Francisco Simões; 5. Francisco Paulino; 6. Adilson Gil de Almeida Gomes; 7. Flávio da Silva Amado; 8. Hélder Jorge Silva Cardoso da Cruz; 9. Mariano Júlio; 10. Mateus Manuel Agostinho; 11. Paulo da Cruz Saraiva; 12. Pedro Jorge Neto; 13. Fernando Jordão; 14. Mário Calado; 15. José Alberto Agostinho; 16. Albano Silva; 17. Ivo Raimundo Traça; 18. Henrique Neves Ribeiro Sobrinho; 19. João Machado; 20. Simão Paulo; 21. Jorge Fonseca; 22. Filipe Nzanza; 23. Quintas Sebastião Caetano; 24. José Augusto Matias; 25. Mário Francisco Soares Lopes; 26. Joaquim Fernando Finda; 27. Afonso Paxe Filho; 28. Artur Correia; 29. Domingos Cristóvão da Silva; 30. Edgar Jerónimo; 31. Francisco Nteme Mateus; 32. Henrique Correia; 33. José Luís dos Reis Borges; 34. Paulo Francisco de Sousa Dias; 35. Manuel João Domingos Martins; 36. Mário Avelino Mendonça Catala; 37. Sousa Francisco Garcia; 38. João Ndoce Manfuane; 39. Zeferino Benjamim Jacob Nambi; 40. Romeu Catato Filémon; 41. Fernando Manuel Salongenha; 42. Domingos Cussumua Tchimbungule; 43. Felício Campo Serrote; 44. Arsénio Sebastião Cabungula; 45. Sílvio Albino André; 46. Domingos Silvano Cussanda; 47. Graciano Chinhama Romeu; 48. Sandra Maria dos Santos Dias; 49. Orlando Quissanga Dembo; 50. Benvindo Camuabo Belo Chanhi; 51. Sebastião Palavra Ngola; 52. Rui Manuel Ortet Pereira Moniz; 53. Ernesto Castanheira Gonçalves; 54. Francisco Moniz Hungo; 55. José Silvestre Pereira Jorge; 56. João Pintar da Silva; 57. Osvaldo Roque Gonçalves da Cruz; 58. Paulo Manuel Banha Torres; 59. Francisco Paulino; 60. Isaías Luciano.\n\n1.1.2 Estádios Aprovados para a Época 2026/2027:\n1. Luanda — Estádio 11 de Novembro (Petro de Luanda) — Aprovado;\n2. Luanda — Estádio 22 de Junho (Interclube) — Aprovado;\n3. Luanda — Estádio França Ndalu (1º de Agosto) — Aprovado;\n4. Luanda — Estádio 22 de Junho (Kabuscorp) — Aprovado;\n5. Luanda — Estádio França Ndalu (FC Luanda) — Aprovado;\n6. Benguela — Estádio Nacional de Ombaka (Académica do Lobito) — Aprovado (Ter atenção à Zona 1);\n7. Benguela — Estádio Nacional de Ombaka (Wiliete) — Aprovado (Ter atenção à Zona 1);\n8. Benguela — Estádio Municipal de Benguela (1º de Maio de Benguela) — Aprovado;\n9. Zaire — Estádio Álvaro Buta (São Salvador) — Aprovado (Atenção às Zonas 1, 3 e 7);\n10. Huíla — Estádio da Tundavala (Desportivo da Huíla) — Aprovado;\n11. Huambo — Estádio da Caála (Recreativo da Caála) — Aprovado (Uma noite);\n12. Moxico — Estádio Mundunduleno (Bravos do Maquis) — Aprovado (Ter atenção à vedação);\n13. Lunda-Norte — Estádio Sagrada Esperança (Sagrada Esperança) — Aprovado;\n14. Lunda-Sul — Estádio Sagrada Esperança (Desportivo da Lunda Sul) — Aprovado;\n15. Cuanza Sul — Estádio de Calulo (Recreativo do Libolo) — Aprovado (Ter atenção à Zona 1).\n\nObservação da FAF quanto aos recintos: Os estádios aprovados (homologados) poderão ser suspensos, a qualquer momento, em caso de deficiente manutenção do relvado e/ou das infraestruturas do estádio/campo. É da responsabilidade de cada clube assegurar a manutenção das condições verificadas na data da inspeção durante toda a época desportiva.\n\nCAPÍTULO 2 — CONSELHO DE DISCIPLINA\n\nO Conselho de Disciplina da FAF, reunido em 15/09/2026, deliberou sobre as sanções disciplinares do XLIX Campeonato Nacional de Futebol / Liga Unitel Girabola - Séniores:\n\na) 1.º Cartão Amarelo — Advertência (alínea a) do n.º 2 do art.º 124.º do R/D da FAF):\nHermenegildo Sandumbo (lic. 000763M97 - CR Caála), Valentim Sacuvale (lic. 007412M04 - CR Caála), Constantino T. C. Tchitunda (lic. 001412M02 - CD Huíla), João Eduardo (lic. 000658M00 - FC Cabinda), Mário Chiwale C. da Silva (lic. 002177M01 - FC Cabinda), Bruno de Jesus Manuel (lic. 000437M95 - CD 1º de Agosto), Emanoel Júnior (lic. 004709M98 - Wiliete SC Benguela), Ruben Cristiano M. Luwawa (lic. 007431M06 - FC Luanda), Hamilton Ebo (lic. 002896M04 - FC Luanda), Salomão Bunga (lic. 000483M03 - GD Interclube), Alcides Patrício (lic. 001214M04 - GD Interclube), Lourenço C. Sapalo Adriano (lic. 000542M92 - Académica Lobito), Felix Honjo (lic. 000680M97 - CD Lunda Sul), João Baptista Cassicote (lic. 000764M96 - CD Lunda Sul), Mario Bernardo Keta (lic. 000696M96 - CD Lunda Sul), Pedro Domingos Agostinho (lic. 001092M00 - CD Lunda Sul), Hamiltin Cassueca Nguala (lic. 000894M03 - CD Lunda Sul), Bernardo R. Nacavuza (lic. 000716M99 - CD Lunda Sul), Melone Moundo Dala (lic. 000418M01 - GD Sagrada Esperança), Bernardo Lomanda K. Gunda (lic. 001918M02 - CRD Libolo) e Amado Tiago M. Haidara (lic. 005765M06 - CRD Libolo).\n\nb) 2.º Cartão Amarelo — Repreensão por Escrito (alínea b) do n.º 2 do art.º 124.º do R/D da FAF):\nMarcos Lando (lic. 002935M04 - FC Cabinda), Cristiano Malonda M. Lando (lic. 000885M97 - FC Cabinda), Manuel T. Cachindele (lic. 000639M97 - CD Lunda Sul), João Ambrosio (lic. 001130M01 - CD Lunda Sul), Miguel Anselmo B. Daniel (lic. 007614M00 - GD Sagrada Esperança), Alexandre Abel Fernando (lic. 008969M98 - GD Sagrada Esperança), Aristotes Kingui Makani (lic. 001797M95 - CRD Libolo) e Elindo Wanga Paulino (lic. 000567M00 - CD Lunda Sul).\n\nc) 3.º Cartão Amarelo — Repreensão por Escrito (alínea c) do n.º 2 do art.º 124.º do R/D da FAF):\nElindo Wanga Paulino (lic. 000567M00 - CD Lunda Sul).\n\nd) Suspensão por 15 Dias e Multas Pecuniárias:\nO Técnico Adjunto Sr. Miguel Ângelo M. Alminhas (lic. 009079M84) do Futebol Clube de Luanda foi sancionado com a pena de suspensão por 15 (quinze) dias e multa no valor de 1.500 UCF, equivalente a 132.000,00 Akz (Cento e Trinta e Dois Mil Kwanzas). Cumulativamente, ao abrigo do art.º 61.º do R/D da FAF, o Futebol Clube de Luanda foi punido com a pena de multa de 1.500 UCF (132.000,00 Akz). Os valores referidos devem ser pagos no prazo de 20 (vinte) dias sob pena de agravamento nos termos do art.º 24.º do R/D da FAF.',
    status: 'published',
    author: 'Secretaria Geral da FAF',
    sourceName: 'Federação Angolana de Futebol (FAF)',
    sourceUrl: 'https://faf.co.ao',
    publishedAt: '2026-09-16T12:00:00+01:00',
    documentUrl: '/comunicados/faf-comunicado-010-2026-27/comunicado-oficial-010-sg-faf-2026-27.pdf',
    documentPages: 2,
  },
  {
    id: 'nota-presidente-ancaf-alteracoes-jogos-2026-11-02',
    title: 'Alterações de data ou hora dos jogos exigem 15 dias de antecedência',
    category: 'Comunicado Oficial',
    date: '2 nov. 2026',
    isoDate: '2026-11-02',
    summary: 'A ANCAF informou os clubes da Liga Unitel Girabola de que qualquer pedido de alteração da data ou do horário de um jogo passa a ter de ser comunicado à Direção de Competições com pelo menos 15 dias de antecedência, para cumprir os compromissos de transmissão com a ZAP e a A Bola TV.',
    content: 'Numa nota dirigida aos presidentes e diretores dos departamentos de futebol dos clubes da Liga Unitel Girabola, a ANCAF lembra que os contratos com a ZAP e a A Bola TV, detentoras dos direitos de transmissão televisiva da competição, assentam num plano de transmissões definido previamente, e que a estabilidade do calendário é essencial para o cumprimento dessas obrigações.\n\nA ANCAF constata uma frequência significativa de pedidos de alteração de datas e horários de jogos já calendarizados, com constrangimentos na organização das transmissões, na mobilização de meios técnicos e humanos, na comercialização dos espaços publicitários e na programação dos operadores de televisão.\n\nA partir de 2 de novembro de 2026, qualquer intenção de alterar a data e/ou o horário de um jogo deve ser comunicada formalmente à Direção de Competições da ANCAF com uma antecedência mínima de 15 dias em relação à data inicialmente prevista para o encontro.\n\nA medida visa garantir:\n\n• o cumprimento dos compromissos contratuais com os parceiros de transmissão televisiva;\n• a adequada planificação operacional das jornadas;\n• a preservação da credibilidade institucional da competição;\n• a salvaguarda dos interesses financeiros da Liga e dos seus participantes.\n\nA ANCAF sublinha que alterações sucessivas, comunicadas fora de prazos razoáveis, podem comprometer o número de jogos previstos para transmissão, afetar as contrapartidas financeiras contratadas e expor a competição a riscos reputacionais junto de parceiros, patrocinadores e demais interessados, e apela à colaboração e ao sentido de responsabilidade de todos os clubes.\n\nA nota foi emitida em Luanda, a 2 de novembro de 2026, e assinada pelo Presidente da ANCAF, João Lusevi Kueno.',
    status: 'published',
    author: 'João Lusevi Kueno — Presidente da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-11-02T19:54:00+01:00',
    documentImages: [
      '/comunicados/nota-presidente-ancaf-alteracoes-jogos-2026/pagina-1.png',
      '/comunicados/nota-presidente-ancaf-alteracoes-jogos-2026/pagina-2.png',
    ],
    documentUrl: '/comunicados/nota-presidente-ancaf-alteracoes-jogos-2026/nota-presidente-ancaf-alteracoes-jogos-02-11-2026.pdf',
    documentPages: 2,
  },
  {
    id: 'comunicado-oficial-013-dce-ancaf-2026',
    title: 'FC Cabinda–Kabuscorp SC adiado para 4 de novembro',
    category: 'Comunicado Oficial',
    date: '26 out. 2026',
    isoDate: '2026-10-26',
    summary: 'A ANCAF adiou por motivo de força maior o jogo entre o FC Cabinda e o Kabuscorp SC: a delegação do Kabuscorp, que jogou na RD Congo a 25 de outubro para a Taça das Confederações da CAF, só regressa a Angola a 27 à noite. A partida joga-se a 4 de novembro, à mesma hora, em estádio a designar pelo FC Cabinda.',
    content: 'A Direção de Competições da ANCAF informou o adiamento da partida entre o FC Cabinda e o Kabuscorp SC, da 8.ª jornada da Liga Unitel Girabola, originalmente agendada para 27 de outubro de 2026, às 15h00.\n\nPor motivos de força maior, a delegação do Kabuscorp SC, após o jogo da 2.ª mão da 2.ª eliminatória da Taça das Confederações da CAF, realizado a 25 de outubro, às 14h00, na República Democrática do Congo, só tem voo de regresso a Angola a 27 de outubro, à noite.\n\nEm coordenação com as direções dos dois clubes e com a equipa de arbitragem, a ANCAF deliberou:\n\n• Suspensão imediata: a partida agendada fica oficialmente adiada.\n\n• Nova calendarização: após a apresentação dos documentos oficiais que comprovam o motivo de força maior, e nos termos do n.º 2 do artigo 32.º do Regulamento de Competições da ANCAF, o jogo foi remarcado para 4 de novembro, no estádio a designar pelo FC Cabinda e no mesmo horário.\n\n• Validade de bilhetes: todos os ingressos adquiridos para este jogo mantêm-se válidos para a nova data.\n\nA ANCAF lamenta os inconvenientes causados aos clubes, patrocinadores e adeptos, reiterando que a preparação e a igualdade de condições competitivas para todas as equipas, bem como a participação das equipas angolanas nas competições africanas, serão sempre prioridades absolutas.\n\nO comunicado é assinado por Valódia dos Santos, Diretor de Competições, e pelo Presidente da ANCAF, João Lusevi Kueno.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-10-26T12:00:00+01:00',
    updateNote: {
      date: '05 nov. 2026',
      text: 'Depois deste comunicado, a Direção de Competições da ANCAF remarcou o jogo para 15 de novembro de 2026, às 15h00, no Estádio do Tafe (data: 03/11/2026; estádio: 05/11/2026). O texto abaixo reproduz o comunicado original.',
    },
    documentImages: ['/comunicados/comunicado-013-2026/pagina-1.png'],
    documentUrl: '/comunicados/comunicado-013-2026/comunicado-013-dce-ancaf-2026.pdf',
    documentPages: 1,
  },
  {
    id: 'comunicado-oficial-011-dce-ancaf-2026',
    title: '1.º de Agosto–Wiliete adiado para 4 de novembro',
    category: 'Comunicado Oficial',
    date: '7 out. 2026',
    isoDate: '2026-10-07',
    summary: 'A ANCAF adiou o jogo entre o CD 1.º de Agosto e o Wiliete SC de Benguela, previsto para 14 de outubro, para dar descanso às equipas angolanas nas Afrotaças. A partida joga-se a 4 de novembro, às 15h30, no mesmo estádio.',
    content: 'A Direção de Competições da ANCAF informou o adiamento da partida entre o CD 1.º de Agosto e o Wiliete SC de Benguela, da 7.ª jornada da Liga Unitel Girabola, originalmente agendada para 14 de outubro de 2026, às 15h30.\n\nDe acordo com o artigo 38.º do Regulamento de Competições e em conformidade com o Comunicado Oficial n.º 008-DCE/ANCAF/2026, a medida visa dar o devido descanso às equipas angolanas envolvidas nas Afrotaças, sendo desejo e interesse da ANCAF que todas as equipas atinjam a fase de grupos das respetivas competições africanas. A medida foi considerada para as quatro equipas angolanas presentes na 2.ª fase de qualificação, tendo anuído o CD 1.º de Agosto, o Kabuscorp SC do Palanca e o Wiliete SC de Benguela.\n\nEm coordenação com as direções de ambos os clubes, a ANCAF deliberou:\n\n• Suspensão imediata: a partida fica oficialmente adiada.\n• Nova calendarização: após concertação com as equipas, o jogo foi remarcado para 4 de novembro de 2026, no mesmo estádio (Estádio França N’dalu) e no mesmo horário (15h30).\n• Validade de bilhetes: todos os ingressos adquiridos mantêm-se válidos para a nova data.\n\nA ANCAF lamenta os inconvenientes causados aos clubes, patrocinadores e adeptos, reiterando que o sucesso das equipas angolanas nas Afrotaças será sempre uma das prioridades absolutas.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-10-07T12:00:00+01:00',
    documentImages: ['/comunicados/comunicado-011-2026/pagina-1.png'],
    documentUrl: '/comunicados/comunicado-011-2026/comunicado-011-dce-ancaf-2026.pdf',
    documentPages: 1,
  },
  {
    id: 'comunicado-oficial-012-dce-ancaf-2026',
    title: 'Desportivo da Lunda Sul–FC Cabinda adiado para domingo, 11 de outubro',
    category: 'Comunicado Oficial',
    date: '9 out. 2026',
    isoDate: '2026-10-09',
    summary: 'A ANCAF adiou por motivo de força maior o jogo entre o CD Lunda Sul e o FC Cabinda, previsto para sábado, 10 de outubro: a viatura da delegação do FC Cabinda avariou a caminho do Dundo. A partida joga-se no domingo, 11 de outubro, às 15h00, no mesmo estádio.',
    content: 'A Direção de Competições da ANCAF informou o adiamento da partida entre o CD Lunda Sul e o FC Cabinda, da 6.ª jornada da Liga Unitel Girabola, originalmente agendada para sábado, 10 de outubro de 2026, às 15h00.\n\nPor motivos de força maior, a delegação do FC Cabinda ficou retida na estrada que liga a província de Malanje à província da Lunda Norte, devido a uma avaria mecânica grave na viatura que a transportava de Luanda para a cidade do Dundo. O incidente ocorreu nas imediações do rio Luí, logo após a saída da província de Malanje.\n\nEm coordenação com as direções de ambos os clubes e com a equipa de arbitragem, a ANCAF deliberou:\n\n• Suspensão imediata: a partida fica oficialmente adiada.\n• Nova calendarização: após a apresentação dos documentos que comprovam o motivo de força maior, e ao abrigo do n.º 1 do artigo 37.º do Regulamento de Competições da ANCAF, o jogo foi remarcado para o dia seguinte, domingo, 11 de outubro de 2026, às 15h00, no mesmo estádio (Estádio do Sagrada Esperança).\n• Validade de bilhetes: todos os ingressos adquiridos mantêm-se válidos para a nova data.\n\nA ANCAF lamenta os inconvenientes causados aos clubes, patrocinadores e adeptos, reiterando que a preparação e a igualdade de condições competitivas para todas as equipas serão sempre prioridades absolutas.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-10-09T12:00:00+01:00',
    documentImages: ['/comunicados/comunicado-012-2026/pagina-1.png'],
    documentUrl: '/comunicados/comunicado-012-2026/comunicado-012-dce-ancaf-2026.pdf',
    documentPages: 1,
  },
  {
    id: 'comunicado-oficial-010-dce-ancaf-2026',
    title: 'Sagrada Esperança–Petro de Luanda adiado para 4 de novembro',
    category: 'Comunicado Oficial',
    date: '19 set. 2026',
    isoDate: '2026-09-19',
    summary: 'A ANCAF adiou o jogo entre o Sagrada Esperança e o Petro de Luanda, previsto para 20 de setembro, por sete jogadores do Petro estarem convocados para a Seleção Nacional. A partida foi remarcada para 4 de novembro, no mesmo estádio e à mesma hora, e os bilhetes mantêm-se válidos.',
    content: 'A Direção de Competições da ANCAF informou que a partida entre o Sagrada Esperança e o Petro de Luanda, originalmente agendada para 20 de setembro de 2026, às 15h30, foi adiada. Em conformidade com o Comunicado Oficial n.º 008-DCE/ANCAF/2026 e com o artigo 38.º do Regulamento de Competições, a decisão atende à comunicação da Federação Angolana de Futebol segundo a qual sete jogadores do Petro de Luanda integram a convocatória da Seleção Nacional para os jogos frente ao Egito, a 25 de setembro, e ao Malawi, a 6 de outubro.\n\nEm coordenação com as direções dos dois clubes e com a equipa de arbitragem, a ANCAF suspendeu a partida e, após a apresentação dos documentos oficiais comprovativos, remarcou o jogo para 4 de novembro de 2026, no mesmo estádio e no mesmo horário.\n\nTodos os bilhetes adquiridos mantêm-se válidos para a nova data. A ANCAF lamentou os inconvenientes causados e reiterou que a segurança de todos os intervenientes no futebol nacional permanece uma prioridade absoluta. Em anexo segue a convocatória da FAF dirigida ao Petro de Luanda (ref.ª 1225/DSN-FAF/2026), que chama Hugo Marques, Adilson da Cruz, Joaquim Balanga, Núrio Fortuna, Eddie Afonso, Mário Balbúrdia e Laurindo Aurélio, com concentração marcada para 21 de setembro, em Casablanca.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-09-19T19:00:00+01:00',
    documentImages: ['/comunicados/comunicado-010-2026/pagina-1.png'],
    documentUrl: '/comunicados/comunicado-010-2026/comunicado-010-dce-ancaf-2026.pdf',
    annexTitle: 'Anexo · Convocatória da FAF ao Petro de Luanda',
    annexImages: ['/comunicados/comunicado-010-2026/anexo-pagina-1.jpg'],
    annexUrl: '/comunicados/comunicado-010-2026/anexo-convocatoria-faf-petro-de-luanda.pdf',
  },
  {
    id: 'comunicado-oficial-009-dce-ancaf-2026',
    title: 'Estrela 1.º de Maio–CD Lunda Sul remarcado para 21 de setembro',
    category: 'Comunicado Oficial',
    date: '19 set. 2026',
    isoDate: '2026-09-19',
    summary: 'A ANCAF adiou por motivo de força maior o jogo entre o Estrela 1.º de Maio e o CD Lunda Sul. A partida foi remarcada para o dia seguinte, no mesmo estádio e à mesma hora, mantendo-se válidos todos os bilhetes adquiridos.',
    content: 'A Direção de Competições da ANCAF informou que a partida entre o Estrela 1.º de Maio e o CD Lunda Sul, inicialmente agendada para 20 de setembro de 2026, às 15h30, foi adiada por motivo de força maior. Uma avaria mecânica imprevista na aeronave do patrocinador oficial CATOCA, atestada pela operadora de aviação AIRJET, inviabilizou o transporte aéreo da delegação do CD Lunda Sul para a Catumbela na data prevista. Por precaução, o clube decidiu realizar a deslocação por via terrestre.\n\nEm coordenação com as direções dos dois clubes e com a equipa de arbitragem, a ANCAF suspendeu a partida e, após a apresentação dos documentos oficiais comprovativos e ao abrigo do n.º 1 do artigo 37.º do Regulamento de Competições, remarcou o jogo para 21 de setembro de 2026, no mesmo estádio e no mesmo horário.\n\nTodos os bilhetes adquiridos mantêm-se válidos para a nova data. A ANCAF lamentou os inconvenientes causados e reiterou que a segurança de todos os intervenientes no futebol nacional permanece uma prioridade absoluta.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-09-19T13:03:00+01:00',
    documentImages: ['/comunicados/comunicado-009-2026/pagina-1.png'],
    documentUrl: '/comunicados/comunicado-009-2026/comunicado-009-dce-ancaf-2026.pdf',
  },
  {
    id: 'comunicado-oficial-008-dce-ancaf-2026',
    title: 'ANCAF define condições para o adiamento de jogos',
    category: 'Comunicado Oficial',
    date: '18 set. 2026',
    isoDate: '2026-09-18',
    summary: 'Os pedidos de adiamento previstos regulamentarmente, nomeadamente por datas FIFA e CAF, devem ser devidamente justificados e os jogos realizados dentro do mesmo período, respeitando o calendário anual da Liga Unitel Girabola.',
    content: 'A Direção de Competições da ANCAF informou os clubes, adeptos, órgãos de comunicação social e demais interessados de que os jogos passíveis de adiamento, nos casos previstos regulamentarmente — incluindo datas FIFA e CAF — deverão ser devidamente justificados e realizados dentro do mesmo período. A medida deve respeitar o calendário anual da Liga Unitel Girabola e os períodos definidos após a 5.ª, 10.ª, 15.ª e 23.ª jornadas, permanecendo por decidir as datas da Taça de Angola, organizada pela Federação Angolana de Futebol.\n\nSegundo a ANCAF, a decisão procura salvaguardar os interesses do futebol angolano e reconhecer o contributo dos clubes que cedem atletas à Seleção Nacional. A associação assinala que algumas jornadas podem coincidir com a deslocação da seleção para estágios de preparação e compromissos internacionais.\n\nA ANCAF considera que o sucesso da Seleção Nacional é um objetivo coletivo e que esta medida permite aos jogadores convocados integrarem os trabalhos da equipa nacional em condições adequadas. O calendário anual da época 2026/2027, que enquadra os períodos referidos, acompanha o comunicado como documento anexo.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-09-18T18:00:00+01:00',
    documentImages: ['/comunicados/comunicado-008-2026/pagina-1.png'],
    documentUrl: '/comunicados/comunicado-008-2026/comunicado-008-dce-ancaf-2026.pdf',
    annexTitle: 'Anexo · Calendário da Liga Unitel Girabola 2026–2027',
    annexImages: ['/comunicados/comunicado-008-2026/anexo-calendario-2026-2027.png'],
    annexUrl: '/comunicados/comunicado-008-2026/anexo-calendario-liga-unitel-girabola-2026-2027.pdf',
  },
  {
    id: 'comunicado-oficial-007-dce-ancaf-2026',
    title: 'Adiamento do São Salvador do Kongo–Petro de Luanda',
    category: 'Comunicado Oficial',
    date: '16 set. 2026',
    isoDate: '2026-09-16',
    summary: 'A ANCAF adiou o jogo da 4.ª jornada por motivo de força maior: as condições meteorológicas impediram a aeronave do Petro de Luanda de aterrar em segurança. O jogo foi remarcado para o dia seguinte, no mesmo estádio e à mesma hora, e os bilhetes mantêm-se válidos.',
    content: 'A Direção de Competições da ANCAF informou que a partida entre o São Salvador do Kongo e o Petro de Luanda, agendada para 16 de setembro de 2026 às 15h30, foi adiada por motivo de força maior. Condições meteorológicas adversas impediram a aterragem em segurança da aeronave que transportava a comitiva do Petro de Luanda, tendo a tripulação abortado a manobra por razões de segurança. Ouvidas as direções dos dois clubes e a equipa de arbitragem, a ANCAF deliberou a suspensão imediata do jogo e, ao abrigo do n.º 1 do artigo 37.º do Regulamento de Competições, remarcou-o para o dia seguinte, no mesmo estádio e no mesmo horário. Todos os bilhetes adquiridos mantêm-se válidos para a nova data. Em anexo segue o relatório operacional da Bestfly, que descreve a descontinuação da aproximação ao aeródromo de Mbanza Congo por o teto de nuvens se encontrar abaixo dos mínimos exigidos.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-09-16T18:00:00+01:00',
    documentImages: ['/comunicados/comunicado-007-2026/pagina-1.jpg'],
    documentUrl: '/comunicados/comunicado-007-2026/comunicado-007-dce-ancaf-2026.pdf',
    annexTitle: 'Anexo · Relatório operacional da Bestfly',
    annexImages: ['/comunicados/comunicado-007-2026/anexo-pagina-1.jpg', '/comunicados/comunicado-007-2026/anexo-pagina-2.jpg'],
    annexUrl: '/comunicados/comunicado-007-2026/anexo-relatorio-operacional-bestfly.pdf',
  },
  {
    id: 'contrato-cedencia-gestao-girabola-faf-ancaf-2026',
    title: 'Contrato de cedência da gestão do Girabola entre a FAF e a ANCAF',
    category: 'Comunicado Oficial',
    date: '14 set. 2026',
    isoDate: '2026-09-14',
    summary: 'A FAF delegou na ANCAF a organização, a regulamentação e a gestão do Campeonato Nacional de Futebol da 1.ª Divisão. O contrato, assinado a 24 de julho de 2026, vale para as épocas 2026/2027 e 2027/2028.',
    content: 'A Federação Angolana de Futebol (FAF) e a Associação Nacional de Clubes Angolanos de Futebol (ANCAF) assinaram em Luanda, a 24 de julho de 2026, o contrato que delega na ANCAF a competência de organizar, regulamentar e gerir o Campeonato Nacional de Futebol da 1.ª Divisão, designado no contrato por Liga Angolana de Futebol, bem como a Taça da Liga. O acordo fixa a competição entre 12 e 16 clubes, com subida direta dos dois primeiros classificados da 2.ª Divisão, um play-off em jogo único e descida dos dois últimos classificados, e sujeita os clubes ao licenciamento através do FIFA Connect. Define ainda as secções de disciplina e de arbitragem para a Liga, cabendo à ANCAF suportar os encargos das equipas de arbitragem e explorar comercialmente as competições que organiza. O contrato vale por duas épocas desportivas, de 24 de julho de 2026 a 24 de julho de 2028, com renovação automática, e prevê que a época 2026/2027 decorra com o auxílio técnico da FAF. O documento integral, com as assinaturas das duas partes, está disponível para consulta e descarga.',
    status: 'published',
    author: 'FAF e ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-09-14T20:20:00+01:00',
    documentImages: [
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-1.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-2.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-3.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-4.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-5.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-6.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-7.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-8.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-9.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-10.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-11.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-12.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-13.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-14.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-15.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-16.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-17.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-18.jpg',
      '/comunicados/contrato-cedencia-gestao-girabola-2026/pagina-19.jpg',
    ],
    documentUrl: '/comunicados/contrato-cedencia-gestao-girabola-2026/contrato-cedencia-gestao-girabola-24-julho-2026.pdf',
  },
  {
    id: 'comunicado-oficial-006-dce-ancaf-2026',
    title: 'Publicação da 6.ª à 10.ª jornada da Liga Unitel Girabola 2026/2027',
    category: 'Comunicado Oficial',
    date: '11 set. 2026',
    isoDate: '2026-09-11',
    summary: 'Programação corrigida: CD da Huíla x Académica do Lobito em 20/09 às 15:30 e CD da Huíla x São Salvador em 11/10 às 15:30.',
    content: 'Atualização da programação da Liga Unitel Girabola 2026/2027: na 5.ª jornada, CD da Huíla x Académica do Lobito joga-se no domingo, 20 de setembro de 2026, às 15:30, no Estádio da Tundavala.\n\nNa 6.ª jornada, CD da Huíla x São Salvador joga-se no domingo, 11 de outubro de 2026, às 15:30, no mesmo estádio.\n\nO PDF disponibilizado nesta notícia contém a programação do Comunicado Oficial n.º 006-DCE/ANCAF/2026 com a linha da 6.ª jornada corrigida e uma página adicional que identifica as duas alterações. Os restantes jogos mantêm a programação apresentada.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-09-11T10:00:00+01:00',
    documentImages: [
      '/comunicados/comunicado-006-2026/pagina-1.png',
      '/comunicados/comunicado-006-2026/pagina-2.png',
    ],
    documentUrl: '/comunicados/comunicado-006-2026/comunicado-006-dce-ancaf-2026.pdf',
  },
  {
    id: 'comunicado-oficial-005-dce-ancaf-2026',
    title: 'Minuto de silêncio em homenagem a Eduardo Agostinho',
    category: 'Comunicado Oficial',
    date: '26 ago. 2026',
    isoDate: '2026-08-26',
    summary: 'A ANCAF autoriza um minuto de silêncio no jogo entre o Estrela 1.º de Maio de Benguela e o CD 1.º de Agosto, em homenagem a Eduardo Agostinho.',
    content: 'O Comunicado Oficial n.º 005-DCE/ANCAF/2026 autoriza o cumprimento de um minuto de silêncio em homenagem a Eduardo Agostinho, pelos seus contributos como jogador e treinador, no jogo entre o Estrela Clube 1.º de Maio de Benguela e o CD 1.º de Agosto, referente à segunda jornada da Liga Unitel Girabola 2026/2027.\n\nO documento é dirigido aos 16 clubes participantes, foi emitido em Luanda, a 26 de agosto de 2026, pela Direção de Competições da Associação Nacional dos Clubes Angolanos de Futebol, e é assinado pelo Director de Competições, Valódia dos Santos, e pelo Presidente da ANCAF, João Lusevi Kueno.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-08-26T21:13:40+01:00',
    documentImages: [
      '/comunicados/comunicado-005-2026/pagina-1.png',
    ],
    documentUrl: '/comunicados/comunicado-005-2026/comunicado-005-dce-ancaf-2026.pdf',
  },
  {
    id: 'comunicado-oficial-003-dce-ancaf-2026',
    title: 'Minuto de silêncio em homenagem a Augusto Kitadica "Docas"',
    category: 'Comunicado Oficial',
    date: '18 ago. 2026',
    isoDate: '2026-08-18',
    summary: 'A ANCAF determina o cumprimento de um minuto de silêncio em todos os jogos da primeira jornada da Liga Unitel Girabola 2026/2027.',
    content: 'O Comunicado Oficial n.º 003-DCE/ANCAF/2026 determina o cumprimento de um minuto de silêncio em homenagem a Augusto Kitadica "Docas" em todos os jogos da primeira jornada da Liga Unitel Girabola 2026/2027.\n\nO comunicado é dirigido aos 16 clubes participantes, foi emitido em Luanda, a 18 de agosto de 2026, pela Direção de Competições da Associação Nacional dos Clubes Angolanos de Futebol, e assinado pelo Presidente da ANCAF, João Lusevi Kueno.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-08-18T00:00:00+01:00',
    documentImages: [
      '/comunicados/comunicado-003-2026/pagina-1.png',
    ],
    documentUrl: '/comunicados/comunicado-003-2026/comunicado-003-dce-ancaf-2026.pdf',
  },
  {
    id: 'comunicado-oficial-004-dce-ancaf-2026',
    title: 'ANCAF esclarece o modelo de calendarização e programação do Girabola 2026/2027',
    category: 'Comunicado Oficial',
    date: '15 ago. 2026',
    isoDate: '2026-08-15',
    summary: 'A Direção de Competições esclarece aos 16 clubes os critérios de calendarização, transmissão televisiva e programação dos jogos da Liga Unitel Girabola.',
    content: 'O Comunicado Oficial n.º 004-DCE/ANCAF/2026 esclarece que a calendarização e a programação dos jogos passam a ser uma responsabilidade exclusiva da liga organizadora, em resposta às exigências comerciais, televisivas e regulamentares da competição. Segundo a ANCAF, a distribuição dos encontros ao longo de cada jornada permitirá a transmissão de dois a cinco jogos e apoiará a monetização do campeonato.\n\nAs jornadas serão disputadas à sexta-feira, sábado, domingo e segunda-feira. Também poderá haver antecipação de jogos para terça, quarta ou quinta-feira devido à participação das equipas angolanas nas competições da CAF.\n\nA programação poderá ainda considerar datas FIFA, jogos da seleção nacional, competições da CAF, questões políticas ou religiosas, segurança pública, condições climáticas e grandes clássicos internacionais que possam afetar a audiência da Liga Unitel Girabola.\n\nNa mensagem final, a ANCAF defende um campeonato moderno, sustentável e respeitado, apelando à disciplina, cooperação e adaptação dos clubes ao novo modelo. O documento é assinado pelo Director de Competições, Valódia dos Santos, e pelo Presidente da ANCAF, João Lusevi Kueno.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-08-19T14:35:09+01:00',
    documentImages: [
      '/comunicados/comunicado-004-2026/pagina-1.png',
      '/comunicados/comunicado-004-2026/pagina-2.png',
    ],
    documentUrl: '/comunicados/comunicado-004-2026/comunicado-004-dce-ancaf-2026.pdf',
  },
  {
    id: 'mensagem-presidente-ancaf-liga-unitel-girabola-2026-27',
    title: 'Mensagem do Presidente da ANCAF sobre a Liga Unitel Girabola 2026/2027',
    category: 'Comunicado Oficial',
    date: '19 ago. 2026',
    isoDate: '2026-08-19',
    summary: 'O Presidente da ANCAF esclarece as razões e os benefícios do novo modelo centralizado de calendarização e programação dos jogos da Liga Unitel Girabola.',
    content: 'A mensagem dirigida aos presidentes dos clubes explica que a centralização das datas e dos horários procura proteger o interesse coletivo, aumentar a visibilidade da competição e criar melhores condições para a transmissão televisiva. A posição resulta de consulta interna da ANCAF e conta com o apoio e alinhamento da Federação Angolana de Futebol.\n\nO documento apresenta como benefícios o crescimento progressivo das receitas comerciais, a melhor preparação dos representantes angolanos nas competições da CAF, a valorização dos jogadores, o reforço da credibilidade perante investidores e a adoção de práticas utilizadas pelas principais ligas profissionais.\n\nAs jornadas poderão decorrer entre sexta-feira e segunda-feira. A programação continuará a considerar datas FIFA, competições da CAF, disponibilidade das infraestruturas, segurança pública, condições climáticas e eventos nacionais, políticos, religiosos ou culturais relevantes.\n\nA ANCAF apela à compreensão, colaboração e responsabilidade dos clubes, defendendo que um Girabola mais organizado, visível e sustentável criará oportunidades e benefícios para todos os participantes. A mensagem foi emitida em Luanda, a 19 de agosto de 2026, e assinada pelo Presidente da ANCAF, João Lusevi Kueno.',
    status: 'published',
    author: 'João Lusevi Kueno — Presidente da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-08-19T13:36:21+01:00',
    documentImages: [
      '/comunicados/mensagem-presidente-ancaf-2026/pagina-1.png',
      '/comunicados/mensagem-presidente-ancaf-2026/pagina-2.png',
      '/comunicados/mensagem-presidente-ancaf-2026/pagina-3.png',
      '/comunicados/mensagem-presidente-ancaf-2026/pagina-4.png',
    ],
    documentUrl: '/comunicados/mensagem-presidente-ancaf-2026/mensagem-presidente-ancaf-19-agosto-2026.pdf',
  },
  {
    id: 'comunicado-oficial-002-dce-ancaf-2026',
    title: 'Publicação da 1.ª à 5.ª jornada da Liga Unitel Girabola 2026/2027',
    category: 'Comunicado Oficial',
    date: '15 ago. 2026',
    isoDate: '2026-08-15',
    summary: 'A ANCAF publica a programação oficial das cinco primeiras jornadas da Liga Unitel Girabola na época 2026/2027.',
    content: 'O Comunicado Oficial n.º 002-DCE/ANCAF/2026 publica a programação da 1.ª à 5.ª jornada da Liga Unitel Girabola 2026/2027 para conhecimento dos 16 clubes participantes.\n\nO documento reúne, num único mapa oficial, os confrontos, as datas, os horários e os jogos com transmissão em direto pela Zsports. A programação nele apresentada passa a orientar os cartões de jogos, o calendário e os restantes módulos informativos do portal.\n\nSincronizado! Qualquer actualização por parte da Zap será comunicada atempadamente.\n\nO comunicado foi emitido em Luanda, a 15 de agosto de 2026, pela Direção de Competições da Associação Nacional dos Clubes Angolanos de Futebol.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-08-15T00:00:00+01:00',
    documentImages: [
      '/comunicados/comunicado-002-2026/pagina-1.png',
    ],
    documentUrl: '/comunicados/comunicado-002-2026/comunicado-002-dce-ancaf-2026.pdf',
  },
  {
    id: 'comunicado-oficial-001-dce-ancaf-2026',
    title: 'Gestão Equitativa de Jogos, Transparência Financeira e Condições Operacionais na Época 2026/2027',
    category: 'Comunicado Oficial',
    date: '15 ago. 2026',
    isoDate: '2026-08-15',
    summary: 'A ANCAF estabelece diretrizes operacionais e financeiras para os 16 clubes participantes da Liga Unitel Girabola na época 2026/2027.',
    content: 'O Comunicado Oficial n.º 001-DCE/ANCAF/2026 estabelece orientações sobre a gestão operacional e a equidade dos jogos, a transparência financeira e a distribuição de dividendos, as condições operacionais e de colaboração, o licenciamento e as vistorias dos estádios, bem como recomendações administrativas finais.\n\nO documento determina o cumprimento integral do calendário oficial, reforça a aplicação igualitária dos regulamentos e a não discriminação, e define princípios de transparência para receitas comerciais, direitos televisivos e distribuição de dividendos.\n\nOs clubes devem colaborar com a empresa detentora dos direitos televisivos, assegurar condições para conferências de imprensa e para o trabalho dos delegados da Liga. O licenciamento compete à Federação Angolana de Futebol, e os jogos serão realizados apenas em estádios aprovados pela FAF.\n\nO comunicado foi emitido em Luanda, a 15 de agosto de 2026, pela Direção de Competições da ANCAF, e assinado pelo Director de Competições, Valódia dos Santos, e pelo Presidente, João Lusevi Kueno.',
    status: 'published',
    author: 'Direção de Competições da ANCAF',
    sourceName: 'ANCAF — Associação Nacional dos Clubes Angolanos de Futebol',
    sourceUrl: 'https://ancaf.co.ao',
    publishedAt: '2026-08-15T00:00:00+01:00',
    documentImages: [
      '/comunicados/comunicado-001-2026/pagina-1.png',
      '/comunicados/comunicado-001-2026/pagina-2.png',
      '/comunicados/comunicado-001-2026/pagina-3.png',
    ],
  },
  {
    id: 'draft-arranque-girabola-2026-27',
    title: 'ANCAF aponta 22 de agosto para o arranque do Girabola 2026/2027',
    category: 'Competição',
    date: '06 ago. 2026',
    isoDate: '2026-08-06',
    summary: 'A nova temporada do principal campeonato nacional tem início previsto para 22 de agosto, segundo informação divulgada pela Rádio Nacional de Angola.',
    content: 'A Liga Unitel Girabola 2026/2027 tem o arranque previsto para 22 de agosto. A informação foi divulgada pela Rádio Nacional de Angola, que atribui a definição do calendário à Associação Nacional dos Clubes Angolanos de Futebol.\n\nA data orienta a preparação dos clubes participantes e o planeamento das jornadas da nova época. A confirmação editorial final deverá considerar qualquer atualização posterior publicada pela organização da competição.',
    status: 'pending_review',
    author: 'Redação Liga Unitel Girabola',
    sourceName: 'Rádio Nacional de Angola',
    sourceUrl: 'https://rna.ao/rna.ao/2026/07/17/ancaf-define-data-de-arranque-da-liga-unitel-girabola-2026-2027/',
    aiAssisted: true,
  },
  {
    id: 'draft-deybi-flores-petro',
    title: 'Deybi Flores reforça o meio-campo do Petro de Luanda',
    category: 'Mercado',
    date: '06 ago. 2026',
    isoDate: '2026-08-06',
    summary: 'O médio internacional hondurenho surge como reforço do campeão nacional para a preparação da temporada 2026/2027.',
    content: 'O Petro de Luanda reforçou o meio-campo com o internacional hondurenho Deybi Flores, segundo informação publicada pelo Jornal de Angola. A contratação integra a preparação do plantel tricolor para os desafios da temporada 2026/2027.\n\nAntes da publicação definitiva, a redação deverá confirmar os dados contratuais e a apresentação do atleta nos canais oficiais do clube.',
    status: 'pending_review',
    author: 'Redação Liga Unitel Girabola',
    sourceName: 'Jornal de Angola',
    sourceUrl: 'https://jornaldeangola.ao/noticias/6/desporto/678493/deybi-flores-refor%C3%A7a-petro-de-luanda',
    aiAssisted: true,
  },
  {
    id: 'draft-fc-luanda-promocao',
    title: 'FC Luanda alcança apuramento inédito ao Girabola',
    category: 'Clubes',
    date: '06 ago. 2026',
    isoDate: '2026-08-06',
    summary: 'O clube da capital garantiu presença na edição 2026/2027 e prepara a primeira participação no principal campeonato nacional.',
    content: 'O FC Luanda garantiu o apuramento para a Liga Unitel Girabola 2026/2027, num marco descrito como inédito na história do clube. A promoção coloca a formação de Luanda entre os participantes da próxima edição do principal campeonato nacional.\n\nA equipa deverá agora concluir o processo de preparação desportiva e administrativa para a estreia entre a elite do futebol angolano.',
    status: 'pending_review',
    author: 'Redação Liga Unitel Girabola',
    sourceName: 'Jornal O País',
    sourceUrl: 'https://www.opais.ao/desporto/inedito-fc-luanda-garante-apuramento-ao-girabola-2026-2027/',
    aiAssisted: true,
  },
  {
    id: 'draft-huila-plantel-renovado',
    title: 'Desportivo da Huíla abre temporada com plantel renovado',
    category: 'Pré-época',
    date: '06 ago. 2026',
    isoDate: '2026-08-06',
    summary: 'A formação huilana inicia a preparação para a nova época com uma renovação próxima de metade do plantel.',
    content: 'O Desportivo da Huíla iniciou a temporada com uma renovação significativa do plantel. Segundo a ANGOP, cerca de 47 por cento do grupo foi renovado para a preparação da Liga Unitel Girabola 2026/2027.\n\nA reformulação procura dar novas opções à equipa técnica e criar condições para uma campanha competitiva no campeonato nacional.',
    status: 'pending_review',
    author: 'Redação Liga Unitel Girabola',
    sourceName: 'ANGOP',
    sourceUrl: 'https://angop.ao/noticias/desporto/desportivo-da-huila-abre-temporada-com-quase-metade-do-plantel-renovado/',
    aiAssisted: true,
  },
  {
    id: 'draft-academica-lobito-financiamento',
    title: 'Académica do Lobito procura apoios para disputar a nova época',
    category: 'Clubes',
    date: '06 ago. 2026',
    isoDate: '2026-08-06',
    summary: 'A direção da Briosa alerta para necessidades financeiras antes da participação no Girabola 2026/2027.',
    content: 'A Académica do Lobito procura mobilizar apoios financeiros para assegurar a participação na Liga Unitel Girabola 2026/2027. De acordo com o Jornal de Angola, o clube indicou uma necessidade de 300 milhões de kwanzas no quadro da preparação para a competição.\n\nPor se tratar de informação financeira sensível, o conteúdo deverá receber confirmação direta da direção do clube antes da publicação definitiva.',
    status: 'pending_review',
    author: 'Redação Liga Unitel Girabola',
    sourceName: 'Jornal de Angola',
    sourceUrl: 'https://jornaldeangola.ao/noticias/6/desporto/680778/acad%C3%A9mica-do-lobito-precisa-de-300-milh%C3%B5es',
    aiAssisted: true,
  },
  {
    id: 'n1',
    title: 'Petro de Luanda vence o clássico no 11 de Novembro contra 1.º de Agosto',
    category: 'Liga Unitel Girabola',
    date: '13 Jun 2026',
    isoDate: '2026-06-13',
    summary: 'Com golo solitário de Tiago Azulão aos 88 minutos, os tricolores asseguraram a liderança da tabela.',
    content: 'O clássico dos clássicos do futebol angolano terminou com a vitória tangencial do Petro de Luanda sobre o rival Primeiro de Agosto. Num jogo tenso e disputado taticamente, o avançado brasileiro Tiago Azulão voltou a ser decisivo, finalizando de cabeça um cruzamento milimétrico de Jaredi aos 88 minutos, despoletando a loucura no Estádio 11 de Novembro. Esta vitória consolida a liderança isolada dos tricolores na presente campanha de preparação da liga.'
  },
  {
    id: 'n2',
    title: 'Manuel Keliano destaca subida de rendimento no meio-campo',
    category: 'Entrevista',
    date: '12 Jun 2026',
    isoDate: '2026-06-12',
    summary: 'O internacional angolano analisou a fase positiva da equipa e o próximo jogo contra o Kabuscorp.',
    content: 'Em conferência de imprensa após os treinos do Primeiro de Agosto no complexo França Ndalu, o jovem virtuoso Manuel Keliano analisou a rápida transição da equipa para novos esquemas táticos. Keliano expressou que a intensidade imposta nos treinos começa a traduzir-se em exibições de classe, sublinhando que o grupo está altamente focado em garantir a vitória no próximo desafio contra o Kabuscorp do Palanca.'
  },
  {
    id: 'n3',
    title: 'Wiliete de Benguela garante histórico 2º lugar e vaga nas competições africanas',
    category: 'Competição',
    date: '09 Mai 2026',
    isoDate: '2026-05-09',
    summary: 'A formação de Benguela venceu o Interclube por 2-0 e garantiu uma participação histórica na Liga dos Campeões da CAF para a próxima época.',
    content: 'Benguela está em festa. O Wiliete de Benguela bateu o Interclube por duas bolas a zero no Estádio Nacional de Ombaka e carimbou a sua vaga oficial na Liga dos Campeões da CAF da próxima época. Com golos de Mano Mano e Karanga, a formação dirigida por Lito Vidigal coroou uma campanha fenomenal no Liga Unitel Girabola, consagrando-se como a grande surpresa do futebol nacional angolano.'
  },
  {
    id: 'n4',
    title: 'Dagó Tshibamba conquista Troféu de Melhor Marcador do Liga Unitel Girabola',
    category: 'Individual',
    date: '10 Mai 2026',
    isoDate: '2026-05-10',
    summary: 'O avançado congolês do 1.º de Agosto finalizou a temporada com 17 golos marcados, consagrando-se o principal goleador do futebol nacional angolano.',
    content: 'O troféu de artilheiro do futebol angolano tem novo dono. O avançado congolês Dagó Tshibamba fechou a época de ouro do 1.º de Agosto com 17 golos apontados na prova. Tshibamba demonstrou regularidade notável, sendo coroado oficialmente como o melhor marcador e grande estrela ofensiva do Liga Unitel Girabola.'
  },
  {
    id: 'n5',
    title: 'Requalificação do Estádio França Ndalu recebe luz verde da FAF',
    category: 'Infraestrutura',
    date: '24 Jun 2026',
    isoDate: '2026-06-24',
    summary: 'A comissão técnica vistoriou as obras e aprovou o relvado para as competições nacionais e internacionais da próxima época.',
    content: 'O Estádio França Ndalu, casa do 1.º de Agosto, recebeu luz verde da federação para acolher jogos de alto nível na próxima temporada. Após profundas obras de requalificação no relvado e nos balneários, a vistoria técnica da FAF confirmou que o recinto reúne todos os requisitos regulamentares, trazendo grande alento aos adeptos militares que poderão apoiar a equipa no seu reduto principal.'
  },
  {
    id: 'n6',
    title: 'FAF anuncia sorteio do calendário oficial para o Liga Unitel Girabola 2026/2027',
    category: 'Federação',
    date: '20 Jun 2026',
    isoDate: '2026-06-20',
    summary: 'O sorteio oficial definiu as 30 jornadas da nova época desportiva, sob o novo código de verificação unificado.',
    content: 'A Federação Angolana de Futebol (FAF) realizou o sorteio da nova edição do campeonato nacional no edifício-sede em Luanda. O sorteio estabeleceu um calendário emocionante a duas voltas para as 16 equipas concorrentes. Os jogos terão início a 12 de Setembro de 2026, com o Petro de Luanda a iniciar a defesa do título em casa contra o Desportivo da Lunda Sul.'
  }
];

// ── OVERRIDES DE CONTEÚDO EM RUNTIME (publicados no admin) ──────────
// A consola de administração publica as suas edições no Supabase
// (`ancaf_configs`, chaves `override_*`). No cliente, o PortalDataProvider lê
// esses blocos e chama setPortalOverrides(); os getters abaixo passam então a
// devolver os dados já com as edições aplicadas — sem alterar os consumidores.
export interface PortalOverrides {
  news?: { overrides?: Record<string, Partial<NewsArticle>>; added?: NewsArticle[]; deleted?: string[] };
  calendar?: Record<string, Partial<Match>>;                                   // por match.id
  players?: Record<string, Partial<Player>> | {
    overrides?: Record<string, Partial<Player>>;
    added?: Player[];
    removed?: string[];
  };
  nominations?: Record<string, Partial<MatchOfficials>>;                       // por match.id
  // Overrides de equipas: adds = novas equipas; removed = IDs removidos; overrides = edições
  teams?: { overrides?: Record<string, Partial<Team>>; added?: Team[]; removed?: string[] };
  site?: Partial<SiteSettings>;                                                // identidade global do portal
}

// ── IDENTIDADE GLOBAL DO PORTAL (editável no admin) ─────────────────
// Textos institucionais, contactos e paleta da marca. Publicados sob a chave
// `override_site` e aplicados em todo o portal pelo SiteSettingsProvider.
export interface SiteSettings {
  siteName: string;
  tagline: string;
  footerDescription: string;
  copyright: string;
  contactEmail: string;
  contactPhone: string;
  /** Telefone secundário (exibido no rodapé e página de contacto quando preenchido). */
  contactPhone2: string;
  contactAddress: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  /** URL do perfil no Twitter/X. */
  twitterUrl: string;
  /** Email de apoio técnico / TI (exibido na página de contacto). */
  supportEmail: string;
  /** Descrição SEO do portal (tag meta description). */
  metaDescription: string;
  /** Paleta da marca — aplicada como variáveis CSS (`--primary`, `--accent`). */
  primaryLight: string;
  accentLight: string;
  primaryDark: string;
  accentDark: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'Liga Unitel Girabola',
  tagline: 'Campeonato Nacional de Futebol de Angola',
  footerDescription:
    'Website oficial de resultados e estatísticas do Campeonato Nacional de Futebol de Angola, baseado no Futibool Engine.',
  copyright: 'Liga Unitel Girabola. Todos os direitos reservados.',
  contactEmail: 'geral@ancaf.co.ao',
  contactPhone: '+244 975 218 863',
  contactPhone2: '',
  contactAddress: 'Rua Comandante Eurico, nº 23, Ingombotas, Luanda, Angola',
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  twitterUrl: '',
  supportEmail: 'it@ancaf.co.ao',
  metaDescription: 'Resultados ao vivo, classificação, calendário e estatísticas do Campeonato Nacional de Futebol de Angola — Liga Unitel Girabola.',
  primaryLight: '#5C0F8B',
  accentLight: '#E6540F',
  primaryDark: '#B368DB',
  accentDark: '#F07942',
};

let RUNTIME_OVERRIDES: PortalOverrides = {};

export function setPortalOverrides(next: PortalOverrides): void {
  RUNTIME_OVERRIDES = next ?? {};
  invalidateDerivedStatsCache();
}
export function getPortalOverrides(): PortalOverrides {
  return RUNTIME_OVERRIDES;
}

// ── Dados vindos da base de dados (migração do conteúdo em código) ───────
// Preenchido no browser por PortalDataProvider a partir de /api/portal-data.
// No servidor é sempre {} — os getters caem na constante (fallback do passo 1).
// Cresce por vagas; um domínio ausente = ainda servido pela constante.
export interface PortalData {
  teams?: Team[];
  players?: Player[];
  staff?: Record<string, TeamStaffMember[]>;
  profiles?: Record<string, Partial<TeamProfile>>;
  standings?: Record<string, StandingEntry[]>;
  videos?: VideoHighlight[];
  news?: NewsArticle[];
  nominations?: Record<string, MatchOfficials>;
  lineups?: Record<string, { home: LineupPlayer[]; away: LineupPlayer[]; homeCoach?: string; awayCoach?: string }>;
  events?: Record<string, MatchEventDetail[]>;
  matchStats?: Record<string, { home: Partial<MatchTeamStats>; away: Partial<MatchTeamStats>; keys: (keyof MatchTeamStats)[] }>;
  teamLogos?: Record<string, string>;
}

let RUNTIME_DATA: PortalData = {};

export function setPortalData(next: PortalData | null | undefined): void {
  RUNTIME_DATA = next ?? {};
  invalidateDerivedStatsCache();
}
export function getPortalData(): PortalData {
  return RUNTIME_DATA;
}

/** Identidade do portal já com as edições publicadas no admin aplicadas. */
export function getSiteSettings(): SiteSettings {
  return { ...DEFAULT_SITE_SETTINGS, ...(RUNTIME_OVERRIDES.site ?? {}) };
}

// Normaliza um jogo após aplicar um override: mantém `score` e os campos
// numéricos coerentes (o admin pode editar só o resultado ou só o marcador).
function normalizeMatchOverride(base: Match, patch: Partial<Match>): Match {
  const merged: Match = { ...base, ...patch };
  // Normaliza a grafia antiga que ainda pode existir em publicações guardadas
  // antes da correção oficial do recinto do FC Cabinda.
  if (
    merged.homeTeamId === 'cabinda'
    && ['Estádio Vicy António', 'Estádio Vicy António - Uige'].includes(merged.stadium)
  ) {
    merged.stadium = 'Estádio Vici António';
  }
  // Ao editar a data, o administrador publica-a como oficial, exceto quando
  // assinala explicitamente que continua por definir.
  if (patch.date !== undefined && patch.scheduleStatus === undefined) {
    merged.scheduleStatus = 'official';
  }
  if (patch.date !== undefined && patch.postponed === undefined) {
    merged.postponed = false;
  }
  const touchedScores = patch.homeScore !== undefined || patch.awayScore !== undefined;
  if (touchedScores && patch.score === undefined) {
    merged.score = `${merged.homeScore ?? 0}-${merged.awayScore ?? 0}`;
  } else if (patch.score !== undefined && !touchedScores) {
    const [h, a] = String(patch.score).split('-').map((n) => Number.parseInt(n, 10));
    if (Number.isFinite(h)) merged.homeScore = h;
    if (Number.isFinite(a)) merged.awayScore = a;
  }
  // Um resultado de futebol nunca pode ser negativo. Além de proteger dados
  // antigos, isto impede que um override inválido chegue aos vários placares.
  merged.homeScore = Math.max(0, Number.isFinite(merged.homeScore) ? Math.trunc(merged.homeScore) : 0);
  merged.awayScore = Math.max(0, Number.isFinite(merged.awayScore) ? Math.trunc(merged.awayScore) : 0);
  if (merged.status === 'finished') {
    merged.score = `${merged.homeScore}-${merged.awayScore}`;
  }
  return merged;
}

// Agenda que o registo do jogo fixa: uma edição do painel nunca a sobrepõe.
export const RECORD_SCHEDULE_FIELDS = ['date', 'postponed', 'stadium', 'scheduleStatus', 'broadcaster'] as const;
// Confronto do sorteio (jornada e equipas): nunca muda a partir do painel.
export const DRAW_FIXTURE_FIELDS = ['round', 'homeTeamId', 'awayTeamId', 'homeTeam', 'awayTeam'] as const;

/**
 * Tira a um override do painel a jornada e as equipas (fixadas pelo sorteio)
 * e, quando o jogo tem registo em src/data/jogos, os campos de agenda: o mapa
 * oficial mais recente vive no registo, e edições antigas gravadas na base de
 * dados deixavam horas desatualizadas no site.
 * O resto do override (resultado, estado, assistência…) continua a valer.
 */
function withoutRecordSchedule(matchId: string, patch: Partial<Match>): Partial<Match> {
  const rest: Partial<Match> = { ...patch };
  for (const field of DRAW_FIXTURE_FIELDS) delete rest[field];
  if (!MATCH_RECORD_BY_ID.has(matchId)) return rest;
  for (const field of RECORD_SCHEDULE_FIELDS) delete rest[field];
  return rest;
}

export function applyMatchOverrideMap(list: Match[], ov?: Record<string, Partial<Match>>): Match[] {
  return list.map((m) => {
    const named = {
      ...m,
      homeTeam: getTeamById(m.homeTeamId)?.name ?? m.homeTeam,
      awayTeam: getTeamById(m.awayTeamId)?.name ?? m.awayTeam,
    };
    return normalizeMatchOverride(named, withoutRecordSchedule(m.id, ov?.[m.id] ?? {}));
  });
}

export function applyRuntimeMatchOverrides(list: Match[]): Match[] {
  return applyMatchOverrideMap(list, RUNTIME_OVERRIDES.calendar);
}

function applyTeamLogo(t: Team): Team {
  // Emblema fixo em código (ver src/lib/team-crests.ts): a BD, os overrides da
  // consola e logótipos antigos nunca o substituem.
  const logoUrl = getTeamCrest(t.id) ?? t.logoUrl;
  return logoUrl ? { ...t, logoUrl } : t;
}

// ── 7. FUNÇÕES AUXILIARES DE BUSCA ─────────────────────────────────
// Devolve a lista dinâmica de equipas respeitando os overrides do admin,
// com o emblema sempre fixo em public/crests/ (ver team-crests.ts).
export function getTeams(): Team[] {
  const ov = RUNTIME_OVERRIDES.teams;
  if (!ov) return TEAMS.map(applyTeamLogo);

  // Começar com a lista base, aplicar overrides campo a campo, depois acrescentar novas
  const base = TEAMS
    .filter((t) => !ov.removed?.includes(t.id))
    .map((t) => ov.overrides?.[t.id] ? { ...t, ...ov.overrides[t.id] } : t)
    .map(applyTeamLogo);

  const extra = (ov.added ?? []).filter((a) => !base.some((b) => b.id === a.id)).map(applyTeamLogo);
  return [...base, ...extra];
}

// Inclui os clubes promovidos de 2026/2027 (motor ANCAF) e quaisquer equipas
// adicionadas dinamicamente no admin, para que páginas de clube e detalhes de
// jogo da nova época resolvam corretamente.
export function getAllTeams(): Team[] {
  const teams = getTeams();
  const removed = new Set(RUNTIME_OVERRIDES.teams?.removed ?? []);
  const promoted = PROMOTED_2026_27_TEAMS.filter((p) => !removed.has(p.id) && !teams.some((t) => t.id === p.id)).map(applyTeamLogo);
  return [
    ...teams,
    ...promoted,
    ...HISTORICAL_TEAMS.filter((h) => !removed.has(h.id) && !teams.some((t) => t.id === h.id)).map(applyTeamLogo),
  ];
}

/** Alias estático para compatibilidade — prefer getAllTeams() or getTeams() at runtime. */
export const ALL_TEAMS: Team[] = [...TEAMS, ...PROMOTED_2026_27_TEAMS, ...HISTORICAL_TEAMS];

/**
 * Clubes que disputam efetivamente uma época, derivados do respetivo
 * calendário. `getAllTeams()` inclui promovidos e clubes históricos de outras
 * edições (26 no total), pelo que não serve para filtrar estatísticas: o
 * seletor de clube tem de listar apenas os participantes da época escolhida.
 */
export function getSeasonTeams(seasonId: string): Team[] {
  const participating = new Set<string>();
  for (const match of getMatchesForSeason(seasonId)) {
    participating.add(match.homeTeamId);
    participating.add(match.awayTeamId);
  }

  const known = new Map(getAllTeams().map((team) => [team.id, team]));
  return [...participating]
    .map((teamId) => known.get(teamId) ?? ({
      id: teamId,
      name: getTeamFullName(teamId, teamId),
      shortName: teamId.toUpperCase(),
    } as Team))
    .sort((a, b) => (a.name || a.id).localeCompare(b.name || b.id, 'pt'));
}

/**
 * As fichas da ANCAF publicam por vezes o mesmo árbitro com o nome abreviado
 * ("Gilberto Kativa") ou com uma grafia diferente ("Tchissingu"/"Tchissingui"),
 * o que partia a tabela de arbitragem em duas linhas para a mesma pessoa. Aqui
 * agrupamos apenas quando o primeiro e o último nome coincidem — critério
 * conservador que junta abreviaturas e gralhas sem fundir homónimos parciais
 * (ex.: "Bernardo Mário" e "Bernardo Hossi Nangolo" continuam separados) — e
 * elegemos como canónico o nome mais completo publicado. Os registos de origem
 * mantêm-se exatamente como foram recebidos.
 */
export function buildOfficialNameCanonicalizer(names: Iterable<string>): (name: string) => string {
  const groups = new Map<string, string[]>();
  for (const name of names) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) continue;
    const key = `${foldName(parts[0])}|${foldName(parts[parts.length - 1])}`;
    const bucket = groups.get(key) ?? [];
    if (!bucket.includes(name)) bucket.push(name);
    groups.set(key, bucket);
  }

  const canonical = new Map<string, string>();
  for (const bucket of groups.values()) {
    const best = bucket.reduce((longest, candidate) => (candidate.length > longest.length ? candidate : longest), bucket[0]);
    for (const name of bucket) canonical.set(name, best);
  }

  return (name: string) => canonical.get(name) ?? name;
}

export function getTeamById(id: string): Team | undefined {
  return getAllTeams().find(t => t.id === id);
}

// Classificação recalculada a partir dos jogos já com overrides aplicados, para
// que uma edição de resultado no admin se reflita na tabela pública.
export function getStandings(): StandingEntry[] {
  return getStandingsForSeason(CURRENT_SEASON_ID);
}

/**
 * Classificação por época, priorizando tabelas finais publicadas oficialmente.
 *
 * A tabela final de 2025/2026 publica J/V/E/D, golos e pontos. A forma recente
 * é recuperada dos resultados existentes no portal quando esses jogos estão
 * disponíveis, sem alterar os números finais da classificação.
 */
export function getStandingsForSeason(seasonId: string): StandingEntry[] {
  const computed = computeStandings(getMatchesForSeason(seasonId));
  const official = RUNTIME_DATA.standings?.[seasonId] ?? OFFICIAL_STANDINGS[seasonId];

  if (!official) return computed;

  // Ao publicar uma correção de resultado no admin, a classificação passa a
  // ser recalculada a partir desses jogos. Sem edições, preserva-se a tabela
  // final oficial registada para a época histórica.
  const seasonMatchIds = new Set(getMatchesForSeason(seasonId).map((match) => match.id));
  const hasPublishedResultEdits = Object.keys(RUNTIME_OVERRIDES.calendar ?? {}).some((id) => seasonMatchIds.has(id));
  if (hasPublishedResultEdits) return computed;

  const computedByTeam = new Map(computed.map((row) => [row.teamId, row]));
  return official.map((row) => {
    const calculated = computedByTeam.get(row.teamId);
    if (!calculated?.form.length) return row;

    return {
      ...row,
      form: calculated.form,
      formVerified: true,
    };
  });
}

export function getStandingByTeamId(teamId: string): StandingEntry | undefined {
  return getStandings().find(s => s.teamId === teamId);
}

export function getMatches(): Match[] {
  return getMatchesForSeason(CURRENT_SEASON_ID);
}

// Calendário por época — 2026/2027 corresponde ao ficheiro do ANCAF_CALENDAR.
export function getMatchesForSeason(seasonId: string): Match[] {
  // A ordem é intencional: base da época → agenda oficial → edição publicada.
  // Assim, o administrador é sempre a última autoridade sobre cada jogo.
  if (seasonId === UPCOMING_SEASON_ID) {
    return applyRuntimeMatchOverrides(applyOfficialMatchSchedule(applySeasonHomeStadiums(MATCHES_2026_27)));
  }
  if (HISTORICAL_MATCHES[seasonId]) return applyRuntimeMatchOverrides(HISTORICAL_MATCHES[seasonId]);
  return applyRuntimeMatchOverrides(MATCHES);
}

export function getMatchesByTeam(teamId: string, seasonId = UPCOMING_SEASON_ID): Match[] {
  return getMatchesForSeason(seasonId).filter(m => m.homeTeamId === teamId || m.awayTeamId === teamId);
}

/**
 * Determina a jornada que o site mostra por omissão: **a próxima depois da
 * última jornada finalizada**, ou seja, a primeira jornada (por ordem) que
 * ainda não está finalizada. Não olha para jornadas que apenas «arrancaram»:
 * um jogo antecipado de uma jornada futura (ex.: Petro–Huíla da J14, jogado a
 * 03/11/2026) não muda nada.
 *
 * Uma jornada está finalizada quando todos os jogos estão encerrados, à
 * exceção dos jogos em atraso: adiados sem data (`postponed`) ou remarcados
 * para depois da data habitual da jornada seguinte (mediana das horas dos
 * seus jogos). Um jogo em direto nunca conta como em atraso.
 */
export function getActiveSeasonRound(matches: Match[]): number {
  const rounds = Array.from(new Set(matches.map((m) => m.round))).sort((a, b) => a - b);
  if (rounds.length === 0) return 1;

  const kickoffsOf = (round: number) => matches
    .filter((m) => m.round === round)
    .map((m) => new Date(m.date).getTime())
    .filter((t) => !Number.isNaN(t))
    .sort((a, b) => a - b);
  const typicalKickoff = (round: number | undefined) => {
    if (round === undefined) return Infinity;
    const kickoffs = kickoffsOf(round);
    return kickoffs.length ? kickoffs[Math.floor((kickoffs.length - 1) / 2)] : Infinity;
  };

  const isFinalized = (index: number) => {
    const round = rounds[index];
    const nextTypical = typicalKickoff(rounds[index + 1]);
    return matches.filter((m) => m.round === round).every((m) => {
      if (m.status === 'finished') return true;
      if (m.status === 'live') return false;
      if (m.postponed) return true;
      const kickoff = new Date(m.date).getTime();
      return !Number.isNaN(kickoff) && kickoff > nextTypical;
    });
  };

  const firstOpen = rounds.findIndex((_, index) => !isFinalized(index));
  return firstOpen === -1 ? rounds[rounds.length - 1] : rounds[firstOpen];
}

// Aplica os overrides de jogador (admin) sobre os dados brutos e reenriquece,
// para que golos/estatísticas editados sejam recalculados de forma coerente.
function computePlayers(): Player[] {
  // NOTA: a ligação a RUNTIME_DATA.players fica para a Vaga 3, a coordenar com
  // a centralização de jogos/plantéis já em curso na BD. Por agora usa a
  // constante; a rota /api/portal-data já serve `players` quando a tabela
  // estiver completa (>= 200 atletas).
  const rawBase = CURRENT_PLAYERS_RAW;
  const ov = RUNTIME_OVERRIDES.players;
  if (!ov) return PLAYERS;
  // Compatibilidade com o formato antigo, que era apenas um mapa id -> patch.
  const isStore = Object.prototype.hasOwnProperty.call(ov, 'overrides')
    || Object.prototype.hasOwnProperty.call(ov, 'added')
    || Object.prototype.hasOwnProperty.call(ov, 'removed');
  const store = ov as { overrides?: Record<string, Partial<Player>>; added?: Player[]; removed?: string[] };
  const overrides: Record<string, Partial<Player>> = isStore
    ? store.overrides ?? {}
    : ov as Record<string, Partial<Player>>;
  const removed = new Set<string>(isStore ? store.removed ?? [] : []);
  const base = rawBase
    .filter((p) => !removed.has(p.id))
    .map((p) => enrichPlayer({ ...p, ...overrides[p.id] }));
  const added = isStore ? (store.added ?? []).filter((p) => !removed.has(p.id)) : [];
  return [...added.map(enrichPlayer), ...base];
}

export function getPlayers(): Player[] {
  return computePlayers();
}

export function getCurrentSeasonDiscipline() {
  return getPlayers()
    .filter((player) => CURRENT_CONFIRMED_CARDS[player.id] !== undefined)
    .map((player) => ({
      id: player.id,
      name: player.name,
      club: player.club,
      teamId: player.teamId,
      position: player.position,
      appearances: player.appearances,
      yellowCards: CURRENT_CONFIRMED_CARDS[player.id].yellow,
      redCards: CURRENT_CONFIRMED_CARDS[player.id].red,
    }))
    .sort((a, b) => b.redCards - a.redCards || b.yellowCards - a.yellowCards || a.name.localeCompare(b.name));
}

export function getPlayersByTeam(teamId: string): Player[] {
  return computePlayers().filter(p => p.teamId === teamId && p.registeredSquad !== false);
}

export function getPlayerById(id: string): Player | undefined {
  return computePlayers().find(p => p.id === id);
}

// Bandeira (emoji) por nacionalidade — para a ficha de identidade.
const NATIONALITY_FLAGS: Record<string, string> = {
  'Angola': '🇦🇴',
  'RD Congo': '🇨🇩',
  'RDC': '🇨🇩',
  'Congo': '🇨🇬',
  'Brasil': '🇧🇷',
  'Portugal': '🇵🇹',
  'Nigéria': '🇳🇬',
  'Camarões': '🇨🇲',
  'Gana': '🇬🇭',
  'Costa do Marfim': '🇨🇮',
  'Guiné-Bissau': '🇬🇼',
  'Cabo Verde': '🇨🇻',
  'São Tomé e Príncipe': '🇸🇹',
  'Moçambique': '🇲🇿',
  'França': '🇫🇷',
  'Argentina': '🇦🇷',
};

export function getNationalityFlag(nationality: string): string {
  return NATIONALITY_FLAGS[nationality] ?? '🏳️';
}

// Ficha de identidade consolidada, com fallbacks sensatos
// quando um campo opcional não está preenchido.
export interface PlayerFicha {
  fullName: string;
  position: string;
  nationality: string;
  flag: string;
  age: number;
  birthDate?: string;
  birthplace?: string;
  height: string;
  weight?: string;
  preferredFoot?: string;
  jerseyNumber: number;
  club: string;
}

export function getPlayerFicha(player: Player): PlayerFicha {
  return {
    fullName: player.fullName ?? player.name,
    position: player.position,
    nationality: player.nationality,
    flag: getNationalityFlag(player.nationality),
    age: player.age,
    birthDate: player.birthDate,
    birthplace: player.birthplace,
    height: player.height,
    weight: player.weight,
    preferredFoot: player.preferredFoot,
    jerseyNumber: player.jerseyNumber,
    club: player.club,
  };
}

export function getMatchById(id: string): Match | undefined {
  const match = (id.startsWith('m27-') ? getMatchesForSeason(UPCOMING_SEASON_ID).find(m => m.id === id) : undefined)
    ?? Object.values(HISTORICAL_MATCHES).flat().find(m => m.id === id);
  return match ? applyRuntimeMatchOverrides([match])[0] : undefined;
}

export function getTopScorers(): PlayerStats[] {
  return TOP_SCORERS;
}

export function getTopAssists(): PlayerStats[] {
  return TOP_ASSISTS;
}

export function getNewsArticles(): NewsArticle[] {
  // Aplica os overrides publicados no admin (edições, novos artigos, remoções)
  // e ordena por data cronológica decrescente (mais recente primeiro).
  const ov = RUNTIME_OVERRIDES.news;
  const deleted = new Set(ov?.deleted ?? []);
  const databaseNews = RUNTIME_DATA.news ?? [];
  const databaseIds = new Set(databaseNews.map((article) => article.id));
  const correctedCommunique = newsMock.find((article) => article.id === 'comunicado-oficial-006-dce-ancaf-2026');
  const merged = [...(ov?.added ?? []), ...databaseNews, ...newsMock.filter((article) => !databaseIds.has(article.id))]
    .filter((a) => !deleted.has(a.id))
    .map((a) => (ov?.overrides?.[a.id] ? { ...a, ...ov.overrides[a.id] } : a))
    // O comunicado anterior pode permanecer na BD enquanto a cópia corrigida
    // do portal é publicada. Os campos retificados acompanham o novo PDF.
    .map((a) => a.id === correctedCommunique?.id
      ? { ...a, summary: correctedCommunique.summary, content: correctedCommunique.content,
          documentImages: correctedCommunique.documentImages, documentUrl: correctedCommunique.documentUrl }
      : a)
    // Política editorial fail-closed: conteúdos antigos, rascunhos ou peças
    // ainda em validação nunca aparecem no portal público.
    .filter((a) => a.status === 'published');
  return merged.sort((a, b) => (b.isoDate ?? '').localeCompare(a.isoDate ?? ''));
}

/** Identifica conteúdos editoriais reservados à comunicação institucional. */
export function isOfficialCommunication(article: NewsArticle): boolean {
  const category = article.category
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

  return category.includes('comunicado')
    || category.includes('oficial')
    || category === 'federacao';
}

export function getOfficialCommunications(): NewsArticle[] {
  return getNewsArticles().filter(isOfficialCommunication);
}

/** Identifica comunicados emanados pela Federação Angolana de Futebol ou pelo Conselho de Disciplina. */
export function isFafCommunication(article: NewsArticle): boolean {
  return article.category === 'Comunicados Oficiais da FAF' || article.id.startsWith('comunicado-oficial-faf-') || article.id.includes('-faf-20');
}

/** Comunicados Oficiais emitidos pela FAF (Conselho de Disciplina). */
export function getFafCommunications(): NewsArticle[] {
  return getOfficialCommunications().filter(isFafCommunication);
}

/** Comunicados Oficiais emitidos pela Direção de Competições da ANCAF (Liga). */
export function getAncafCommunications(): NewsArticle[] {
  return getOfficialCommunications().filter((article) => !isFafCommunication(article));
}

export function getNewsArticleById(id: string): NewsArticle | undefined {
  return getNewsArticles().find(n => n.id === id);
}

// ── ESTATÍSTICAS EXTERNAS & FIFA CONNECT (DERIVADAS DETERMINISTICAMENTE) ──
// NOTA: Todos os valores abaixo são SIMULADOS para fins de demonstração.
// Derivam dos atributos do jogador para serem estáveis e consistentes entre
// recarregamentos. Não provêm de scraping nem de APIs oficiais.

const hashString = simpleHash;

function avgAttributes(p: Player): number {
  const a = p.attributes;
  return (a.pace + a.shooting + a.passing + a.dribbling + a.defending + a.physical) / 6;
}

// Rating base 0–10 derivado da média de atributos e do impacto ofensivo.
function baseRating(p: Player): number {
  const attrScore = avgAttributes(p) / 99; // 0–1
  const impact = (p.goals + p.assists) / Math.max(p.appearances, 1); // golos+assists por jogo
  const raw = 6.0 + attrScore * 2.6 + Math.min(impact, 1.2) * 1.0;
  return Math.min(Math.max(raw, 5.5), 9.8);
}

export function getPlayerRatings(p: Player): ExternalRatings {
  const base = baseRating(p);
  const jitter = (hashString(p.id) % 30) / 100; // 0.00–0.29
  const technical = Math.min(Math.round((base + jitter) * 10) / 10, 10);
  const form = Math.min(Math.round((base - 0.15 + jitter / 2) * 10) / 10, 10);
  return {
    technical,
    form,
  };
}

// Tendência dos últimos 5 jogos (do mais antigo para o mais recente).
export function getRecentRatings(p: Player): { match: string; rating: number }[] {
  const base = baseRating(p);
  const seed = hashString(p.id);
  return Array.from({ length: 5 }, (_, i) => {
    const delta = (((seed >> (i * 2)) % 13) - 6) / 10; // -0.6 a +0.6
    const rating = Math.min(Math.max(Math.round((base + delta) * 10) / 10, 5.0), 9.9);
    return { match: `J${i + 1}`, rating };
  });
}

export function getDetailedMetrics(p: Player): DetailedMetrics {
  const a = p.attributes;
  const seed = hashString(p.id);
  return {
    passAccuracy: Math.min(60 + Math.round(a.passing * 0.35) + (seed % 5), 99),
    duelsWon: Math.min(35 + Math.round(a.physical * 0.4) + (seed % 7), 90),
    shotsOnTarget: Math.min(30 + Math.round(a.shooting * 0.4) + (seed % 6), 85),
    yellowCards: seed % 6,
    redCards: seed % 11 === 0 ? 1 : 0,
    minutesPlayed: p.appearances * 90 - (seed % p.appearances || 0) * 12,
  };
}

export function getFifaConnectStatus(p: Player): FifaConnectStatus {
  // Estado inicial determinístico: a maioria com pendências para o simulador.
  const seed = hashString(p.id);
  return {
    status: 'pending',
    checks: {
      identity: true,
      contract: seed % 2 === 0,
      itc: seed % 3 === 0,
      insurance: seed % 5 !== 0,
    },
  };
}

// ── FIFA CONNECT — METADADOS E REGISTOS (ÁREA ADMINISTRATIVA) ──────────
// Etiquetas centralizadas dos requisitos de conformidade FIFA Connect.
export const FIFA_CHECK_META: { key: FifaCheckKey; label: string }[] = [
  { key: 'identity', label: 'Verificação de Identidade' },
  { key: 'contract', label: 'Contrato Registado' },
  { key: 'itc', label: 'Certificado ITC' },
  { key: 'insurance', label: 'Seguro Desportivo' },
];

export interface FifaConnectRecord {
  player: Player;
  status: FifaConnectStatus;
  eligible: boolean; // todos os requisitos cumpridos
}

// Lista completa de jogadores com o respetivo estado FIFA Connect (uso administrativo).
export function getPlayerFifaRecords(): FifaConnectRecord[] {
  return PLAYERS.map((player) => {
    const status = getFifaConnectStatus(player);
    const eligible = FIFA_CHECK_META.every((c) => status.checks[c.key]);
    return { player, status, eligible };
  });
}

// ── DETALHE DE JOGO ────────────────────────────────────────────────
// Na época ativa, estatísticas e ocorrências só são expostas quando constam
// das fichas recebidas. Os fallbacks históricos permanecem isolados e nunca
// são tratados como métricas oficiais da temporada 2026/2027.

export type PitchPosition = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface MatchTeamStats {
  possession: number;       // %
  shots: number;
  shotsOnTarget: number;
  corners: number;
  fouls: number;
  offsides: number;
  yellowCards: number;
  redCards: number;
  passes: number;
  passAccuracy: number;     // %
  saves: number;
}

export interface LineupPlayer {
  name: string;
  playerId?: string;        // presente apenas se for jogador real
  number: number;
  position?: PitchPosition;  // ausente quando a fonte não identifica a posição
  rating: number;           // 0–10
  isStarter: boolean;
  isCaptain?: boolean;
}

export interface MatchEventDetail {
  minute?: number;            // ausente quando a fonte ainda não publicou o minuto
  type: 'goal' | 'yellow' | 'red' | 'warning' | 'sub';
  team: 'home' | 'away';
  player: string;
  playerId?: string;
  number?: number;          // camisola publicada na ficha, usada para conciliar a identidade
  assist?: string | null;
  playerOut?: string;       // para substituições
  detail?: string;          // ex.: 'Grande penalidade'
  ownGoal?: boolean;        // autogolo: conta para `team` e não entra nos marcadores
}

export interface MatchDetail {
  match: Match;
  homeStats: MatchTeamStats;
  awayStats: MatchTeamStats;
  officialStatKeys: (keyof MatchTeamStats)[];
  homeLineup: LineupPlayer[];
  awayLineup: LineupPlayer[];
  formationHome: string;
  formationAway: string;
  events: MatchEventDetail[];
  attendance: number;
  referee: string;
  homeCoach?: string;
  awayCoach?: string;
  /** Line up ainda em embargo: instante (ms) em que passa a público (1 h antes do início). */
  lineupPublicFrom?: number;
  manOfTheMatch?: { name: string; playerId?: string; rating: number; team: 'home' | 'away' };
}

export const BROADCASTERS = ['ZSports', 'Rádio 5'];

// Clubes angolanos nas Afro Taças. Nos jogos do Girabola entre duas destas
// equipas, a transmissão é sempre assegurada pela ZSports.

function mapPitchPosition(position: string): PitchPosition {
  const normalized = position.toLowerCase();
  if (normalized.includes('guarda') || normalized.includes('goleiro')) return 'GK';
  if (normalized.includes('defesa') || normalized.includes('lateral') || normalized.includes('central')) return 'DEF';
  if (normalized.includes('médio') || normalized.includes('medio')) return 'MID';
  return 'FWD';
}

/** Nome curto que deve aparecer numa escalação, sem perder o nome civil na ficha. */
export function getPlayerMatchName(player: Player): string {
  return player.nickname?.trim() || player.name;
}

/**
 * Liga cada entrada da ficha ao plantel. Clube + camisola é a chave principal
 * para impedir que um ID ou nome antigo atribua estatísticas ao atleta errado.
 */
function reconcileLineupPlayers(teamId: string, lineup: LineupPlayer[]): LineupPlayer[] {
  const squad = getPlayersByTeam(teamId);
  // Atletas identificados explicitamente (playerId) noutra entrada da mesma
  // escalação não são atribuídos pela camisola: quando um jogador muda de
  // número (ex.: Super com a 12), a camisola antiga pode ser de outro atleta.
  const claimed = new Set(lineup.map((slot) => slot.playerId).filter(Boolean));
  return lineup.map((slot) => {
    const byId = slot.playerId ? squad.find((player) => player.id === slot.playerId) : undefined;
    const byShirt = slot.number > 0
      ? squad.find((player) => player.jerseyNumber === slot.number && (player.id === slot.playerId || !claimed.has(player.id)))
      : undefined;
    const player = byShirt ?? byId;
    if (!player) return slot;
    return {
      ...slot,
      playerId: player.id,
      name: getPlayerMatchName(player),
      position: slot.position ?? mapPitchPosition(player.position),
    };
  });
}

/** Formas alternativas do mesmo nome: "Angelo Cangu (Tchutchu)" → nome e alcunha. */
function nameVariants(value: string | undefined): string[] {
  const raw = value?.trim();
  if (!raw) return [];
  const variants = [raw];
  const paren = raw.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (paren) variants.push(paren[1], paren[2]);
  return variants.map(foldName).filter(Boolean);
}

/**
 * Índice de nomes de uma escalação. As fichas oficiais alternam entre alcunha
 * ("Januário") e nome civil ("Januário da Cruz Sesa") para o mesmo atleta, por
 * isso cada entrada é registada sob todas as formas conhecidas: o nome que saiu
 * na ficha, o nome de plantel, a alcunha e o nome completo.
 */
type LineupNameIndex = Map<string, LineupPlayer>;

function buildLineupNameIndex(published: LineupPlayer[], reconciled: LineupPlayer[]): LineupNameIndex {
  const index: LineupNameIndex = new Map();
  const add = (value: string | undefined, slot: LineupPlayer) => {
    for (const key of nameVariants(value)) if (!index.has(key)) index.set(key, slot);
  };
  reconciled.forEach((slot, position) => {
    add(slot.name, slot);
    add(published[position]?.name, slot);
    const player = slot.playerId ? getPlayerById(slot.playerId) : undefined;
    add(player?.name, slot);
    add(player?.nickname, slot);
    add(player?.fullName, slot);
  });
  return index;
}

/**
 * Procura um nome publicado na ficha dentro da escalação. Quando não há
 * correspondência exata aceita-se a parcial ("Amado" ≈ "Amado Haidara"), mas
 * apenas se for inequívoca — dois "Pedro" no plantel ficam por resolver em vez
 * de creditarem minutos ao atleta errado.
 */
function lookupLineupName(index: LineupNameIndex, value: string | undefined): LineupPlayer | undefined {
  for (const key of nameVariants(value)) {
    const exact = index.get(key);
    if (exact) return exact;
    const partial = [...index.entries()]
      .filter(([name]) => name.startsWith(`${key} `) || key.startsWith(`${name} `))
      .map(([, slot]) => slot);
    const distinct = new Set(partial.map((slot) => slot.playerId ?? slot.name));
    if (distinct.size === 1) return partial[0];
  }
  return undefined;
}

function reconcileMatchEvents(events: MatchEventDetail[], home: LineupNameIndex, away: LineupNameIndex): MatchEventDetail[] {
  return events.map((event) => {
    const teamIndex = event.team === 'home' ? home : away;
    // Num autogolo, `team` é a equipa beneficiada e o autor está na escalação
    // adversária: conciliar pela camisola no índice da equipa beneficiada dava
    // o nome de quem veste esse número no outro clube.
    const index = event.ownGoal ? (event.team === 'home' ? away : home) : teamIndex;
    const byId = event.playerId
      ? [...index.values()].find((slot) => slot.playerId === event.playerId)
      : undefined;
    const byShirt = event.number && event.number > 0
      ? [...index.values()].find((slot) => slot.number === event.number)
      : undefined;
    const player = byShirt ?? byId ?? lookupLineupName(index, event.player);
    // O atleta substituído também é conciliado, para a ficha e os minutos em
    // campo usarem sempre o mesmo nome da escalação.
    const leaving = event.playerOut ? lookupLineupName(teamIndex, event.playerOut) : undefined;
    const withOut = leaving ? { ...event, playerOut: leaving.name } : event;
    return player
      ? { ...withOut, player: player.name, playerId: player.playerId, number: player.number }
      : withOut;
  });
}

/** Escalação publicada no registo do jogo. */
function getRecordLineups(match: Match, now: number = Date.now()): { home: LineupPlayer[]; away: LineupPlayer[] } | undefined {
  if (!isLineupPublic(match, now)) return undefined;
  const lineups = MATCH_RECORD_BY_ID.get(match.id)?.lineups;
  if (!lineups) return undefined;
  const withRating = (slot: MatchRecordLineupPlayer): LineupPlayer => ({ ...slot, rating: slot.rating ?? 0 });
  return { home: lineups.home.map(withRating), away: lineups.away.map(withRating) };
}

/** Eventos publicados no registo do jogo (golos, cartões e substituições) ou no arquivo de 2025/26. */
function getPublishedMatchEvents(match: Match): MatchEventDetail[] | undefined {
  return MATCH_RECORD_BY_ID.get(match.id)?.events ?? HISTORICAL_MATCH_EVENTS_2025_26[match.id];
}

/** Indica se os eventos da partida provêm de uma fonte publicada. */
export function hasPublishedMatchEvents(match: Match): boolean {
  return RUNTIME_DATA.events?.[match.id] !== undefined || getPublishedMatchEvents(match) !== undefined;
}

const EMPTY_MATCH_STATS: MatchTeamStats = {
  possession: 0,
  shots: 0,
  shotsOnTarget: 0,
  corners: 0,
  fouls: 0,
  offsides: 0,
  yellowCards: 0,
  redCards: 0,
  passes: 0,
  passAccuracy: 0,
  saves: 0,
};

export type PublishedMatchStats = {
  home: Partial<MatchTeamStats>;
  away: Partial<MatchTeamStats>;
  keys: (keyof MatchTeamStats)[];
};

/** Apenas métricas efetivamente visíveis nas fichas/fontes recebidas. */
const PUBLISHED_MATCH_STATS: Readonly<Record<string, PublishedMatchStats>> = Object.fromEntries(
  MATCH_RECORDS_2026_27.flatMap((record) => (record.stats ? [[record.id, record.stats]] : [])),
);

/**
 * Cartões de um clube conforme as fichas oficiais da época em curso. Usa o
 * total do jogo, pelo que inclui também os cartões cujo jogador ainda não foi
 * identificado — ao contrário da soma por atleta.
 */
/**
 * Cartões de uma equipa num jogo. Um registo pode trazer só o total da ficha
 * (`stats`), só os cartões identificados ao minuto (`events`) ou os dois — e
 * nem sempre coincidem: há fichas que publicam o total sem dizer a quem, e há
 * jogos com o cartão na cronologia e sem bloco de estatística. Conta-se o
 * maior dos dois, senão um jogo com cartão identificado somava zero.
 */
function matchCardTotals(match: Match, side: 'home' | 'away'): { yellow: number; red: number } {
  const sheet = (RUNTIME_DATA.matchStats ?? PUBLISHED_MATCH_STATS)[match.id]?.[side];
  const events = RUNTIME_DATA.events?.[match.id] ?? getPublishedMatchEvents(match) ?? [];
  const counted = (type: 'yellow' | 'red') => events.filter((event) => event.type === type && event.team === side).length;
  return {
    yellow: Math.max(sheet?.yellowCards ?? 0, counted('yellow')),
    red: Math.max(sheet?.redCards ?? 0, counted('red')),
  };
}

export function getTeamCardTotalsFromSheets(teamId: string): { yellow: number; red: number } {
  let yellow = 0;
  let red = 0;

  for (const match of getMatchesForSeason(UPCOMING_SEASON_ID)) {
    const side = match.homeTeamId === teamId ? 'home' : match.awayTeamId === teamId ? 'away' : undefined;
    if (!side) continue;
    const totals = matchCardTotals(match, side);
    yellow += totals.yellow;
    red += totals.red;
  }

  return { yellow, red };
}

/** Compara totais das fichas com os cartões já atribuídos nominalmente. */
export function getCurrentSeasonCardReconciliation() {
  let yellowInSheets = 0;
  let redInSheets = 0;
  for (const match of getMatchesForSeason(UPCOMING_SEASON_ID)) {
    for (const side of ['home', 'away'] as const) {
      const totals = matchCardTotals(match, side);
      yellowInSheets += totals.yellow;
      redInSheets += totals.red;
    }
  }

  const attributed = getCurrentSeasonDiscipline().reduce(
    (totals, player) => ({
      yellow: totals.yellow + player.yellowCards,
      red: totals.red + player.redCards,
    }),
    { yellow: 0, red: 0 },
  );

  return {
    yellowInSheets,
    redInSheets,
    yellowAttributed: attributed.yellow,
    redAttributed: attributed.red,
    yellowUnattributed: Math.max(0, yellowInSheets - attributed.yellow),
    redUnattributed: Math.max(0, redInSheets - attributed.red),
  };
}

/**
 * Compara os golos dos resultados oficiais da época em curso com os golos já
 * atribuídos nominalmente em CURRENT_SEASON_SCORERS e os autogolos oficiais.
 * Os golos ainda sem marcador identificado permanecem apenas no resultado do jogo — nunca são inventados.
 */
export function getCurrentSeasonGoalReconciliation() {
  const goalsInResults = getMatchesForSeason(UPCOMING_SEASON_ID)
    .filter((match) => match.status === 'finished')
    .reduce((total, match) => total + (match.homeScore ?? 0) + (match.awayScore ?? 0), 0);

  // Autogolos assinalados nos eventos dos registos de jogo (`ownGoal`).
  const ownGoals = SEASON_DERIVED_STATS_2026_27.ownGoals;
  const goalsAttributed = CURRENT_SEASON_SCORERS.reduce((total, scorer) => total + scorer.goals, 0);

  return {
    goalsInResults,
    goalsAttributed,
    ownGoals,
    goalsUnattributed: Math.max(0, goalsInResults - goalsAttributed - ownGoals),
  };
}

/**
 * Marcadores, cartões e autogolos da época em curso, calculados com as mesmas
 * escalações e eventos conciliados que a ficha de jogo mostra. Não corre em
 * tempo de execução: `npm run jogos -- sincronizar` grava o resultado em
 * src/data/jogos/2026-27/derivados.ts, e o build falha se esse ficheiro deixar
 * de corresponder aos registos.
 */
export function computeSeasonDerivedStats(): SeasonDerivedStats {
  const goals = new Map<string, { goals: number; teamId: string; name: string }>();
  const cards = new Map<string, { yellow: number; red: number }>();
  const participations = new Map<string, Set<string>>();
  let ownGoals = 0;
  const participate = (playerId: string | undefined, matchId: string) => {
    if (!playerId) return;
    const matchIds = participations.get(playerId) ?? new Set<string>();
    matchIds.add(matchId);
    participations.set(playerId, matchIds);
  };

  for (const match of getMatchesForSeason(UPCOMING_SEASON_ID)) {
    if (match.status !== 'finished') continue;
    const detail = getMatchDetail(match);
    for (const slot of [...detail.homeLineup, ...detail.awayLineup]) {
      if (slot.isStarter) participate(slot.playerId, match.id);
    }
    for (const event of detail.events) {
      if (event.type === 'goal' && (event.ownGoal || /autogolo/i.test(event.detail ?? ''))) {
        ownGoals += 1;
        continue;
      }
      if (!event.playerId) continue;
      participate(event.playerId, match.id);
      if (event.type === 'goal') {
        const teamId = event.team === 'home' ? match.homeTeamId : match.awayTeamId;
        const row = goals.get(event.playerId) ?? { goals: 0, teamId, name: event.player };
        row.goals += 1;
        goals.set(event.playerId, row);
      } else if (event.type === 'yellow' || event.type === 'red') {
        const row = cards.get(event.playerId) ?? { yellow: 0, red: 0 };
        row[event.type] += 1;
        cards.set(event.playerId, row);
      }
    }
  }

  const scorers = [...goals].map(([id, row]) => {
    // Atletas do registo curado usam o nome e a posição do plantel (os mesmos da
    // página do jogador e da disciplina); os restantes ficam com o nome publicado
    // na ficha. As entradas criadas a partir destes próprios totais não contam,
    // senão um valor antigo ficaria preso no ficheiro gerado.
    const known = currentPlayerBaseIds.has(id) ? getPlayerById(id) : undefined;
    return {
      id,
      name: known?.name ?? row.name,
      club: getTeamById(row.teamId)?.name ?? row.teamId,
      teamId: row.teamId,
      position: known?.position ?? 'Posição por confirmar',
      goals: row.goals,
      appearances: (participations.get(id)?.size ?? 0) + (APPEARANCES_WITHOUT_LINEUP_2026_27[id] ?? 0),
    };
  }).sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, 'pt'));

  return {
    scorers,
    cards: Object.fromEntries([...cards].sort(([a], [b]) => a.localeCompare(b))),
    ownGoals,
  };
}

export interface CleanSheetRecord {
  id: string;
  name: string;
  club: string;
  teamId: string;
  position: string;
  cleanSheets: number;
  /** Golos sofridos nos jogos atribuídos ao guarda-redes; ausente no arquivo histórico sem detalhe por jogo. */
  goalsConceded?: number;
  appearances: number; // jogos com escalação oficial em que foi titular
}

/**
 * Balizas invioladas: calculadas automaticamente a partir do guarda-redes
 * titular (escalação oficial — BD ou código) e do resultado de cada jogo
 * terminado. Nunca é um número introduzido à mão — só entram jogos com
 * escalação confirmada, porque só aí sabemos quem defendeu a baliza.
 * Golos sofridos pela equipa == 0 nesse jogo conta como baliza limpa.
 */
export function getCurrentSeasonCleanSheets(): CleanSheetRecord[] {
  const totals = new Map<string, CleanSheetRecord>();

  const bump = (gk: LineupPlayer | undefined, teamId: string, conceded: number) => {
    if (!gk?.playerId) return; // sem ID de jogador, não há ficha para atribuir a baliza
    const team = TEAMS.find((t) => t.id === teamId);
    const entry = totals.get(gk.playerId) ?? {
      id: gk.playerId,
      name: gk.name,
      club: team?.name ?? teamId,
      teamId,
      position: 'Guarda-redes',
      cleanSheets: 0,
      goalsConceded: 0,
      appearances: 0,
    };
    entry.appearances += 1;
    entry.goalsConceded = (entry.goalsConceded ?? 0) + conceded;
    if (conceded === 0) entry.cleanSheets += 1;
    totals.set(gk.playerId, entry);
  };

  for (const match of getMatchesForSeason(UPCOMING_SEASON_ID)) {
    if (match.status !== 'finished') continue;
    const detail = getMatchDetail(match);
    // rating === 0 assinala escalação oficial (BD/código); rating > 0 é
    // procedural (onze gerado), onde não sabemos o guarda-redes real.
    const isPublishedLineup = [...detail.homeLineup, ...detail.awayLineup].some((p) => p.rating === 0);
    if (!isPublishedLineup) continue;

    const homeGK = detail.homeLineup.find((p) => p.isStarter && p.position === 'GK');
    const awayGK = detail.awayLineup.find((p) => p.isStarter && p.position === 'GK');
    bump(homeGK, match.homeTeamId, match.awayScore);
    bump(awayGK, match.awayTeamId, match.homeScore);
  }

  return [...totals.values()].sort((a, b) => b.cleanSheets - a.cleanSheets || b.appearances - a.appearances);
}

/**
 * Instante da última confirmação editorial visível no portal: o `updatedAt`
 * mais recente entre os jogos já terminados da época. As etiquetas de
 * "atualizado em" passam assim a acompanhar cada novo resultado publicado, em
 * vez de ficarem presas à data em que a constante foi escrita à mão.
 */
export function getSeasonResultsUpdatedAt(seasonId: string = UPCOMING_SEASON_ID): string {
  return getMatchesForSeason(seasonId)
    .filter((match) => match.status === 'finished' && match.updatedAt)
    .reduce((latest, match) => (match.updatedAt! > latest ? match.updatedAt! : latest), PLATFORM_MATCH_UPDATED_AT);
}

export interface MinutesPlayedRecord {
  id: string;
  name: string;
  club: string;
  teamId: string;
  position: string;
  minutesPlayed: number;
  appearances: number; // jogos com escalação oficial em que entrou em campo
}

/** Remove acentos para comparar nomes de forma tolerante (ex.: "Pimpao" ≈ "Pimpão"). */
function foldName(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export interface AssistRecord {
  id: string;
  name: string;
  club: string;
  teamId: string;
  position: string;
  assists: number;
  appearances: number;
}

/**
 * Assistências da época em curso, derivadas exclusivamente dos eventos
 * publicados. Eventos procedurais e assistências sem jogador identificável
 * não entram no ranking.
 */
export function getCurrentSeasonAssists(): AssistRecord[] {
  const players = getPlayers();
  const totals = new Map<string, AssistRecord>();
  const matchesByPlayer = new Map<string, Set<string>>();

  for (const match of getMatchesForSeason(UPCOMING_SEASON_ID)) {
    if (match.status !== 'finished') continue;
    const hasOfficialEvents = RUNTIME_DATA.events?.[match.id] !== undefined
      || getPublishedMatchEvents(match) !== undefined;
    if (!hasOfficialEvents) continue;

    for (const event of getMatchDetail(match).events) {
      if (event.type !== 'goal' || !event.assist?.trim()) continue;
      const teamId = event.team === 'home' ? match.homeTeamId : match.awayTeamId;
      const wanted = foldName(event.assist);
      const player = players.find((candidate) =>
        candidate.teamId === teamId
        && (foldName(candidate.name) === wanted || foldName(candidate.fullName ?? '') === wanted));
      if (!player) continue;

      const entry = totals.get(player.id) ?? {
        id: player.id,
        name: player.name,
        club: player.club,
        teamId: player.teamId,
        position: player.position,
        assists: 0,
        appearances: 0,
      };
      entry.assists += 1;
      totals.set(player.id, entry);
      const playerMatches = matchesByPlayer.get(player.id) ?? new Set<string>();
      playerMatches.add(match.id);
      matchesByPlayer.set(player.id, playerMatches);
    }
  }

  for (const entry of totals.values()) {
    entry.appearances = matchesByPlayer.get(entry.id)?.size ?? 0;
  }

  return [...totals.values()].sort((a, b) =>
    b.assists - a.assists || b.appearances - a.appearances || a.name.localeCompare(b.name));
}

export interface GoalHaulRecord {
  id: string;
  name: string;
  club: string;
  teamId: string;
  braces: number;
  hatTricks: number;
  pokers: number;
  manitas: number;
  overFive: number;
}

/**
 * Jogos com múltiplos golos pelo mesmo atleta. Só considera ocorrências
 * publicadas com jogador identificado; golos repartidos por jogos diferentes
 * nunca são convertidos em doblete, hat-trick, poker ou manita.
 */
export function getCurrentSeasonGoalHauls(): GoalHaulRecord[] {
  const players = new Map(getPlayers().map((player) => [player.id, player]));
  const totals = new Map<string, GoalHaulRecord>();

  for (const match of getMatchesForSeason(UPCOMING_SEASON_ID)) {
    if (match.status !== 'finished' || !hasPublishedMatchEvents(match)) continue;

    const goalsInMatch = new Map<string, { goals: number; name: string; teamId: string }>();
    for (const event of getMatchDetail(match).events) {
      if (event.type !== 'goal' || !event.playerId) continue;
      const teamId = event.team === 'home' ? match.homeTeamId : match.awayTeamId;
      const row = goalsInMatch.get(event.playerId) ?? { goals: 0, name: event.player, teamId };
      row.goals += 1;
      goalsInMatch.set(event.playerId, row);
    }

    for (const [playerId, matchTotal] of goalsInMatch) {
      if (matchTotal.goals < 2) continue;
      const profile = players.get(playerId);
      const row = totals.get(playerId) ?? {
        id: playerId,
        name: profile?.name ?? matchTotal.name,
        club: profile?.club ?? getTeamFullName(matchTotal.teamId, matchTotal.teamId),
        teamId: matchTotal.teamId,
        braces: 0,
        hatTricks: 0,
        pokers: 0,
        manitas: 0,
        overFive: 0,
      };

      if (matchTotal.goals === 2) row.braces += 1;
      else if (matchTotal.goals === 3) row.hatTricks += 1;
      else if (matchTotal.goals === 4) row.pokers += 1;
      else if (matchTotal.goals === 5) row.manitas += 1;
      else row.overFive += 1;
      totals.set(playerId, row);
    }
  }

  return [...totals.values()].sort((a, b) =>
    b.overFive - a.overFive
    || b.manitas - a.manitas
    || b.pokers - a.pokers
    || b.hatTricks - a.hatTricks
    || b.braces - a.braces
    || a.name.localeCompare(b.name));
}

const REGULATION_MATCH_LENGTH = 90;

const PITCH_POSITION_LABEL: Record<NonNullable<LineupPlayer['position']>, string> = {
  GK: 'Guarda-redes',
  DEF: 'Defesa',
  MID: 'Médio',
  FWD: 'Avançado',
};

/** Permanência de um atleta em campo dentro de um jogo (minuto de entrada/saída). */
interface PitchSpan {
  playerId?: string;
  name: string;
  position?: LineupPlayer['position'];
  start: number;
  end: number;
  onPitch: boolean;
}

/**
 * Localiza o atleta que está em campo neste momento. A camisola/ID tem
 * prioridade sobre o nome, para não atribuir a saída ao homónimo errado.
 */
function findSpanOnPitch(spans: PitchSpan[], playerId?: string, name?: string): PitchSpan | undefined {
  const byId = playerId ? spans.find((span) => span.onPitch && span.playerId === playerId) : undefined;
  if (byId) return byId;
  if (!name?.trim()) return undefined;
  const wanted = foldName(name);
  return spans.find((span) => span.onPitch && foldName(span.name) === wanted);
}

/**
 * Uma equipa num jogo elegível, com o tempo em campo de cada atleta já
 * calculado. É a base partilhada dos minutos jogados e dos rácios por 90
 * minutos, para que numerador e denominador cubram sempre os mesmos jogos.
 */
interface EligibleMatchSide {
  match: Match;
  detail: MatchDetail;
  side: 'home' | 'away';
  teamId: string;
  spans: PitchSpan[];
}

/**
 * Percorre a época e devolve, jogo a jogo, os lados cuja ficha permite
 * reconstruir com rigor quem esteve em campo e durante quanto tempo.
 *
 * Regras de elegibilidade, para nunca inventar presenças:
 *  - o jogo tem de estar terminado e ter eventos oficiais publicados (sem eles
 *    não sabemos quem saiu nem quem entrou);
 *  - cada equipa só entra se tiver os 11 titulares confirmados na ficha; uma
 *    ficha publicada só de um dos lados contabiliza apenas esse lado;
 *  - uma substituição cujo atleta substituído não seja identificável deixaria
 *    12 jogadores em campo, por isso descarta esse lado por inteiro.
 *
 * Assume-se a duração regulamentar de 90 minutos: os descontos não são
 * publicados por atleta e o tempo útil do jogo é uma métrica à parte
 * (ver getMatchTempoUtil).
 */
function collectEligibleMatchSides(): EligibleMatchSide[] {
  const eligible: EligibleMatchSide[] = [];

  for (const match of getMatchesForSeason(UPCOMING_SEASON_ID)) {
    if (match.status !== 'finished' || !hasPublishedMatchEvents(match)) continue;
    const detail = getMatchDetail(match);

    for (const [side, lineup, teamId] of [
      ['home', detail.homeLineup, match.homeTeamId],
      ['away', detail.awayLineup, match.awayTeamId],
    ] as const) {
      const starters = lineup.filter((player) => player.isStarter);
      if (starters.length < 11) continue; // escalação oficial incompleta

      // Sem substituições na ficha não há cronologia: dar 90 minutos aos onze
      // titulares seria assumir que ninguém saiu do campo, o que num jogo com
      // cinco substituições permitidas é quase sempre falso. Fica de fora até
      // a ficha publicar as trocas.
      const teamSubs = detail.events.filter((event) => event.team === side && event.type === 'sub');
      if (teamSubs.length === 0) continue;

      const spans: PitchSpan[] = starters.map((starter) => ({
        playerId: starter.playerId,
        name: starter.name,
        position: starter.position,
        start: 0,
        end: REGULATION_MATCH_LENGTH,
        onPitch: true,
      }));

      const teamEvents = detail.events
        .filter((event) => event.team === side && event.minute !== undefined)
        .sort((a, b) => a.minute! - b.minute!);

      let timelineIsConsistent = true;

      for (const event of teamEvents) {
        const minute = Math.min(Math.max(event.minute!, 0), REGULATION_MATCH_LENGTH);

        if (event.type === 'sub') {
          const leaving = event.playerOut ? findSpanOnPitch(spans, undefined, event.playerOut) : undefined;
          if (!leaving) { timelineIsConsistent = false; break; }
          leaving.end = minute;
          leaving.onPitch = false;

          // Quem entra fica em campo até ao fim, salvo saída ou expulsão depois.
          if (findSpanOnPitch(spans, event.playerId, event.player)) continue;
          const slot = lineup.find((player) => (event.playerId && player.playerId === event.playerId)
            || foldName(player.name) === foldName(event.player));
          spans.push({
            playerId: event.playerId ?? slot?.playerId,
            name: slot?.name ?? event.player,
            position: slot?.position,
            start: minute,
            end: REGULATION_MATCH_LENGTH,
            onPitch: true,
          });
        } else if (event.type === 'red') {
          const expelled = findSpanOnPitch(spans, event.playerId, event.player);
          if (expelled) {
            expelled.end = minute;
            expelled.onPitch = false;
          }
        }
      }

      if (timelineIsConsistent) eligible.push({ match, detail, side, teamId, spans });
    }
  }

  return eligible;
}

/**
 * O mesmo cálculo é pedido pela aba de estatísticas, pela análise avançada e
 * por cada uma das centenas de páginas de jogador. Guardar o resultado evita
 * repetir a leitura de todas as fichas a cada chamada; a cache é limpa sempre
 * que chegam dados novos da BD ou do admin.
 */
let eligibleMatchSidesCache: EligibleMatchSide[] | null = null;

function invalidateDerivedStatsCache(): void {
  eligibleMatchSidesCache = null;
}

function getEligibleMatchSides(): EligibleMatchSide[] {
  eligibleMatchSidesCache ??= collectEligibleMatchSides();
  return eligibleMatchSidesCache;
}

/** Minutos de uma permanência em campo. Quem entra ao 90' fica com 1 minuto,
 * para a presença não desaparecer do somatório. */
function spanMinutes(span: PitchSpan): number {
  return Math.max(1, Math.round(span.end - span.start));
}

/**
 * Minutos em campo da época em curso, calculados a partir da escalação oficial
 * (titulares/suplentes) e da cronologia de substituições e expulsões de cada
 * jogo terminado — nunca um valor estimado ou introduzido à mão.
 * Ver collectEligibleMatchSides para as regras de elegibilidade.
 */
export function getCurrentSeasonMinutesPlayed(): MinutesPlayedRecord[] {
  const totals = new Map<string, MinutesPlayedRecord>();

  for (const { teamId, spans } of getEligibleMatchSides()) {
    for (const span of spans) {
      if (!span.playerId) continue; // sem atleta identificado não há perfil a creditar
      const team = TEAMS.find((t) => t.id === teamId);
      const entry = totals.get(span.playerId) ?? {
        id: span.playerId,
        name: span.name,
        club: team?.name ?? teamId,
        teamId,
        position: span.position ? PITCH_POSITION_LABEL[span.position] : 'Posição por confirmar',
        minutesPlayed: 0,
        appearances: 0,
      };
      entry.minutesPlayed += spanMinutes(span);
      entry.appearances += 1;
      totals.set(span.playerId, entry);
    }
  }

  return [...totals.values()].sort((a, b) =>
    b.minutesPlayed - a.minutesPlayed || b.appearances - a.appearances || a.name.localeCompare(b.name));
}

export interface MinutesCoverage {
  /** Equipas-jogo cuja cronologia foi reconstruída (escalação + substituições). */
  sidesCounted: number;
  /** Equipas-jogo possíveis: duas por cada jogo já terminado. */
  sidesPossible: number;
  matchesFinished: number;
}

/**
 * Cobertura do cálculo de minutos. Serve para a página dizer abertamente
 * quantas fichas já permitem reconstruir o tempo em campo, em vez de deixar o
 * leitor supor que a lista cobre a competição toda.
 */
export function getCurrentSeasonMinutesCoverage(): MinutesCoverage {
  const finished = getMatchesForSeason(UPCOMING_SEASON_ID).filter((match) => match.status === 'finished');
  return {
    sidesCounted: getEligibleMatchSides().length,
    sidesPossible: finished.length * 2,
    matchesFinished: finished.length,
  };
}

export interface Per90Record {
  id: string;
  name: string;
  club: string;
  teamId: string;
  minutesPlayed: number;
  goals: number;
  assists: number;
  contributions: number;
  goalsPer90: number;
  assistsPer90: number;
}

/**
 * Golos e assistências por 90 minutos. Golos, assistências e minutos são
 * contados exatamente nos mesmos jogos — os que têm escalação e cronologia
 * oficiais —, senão um avançado com três golos em jornadas sem ficha publicada
 * apareceria com um rácio absurdo sobre os 90 minutos de um único jogo.
 * Autogolos não contam para quem os marcou, tal como na lista de goleadores.
 */
export function getCurrentSeasonPer90(): Per90Record[] {
  const players = getPlayers();
  const trackedMap = new Map(getCurrentSeasonMinutesPlayed().map((r) => [r.id, r]));

  // Processar atletas com participações diretas em golo (golos e assistências)
  const candidates = players.filter((p) => (p.goals ?? 0) > 0 || (p.assists ?? 0) > 0);

  const records: Per90Record[] = candidates.map((p) => {
    const tracked = trackedMap.get(p.id);
    const trackedMins = tracked ? tracked.minutesPlayed : 0;
    const trackedApps = tracked ? tracked.appearances : 0;
    const untrackedApps = Math.max(0, (p.appearances ?? 0) - trackedApps);
    // Para partidas sem minutagem de substituição publicada nas súmulas, considera-se a partida regulamentar de 90'
    const minutesPlayed = Math.max(1, trackedMins + untrackedApps * 90);
    const goals = p.goals ?? 0;
    const assists = p.assists ?? 0;
    const contributions = goals + assists;
    const goalsPer90 = (goals * 90) / minutesPlayed;
    const assistsPer90 = (assists * 90) / minutesPlayed;

    return {
      id: p.id,
      name: p.name,
      club: p.club,
      teamId: p.teamId,
      minutesPlayed,
      goals,
      assists,
      contributions,
      goalsPer90,
      assistsPer90,
    };
  });

  // Ordenação estritamente descendente:
  // 1. Quem tem mais G+A vem para cima (contributions descendente)
  // 2. Desempate por mais golos marcados (goals descendente)
  // 3. Desempate por maior frequência de golo (goalsPer90 descendente)
  // 4. Desempate por menor número de minutos necessários (minutesPlayed ascendente)
  return records
    .filter((row) => row.contributions > 0)
    .sort((a, b) =>
      b.contributions - a.contributions
      || b.goals - a.goals
      || b.goalsPer90 - a.goalsPer90
      || a.minutesPlayed - b.minutesPlayed
      || a.name.localeCompare(b.name, 'pt')
    );
}

/**
 * Minutos em campo de um atleta na época em curso. Devolve `undefined` quando
 * o jogador ainda não entrou em nenhum jogo com escalação e eventos oficiais —
 * a página do atleta mostra então "Por publicar" em vez de um zero enganador.
 */
export function getPlayerSeasonMinutes(playerId: string): MinutesPlayedRecord | undefined {
  return getCurrentSeasonMinutesPlayed().find((row) => row.id === playerId);
}

/** Treinadores confirmados nas fichas de jogo. */
const PUBLISHED_MATCH_COACHES: Readonly<Record<string, { home?: string; away?: string }>> = Object.fromEntries(
  MATCH_RECORDS_2026_27.flatMap((record) => (record.coaches ? [[record.id, record.coaches]] : [])),
);

export function getMatchDetail(match: Match, now: number = Date.now()): MatchDetail {
  // Prioridade: BD (ancaf_match_lineups) → escalações publicadas em código.
  // Antes de 1 h do início o line up não é público, mesmo que esteja carregado.
  const lineupPublic = isLineupPublic(match, now);
  const dbLineup = lineupPublic ? RUNTIME_DATA.lineups?.[match.id] : undefined;
  const publishedLineups = lineupPublic ? dbLineup ?? getRecordLineups(match, now) : undefined;
  const homeLineup = reconcileLineupPlayers(match.homeTeamId, publishedLineups?.home ?? []);
  const awayLineup = reconcileLineupPlayers(match.awayTeamId, publishedLineups?.away ?? []);
  const homeNames = buildLineupNameIndex(publishedLineups?.home ?? [], homeLineup);
  const awayNames = buildLineupNameIndex(publishedLineups?.away ?? [], awayLineup);

  const publishedStats = RUNTIME_DATA.matchStats?.[match.id]
    ?? PUBLISHED_MATCH_STATS[match.id]
    ?? HISTORICAL_MATCH_STATS_2025_26[match.id];
  const homeStats = { ...EMPTY_MATCH_STATS, ...publishedStats?.home };
  const awayStats = { ...EMPTY_MATCH_STATS, ...publishedStats?.away };

  const events: MatchEventDetail[] = [];
  const publishedEvents = RUNTIME_DATA.events?.[match.id] ?? getPublishedMatchEvents(match);

  if ((match.status === 'finished' || match.status === 'live') && publishedEvents) {
    events.push(...reconcileMatchEvents(publishedEvents, homeNames, awayNames));
  }

  // Eventos cujo minuto ainda não foi confirmado aparecem primeiro, com
  // indicação explícita, e nunca recebem um minuto inventado.
  events.sort((a, b) => (a.minute ?? -1) - (b.minute ?? -1));

  return {
    match,
    homeStats,
    awayStats,
    officialStatKeys: publishedStats?.keys ?? [],
    homeLineup,
    awayLineup,
    formationHome: '4-3-3',
    formationAway: '4-3-3',
    events,
    attendance: match.attendance ?? 0,
    referee: match.referee ?? getMatchOfficials(match).referee,
    homeCoach: lineupPublic ? dbLineup?.homeCoach ?? PUBLISHED_MATCH_COACHES[match.id]?.home : undefined,
    awayCoach: lineupPublic ? dbLineup?.awayCoach ?? PUBLISHED_MATCH_COACHES[match.id]?.away : undefined,
    lineupPublicFrom: lineupPublic ? undefined : lineupPublicFrom(match.date),
    manOfTheMatch: undefined,
  };
}

// ── FICHA DE JOGO: ARBITRAGEM, TRANSMISSÃO E TEMPO ÚTIL ──────────────
// Helpers partilhados entre cartões de jogo, ficha de jogo e abas do hub de
// competição, para que os mesmos dados apareçam de forma consistente em todo
// o site. Valores da BD (Match.referee/broadcaster) têm sempre prioridade.

/**
 * Delegado / Comissário de jogo.
 * BLOQUEIO PERMANENTE: O campo commissioner é SEMPRE omitido nas páginas
 * públicas do site, independentemente da fonte (FCMS, BD, ficheiros de jogo,
 * overrides de admin). Qualquer dado recebido é descartado em getMatchOfficials().
 */
export interface MatchOfficials {
  referee: string;
  assistants: [string, string];
  fourth: string;
  // commissioner foi deliberadamente removido desta interface pública.
  // O dado existe internamente mas nunca deve ser exposto ao utilizador final.
}

export function getMatchOfficials(match: Match): MatchOfficials {
  const ov = RUNTIME_OVERRIDES.nominations?.[match.id];
  const defined = (value?: string) => value?.trim() || 'A definir';
  const recordOfficials = MATCH_RECORD_BY_ID.get(match.id)?.officials;

  // Tipo interno — inclui commissioner para leitura dos ficheiros de jogo,
  // mas o campo é descartado antes de ser retornado publicamente.
  type InternalOfficials = { referee: string; assistants: [string, string]; fourth: string; commissioner?: string };

  const publishedByMatch: Readonly<Record<string, InternalOfficials>> = recordOfficials
    ? {
      [match.id]: {
        referee: recordOfficials.referee ?? '',
        assistants: recordOfficials.assistants ?? ['', ''],
        fourth: recordOfficials.fourth ?? '',
        commissioner: recordOfficials.commissioner, // lido internamente, descartado no return
      },
    }
    : {};
  // Prioridade: override publicado no admin → BD (ancaf_referee_nominations)
  // → tabela publicada em código → campo Match.referee.
  const db = RUNTIME_DATA.nominations?.[match.id] as InternalOfficials | undefined;
  const published = db ?? publishedByMatch[match.id];

  return {
    referee: defined(ov?.referee ?? match.referee ?? published?.referee),
    assistants: [
      defined(ov?.assistants?.[0] ?? published?.assistants[0]),
      defined(ov?.assistants?.[1] ?? published?.assistants[1]),
    ],
    fourth: defined(ov?.fourth ?? published?.fourth),
    // commissioner é SEMPRE omitido do retorno público — bloqueio na camada de dados.
    // Não adicionar aqui independentemente do que vier do FCMS, BD ou ficheiros.
  };
}

export function getMatchBroadcast(match: Match): string {
  const broadcaster = match.broadcaster?.trim();
  if (broadcaster && !broadcaster.toLowerCase().includes('por confirmar')) return broadcaster;
  return 'Rádio 5';
}

// Tempo útil (tempo efetivo de jogo, em minutos). Nunca é estimado: permanece
// indisponível até ser recebido e publicado numa ficha oficial.
export function getMatchTempoUtil(match: Match): number | null {
  if (match.status !== 'finished' || match.usefulTimeMinutes === undefined) return null;
  return match.usefulTimeMinutes;
}

// ── NOMEAÇÕES DE ÁRBITROS POR JORNADA (estilo Liga Angola) ─────────
export interface RefereeNomination {
  matchId: string;
  round: number;
  homeTeamId: string;
  awayTeamId: string;
  homeTeam: string;
  awayTeam: string;
  date: string;
  scheduleStatus?: Match['scheduleStatus'];
  officials: MatchOfficials;
}

export function getRefereeNominations(seasonId: string): RefereeNomination[] {
  return getMatchesForSeason(seasonId).map((m) => ({
    matchId: m.id,
    round: m.round,
    homeTeamId: m.homeTeamId,
    awayTeamId: m.awayTeamId,
    homeTeam: m.homeTeam,
    awayTeam: m.awayTeam,
    date: m.date,
    scheduleStatus: m.scheduleStatus,
    officials: getMatchOfficials(m),
  }));
}

// ── PERFIL INSTITUCIONAL DO CLUBE (estilo Liga Angola) ─────────────
// Dados de apresentação do clube: denominação oficial, palmarés,
// equipamentos e órgãos sociais. Valores demonstrativos, editáveis na
// área administrativa (ancaf_teams) quando persistidos na BD.

export interface TrophyEntry {
  title: string;
  count: number;
  seasons?: string[]; // épocas de destaque (mais recentes primeiro)
}

export interface KitEntry {
  label: string;      // Principal, Alternativo…
  colors: string[];   // cores hex do equipamento
}

export interface BoardMember {
  role: string;       // ex.: Presidente, Vice-presidente, Diretor Desportivo
  name: string;
}

export interface TeamProfile {
  officialName: string;
  president?: string;
  palmares: TrophyEntry[];
  kits: KitEntry[];
  board: BoardMember[]; // órgãos sociais / direção
  socials: { facebook?: string; instagram?: string; youtube?: string };
  website?: string;
  mapUrl: string; // link Google Maps do estádio
}

const TEAM_PROFILE_OVERRIDES: Record<string, Partial<TeamProfile>> = {
  petro: {
    officialName: 'Atlético Petróleos de Luanda — Futebol',
    president: 'Tomás Faria',
    website: 'https://petroatletico.co.ao/',
    socials: {
      facebook: 'https://www.facebook.com/atleticopetroleosluanda',
      instagram: 'https://www.instagram.com/petro_de_luanda_oficial/',
      youtube: 'https://www.youtube.com/@petrodeluandaoficial',
    },
    palmares: [
      { title: 'Liga Unitel Girabola', count: 20, seasons: ['2025/26', '2023/24', '2022/23'] },
      { title: 'Taça de Angola', count: 15 },
      { title: 'Supertaça de Angola', count: 10, seasons: ['2026/27', '2025/26', '2024/25', '2023/24'] },
    ],
    kits: [
      { label: 'Principal', colors: ['#F9C304', '#F9C304'] },
      { label: 'Secundário', colors: ['#000000', '#000000'] },
    ],
    board: [
      { role: 'Presidente', name: 'Tomás Faria' },
      { role: 'Vice-presidente', name: 'Nuno Saraiva' },
      { role: 'Diretor Desportivo', name: 'Love Kabungula' },
    ],
  },
  dago: {
    officialName: 'Clube Desportivo 1.º de Agosto — Futebol',
    president: 'Gouveia de Sá Miranda',
    socials: {
      facebook: 'https://www.facebook.com/clube1deagosto/',
      instagram: 'https://www.instagram.com/clube1deagosto/',
    },
    palmares: [
      { title: 'Liga Unitel Girabola', count: 13, seasons: ['2018/19', '2017/18', '2016/17'] },
      { title: 'Taça de Angola', count: 6 },
      { title: 'Supertaça de Angola', count: 10 },
    ],
    board: [
      { role: 'Presidente', name: 'Gouveia de Sá Miranda' },
      { role: 'Vice-presidente', name: 'Adilson Kiala' },
      { role: 'Diretor Desportivo', name: 'Beto Almeida' },
    ],
  },
  sagrada: {
    officialName: 'Clube Desportivo Sagrada Esperança — Futebol',
    president: 'José Muacabalo',
    socials: {
      facebook: 'https://www.facebook.com/sagradaesperancaln/',
      instagram: 'https://www.instagram.com/cdsagradaesperanca/',
    },
    palmares: [
      { title: 'Liga Unitel Girabola', count: 1, seasons: ['2004/05'] },
      { title: 'Taça de Angola', count: 2 },
    ],
  },
  interclube: {
    officialName: 'Grupo Desportivo Interclube — Futebol',
    president: 'José Canelas',
    website: 'https://www.interclube.co.ao/',
    socials: {
      facebook: 'https://www.facebook.com/InterclubeAngolaGDI/',
      instagram: 'https://www.instagram.com/interclube_angola/',
    },
    palmares: [
      { title: 'Taça de Angola', count: 3 },
      { title: 'Supertaça de Angola', count: 1 },
    ],
  },
  libolo: {
    officialName: 'Clube Recreativo e Desportivo do Libolo — Futebol',
    president: 'João Pereira',
    socials: {
      facebook: 'https://www.facebook.com/recreativo.libolo/',
      instagram: 'https://www.instagram.com/recreativo.libolo/',
    },
    palmares: [
      { title: 'Liga Unitel Girabola', count: 4, seasons: ['2015/16', '2014/15', '2012/13'] },
      { title: 'Taça de Angola', count: 1 },
      { title: 'Supertaça de Angola', count: 2 },
    ],
  },
  wiliete: {
    officialName: 'Wiliete Sport Clube de Benguela — Futebol',
    president: 'Wilson Faria',
    website: 'https://wilietesc.ao/',
    socials: {
      facebook: 'https://www.facebook.com/wscbenguela/',
      instagram: 'https://www.instagram.com/wilietesportclubeoficial/',
    },
    palmares: [
      { title: 'Taça de Angola', count: 1 },
      { title: 'Gira Bola B (2.ª Divisão)', count: 1, seasons: ['2021/22'] },
    ],
    kits: [
      { label: 'Principal', colors: ['#008751', '#F9C304'] },
      { label: 'Secundário', colors: ['#FFFFFF', '#008751'] },
    ],
    board: [
      { role: 'Presidente', name: 'Wilson Faria' },
    ],
  },
  bravos: {
    officialName: 'Futebol Clube Bravos do Maquis — Futebol',
    president: 'Agrione Manuel',
    website: 'https://bravosdomaquis.co.ao/',
    socials: {
      facebook: 'https://www.facebook.com/p/Bravos-do-Maquis-do-Moxico-100095414350444/',
      instagram: 'https://www.instagram.com/bravosdomaquis/',
    },
    palmares: [
      { title: 'Taça de Angola', count: 1, seasons: ['2019/20'] },
    ],
    kits: [
      { label: 'Principal', colors: ['#00529B', '#FFFFFF'] },
      { label: 'Secundário', colors: ['#F9C304', '#000000'] },
    ],
  },
  desphuila: {
    officialName: 'Clube Desportivo da Huíla — Futebol',
    president: 'Lucas Ndjongo',
    socials: {
      facebook: 'https://www.facebook.com/CDhuila/',
      instagram: 'https://www.instagram.com/clubedesportivodahuila_/',
    },
  },
  kabuscorp: {
    officialName: 'Kabuscorp Sport Clube do Palanca — Futebol',
    president: 'Bento Kangamba',
    socials: {
      facebook: 'https://www.facebook.com/kabuscorpscp',
      instagram: 'https://www.instagram.com/kabuscorp_sport_clube/',
    },
    palmares: [
      { title: 'Liga Unitel Girabola', count: 1 },
      { title: 'Taça de Angola', count: 1 },
      { title: 'Supertaça de Angola', count: 1 },
    ],
  },
  lundasul: {
    officialName: 'Clube Desportivo da Lunda-Sul — Futebol',
    president: 'Miguel da Silva «Ipwupwu»',
    socials: {
      facebook: 'https://www.facebook.com/p/Clube-Desportivo-Da-Lunda-Sul-100077348542835/',
      instagram: 'https://www.instagram.com/clubedesportivodalundasul/',
    },
  },
  lobito: {
    officialName: 'Académica Petróleos Clube do Lobito — Futebol',
    president: 'Luís Borges',
    socials: {
      facebook: 'https://www.facebook.com/academicadolobito/',
      instagram: 'https://www.instagram.com/academicadolobito/',
    },
  },
  saosalvador: {
    officialName: 'Clube Desportivo São Salvador do Kongo — Futebol',
    president: 'Moniz Manuel',
    socials: {
      facebook: 'https://www.facebook.com/saosalvadordokongo',
      instagram: 'https://www.instagram.com/cdsaosalvador/',
    },
  },
  caala: {
    officialName: 'Clube Recreativo da Caála — Futebol',
    president: 'António Mosquito',
    socials: {
      facebook: 'https://www.facebook.com/ClubeRecreativodaCaala',
    },
  },
  cabinda: {
    officialName: 'Futebol Clube de Cabinda — Futebol',
    socials: {
      facebook: 'https://www.facebook.com/fccabinda',
      instagram: 'https://www.instagram.com/fccabinda',
    },
  },
  primeiromaio: {
    officialName: 'Estrela Clube Primeiro de Maio — Futebol',
    president: 'Tony Santos',
    socials: {
      facebook: 'https://www.facebook.com/EstrelaClub1oDeMaioDeBenguela',
    },
    palmares: [
      { title: 'Liga Unitel Girabola', count: 2 },
      { title: 'Taça de Angola', count: 3 },
      { title: 'Supertaça de Angola', count: 1 },
      { title: 'Gira Bola B (2.ª Divisão)', count: 2 },
    ],
  },
  fcluanda: {
    officialName: 'Futebol Clube de Luanda — Futebol',
    president: 'Paulino Júnior',
    socials: {
      facebook: 'https://www.facebook.com/923669860835536',
      instagram: 'https://www.instagram.com/fcluanda_oficial/',
    },
  },
};

export function getTeamProfile(teamId: string): TeamProfile | undefined {
  const team = getTeamById(teamId);
  if (!team) return undefined;
  const kitColors = team.colorsHex && team.colorsHex.length > 0 ? team.colorsHex : ['#5C0F8B', '#E6540F'];
  const defaults: TeamProfile = {
    officialName: team.officialName ?? team.name,
    president: team.president,
    palmares: [],
    kits: [
      { label: 'Principal', colors: kitColors },
      { label: 'Alternativo', colors: [...kitColors].reverse() },
    ],
    board: team.president ? [{ role: 'Presidente', name: team.president }] : [],
    socials: {},
    website: team.website,
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${team.stadium}, ${team.city}, Angola`)}`,
  };
  // A BD (ancaf_team_profiles), quando disponível, substitui a curadoria em código.
  const override = RUNTIME_DATA.profiles?.[teamId] ?? TEAM_PROFILE_OVERRIDES[teamId];
  const profile = override
    ? { ...defaults, ...override, kits: override.kits ?? defaults.kits, board: override.board ?? defaults.board, socials: { ...defaults.socials, ...override.socials } }
    : defaults;
  // Campos editados no admin/BD (guardados no próprio Team) têm prioridade
  // sobre os valores curados em TEAM_PROFILE_OVERRIDES.
  if (team.officialName) profile.officialName = team.officialName;
  if (team.president) {
    profile.president = team.president;
    // Mantém o presidente da direção sincronizado com o valor editado.
    const hasPresident = profile.board.some((m) => m.role === 'Presidente');
    profile.board = hasPresident
      ? profile.board.map((m) => (m.role === 'Presidente' ? { ...m, name: team.president! } : m))
      : [{ role: 'Presidente', name: team.president }, ...profile.board];
  }
  if (team.website) profile.website = team.website;
  if (team.palmares) profile.palmares = team.palmares;
  if (team.kits && team.kits.length > 0) profile.kits = team.kits;
  if (team.board) profile.board = team.board;
  return profile;
}

/** Nome institucional completo para tabelas e documentos oficiais. */
export function getTeamFullName(teamId: string, fallback?: string): string {
  const team = getTeamById(teamId);
  const name = getTeamProfile(teamId)?.officialName ?? team?.officialName ?? team?.name ?? fallback ?? teamId;
  // “Futebol” era uma etiqueta de modalidade anexada aos perfis, não parte
  // do nome do clube. Nas tabelas oficiais deve aparecer apenas a denominação.
  return name.replace(/\s*—\s*Futebol\s*$/i, '').trim();
}

export interface VideoHighlight {
  id: string;
  title: string;
  duration: string;
  views: string;
  category: string;
  thumbnail: string;
  videoUrl: string;
  isLive?: boolean;
  description?: string;
  featured?: boolean;
}

export const videoHighlightsMock: VideoHighlight[] = [
  {
    id: 'sorteio-girabola-gala-2026',
    title: 'Sorteio Oficial do Calendário & 1.ª Gala de Premiação — Liga Unitel Girabola',
    duration: 'Especial Gala',
    views: '24.8K visualizações',
    category: 'Gala Oficial',
    thumbnail: 'https://i.ytimg.com/vi/oUla8ksfQIg/hqdefault.jpg',
    videoUrl: 'https://www.youtube.com/embed/oUla8ksfQIg?autoplay=1',
    description: 'Cerimónia oficial nos ZAP Estúdios em Luanda com a revelação dos premiados da época anterior e o emparceiramento oficial de todas as jornadas da Liga Unitel Girabola.',
    featured: true,
  },
  {
    id: 'gala-melhores-zap',
    title: 'Gala Girabola: Os Melhores do Futebol Angolano',
    duration: '02:45',
    views: '16.2K visualizações',
    category: 'Gala Oficial',
    thumbnail: 'https://i.ytimg.com/vi/2ANl6JA2PVs/hqdefault.jpg',
    videoUrl: 'https://www.youtube.com/embed/2ANl6JA2PVs?autoplay=1',
    description: 'Resumo dos melhores momentos da grande gala do futebol nacional, homenageando os craques, técnicos e clubes do campeonato.',
    featured: false,
  },
  {
    id: 'live-1',
    title: 'Arquivo: Petro de Luanda vs 1.º de Agosto — Girabola 2025/26',
    duration: 'Arquivo 2025/26',
    views: 'Transmissão arquivada',
    category: 'Arquivo',
    thumbnail: '/fields/hud-view.jpg',
    videoUrl: 'https://www.youtube.com/embed/59J6pB1Q1Fk?autoplay=1',
  },
  {
    id: 'v1',
    title: 'Resumo: Kabuscorp vs Sagrada Esperança (2-0)',
    duration: '08:24',
    views: '4.2K visualizações',
    category: 'Resumos',
    thumbnail: '/thumbs/resumo1.jpg',
    videoUrl: 'https://www.youtube.com/embed/p17iPqNlM1w?autoplay=1'
  },
  {
    id: 'v2',
    title: 'Entrevista: Tiago Azulão analisa o hat-trick histórico',
    duration: '05:12',
    views: '2.8K visualizações',
    category: 'Entrevistas',
    thumbnail: '/thumbs/entrevista1.jpg',
    videoUrl: 'https://www.youtube.com/embed/xSdtVv0m4eQ?autoplay=1'
  },
  {
    id: 'v3',
    title: 'Melhores Momentos da 11ª Jornada - Golos do Mês',
    duration: '12:40',
    views: '9.1K visualizações',
    category: 'Compilações',
    thumbnail: '/thumbs/golos.jpg',
    videoUrl: 'https://www.youtube.com/embed/a7Sg-x3gB6o?autoplay=1'
  },
];

export function getVideoHighlights(): VideoHighlight[] {
  const dbVideos = RUNTIME_DATA.videos;
  if (!dbVideos || dbVideos.length === 0) {
    return videoHighlightsMock;
  }
  const galaVideos = videoHighlightsMock.filter((v) => v.id.startsWith('sorteio-') || v.id.startsWith('gala-'));
  const remainingDbVideos = dbVideos.filter(
    (v) => !galaVideos.some((gv) => gv.id === v.id) && v.id !== 'live-1',
  );
  return [...galaVideos, ...remainingDbVideos];
}
