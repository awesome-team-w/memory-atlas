import { MergedChapter } from './data/chapters';

export type Lang = 'zh' | 'en';

export const CITY_EN: Record<string, string> = {
  北京: 'Beijing',
  西安: "Xi'an",
  川西: 'W. Sichuan',
  西藏然乌: 'Ranwu Lake',
  拉萨: 'Lhasa',
  秦皇岛: 'Qinhuangdao',
  万米云端: 'In the Clouds',
  吕梁: 'Lüliang',
  订婚宴: 'Engagement',
  上海: 'Shanghai',
  泰安: "Tai'an",
  Kyoto: 'Kyoto',
  Osaka: 'Osaka',
  Yosemite: 'Yosemite',
  'Eastern Sierra': 'Eastern Sierra',
  Kona: 'Kona',
  'South Point': 'South Point',
  Oahu: 'Oahu',
};

export const COUNTRY_EN: Record<string, string> = {
  中国: 'China',
  Japan: 'Japan',
  USA: 'USA',
  Hawaii: 'Hawaii',
  海外: 'Abroad',
  新足迹: 'New Stop',
};

export const SEASON_EN: Record<string, string> = {
  春: 'Spring',
  夏: 'Summer',
  秋: 'Autumn',
  冬: 'Winter',
};

/** Warm, natural English chapter copy keyed by primary photo id */
const CHAPTER_EN_BY_PRIMARY_ID: Record<
  string,
  { landmark: string; speechTitle: string; diaryNote: string }
