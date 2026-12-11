import {
  AtmospherePalette,
  TransportMode,
  formatBearingCompass,
  formatDistanceKm,
  formatDurationDelta,
  getAtmosphereFromExif,
  haversineKm,
  inferTransportMode,
  initialBearingDeg,
  signedLongitudeDelta,
} from '../utils/geo';

export type GlobeRegion =
  | 'east-asia-shanghai'
  | 'east-asia-north'
  | 'pacific-california'
  | 'pacific-hawaii-bigisland'
  | 'pacific-hawaii-oahu';

export interface RawMemoryStop {
  id: string;
  order: number;
  fileName: string;
  photoUrl: string;
  cutoutUrl: string;
  /** Exact shooting timestamp in UTC ISO (from EXIF DateTimeOriginal + OffsetTimeOriginal) */
  utcIso: string;
  /** Local display time from EXIF */
  localDate: string; // e.g. "2026.02.08"
  shortDate: string; // e.g. "02.08"
  localTime: string; // e.g. "15:14"
  timezoneOffset: string;
  month: number;
  day: number;
  hour: number;
  lat: number;
  lon: number;
  altMeters?: number;
  isEstimatedGps?: boolean;
  camera: string;
  lens?: string;
  country: string;
  city: string;
  landmark: string;
  cityCode: string; // 3-letter airport/passport stamp code
  region: GlobeRegion;
  speechTitle: string;
  speechSubtitle: string;
  diaryNote: string;
  specialAtmosphere?: 'rainbow' | 'sunset' | 'night';
  /** Fine-tune vertical grounding offset (%) so shoes kiss the globe horizon */
  footOffsetY?: number;
}

export interface MemoryStop extends RawMemoryStop {
  /** Real calendar progress across 2026 [0, 1] */
  yearProgress: number;
  /** Great-circle distance from previous stop in km */
  distanceFromPrevKm: number;
  /** Cumulative great-circle distance from start in km */
  cumulativeKm: number;
  /** Initial bearing from previous stop in degrees */
  bearingFromPrevDeg: number;
  /** Signed shortest longitude change from previous stop [-180, 180] */
  lonDeltaFromPrev: number;
  /** Transport mode inferred from leg distance */
  transportMode: TransportMode;
  /** Human-readable transition badge e.g. "11 天后 · 飞越 1,226 km" */
  journeyBadge: string;
  /** Short duration string e.g. "11 天后" */
  durationDeltaLabel: string;
  /** Compass label e.g. "西北 306°" */
  bearingLabel: string;
  /** Distance label e.g. "1,226 km" */
  distanceLabel: string;
  /** Dynamic EXIF-driven seasonal & time-of-day glow */
  atmosphere: AtmospherePalette;
}