> = {
  'p23-02-bj-park': {
    landmark: 'Yuyuantan Park · Early Spring',
    speechTitle: 'Our 2023 story begins in early-spring Beijing — movies and park strolls!',
    diaryNote: 'A gentle March breeze and side-by-side smiles kick off our four-year atlas.',
  },
  'p23-05-xian-hanfu': {
    landmark: "Tang Dynasty Night · Xi'an",
    speechTitle: "Dressed in Tang Hanfu beneath Xi'an's golden Bell Tower with a round silk fan!",
    diaryNote: "Three magical days in Xi'an — glowing lanterns and timeless Tang robes.",
  },
  'p23-09-chuanxi-hug': {
    landmark: 'G318 Snow Pass · 4,200m',
    speechTitle: 'Driving west along G318 snow peaks — a joyful princess carry under prayer flags!',
    diaryNote: 'Crossing snowy mountain passes where the thin plateau air felt full of romance.',
  },
  'p23-12-ranwu': {
    landmark: 'Ranwu Glacier Lake · 3,912m',
    speechTitle: 'Crossing emerald Ranwu Glacier Lake and the 5,029m Mila Mountain Pass!',
    diaryNote: 'From jade glacier waters over five-thousand-meter peaks on our way to Lhasa.',
  },
  'p23-15-lhasa-2': {
    landmark: 'Potala Palace Walls · Tibetan Robes',
    speechTitle: 'Arrived in sunlit Lhasa! Tibetan robes, red roses, and the warmest gaze.',
    diaryNote: 'Our G318 dream came true beside the crimson-and-white palace walls of Lhasa.',
  },
  'p23-17-qhd-2': {
    landmark: 'Green Railway Lane · Seaside',
    speechTitle: 'Strolling along Qinhuangdao’s leafy railway — straight out of a Ghibli summer!',
    diaryNote: 'Warm sea breeze, floral dress, and carefree evening selfies by the tracks.',
  },
  'p23-24-huairou': {
    landmark: 'Huairou · Double-Happiness Mirror',
    speechTitle: 'Bow tie on for a friend’s wedding — borrowing a little red Double-Happiness luck!',
    diaryNote: 'Cute mirror selfie with puffed cheeks and double peace signs.',
  },
  'p23-19-kyoto-2': {
    landmark: 'Kiyomizu-dera & Fushimi Inari',
    speechTitle: 'Pink kimono at Kiyomizu-dera, vermilion Torii gates, and glowing Kyoto lanterns!',
    diaryNote: 'Three unhurried days collecting Yasaka Shrine, Kiyomizu-dera, and Fushimi Inari.',
  },
  'p23-22-osaka-1': {
    landmark: 'Dotonbori · Glico Sign',
    speechTitle: 'Touchdown in Osaka Dotonbori — arms high for the iconic Glico runner pose!',
    diaryNote: 'Dazzling Dotonbori neon lights and Umeda night views wrapped up our Kansai trip.',
  },
  'p23-25-aosen': {
    landmark: 'Olympic Forest Park · Autumn Sun',
    speechTitle: 'Back under crisp October Beijing skies — soaking up golden autumn sun in the park!',
    diaryNote: 'Leafy shadows, cozy knit vest, and an easygoing autumn afternoon.',
  },
  'p23-26-flight': {
    landmark: '3,459m Cabin · Shoulder Nap',
    speechTitle: 'From golden autumn parks to napping on your shoulder high above the clouds.',
    diaryNote: 'No matter where we fly, your shoulder is always the safest pillow.',
  },
  'p24-01-luliang': {
    landmark: 'Spring Festival Blue Sky',
    speechTitle: 'Bright 2024 Lunar New Year skies in Lüliang — crisp mountain air and peace signs!',
    diaryNote: 'Little red bow clip and warm winter sunshine over the Loess Plateau.',
  },
  'p24-02-snow': {
    landmark: 'Snowy Night Plaid Umbrella',
    speechTitle: 'Sharing a plaid umbrella through heavy Beijing snow — then singing at a concert!',
    diaryNote: 'Fresh snowfall on our hair and a sea of concert glowsticks in winter 2024.',
  },
  'p24-04-hanfu-1': {
    landmark: 'Taoranting Park · Spring Hanfu',
    speechTitle: 'April floral Hanfu garden stroll — even the spring breeze turned pastel pink!',
    diaryNote: 'Blossom hairpins, green silk ribbons, and playful cat-paw poses.',
  },
  'p24-07-june2': {
    landmark: 'Early Summer · Finger Heart',
    speechTitle: 'Children’s Day feast and a sweet finger heart — everyday moments shining bright!',
    diaryNote: 'Mint-cream modern Chinese blouse and gentle summer smiles.',
  },
  'p24-12-prop-4': {
    landmark: 'CBD Skyline · Marry Me / Yes I Do!',
    speechTitle: 'Marry me · Yes I do! She said yes high above Beijing’s glittering night skyline ♥',
    diaryNote: 'Sparkling ring, red roses, and handwritten palms on an unforgettable night.',
  },
  'p24-13-engagement': {
    landmark: 'Joyful Engagement Banquet',
    speechTitle: 'Happy Engagement! Ivory qipao, crimson blooms, and stepping into our new chapter!',
    diaryNote: 'Playful cheek-pinch surrounded by warm blessings from family and friends.',
  },
  'p24-14-married-1': {
    landmark: 'Chaoyang Registry · We’re Married!',
    speechTitle: 'We’re married! Officially husband & wife in Beijing — forever to go ♥',
    diaryNote: 'Bridal veil bouquet carry and classic crimson-banner qipao wedding portraits.',
  },
  'p25-01-anniversary': {
    landmark: '1st Anniversary · Candlelit Roses',
    speechTitle: 'Happy 1st Anniversary! Candlelit dinner and an armful of crimson roses ♥',
    diaryNote: 'One year married, still falling in love all over again.',
  },
  'p-01-shanghai-1': {
    landmark: 'The Bund · Oriental Pearl Tower',
    speechTitle: 'Kicking off 2026 on the Shanghai Bund with the Lujiazui skyline behind us!',
    diaryNote: 'Chilly river breeze, bright winter sunlight, and two rapid-fire smiles.',
  },
  'p-03-luliang': {
    landmark: 'Liulin · Spring Festival Street',
    speechTitle: 'Happy New Year! Cozy shoulder-to-shoulder smiles that even masks can’t hide.',
    diaryNote: 'Blue noon skies, red lanterns, and a tiny teddy pinned on her coat.',
  },
  'p-04-beijing-rain': {
    landmark: 'May Rain · Green Overpass',
    speechTitle: 'Rainy May Day overpass walk — red shell jacket, thumbs up, and a sweet V-sign!',
    diaryNote: 'Fresh spring rain, lush green trees, and matching upbeat energy.',
  },
  'p-05-taian-sunset': {
    landmark: 'Mount Tai · Pink-Orange Dusk',
    speechTitle: 'Cotton-candy sunset at the foot of Mount Tai with the gentlest evening breeze.',
    diaryNote: 'Distant mountain silhouettes and glowing lawn spheres at dusk.',
  },
  'p-06-beijing-hotpot': {
    landmark: 'Wudaokou · Midnight Hotpot',
    speechTitle: '10:30 PM happiness is a bubbling spicy Chongqing hotpot and iced lemon tea!',
    diaryNote: 'Double peace signs across rising chili-oil steam — pure comfort.',
  },
  'p-07-santaclara': {
    landmark: 'Tuolumne Meadows · 2,609m',
    speechTitle: 'Across the Pacific! Road-tripping from California dawn to 2,609m alpine meadows!',
    diaryNote: 'Bay Area sunrise, Don Pedro Lake, and golden pine-scented Yosemite meadows.',
  },
  'p-10-sierra-aspens': {
    landmark: 'Eastern Sierra · Golden Aspens',
    speechTitle: 'Snow-dusted peaks and valleys of golden autumn aspens — straight out of a painting!',
    diaryNote: 'Camera in hand, capturing the brightest California fall.',
  },
  'p-11-kona': {
    landmark: 'Kaloko-Honokōhau Coast',
    speechTitle: 'Aloha Hawaii! Flying 4,000 km straight onto sunny volcanic shores!',
    diaryNote: 'Straw hats, aloha shirt, and smiles brighter than the Hawaiian sun.',
  },
  'p-12-southpoint-1': {
    landmark: 'Ka Lae · Southernmost Cliff',
    speechTitle: 'Swapping straw hats at America’s southernmost cliff — then stealing a sweet kiss ♥',
    diaryNote: 'Ten seconds apart overlooking the endless deep-blue Pacific.',
  },
  'p-14-oahu-rainbow': {
    landmark: 'Wahiawa · Double Rainbow & Skydive',
    speechTitle: 'A full double rainbow + skydiving triumph — the most epic finale of the year!',
    diaryNote: 'Checking off a full double rainbow and North Shore skydiving in Oahu.',
  },
};

export function localizeCity(city: string, lang: Lang): string {
  if (lang === 'zh') return city;
  return CITY_EN[city] ?? city;
}

export function localizeCountry(country: string, lang: Lang): string {
  if (lang === 'zh') return country;
  return COUNTRY_EN[country] ?? country;
}

export function localizeSeason(seasonZh: string, lang: Lang): string {
  if (lang === 'zh') return seasonZh;
  return SEASON_EN[seasonZh] ?? seasonZh;
}

export function localizeDurationDelta(labelZh: string, lang: Lang): string {
  if (lang === 'zh') return labelZh;
  if (labelZh === '同一天') return 'Same day';
  const hMatch = labelZh.match(/^(\d+)\s*小时后$/);
  if (hMatch) return `${hMatch[1]}h later`;
  const dMatch = labelZh.match(/^(\d+)\s*天后$/);
  if (dMatch) return `${dMatch[1]} days later`;
  const mMatch = labelZh.match(/^(\d+)\s*个月后$/);
  if (mMatch) return `${mMatch[1]} mos later`;
  const yMatch = labelZh.match(/^(\d+)\s*启程$/);
  if (yMatch) return `${yMatch[1]} Kickoff`;
  return labelZh;
}

export function localizeChapter(chapter: MergedChapter, lang: Lang) {
  if (lang === 'zh') {
    return {
      city: chapter.city,
      country: chapter.country,
      season: chapter.atmosphere.seasonLabel,
      landmark: chapter.landmark,
      speechTitle: chapter.speechTitle,
      diaryNote: chapter.diaryNote,
      durationDeltaLabel: chapter.durationDeltaLabel,
    };
  }
  const override = CHAPTER_EN_BY_PRIMARY_ID[chapter.primaryPhoto.id] ?? chapter.primaryPhoto.chapterEn;
  return {
    city: chapter.primaryPhoto.chapterEn?.city ?? localizeCity(chapter.city, 'en'),
    country: chapter.primaryPhoto.chapterEn?.country ?? localizeCountry(chapter.country, 'en'),
    season: localizeSeason(chapter.atmosphere.seasonLabel, 'en'),
    landmark: override?.landmark ?? chapter.landmark,
    speechTitle: override?.speechTitle ?? chapter.speechTitle,
    diaryNote: override?.diaryNote ?? chapter.diaryNote,
    durationDeltaLabel: localizeDurationDelta(chapter.durationDeltaLabel, 'en'),
  };
}