const RAW_MEMORIES: RawMemoryStop[] = [
  {
    id: '01-shanghai-bund',
    order: 1,
    fileName: 'IMG_3340.HEIC',
    photoUrl: '/photos/IMG_3340.jpg',
    cutoutUrl: '/cutouts/01_shanghai_bund.png',
    utcIso: '2026-02-08T07:14:23Z',
    localDate: '2026.02.08',
    shortDate: '02.08',
    localTime: '15:14',
    timezoneOffset: 'UTC+8',
    month: 2,
    day: 8,
    hour: 15,
    lat: 31.236433,
    lon: 121.487358,
    altMeters: 12,
    camera: 'iPhone 17 Pro',
    lens: 'Back Triple 6.765mm f/1.78',
    country: '中国',
    city: '上海',
    landmark: '外滩 · 东方明珠',
    cityCode: 'SHA',
    region: 'east-asia-shanghai',
    speechTitle: '2026 的第一张合影，从外滩吹风开始！',
    speechSubtitle: '晴朗的冬日午后，黄浦江对岸的东方明珠刚亮起阳光。',
    diaryNote: '裹着冲锋衣和奶黄色羽绒服，在新的一年比出第一个耶。',
  },
  {
    id: '02-shanghai-walk',
    order: 2,
    fileName: 'IMG_3343.HEIC',
    photoUrl: '/photos/IMG_3343.jpg',
    cutoutUrl: '/cutouts/02_shanghai_selfie.png',
    utcIso: '2026-02-08T07:15:13Z',
    localDate: '2026.02.08',
    shortDate: '02.08',
    localTime: '15:15',
    timezoneOffset: 'UTC+8',
    month: 2,
    day: 8,
    hour: 15,
    lat: 31.236187,
    lon: 121.487472,
    altMeters: 8,
    camera: 'iPhone 17 Pro',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '中国',
    city: '上海',
    landmark: '外滩滨江步道',
    cityCode: 'SHA',
    region: 'east-asia-shanghai',
    speechTitle: '五十秒后再来一张，把陆家嘴三件套全装进去！',
    speechSubtitle: '江风很冷，但歪头凑近镜头的时候阳光刚好落在脸上。',
    diaryNote: '一前一后两张快门，定格冬天里最明亮的江边散步。',
  },
  {
    id: '03-luliang-cny',
    order: 3,
    fileName: 'IMG_3624.HEIC',
    photoUrl: '/photos/IMG_3624.jpg',
    cutoutUrl: '/cutouts/03_luliang_cny.png',
    utcIso: '2026-02-19T04:52:11Z',
    localDate: '2026.02.19',
    shortDate: '02.19',
    localTime: '12:52',
    timezoneOffset: 'UTC+8',
    month: 2,
    day: 19,
    hour: 12,
    lat: 37.45702,
    lon: 110.741675,
    altMeters: 663,
    camera: 'iPhone 17 Pro',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '中国',
    city: '吕梁',
    landmark: '柳林新春街头',
    cityCode: 'LLV',
    region: 'east-asia-north',
    speechTitle: '春节快乐！胸口别着小熊一起去走亲戚～',
    speechSubtitle: '门楣上贴着红彤彤的春联，北方正午的天蓝得发亮。',
    diaryNote: '搭着肩挤进镜头，连口罩也藏不住笑弯的眼睛。',
  },
  {
    id: '04-beijing-rain',
    order: 4,
    fileName: 'IMG_4256.JPG',
    photoUrl: '/photos/IMG_4256.jpg',
    cutoutUrl: '/cutouts/04_beijing_rain.png',
    utcIso: '2026-05-02T05:31:34Z',
    localDate: '2026.05.02',
    shortDate: '05.02',
    localTime: '13:31',
    timezoneOffset: 'UTC+8',
    month: 5,
    day: 2,
    hour: 13,
    lat: 39.9582,
    lon: 116.3451,
    isEstimatedGps: true,
    camera: 'Apple iPhone',
    country: '中国',
    city: '北京',
    landmark: '春雨绿荫天桥',
    cityCode: 'BJS',
    region: 'east-asia-north',
    speechTitle: '五一下小雨也不怕，红冲锋衣帽子一扣继续逛！',
    speechSubtitle: '刚下过雨的红色天桥地面反着光，满眼都是五月的嫩绿。',
    diaryNote: '左手竖大拇指、右手比耶，背着粉色小袋子去踩雨。',
  },
  {
    id: '05-taian-sunset',
    order: 5,
    fileName: 'IMG_4308.HEIC',
    photoUrl: '/photos/IMG_4308.jpg',
    cutoutUrl: '/cutouts/05_taian_sunset.png',
    utcIso: '2026-05-09T11:15:04Z',
    localDate: '2026.05.09',
    shortDate: '05.09',
    localTime: '19:15',
    timezoneOffset: 'UTC+8',
    month: 5,
    day: 9,
    hour: 19,
    lat: 36.154475,
    lon: 117.071389,
    altMeters: 179,
    camera: 'iPhone 17 Pro',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '中国',
    city: '泰安',
    landmark: '泰山脚下暮色山坡',
    cityCode: 'TAI',
    region: 'east-asia-north',
    speechTitle: '泰山脚下的粉橘色黄昏，晚风吹得刚刚好。',
    speechSubtitle: '远山剪影、发光草坪球灯，和傍晚七点十五分的温柔天光。',
    diaryNote: '穿碎花衬衫和浅绿防晒衣，把一整片落日收进相册。',
    specialAtmosphere: 'sunset',
  },
  {
    id: '06-beijing-hotpot',
    order: 6,
    fileName: 'IMG_4391.HEIC',
    photoUrl: '/photos/IMG_4391.jpg',
    cutoutUrl: '/cutouts/06_beijing_hotpot.png',
    utcIso: '2026-05-25T14:39:43Z',
    localDate: '2026.05.25',
    shortDate: '05.25',
    localTime: '22:39',
    timezoneOffset: 'UTC+8',
    month: 5,
    day: 25,
    hour: 22,
    lat: 39.991705,
    lon: 116.33082,
    altMeters: 54,
    camera: 'iPhone 17 Pro',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '中国',
    city: '北京',
    landmark: '五道口 · 重山老火锅',
    cityCode: 'BJS',
    region: 'east-asia-north',
    speechTitle: '晚上十点半的幸福，就是一锅翻滚的红油老火锅！',
    speechSubtitle: '配上一大杯冰柠檬茶，隔着热气腾腾的锅底双手比耶！',
    diaryNote: '人间烟火最抚凡人心，深夜碳水快乐拉满。',
    specialAtmosphere: 'night',
  },
  {
    id: '07-santaclara-dawn',
    order: 7,
    fileName: 'IMG_6563.HEIC',
    photoUrl: '/photos/IMG_6563.jpg',
    cutoutUrl: '/cutouts/07_santaclara_roadtrip.png',
    utcIso: '2026-09-26T13:37:37Z',
    localDate: '2026.09.26',
    shortDate: '09.26',
    localTime: '06:37',
    timezoneOffset: 'UTC-7',
    month: 9,
    day: 26,
    hour: 6,
    lat: 37.363255,
    lon: -121.974388,
    altMeters: 18,
    camera: 'iPhone 17 Pro Max',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '美国',
    city: '圣克拉拉',
    landmark: '加州湾区 · 黎明自驾出发',
    cityCode: 'SJC',
    region: 'pacific-california',
    speechTitle: '跨过太平洋！早上六点半迎着加州晨光向优胜美地进发！',
    speechSubtitle: '车顶玻璃透出微蓝的天光，换上酒红新发色，公路旅行正式启程。',
    diaryNote: '副驾负责比耶和放歌，主驾负责把我们安全开向大山。',
  },
  {
    id: '08-donpedro-lake',
    order: 8,
    fileName: '_MG_2809.JPG',
    photoUrl: '/photos/_MG_2809.jpg',
    cutoutUrl: '/cutouts/08_donpedro_lake.png',
    utcIso: '2026-09-26T16:47:35Z',
    localDate: '2026.09.26',
    shortDate: '09.26',
    localTime: '09:47',
    timezoneOffset: 'UTC-7',
    month: 9,
    day: 26,
    hour: 9,
    lat: 37.7165,
    lon: -120.3802,
    isEstimatedGps: true,
    camera: 'Canon EOS 90D',
    lens: 'EF-S18-135mm f/3.5-5.6 IS USM',
    country: '美国',
    city: '加州 120 公路',
    landmark: '唐佩德罗湖观景台',
    cityCode: 'CA120',
    region: 'pacific-california',
    speechTitle: '张开双臂把整片加州蓝天和湖泊都拥入怀里！',
    speechSubtitle: '前往优胜美地半路偶遇的宝石蓝湖湾与金色山丘。',
    diaryNote: '佳能相机架好定时快门，拍下我们最舒展的秋日大片。',
  },
  {
    id: '09-yosemite-meadows',
    order: 9,
    fileName: 'IMG_6231.HEIC',
    photoUrl: '/photos/IMG_6231.jpg',
    cutoutUrl: '/cutouts/09_yosemite_meadows.png',
    utcIso: '2026-09-26T21:27:52Z',
    localDate: '2026.09.26',
    shortDate: '09.26',
    localTime: '14:27',
    timezoneOffset: 'UTC-7',
    month: 9,
    day: 26,
    hour: 14,
    lat: 37.8769,
    lon: -119.393753,
    altMeters: 2609,
    camera: 'iPhone 17 Pro',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '美国',
    city: '优胜美地',
    landmark: '图奥勒米高山草甸 · 2609m',
    cityCode: 'YOS',
    region: 'pacific-california',
    speechTitle: '海拔 2,609 米的金色高山草甸，风里都是松木香！',
    speechSubtitle: '身后是高耸的松林和花岗岩雪峰，换上红冲锋衣超上镜。',
    diaryNote: '在辽阔的秋日草甸中央，你靠过来比了一个温柔的耶。',
  },
  {
    id: '10-sierra-aspens',
    order: 10,
    fileName: 'c7022bc5f040794d85e82db761737dce.JPG',
    photoUrl: '/photos/c7022bc5f040794d85e82db761737dce.jpg',
    cutoutUrl: '/cutouts/10_sierra_aspens.png',
    utcIso: '2026-09-29T13:18:03Z',
    localDate: '2026.09.29',
    shortDate: '09.29',
    localTime: '06:18',
    timezoneOffset: 'UTC-7',
    month: 9,
    day: 29,
    hour: 10,
    lat: 37.6485,
    lon: -118.9721,
    isEstimatedGps: true,
    camera: 'DSLR Camera',
    country: '美国',
    city: '东塞拉山脉',
    landmark: '金色白杨谷观景台',
    cityCode: 'MMH',
    region: 'pacific-california',
    speechTitle: '漫山遍野的秋日金黄白杨林，像走进了油画里！',
    speechSubtitle: '背着相机在雪山脚下的山谷停驻，一整个秋天都属于我们。',
    diaryNote: '紧挨在一起看向镜头，把东塞拉最绚烂的秋色定格。',
  },
  {
    id: '11-kona-aloha',
    order: 11,
    fileName: 'IMG_6519.HEIC',
    photoUrl: '/photos/IMG_6519.jpg',
    cutoutUrl: '/cutouts/11_kona_aloha.png',
    utcIso: '2026-09-30T00:21:02Z',
    localDate: '2026.09.29',
    shortDate: '09.29',
    localTime: '14:21',
    timezoneOffset: 'UTC-10',
    month: 9,
    day: 29,
    hour: 14,
    lat: 19.671137,
    lon: -156.024017,
    altMeters: 3,
    camera: 'iPhone 17 Pro',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '美国',
    city: '夏威夷大岛',
    landmark: '科纳 · 卡洛科古迹海岸',
    cityCode: 'KOA',
    region: 'pacific-hawaii-bigisland',
    speechTitle: 'Aloha 夏威夷！草帽花衬衫一键切换海岛度假模式！',
    speechSubtitle: '从高山白杨林直飞四千公里降落火山岩海岸，阳光灿烂到眯眼。',
    diaryNote: '海风吹得帽檐直晃，扶好草帽笑得比夏威夷太阳还甜。',
  },
  {
    id: '12-southpoint-cliff',
    order: 12,
    fileName: 'IMG_6740.HEIC',
    photoUrl: '/photos/IMG_6740.jpg',
    cutoutUrl: '/cutouts/12_southpoint_cliff.png',
    utcIso: '2026-10-02T22:02:29Z',
    localDate: '2026.10.02',
    shortDate: '10.02',
    localTime: '12:02',
    timezoneOffset: 'UTC-10',
    month: 10,
    day: 2,
    hour: 12,
    lat: 18.91563,
    lon: -155.683105,
    altMeters: 12,
    camera: 'iPhone 17 Pro',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '美国',
    city: '夏威夷大岛',
    landmark: 'Ka Lae · 美国最南端海崖',
    cityCode: 'KLA',
    region: 'pacific-hawaii-bigisland',
    speechTitle: '互换草帽打卡美国最南端！身后是深到发蓝的太平洋。',
    speechSubtitle: '正午十二点的海崖悬崖，大风吹鼓了草帽也吹亮了蓝花衬衫。',
    diaryNote: '手腕套着奶油色大肠发圈，按住被海风掀起的毛边草帽。',
  },
  {
    id: '13-southpoint-kiss',
    order: 13,
    fileName: 'IMG_6743.HEIC',
    photoUrl: '/photos/IMG_6743.jpg',
    cutoutUrl: '/cutouts/13_southpoint_kiss.png',
    utcIso: '2026-10-02T22:02:39Z',
    localDate: '2026.10.02',
    shortDate: '10.02',
    localTime: '12:02',
    timezoneOffset: 'UTC-10',
    month: 10,
    day: 2,
    hour: 12,
    lat: 18.915633,
    lon: -155.68312,
    altMeters: 12,
    camera: 'iPhone 17 Pro',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '美国',
    city: '夏威夷大岛',
    landmark: 'Ka Lae · 天涯海角一吻',
    cityCode: 'KLA',
    region: 'pacific-hawaii-bigisland',
    speechTitle: '十秒后的年度最甜名场面：在太平洋尽头亲一口！',
    speechSubtitle: '碧海蓝天作背景，两顶草帽悄悄碰在了一起。',
    diaryNote: '天涯海角风再大，只要转过头就能吻到你。',
  },
  {
    id: '14-oahu-rainbow',
    order: 14,
    fileName: 'IMG_7309.HEIC',
    photoUrl: '/photos/IMG_7309.jpg',
    cutoutUrl: '/cutouts/14_oahu_rainbow.png',
    utcIso: '2026-10-06T03:44:47Z',
    localDate: '2026.10.05',
    shortDate: '10.05',
    localTime: '17:44',
    timezoneOffset: 'UTC-10',
    month: 10,
    day: 5,
    hour: 17,
    lat: 21.48838,
    lon: -158.026781,
    altMeters: 274,
    camera: 'iPhone 17 Pro',
    lens: 'Front Camera 2.715mm f/1.9',
    country: '美国',
    city: '欧胡岛',
    landmark: '瓦希阿瓦 · 完整双彩虹',
    cityCode: 'HNL',
    region: 'pacific-hawaii-oahu',
    speechTitle: '老天送的超大份幸运！一整道完整双彩虹把我们框在正中间！',
    speechSubtitle: '傍晚五点四十四分，阵雨刚停，双彩虹从左到右跨满整个天空。',
    diaryNote: '贴脸合影的这一刻，感觉全年的好运都落在了我们头上。',
    specialAtmosphere: 'rainbow',
  },
  {
    id: '15-oahu-skydive',
    order: 15,
    fileName: 'IMG_7333.JPG',
    photoUrl: '/photos/IMG_7333.jpg',
    cutoutUrl: '/cutouts/15_oahu_skydive.png',
    utcIso: '2026-10-06T04:08:14Z',
    localDate: '2026.10.05',
    shortDate: '10.05',
    localTime: '18:08',
    timezoneOffset: 'UTC-10',
    month: 10,
    day: 5,
    hour: 18,
    lat: 21.5792,
    lon: -158.1973,
    isEstimatedGps: true,
    camera: 'Action Camera',
    country: '美国',
    city: '欧胡岛',
    landmark: '北海岸跳伞基地 · 凯旋着陆',
    cityCode: 'HDH',
    region: 'pacific-hawaii-oahu',
    speechTitle: '高空跳伞挑战成功！落地那一刻我们笑到合不拢嘴！',
    speechSubtitle: '背带还没脱、橘黑降落伞就在脚边，年度最勇敢的收官冒险！',
    diaryNote: '2026 一起飞跃山海、跨过太平洋、还从万米高空一起跃下，明年继续！',
    specialAtmosphere: 'sunset',
  },
];

const YEAR_START_MS = new Date('2026-01-01T00:00:00Z').getTime();
const YEAR_END_MS = new Date('2026-12-31T23:59:59Z').getTime();

function buildEnrichedMemories(): MemoryStop[] {
  let cumulativeKm = 0;

  return RAW_MEMORIES.map((raw, idx) => {
    const ms = new Date(raw.utcIso).getTime();
    const yearProgress = Math.min(1, Math.max(0, (ms - YEAR_START_MS) / (YEAR_END_MS - YEAR_START_MS)));

    let distanceFromPrevKm = 0;
    let bearingFromPrevDeg = 0;
    let lonDeltaFromPrev = 0;
    let durationDeltaLabel = '年度启程';
    let journeyBadge = '2026 年度旅程 · 起点';

    if (idx > 0) {
      const prev = RAW_MEMORIES[idx - 1];
      distanceFromPrevKm = haversineKm({ lat: prev.lat, lon: prev.lon }, { lat: raw.lat, lon: raw.lon });
      bearingFromPrevDeg = initialBearingDeg({ lat: prev.lat, lon: prev.lon }, { lat: raw.lat, lon: raw.lon });
      lonDeltaFromPrev = signedLongitudeDelta(prev.lon, raw.lon);
      cumulativeKm += distanceFromPrevKm;
      durationDeltaLabel = formatDurationDelta(prev.utcIso, raw.utcIso);

      const mode = inferTransportMode(distanceFromPrevKm);
      const verb =
        mode === 'plane'
          ? '飞越'
          : mode === 'train'
            ? '驰骋'
            : mode === 'car'
              ? '自驾'
              : '漫步';
      journeyBadge = `${durationDeltaLabel} · ${verb} ${formatDistanceKm(distanceFromPrevKm)}`;
    }

    const transportMode: TransportMode = idx === 0 ? 'walk' : inferTransportMode(distanceFromPrevKm);

    return {
      ...raw,
      yearProgress,
      distanceFromPrevKm,
      cumulativeKm,
      bearingFromPrevDeg,
      lonDeltaFromPrev,
      transportMode,
      journeyBadge,
      durationDeltaLabel,
      bearingLabel: idx === 0 ? '起点' : formatBearingCompass(bearingFromPrevDeg),
      distanceLabel: idx === 0 ? '0 km' : formatDistanceKm(distanceFromPrevKm),
      atmosphere: getAtmosphereFromExif(raw.month, raw.hour, raw.specialAtmosphere),
    };
  });
}