export const UI_TEXT = {
  zh: {
    appTitle: '我们的 3D 环球手绘纪念册',
    passportBtn: '护照印章',
    wishBtn: '愿望箱',
    copySkill: 'Copy Skill',
    copiedSkill: 'Copied!',
    previewDownload: '预览 / 下载',
    copyToast: '已复制 Skill！直接发给 AI 并附上照片即可做同款',
    mobileViewTip: '切换手机竖屏视图',
    backToDesktop: '返回 PC 左右宽屏',
    globeTab: '3D 地球',
    mapTab: '展开地图',
    focusTrip: '聚焦旅程全景',
    fullWorld: '查看完整世界',
    tapForOriginals: '点人物看原图',
    tapForStoryCard: '点人物看故事卡',
    globeHint: '拖拽 360° 旋转地球 · 松手自动磁吸最近站点',
    mapHint: '点击展开地图任意图钉直达该站回忆',
    kickoff: '启程',
    stopLabel: 'STOP',
    playAria: '开始自动播放',
    pauseAria: '暂停自动播放',
    prevAria: '上一站',
    nextAria: '下一站',
    // Polaroid modal
    originalPhoto: '原始照片',
    illustratedCutout: '手绘立绘',
    photoIndexOf: (i: number, n: number) => `第 ${i} / ${n} 张`,
    exifDate: '拍摄时间',
    exifCoord: '地理坐标',
    exifDevice: '拍摄设备',
    exifEstimated: '行程推定',
    exifOrigin: '旅程起点',
    albumSwipeHint: '左右滑动或点箭头翻看影集',
    albumKeyHint: '支持键盘 ← / → 切换回忆',
    // Passport modal
    passportTitle: '环球记忆护照',
    passportSub: 'COUPLE TRAVEL PASSPORT',
    statKm: '累计里程',
    statCities: '点亮城市',
    statPhotos: '收录照片',
    importPhotos: '导入新照片（自动归并）',
    passportHint: '点击城市印章，转动 3D 地球直达那一站',
    stampVisited: '已点亮',
    stampUnvisited: '待抵达',
    // Wish wall modal
    wishTitle: '我们的旅行愿望箱',
    wishSub: 'TRAVEL WISH COLLECTOR',
    wishEmpty: '还没有写下旅行愿望，快来许一个吧！',
    wishDestPlaceholder: '下一站想去哪里？（如：冰岛极光 / 新西兰自驾）',
    wishNotePlaceholder: '写一句小期待（选填）…',
    wishAddBtn: '投进愿望箱',
    authorBoth: '一起',
    authorMe: '我',
    authorWife: '老婆',
    // Symora sign-in and shared data
    signInToWish: '登录后许愿',
    signInToAddPhotos: '登录后添加照片',
    signOut: '退出登录',
    signedInAs: (name: string) => `已登录：${name}`,
    membersOnly: '只有这本纪念册的成员可以添加内容。',
    wishLoadFailed: '愿望没能加载出来，请稍后再试。',
    saveFailed: '没能保存，请再试一次。',
    uploadingPhotos: '正在上传照片…',
    uploadFailed: '照片没能上传，请再试一次。',
    // Skill modal
    skillBadge: 'REPLICABLE AGENT SKILL · 零个人隐私',
    skillModalTitle: 'Copy Skill · 用你的照片做同款纪念册',
    skillModalDesc:
      '点击下方「Copy Skill」，直接发给 AI 助手（Antigravity / Claude / Cursor 等）并附上你的照片文件夹，即可自动复刻同款 60fps 移动端 + PC 端手绘环球纪念册！',
    downloadSkill: '下载 SKILL.md',
    copyFullSkill: 'Copy Skill',
    copiedToClipboard: '已复制到剪贴板！',
  },
  en: {
    appTitle: 'Our 3D Illustrated Atlas',
    passportBtn: 'Passport',
    wishBtn: 'Wish Jar',
    copySkill: 'Copy Skill',
    copiedSkill: 'Copied!',
    previewDownload: 'Preview / .md',
    copyToast: 'Skill copied! Paste it to your AI with your photos to build yours',
    mobileViewTip: 'Switch to Mobile Frame',
    backToDesktop: 'Back to Desktop Split',
    globeTab: '3D Globe',
    mapTab: 'Flat Map',
    focusTrip: 'Trip Panorama',
    fullWorld: 'Full World',
    tapForOriginals: 'Tap for originals',
    tapForStoryCard: 'Tap for story card',
    globeHint: 'Drag to spin 360° · Release to snap to nearest stop',
    mapHint: 'Click any pin on the map to jump directly',
    kickoff: 'Kickoff',
    stopLabel: 'STOP',
    playAria: 'Play slideshow',
    pauseAria: 'Pause slideshow',
    prevAria: 'Previous stop',
    nextAria: 'Next stop',
    // Polaroid modal
    originalPhoto: 'Original',
    illustratedCutout: 'Illustrated',
    photoIndexOf: (i: number, n: number) => `${i} / ${n}`,
    exifDate: 'Captured',
    exifCoord: 'Coordinates',
    exifDevice: 'Camera',
    exifEstimated: 'Approx. GPS',
    exifOrigin: 'Journey Start',
    albumSwipeHint: 'Swipe or tap arrows to browse',
    albumKeyHint: 'Use ← / → keys to browse',
    // Passport modal
    passportTitle: 'Memory Passport',
    passportSub: 'COUPLE TRAVEL PASSPORT',
    statKm: 'Distance',
    statCities: 'Cities',
    statPhotos: 'Photos',
    importPhotos: 'Import Photos',
    passportHint: 'Tap any city stamp to spin the 3D globe straight there',
    stampVisited: 'Visited',
    stampUnvisited: 'Upcoming',
    // Wish wall modal
    wishTitle: 'Our Travel Wish Jar',
    wishSub: 'TRAVEL WISH COLLECTOR',
    wishEmpty: 'No travel wishes yet — drop your dream destination here!',
    wishDestPlaceholder: 'Where next? (e.g. Iceland Aurora / New Zealand)',
    wishNotePlaceholder: 'Add a short note (optional)…',
    wishAddBtn: 'Drop in Jar',
    authorBoth: 'Both',
    authorMe: 'Me',
    authorWife: 'Wife',
    // Symora sign-in and shared data
    signInToWish: 'Sign in to add a wish',
    signInToAddPhotos: 'Sign in to add photos',
    signOut: 'Sign out',
    signedInAs: (name: string) => `Signed in as ${name}`,
    membersOnly: 'Only members of this atlas can add to it.',
    wishLoadFailed: "Couldn't load the wishes. Try again later.",
    saveFailed: "Couldn't save. Try again.",
    uploadingPhotos: 'Uploading photos…',
    uploadFailed: "Couldn't upload the photos. Try again.",
    // Skill modal
    skillBadge: 'REPLICABLE AGENT SKILL · ZERO PERSONAL DATA',
    skillModalTitle: 'Copy Skill · Recreate with Your Own Photos',
    skillModalDesc:
      'Click "Copy Skill" below and paste it to your AI assistant (Antigravity / Claude / Cursor) along with a folder of your photos to generate your own 60fps Mobile + Desktop Illustrated Memory Atlas!',
    downloadSkill: 'Download SKILL.md',
    copyFullSkill: 'Copy Skill',
    copiedToClipboard: 'Copied to Clipboard!',
  },
} as const;