export const MEMORIES: MemoryStop[] = buildEnrichedMemories();

export const TOTAL_JOURNEY_KM = Math.round(MEMORIES[MEMORIES.length - 1].cumulativeKm);

export interface PassportCityStamp {
  city: string;
  country: string;
  cityCode: string;
  firstStopIndex: number;
  stopIndices: number[];
  dateRange: string;
  color: string;
}

const STAMP_COLORS = ['#DF2C1C', '#0D5ED8', '#F6C324', '#3D4043', '#DF2C1C', '#0D5ED8', '#D97706', '#0D5ED8', '#DF2C1C'];

export const PASSPORT_STAMPS: PassportCityStamp[] = (() => {
  const map = new Map<string, PassportCityStamp>();
  MEMORIES.forEach((m, idx) => {
    const existing = map.get(m.city);
    if (!existing) {
      map.set(m.city, {
        city: m.city,
        country: m.country,
        cityCode: m.cityCode,
        firstStopIndex: idx,
        stopIndices: [idx],
        dateRange: m.shortDate,
        color: STAMP_COLORS[map.size % STAMP_COLORS.length],
      });
    } else {
      existing.stopIndices.push(idx);
      if (existing.dateRange !== m.shortDate && !existing.dateRange.endsWith(m.shortDate)) {
        const start = existing.dateRange.split('–')[0];
        existing.dateRange = `${start}–${m.shortDate}`;
      }
    }
  });
  return Array.from(map.values());
})();

export interface NextYearDestination {
  id: string;
  name: string;
  country: string;
  tagline: string;
  badge: string;
  variant: 'red' | 'blue';
  lat: number;
  lon: number;
  distanceFromHomeKm: number;
}

export const NEXT_YEAR_OPTIONS: [NextYearDestination, NextYearDestination] = [
  {
    id: 'kyoto-sakura',
    name: '京都 · 樱花漫游',
    country: '日本',
    tagline: '穿和服逛鸭川、坐岚山小火车、吃热乎乎的宇治抹茶',
    badge: '浪漫微风线',
    variant: 'red',
    lat: 35.0116,
    lon: 135.7681,
    distanceFromHomeKm: 1780,
  },
  {
    id: 'iceland-aurora',
    name: '冰岛 · 追极光环岛',
    country: '冰岛',
    tagline: '黑沙滩、蓝湖温泉，在世界尽头把极光拍成下一页绘本',
    badge: '星辰探险线',
    variant: 'blue',
    lat: 64.1466,
    lon: -21.9426,
    distanceFromHomeKm: 7920,
  },
];
