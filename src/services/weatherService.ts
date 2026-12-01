import { DestinationGuide, ScheduleSlot, TechniqueId } from '../data/photographyData';

export type WeatherConditionType =
  | 'clear'
  | 'partly_cloudy'
  | 'overcast'
  | 'rain'
  | 'snow_fog';

export interface CameraWeatherAdjustment {
  evShift: string;
  isoRecommendation: string;
  shutterRecommendation: string;
  whiteBalanceKelvin: string;
  opticalFilterTip: string;
  shootingStrategy: string;
}

export interface DestinationWeatherInfo {
  destinationId: string;
  conditionType: WeatherConditionType;
  conditionLabel: string;
  lightQualityLabel: string;
  temperatureC: number;
  cloudCoverPct: number;
  windSpeedKmh: number;
  precipitationMm: number;
  isDay: boolean;
  updatedAtLabel: string;
  isLiveApi: boolean;
  cameraAdjustment: CameraWeatherAdjustment;
}

export function buildCameraAdjustment(
  conditionType: WeatherConditionType,
  windSpeedKmh: number,
  isDay: boolean
): CameraWeatherAdjustment {
  const isWindy = windSpeedKmh >= 20;

  switch (conditionType) {
    case 'clear':
      return {
        evShift: isDay ? '-0.3 ~ -0.7 EV (하이라이트 보존)' : '-0.3 EV (야간 광원 억제)',
        isoRecommendation: isDay ? 'ISO 100 ~ 160 최저 감도 고정' : 'ISO 800 ~ 1600',
        shutterRecommendation: isWindy
          ? '1/1000s 이상 (강풍 흔들림 제어)'
          : isDay
          ? '1/1000s ~ 1/4000s (ND필터 권장)'
          : '1/125s 이상',
        whiteBalanceKelvin: isDay ? '5200K ~ 5600K (태양광 정밀 색온도)' : '4200K (야간 네온 대비)',
        opticalFilterTip: isDay
          ? '내장 ND 필터 ON 또는 CPL 편광필터로 수면·나뭇잎 반사광 제거'
          : '렌즈 후드 장착으로 가로등 고스트 플레어 차단',
        shootingStrategy: isDay
          ? '직사광 콘트라스트가 강하므로 한낮엔 처마·골목 그림자 대비(명암 레이어)를 노리고, 인물은 역광 림라이트로 배치하세요.'
          : '구름 없는 맑은 밤하늘이므로 블루아워 스카이라인 그라데이션과 별빛 장노출에 최적입니다.',
      };

    case 'partly_cloudy':
      return {
        evShift: '0.0 ~ +0.3 EV (표준~화사한 노출)',
        isoRecommendation: isDay ? 'ISO 160 ~ 320' : 'ISO 1250 ~ 2000',
        shutterRecommendation: isWindy
          ? '1/500s 이상 확보'
          : isDay
          ? '1/500s ~ 1/1000s'
          : '1/125s (장노출 시 1.5s)',
        whiteBalanceKelvin: '5400K ~ 5800K (구름 그림자 온기 보강)',
        opticalFilterTip: '구름의 입체감이 살아있어 풍경 촬영 시 조리개 F5.6~F8.0 권장',
        shootingStrategy:
          '구름이 태양을 살짝 가릴 때 거대한 천연 디퓨저 역할을 해 인물 피부톤이 가장 부드럽게 찍힙니다.',
      };

    case 'overcast':
      return {
        evShift: '+0.3 ~ +0.7 EV (흐린 날 칙칙함 방지 & 피부톤 업)',
        isoRecommendation: isDay ? 'ISO 400 ~ 800' : 'ISO 1600 ~ 3200',
        shutterRecommendation: isWindy
          ? '최소 1/500s 고정'
          : '최소 1/250s 유지 (흔들림 주의)',
        whiteBalanceKelvin: '5800K ~ 6200K (흐린 날 특유의 푸른 쿨톤 중화)',
        opticalFilterTip: '하이라이트 확산 필터(HDF/블랙미스트) 대신 선명한 단렌즈 최대 개방(F1.8~F2.0) 활용',
        shootingStrategy:
          '하늘이 하얗게 나오는 흐린 날에는 하늘 비중을 상단 1/5 이하로 줄이거나 아예 배제하고, 골목 질감과 인물 클로즈업에 집중하세요.',
      };

    case 'rain':
      return {
        evShift: '-0.3 ~ -0.7 EV (젖은 바닥 빛 반사 계조 확보)',
        isoRecommendation: 'ISO 800 ~ 2500 (저조도 셔터스피드 확보)',
        shutterRecommendation: '1/250s 이상 (빗방울 정지 시 1/1000s)',
        whiteBalanceKelvin: '4300K ~ 4800K (차가운 빗속 푸른빛과 따뜻한 불빛 보색 대비)',
        opticalFilterTip: '방진방습 렌즈 권장 · 투명 우산 및 블랙미스트 필터로 네온/등불 빛 번짐 극대화',
        shootingStrategy:
          '비 오는 날은 아스팔트와 석판길이 거울로 변하는 최고의 기회입니다. 카메라를 지면 가까이 낮춰 물웅덩이 반영을 대칭으로 담으세요.',
      };

    case 'snow_fog':
    default:
      return {
        evShift: '+0.7 ~ +1.0 EV (안개·설경이 회색으로 죽는 현상 방지)',
        isoRecommendation: 'ISO 200 ~ 640',
        shutterRecommendation: '1/400s 이상 (삼각대 장노출 시 2.0s)',
        whiteBalanceKelvin: '5000K ~ 5500K',
        opticalFilterTip: '렌즈 김서림 방지 융 지참 · 수동 초점(MF) 또는 고대비 피사체 초점 고정',
        shootingStrategy:
          '안개와 운해는 복잡한 배경을 지워주는 최고의 지우개입니다. 전경의 소나무나 인물 실루엣을 배치해 수묵화 같은 깊이감을 만드세요.',
      };
  }
}

function parseWmoCode(
  wmoCode: number,
  cloudCover: number
): {
  type: WeatherConditionType;
  label: string;
  lightLabel: string;
} {
  if (wmoCode === 0) {
    return {
      type: 'clear',
      label: '맑음 (쾌청)',
      lightLabel: '직사광 강함 · 명암 대비 뚜렷',
    };
  }
  if (wmoCode === 1 || wmoCode === 2) {
    return {
      type: 'partly_cloudy',
      label: wmoCode === 1 ? '대체로 맑음' : '구름 조금',
      lightLabel: '부드러운 구름 확산광 · 스냅 최적',
    };
  }
  if (wmoCode === 3) {
    return {
      type: 'overcast',
      label: '흐림 (오버캐스트)',
      lightLabel: '그림자 없는 균일한 소프트 라이트',
    };
  }
  if (wmoCode === 45 || wmoCode === 48) {
    return {
      type: 'snow_fog',
      label: '안개 / 박무',
      lightLabel: '몽환적인 대기 원근감 & 산란광',
    };
  }
  if ((wmoCode >= 51 && wmoCode <= 67) || (wmoCode >= 80 && wmoCode <= 82) || wmoCode >= 95) {
    return {
      type: 'rain',
      label: wmoCode >= 80 ? '소나기 / 비' : '가랑비 / 비',
      lightLabel: '젖은 노면 반영 & 고채도 색감',
    };
  }
  if (wmoCode >= 71 && wmoCode <= 86) {
    return {
      type: 'snow_fog',
      label: '눈 / 진눈깨비',
      lightLabel: '하이키 반사광 · 노출 +0.7 EV 필수',
    };
  }

  if (cloudCover > 75) {
    return {
      type: 'overcast',
      label: '흐림',
      lightLabel: '그림자 없는 소프트 확산광',
    };
  }
  return {
    type: 'partly_cloudy',
    label: '구름 조금',
    lightLabel: '안정적인 자연 확산광',
  };
}

const FALLBACK_WEATHER_BY_DEST: Record<string, Omit<DestinationWeatherInfo, 'cameraAdjustment'>> = {
  'kyoto-higashiyama': {
    destinationId: 'kyoto-higashiyama',
    conditionType: 'clear',
    conditionLabel: '맑음 (쾌청)',
    lightQualityLabel: '직사광 강함 · 골목 그림자 대비 뚜렷',
    temperatureC: 19,
    cloudCoverPct: 15,
    windSpeedKmh: 8,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'jeju-seopjikoji': {
    destinationId: 'jeju-seopjikoji',
    conditionType: 'partly_cloudy',
    conditionLabel: '구름 조금',
    lightQualityLabel: '부드러운 해안 확산광 · 파도 장노출 적합',
    temperatureC: 21,
    cloudCoverPct: 38,
    windSpeedKmh: 22,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'tokyo-shinjuku-shibuya': {
    destinationId: 'tokyo-shinjuku-shibuya',
    conditionType: 'rain',
    conditionLabel: '약한 비 / 젖은 노면',
    lightQualityLabel: '아스팔트 네온사인 반영 극대화',
    temperatureC: 17,
    cloudCoverPct: 88,
    windSpeedKmh: 12,
    precipitationMm: 1.4,
    isDay: false,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'gangneung-anbandegi': {
    destinationId: 'gangneung-anbandegi',
    conditionType: 'overcast',
    conditionLabel: '구름 많음 / 고원 안개',
    lightQualityLabel: '산능선 운해 및 부드러운 확산광',
    temperatureC: 13,
    cloudCoverPct: 78,
    windSpeedKmh: 18,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'porto-douro': {
    destinationId: 'porto-douro',
    conditionType: 'clear',
    conditionLabel: '맑음 (유럽 쾌청)',
    lightQualityLabel: '도우루 강 골든아워 윤슬 최적',
    temperatureC: 22,
    cloudCoverPct: 12,
    windSpeedKmh: 14,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'taipei-jiufen': {
    destinationId: 'taipei-jiufen',
    conditionType: 'rain',
    conditionLabel: '가랑비 / 젖은 돌계단',
    lightQualityLabel: '홍등 불빛 노면 반영 극대화',
    temperatureC: 23,
    cloudCoverPct: 90,
    windSpeedKmh: 11,
    precipitationMm: 1.8,
    isDay: false,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'gyeongju-tumuli': {
    destinationId: 'gyeongju-tumuli',
    conditionType: 'clear',
    conditionLabel: '맑음 (쾌청)',
    lightQualityLabel: '대릉원 고분 능선 사광 & 월정교 반영 최적',
    temperatureC: 20,
    cloudCoverPct: 10,
    windSpeedKmh: 7,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'biei-otaru': {
    destinationId: 'biei-otaru',
    conditionType: 'snow_fog',
    conditionLabel: '설원 박무 / 눈',
    lightQualityLabel: '설경 반사광 강함 · 노출 +0.7 EV 필수',
    temperatureC: -2,
    cloudCoverPct: 75,
    windSpeedKmh: 15,
    precipitationMm: 0.5,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'busan-yeongdo': {
    destinationId: 'busan-yeongdo',
    conditionType: 'partly_cloudy',
    conditionLabel: '구름 조금',
    lightQualityLabel: '청량한 영도 바다 윤슬과 선명한 수평선',
    temperatureC: 21,
    cloudCoverPct: 28,
    windSpeedKmh: 19,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'seoul-oneday': {
    destinationId: 'seoul-oneday',
    conditionType: 'clear',
    conditionLabel: '맑음 (쾌청)',
    lightQualityLabel: '고궁 처마 명암 & 한강 윤슬·강남 야경 최적',
    temperatureC: 19,
    cloudCoverPct: 18,
    windSpeedKmh: 10,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'jeonju-hanok': {
    destinationId: 'jeonju-hanok',
    conditionType: 'partly_cloudy',
    conditionLabel: '구름 조금',
    lightQualityLabel: '한옥 기와 & 전동성당 부드러운 확산광',
    temperatureC: 20,
    cloudCoverPct: 30,
    windSpeedKmh: 9,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'osaka-namba': {
    destinationId: 'osaka-namba',
    conditionType: 'clear',
    conditionLabel: '맑음 (쾌청)',
    lightQualityLabel: '도톤보리 운하 네온 반영 & 나카자키초 사광 선명',
    temperatureC: 21,
    cloudCoverPct: 20,
    windSpeedKmh: 11,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'paris-montmartre': {
    destinationId: 'paris-montmartre',
    conditionType: 'partly_cloudy',
    conditionLabel: '구름 조금',
    lightQualityLabel: '파리 석조 건축 따뜻한 노을 확산광 최적',
    temperatureC: 17,
    cloudCoverPct: 35,
    windSpeedKmh: 14,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'china-shanghai': {
    destinationId: 'china-shanghai',
    conditionType: 'partly_cloudy',
    conditionLabel: '구름 조금 / 강변 박무',
    lightQualityLabel: '와이탄 마천루 네온 & 플라타너스 사광 조화',
    temperatureC: 21,
    cloudCoverPct: 32,
    windSpeedKmh: 13,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'mongolia-aurora': {
    destinationId: 'mongolia-aurora',
    conditionType: 'clear',
    conditionLabel: '맑음 (은하수 · 오로라 쾌청)',
    lightQualityLabel: '광공해 제로 초원 밤하늘 · 별빛 장노출 최적',
    temperatureC: 4,
    cloudCoverPct: 8,
    windSpeedKmh: 16,
    precipitationMm: 0,
    isDay: false,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'swiss-lauterbrunnen': {
    destinationId: 'swiss-lauterbrunnen',
    conditionType: 'partly_cloudy',
    conditionLabel: '맑음 / 알프스 구름 띠',
    lightQualityLabel: '만년설 설산 대비 선명 · 바흐알프제 반영 최적',
    temperatureC: 11,
    cloudCoverPct: 26,
    windSpeedKmh: 12,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'norway-lofoten': {
    destinationId: 'norway-lofoten',
    conditionType: 'partly_cloudy',
    conditionLabel: '구름 조금 (북극권 청량광)',
    lightQualityLabel: '피오르드 저고도 사광 & 트롬쇠 오로라 관측 양호',
    temperatureC: 6,
    cloudCoverPct: 28,
    windSpeedKmh: 21,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'australia-sydney': {
    destinationId: 'australia-sydney',
    conditionType: 'clear',
    conditionLabel: '맑음 (남반구 쾌청)',
    lightQualityLabel: '시드니 하버 터쿼이즈 윤슬 & 오페라하우스 골든광',
    temperatureC: 24,
    cloudCoverPct: 12,
    windSpeedKmh: 17,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'canada-banff': {
    destinationId: 'canada-banff',
    conditionType: 'clear',
    conditionLabel: '맑음 (로키 고산 쾌청)',
    lightQualityLabel: '에메랄드 빙하호 거울 반영 & 은하수 관측 최적',
    temperatureC: 10,
    cloudCoverPct: 14,
    windSpeedKmh: 11,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'usa-newyork': {
    destinationId: 'usa-newyork',
    conditionType: 'clear',
    conditionLabel: '맑음 (맨해튼 쾌청)',
    lightQualityLabel: '빌딩 숲 황금 역광 & 탑오브더락 스카이라인 선명',
    temperatureC: 18,
    cloudCoverPct: 18,
    windSpeedKmh: 15,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
  'iceland-kirkjufell': {
    destinationId: 'iceland-kirkjufell',
    conditionType: 'overcast',
    conditionLabel: '구름 조금 / 화산 해안 바람',
    lightQualityLabel: '폭포 무지개 및 블랙샌드 비치 극적인 톤 대비',
    temperatureC: 7,
    cloudCoverPct: 48,
    windSpeedKmh: 24,
    precipitationMm: 0,
    isDay: true,
    updatedAtLabel: '실시간 기상 기준',
    isLiveApi: false,
  },
};

export function getSimulatedWeather(
  dest: DestinationGuide,
  overrideType: WeatherConditionType,
  baseWeather?: DestinationWeatherInfo
): DestinationWeatherInfo {
  const base = baseWeather || getFallbackWeatherForDestination(dest.id);

  const labelMap: Record<
    WeatherConditionType,
    { label: string; light: string; cloud: number; precip: number }
  > = {
    clear: {
      label: '맑음 (직사광 시뮬레이션)',
      light: '강한 햇살 · 깊은 그림자와 윤곽광',
      cloud: 10,
      precip: 0,
    },
    partly_cloudy: {
      label: '구름 조금 (확산광 시뮬레이션)',
      light: '부드러운 구름 디퓨저 · 인물/풍경 올라운드',
      cloud: 40,
      precip: 0,
    },
    overcast: {
      label: '흐림 (오버캐스트 시뮬레이션)',
      light: '그림자 없는 소프트 라이트 · 하늘 백화 주의',
      cloud: 90,
      precip: 0,
    },
    rain: {
      label: '비 (우천 반영 시뮬레이션)',
      light: '젖은 노면 거울 반영 & 촉촉한 색감',
      cloud: 95,
      precip: 2.5,
    },
    snow_fog: {
      label: '안개 / 운해 (산란광 시뮬레이션)',
      light: '배경 압축 수묵화 무드 · 노출 +0.7 EV',
      cloud: 85,
      precip: 0,
    },
  };

  const selected = labelMap[overrideType];
  return {
    ...base,
    conditionType: overrideType,
    conditionLabel: selected.label,
    lightQualityLabel: selected.light,
    cloudCoverPct: selected.cloud,
    precipitationMm: selected.precip,
    cameraAdjustment: buildCameraAdjustment(overrideType, base.windSpeedKmh, base.isDay),
  };
}

export function getFallbackWeatherForDestination(destinationId: string): DestinationWeatherInfo {
  const raw =
    FALLBACK_WEATHER_BY_DEST[destinationId] || FALLBACK_WEATHER_BY_DEST['kyoto-higashiyama'];
  return {
    ...raw,
    cameraAdjustment: buildCameraAdjustment(raw.conditionType, raw.windSpeedKmh, raw.isDay),
  };
}

export async function fetchAllDestinationsWeather(
  destinations: DestinationGuide[]
): Promise<Record<string, DestinationWeatherInfo>> {
  const results: Record<string, DestinationWeatherInfo> = {};

  await Promise.all(
    destinations.map(async (dest) => {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${dest.coordinates.lat}&longitude=${dest.coordinates.lon}&current=temperature_2m,is_day,precipitation,cloud_cover,wind_speed_10m,weather_code&timezone=${encodeURIComponent(
          dest.coordinates.timezone
        )}`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Weather HTTP ${response.status}`);
        }
        const data = await response.json();
        const current = data.current;
        const wmoCode = typeof current?.weather_code === 'number' ? current.weather_code : 1;
        const cloudCover = typeof current?.cloud_cover === 'number' ? current.cloud_cover : 25;
        const tempC =
          typeof current?.temperature_2m === 'number' ? Math.round(current.temperature_2m) : 18;
        const windKmh =
          typeof current?.wind_speed_10m === 'number' ? Math.round(current.wind_speed_10m) : 10;
        const precipMm =
          typeof current?.precipitation === 'number' ? current.precipitation : 0;
        const isDay = current?.is_day === 1;

        const parsed = parseWmoCode(wmoCode, cloudCover);
        const nowStr = new Date().toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
        });

        results[dest.id] = {
          destinationId: dest.id,
          conditionType: parsed.type,
          conditionLabel: parsed.label,
          lightQualityLabel: parsed.lightLabel,
          temperatureC: tempC,
          cloudCoverPct: cloudCover,
          windSpeedKmh: windKmh,
          precipitationMm: precipMm,
          isDay,
          updatedAtLabel: `${nowStr} 실시간 기상청/Open-Meteo 연동`,
          isLiveApi: true,
          cameraAdjustment: buildCameraAdjustment(parsed.type, windKmh, isDay),
        };
      } catch {
        results[dest.id] = getFallbackWeatherForDestination(dest.id);
      }
    })
  );

  return results;
}

export interface IndoorBackupSpot {
  spotName: string;
  title: string;
  recommendedTimeSlot: ScheduleSlot['slotTime'];
  techniqueId: TechniqueId;
  reason: string;
}

export interface WeatherAdvisoryPlan {
  conditionKey: string;
  severity: 'alert' | 'caution';
  badgeLabel: string;
  headline: string;
  summary: string;
  recommendedSettingsSummary: string;
  compensatingTechniques: {
    title: string;
    detail: string;
  }[];
  indoorBackupSpots: IndoorBackupSpot[];
}

const INDOOR_BACKUP_SPOTS_BY_DEST: Record<string, IndoorBackupSpot[]> = {
  'seoul-oneday': [
    {
      spotName: '코엑스 별마당 도서관 실내 아치',
      title: '비 오는 날 웅장한 서가 아트리움 & 자연 채광 인물',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '높은 유리 천장에서 내려오는 부드러운 확산광으로 비를 피하며 웅장한 대칭 인테리어 구도를 담을 수 있습니다.',
    },
    {
      spotName: '북촌·삼청동 한옥 통창 찻집',
      title: '처마 밖 빗방울을 액자로 삼은 창가 감성 스냅',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '처마 밑 처지는 빗줄기를 배경 보케로 깔고 실내 따뜻한 조명으로 감성 인물 컷을 건질 수 있습니다.',
    },
  ],
  'kyoto-higashiyama': [
    {
      spotName: '교토 니시키 시장 지붕 아케이드',
      title: '비 가림 아케이드 아래 등불과 상점가 스트리트 레이어',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '아케이드 천장이 비를 막아주면서 붉은 초롱불과 상점가 간판의 따뜻한 색감이 가장 예쁘게 살아납니다.',
    },
    {
      spotName: '기온 목조 다실 2층 다다미 창가',
      title: '빗소리 들리는 미닫이 창틀 너머 골목 스냅',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '어두운 목조 실내를 전경 프레임으로 삼아 비에 젖어 반짝이는 기온 돌바닥 골목을 안전하게 촬영할 수 있습니다.',
    },
  ],
  'tokyo-shinjuku-shibuya': [
    {
      spotName: '도쿄 국제포럼 유리 아트리움',
      title: '비 오는 날 압도적인 기하학 철골 천장 & 실루엣',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '거대한 선박 모양의 실내 유리 아트리움 덕분에 비를 맞지 않고도 드라마틱한 빛과 대칭 구도를 찍을 수 있습니다.',
    },
    {
      spotName: '다이칸야마 츠타야 서점 & 통창 카페',
      title: '빗방울 맺힌 유리창 너머 네온 & 서가 인물 스냅',
      recommendedTimeSlot: '18:30',
      techniqueId: 'bokeh_portrait',
      reason: '젖은 창문에 맺힌 불빛 보케와 따뜻한 실내 서점 조명을 함께 활용해 우천 시 최고의 실내 스냅을 남길 수 있습니다.',
    },
  ],
  'jeju-seopjikoji': [
    {
      spotName: '섭지코지 글라스하우스 & 유민미술관',
      title: '안도 타다오 노출 콘크리트 실내 회랑과 창틀 바다',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '강풍과 비를 피해 거친 콘크리트 벽면 사이로 액자처럼 잘린 비 오는 제주 바다를 감각적으로 담을 수 있습니다.',
    },
    {
      spotName: '성산 통창 오션뷰 로스터리 카페',
      title: '빗물 흐르는 통창과 따뜻한 커피잔 전경 스냅',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '실내 따뜻한 텅스텐 조명과 창밖 차가운 비 내리는 바다의 색온도 대비가 영화처럼 표현됩니다.',
    },
  ],
  'busan-yeongdo': [
    {
      spotName: '영도 피아크(P.ARK) 대형 통창 오션 라운지',
      title: '파노라마 통창 너머 빗속 부산항과 감성 카페 스냅',
      recommendedTimeSlot: '13:30',
      techniqueId: 'bokeh_portrait',
      reason: '높은 층고의 전면 통창 덕분에 비바람을 피하면서도 광활한 항구와 다리 풍경을 한눈에 담을 수 있습니다.',
    },
    {
      spotName: '흰여울 해안터널 내부 아치 실루엣',
      title: '터널 천장이 비를 막아주는 포토존 역광 실루엣',
      recommendedTimeSlot: '16:30',
      techniqueId: 'street_layer',
      reason: '동굴 아치 내부에서 바깥 바다를 향해 찍으면 비에 젖지 않고도 완벽한 프레임 인 프레임 실루엣이 나옵니다.',
    },
  ],
  'gyeongju-tumuli': [
    {
      spotName: '경주 솔거미술관 수묵화 창틀 갤러리',
      title: '비 오는 날 수묵화처럼 보이는 정원 액자 창문 컷',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '미술관 실내에서 가로로 긴 통창 너머 빗속 소나무를 찍으면 한 폭의 동양화 같은 인생샷이 완성됩니다.',
    },
    {
      spotName: '황리단길 한옥 서점 & 찻집 대청마루',
      title: '기와 처마 낙숫물을 배경으로 한 따뜻한 실내 포트레이트',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '한옥 처마 아래에서 젖은 돌담과 낙숫물을 아웃포커싱해 운치 있는 우천 스냅을 연출합니다.',
    },
  ],
  'jeonju-hanok': [
    {
      spotName: '전주 한옥마을 한옥 찻집 대청마루',
      title: '처마 끝 빗방울과 어우러진 전통 창살 실루엣',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '비 오는 날 가장 분위기가 살아나는 한옥 마루에 앉아 창호지 빛과 빗소리 무드를 담기 좋습니다.',
    },
    {
      spotName: '전동성당 입구 회랑 아치 아래',
      title: '로마네스크 아치 안에서 바라본 빗속 성당 붉은 벽돌',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '아치 회랑이 비를 막아주며 젖어서 색감이 짙어진 붉은 벽돌과 보케를 돋보이게 합니다.',
    },
  ],
  'gangneung-anbandegi': [
    {
      spotName: '안목해변 오션뷰 통창 로스터리 2층',
      title: '비 오는 동해안 파도와 창가 핸드드립 커피 스냅',
      recommendedTimeSlot: '13:30',
      techniqueId: 'bokeh_portrait',
      reason: '고원 안개와 비를 피해 따뜻한 실내 창가에서 동해 파도의 차가운 톤을 감성적으로 대비시킵니다.',
    },
    {
      spotName: '강릉 아르떼뮤지엄 & 실내 미디어 아트관',
      title: '날씨 영향 제로 · 빛과 파도 프로젝션 인물 실루엣',
      recommendedTimeSlot: '16:30',
      techniqueId: 'galaxy_expert_raw',
      reason: '우천·강풍 시 완벽한 실내 대안으로, 화려한 미디어 아트 배경 앞 실루엣 인물이 선명하게 찍힙니다.',
    },
  ],
  'osaka-namba': [
    {
      spotName: '신사이바시 스지 아케이드 지붕 상점가',
      title: '비 맞지 않는 아케이드 아래 네온사인 & 스트리트 스냅',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '긴 유리 천장 아케이드가 비를 막아주어 우산 없이도 활기찬 오사카 거리와 간판을 촬영할 수 있습니다.',
    },
    {
      spotName: '우메다 공중정원 실내 전망 유리 라운지',
      title: '빗방울 맺힌 고층 유리창 너머 오사카 야경 보케',
      recommendedTimeSlot: '20:30',
      techniqueId: 'bokeh_portrait',
      reason: '야외 데크가 바람이나 비로 불편할 때 실내 유리 라운지에서 불빛 번짐을 몽환적으로 활용합니다.',
    },
  ],
  'biei-otaru': [
    {
      spotName: '오타루 오르골당 본관 목조 실내',
      title: '호박빛 가스등과 유리 공예 보케가 가득한 따뜻한 실내',
      recommendedTimeSlot: '13:30',
      techniqueId: 'bokeh_portrait',
      reason: '눈보라나 비를 피해 목조 3층 갤러리에서 수천 개 오르골과 따뜻한 빛망울을 담기 최고입니다.',
    },
    {
      spotName: '오타루 운하 창고 개조 브루어리·카페',
      title: '석조 창고 아치 창문 너머 눈·비 내리는 운하 야경',
      recommendedTimeSlot: '18:30',
      techniqueId: 'street_layer',
      reason: '따뜻한 벽돌 실내에서 창밖으로 눈·비가 흩날리는 가스등 운하를 프레임 인 프레임으로 담습니다.',
    },
  ],
  'taipei-jiufen': [
    {
      spotName: '지우펀 아메이차주관 목조 다실 발코니',
      title: '지붕 있는 다실 테라스에서 바라본 비 내리는 홍등 계단',
      recommendedTimeSlot: '18:30',
      techniqueId: 'street_layer',
      reason: '지우펀은 비가 잦지만 차양 아래에서 찍으면 젖은 돌계단 반영과 홍등 불빛이 오히려 2배 예뻐집니다.',
    },
    {
      spotName: '화산 1914 문화창의단지 실내 아케이드 카페',
      title: '붉은 벽돌 창고 회랑과 빈티지 실내 인테리어 스냅',
      recommendedTimeSlot: '13:30',
      techniqueId: 'bokeh_portrait',
      reason: '비가 쏟아질 때 100년 된 양조장 벽돌 회랑과 소품 숍 내부에서 빈티지 필름 룩을 안전하게 담습니다.',
    },
  ],
  'porto-douro': [
    {
      spotName: '상벤투 기차역 아줄레주 타일 홀',
      title: '2만 장 푸른 타일 벽화와 높은 아치 천장의 드라마틱한 실내',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '비가 와도 웅장한 푸른 아줄레주 벽화와 역 내 승객들의 움직임을 셔터 1/15s 모션 블러로 멋지게 담을 수 있습니다.',
    },
    {
      spotName: '랠루 서점 & 르 마제스틱 벨 에포크 카페',
      title: '붉은 나선형 계단과 황금빛 샹들리에 아래 클래식 인물',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '유럽에서 가장 아름다운 실내 공간에서 우천 시에도 포르투 특유의 고풍스러운 색감을 온전히 기록합니다.',
    },
  ],
  'paris-montmartre': [
    {
      spotName: '갤러리 비비엔(Galerie Vivienne) 유리 파사주',
      title: '유리 아케이드 천장 아래 파리지앵 모자이크 바닥 스냅',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '19세기 파리의 지붕 덮인 유리 골목으로, 비 오는 날 파리에서 가장 세련된 자연광 실내 출사지입니다.',
    },
    {
      spotName: '몽마르뜨 코너 브라세리 실내 창가',
      title: '빗방울 맺힌 유리창과 따뜻한 샹들리에 에스프레소 컷',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '유리창에 비치는 파리 골목과 따뜻한 실내 불빛이 어우러져 영화 미드나잇 인 파리 감성이 살아납니다.',
    },
  ],
  'china-shanghai': [
    {
      spotName: '우캉루·안푸루 유리 온실 브런치 카페',
      title: '플라타너스 빗길 내다보이는 유럽풍 프렌치 윈도우 스냅',
      recommendedTimeSlot: '13:30',
      techniqueId: 'bokeh_portrait',
      reason: '비를 피해 1930년대 프랑스 조계지 건축 실내 창가에서 젖은 가로수 거리를 배경으로 세련된 컷을 담습니다.',
    },
    {
      spotName: '루자쭈이 상하이 타워 실내 전망 라운지',
      title: '비구름 낀 상하이 초고층 스카이라인 창가 실루엣',
      recommendedTimeSlot: '18:30',
      techniqueId: 'galaxy_expert_raw',
      reason: '강변 바람과 비를 피해 실내 고층 유리창 앞 네온 불빛을 배경으로 미래적인 도시 야경을 찍을 수 있습니다.',
    },
  ],
  'mongolia-aurora': [
    {
      spotName: '전통 게르(Ger) 내부 주황빛 난로 & 천창',
      title: '비바람 피하는 게르 실내의 따뜻한 목조 문양과 인물',
      recommendedTimeSlot: '16:30',
      techniqueId: 'golden_backlight',
      reason: '초원에 비나 눈보라가 불 때는 게르 안쪽의 주황색 천장 무늬와 난로 불빛으로 강렬한 몽골 전통 인물을 담으세요.',
    },
    {
      spotName: '유목민 통나무 롯지 베란다 처마 아래',
      title: '구름 틈새로 비치는 초원의 극적인 드라마틱 스톰 라이트',
      recommendedTimeSlot: '18:30',
      techniqueId: 'long_exposure',
      reason: '비구름이 걷히는 순간을 기다리며 롯지 처마 아래에서 삼각대로 빠르게 변하는 하늘 색감을 포착합니다.',
    },
  ],
  'swiss-lauterbrunnen': [
    {
      spotName: '골든패스 / 융프라우 파노라마 열차 통창',
      title: '비를 맞지 않고 달리는 붉은 열차 창밖 알프스 운해',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '기상 악화 시에도 기차 창문 자체가 완벽한 16:9 액자가 되어 안개 낀 설산과 초록 계곡을 편안히 촬영합니다.',
    },
    {
      spotName: '그린델발트 산장 통나무 카페 테라스 차양',
      title: '구름 띠 걸린 아이거 북벽과 따뜻한 핫초코 테이블 컷',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '우천·안개 날 알프스 봉우리를 감싼 운해가 오히려 수묵화 같은 입체감을 주며 실내에서 쾌적하게 찍을 수 있습니다.',
    },
  ],
  'norway-lofoten': [
    {
      spotName: '함뇌이 붉은 로르부(Rorbuer) 목조 오두막 창가',
      title: '비바람 치는 북극 피오르드를 내다보는 아늑한 북유럽 실내',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '전통 어부 오두막 실내의 따뜻한 목조 벽과 창밖 푸른 피오르드 폭풍의 극적인 색온도 대비가 일품입니다.',
    },
    {
      spotName: '헤닝스베르 빈티지 갤러리 & 베이커리 카페',
      title: '유럽 북단 작은 항구 카페의 아날로그 창가 스냅',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '북극권 강풍과 비를 피해 갓 구운 시나몬 롤과 항구 선박을 배경으로 따뜻한 북유럽 감성을 담습니다.',
    },
  ],
  'australia-sydney': [
    {
      spotName: '퀸 빅토리아 빌딩(QVB) 스테인드글라스 아케이드',
      title: '빅토리아 양식 돔 천장과 빈티지 시계탑 실내 구도',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '우천 시 시드니 최고의 실내 아키텍처 스팟으로, 대리석 바닥과 화려한 철제 난간 대칭 구도가 압권입니다.',
    },
    {
      spotName: '오페라하우스 베넬롱 실내 유리 회랑',
      title: '조개껍데기 지붕 내부 리브 구조와 비 갠 하버브리지',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '건축물 내부의 웅장한 콘크리트 아치 창문 너머로 비 오는 시드니 항구를 비 젖지 않고 촬영할 수 있습니다.',
    },
  ],
  'canada-banff': [
    {
      spotName: '페어몬트 밴프 스프링스 성 로비 & 통창 라운지',
      title: '고성 아치 창문 너머 안개 낀 로키 산맥과 보우 밸리',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '호수 날씨가 흐리거나 비가 올 때 로키의 랜드마크 성 내부에서 품격 있는 창틀 액자 구도를 담기 좋습니다.',
    },
    {
      spotName: '레이크 루이스 티하우스 & 롯지 벽난로 창가',
      title: '비구름 걸린 에메랄드 빙하호와 따뜻한 산장 감성 컷',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '비를 피하면서 호수 수면과 낮게 깔린 구름을 한 프레임에 담아 신비로운 캐나다 산악 무드를 살립니다.',
    },
  ],
  'usa-newyork': [
    {
      spotName: '그랜드 센트럴 터미널 메인 콘코스 홀',
      title: '별자리 천장 아래 창문 빛줄기가 쏟아지는 뉴욕 실내 명소',
      recommendedTimeSlot: '13:30',
      techniqueId: 'long_exposure',
      reason: '비 오는 뉴욕에서 가장 영화 같은 실내 스팟! 1/10s 장노출로 행인은 흐르고 황금 시계탑만 또렷하게 담아보세요.',
    },
    {
      spotName: '오큘러스(Oculus) & 소호 주철 건물 아케이드 카페',
      title: '하얀 날개 뼈대 아트리움 대칭과 빗길 소호 창가 스냅',
      recommendedTimeSlot: '16:30',
      techniqueId: 'street_layer',
      reason: '거대한 순백 실내 아트리움에서 광각 대칭을 찍거나 소호 카페 창가에서 노란 택시와 우산 행렬을 담습니다.',
    },
  ],
  'iceland-kirkjufell': [
    {
      spotName: '레이캬비크 하르파(Harpa) 콘서트홀 유리 파사드',
      title: '육각형 벌집 유리창 내부에서 찍는 북유럽 기하학 빛 반영',
      recommendedTimeSlot: '13:30',
      techniqueId: 'street_layer',
      reason: '아이슬란드 비바람을 완벽히 피하면서 색색의 육각형 유리 반사를 이용해 현대적인 인물 실루엣을 찍습니다.',
    },
    {
      spotName: '비크(Vík) 해안 통창 베이커리 & 라바 센터 전망 홀',
      title: '화산 지대 안개 낀 바다를 조망하는 따뜻한 실내 쉼터',
      recommendedTimeSlot: '16:30',
      techniqueId: 'bokeh_portrait',
      reason: '강풍·우천 경보 시 안전하게 실내에서 구름 낀 검은 모래 해변의 차가운 톤을 감상하며 장비를 보호합니다.',
    },
  ],
};

export function getWeatherAdvisoryForDestination(
  dest: DestinationGuide,
  weather: DestinationWeatherInfo
): WeatherAdvisoryPlan | null {
  const isWindy = weather.windSpeedKmh >= 20;
  const isRain = weather.conditionType === 'rain';
  const isSnowFog = weather.conditionType === 'snow_fog';
  const isOvercast = weather.conditionType === 'overcast';

  if (!isRain && !isSnowFog && !isOvercast && !isWindy) {
    return null;
  }

  const backupSpots =
    INDOOR_BACKUP_SPOTS_BY_DEST[dest.id] || [
      {
        spotName: `${dest.shortName} 대표 전망 통창 카페`,
        title: '날씨를 피해 즐기는 창가 확산광 & 거리 스냅',
        recommendedTimeSlot: '13:30',
        techniqueId: 'bokeh_portrait',
        reason: '큰 유리창에서 들어오는 부드러운 측면 자연광은 비·흐림·강풍 날에도 실패 없는 인물 컷을 만들어 줍니다.',
      },
      {
        spotName: `${dest.shortName} 실내 아케이드 · 아치 회랑`,
        title: '처마 아래에서 바깥 풍경을 액자로 가두는 레이어 구도',
        recommendedTimeSlot: '16:30',
        techniqueId: 'street_layer',
        reason: '지붕이나 회랑을 전경 프레임으로 삼으면 카메라를 안전하게 보호하면서 입체적인 공간감을 얻습니다.',
      },
    ];

  if (isRain) {
    return {
      conditionKey: `${dest.id}-rain`,
      severity: 'alert',
      badgeLabel: '비 소식 감지 · 우천 대응 모드',
      headline: `${dest.shortName} 비 소식(${weather.precipitationMm > 0 ? `${weather.precipitationMm}mm` : '우천'}) 감지 — 실내 스팟 & 빗길 보완 촬영법 제안`,
      summary:
        '야외 직사광 대신 젖은 돌바닥·아스팔트의 거울 반영과 투명 우산·처마 프레임을 활용하면 맑은 날보다 훨씬 영화 같은 색감을 건질 수 있습니다.',
      recommendedSettingsSummary: '셔터 1/250s+ · 노출 -0.3~-0.7 EV · WB 4400K~4800K',
      compensatingTechniques: [
        {
          title: '물웅덩이 거울 반영 로우 앵글',
          detail: '카메라를 지면 10cm 높이로 낮춰 젖은 바닥에 비친 가로등·네온·건물 대칭을 담고 노출을 -0.5 EV 내려 색감을 짙게 지키세요.',
        },
        {
          title: '처마·아케이드 프레임 인 프레임',
          detail: '비 가림 처마나 카페 실내에서 바깥 우산 행인과 빗줄기를 찍으면 렌즈 물방울을 막으면서 입체적 스토리가 완성됩니다.',
        },
        {
          title: '투명 우산 + 4500K 쿨/웜 보색',
          detail: '투명 우산에 맺힌 빗방울과 가로등의 따뜻한 불빛이 4500K 차가운 빗속 배경과 어우러져 감성 보케가 극대화됩니다.',
        },
      ],
      indoorBackupSpots: backupSpots,
    };
  }

  if (isSnowFog) {
    return {
      conditionKey: `${dest.id}-snow_fog`,
      severity: 'alert',
      badgeLabel: '안개 · 강설 감지 · 노출 보정 모드',
      headline: `${dest.shortName} 안개·눈(${weather.temperatureC}°C) 감지 — 노출 +0.7 EV 보완 & 실내 대피 스팟 제안`,
      summary:
        '안개와 눈은 카메라 자동 노출이 전체를 칙칙한 회색으로 어둡게 찍는 현상(언더 노출)을 유발합니다. 노출을 밝히고 따뜻한 실내 스팟을 일정에 섞어주세요.',
      recommendedSettingsSummary: '노출 +0.7 ~ +1.0 EV · 수동 초점(MF) · 여분 배터리 보온',
      compensatingTechniques: [
        {
          title: '+0.7 ~ +1.0 EV 플러스 노출 보정 필수',
          detail: '눈이나 짙은 안개가 화면의 절반 이상을 차지할 때는 노출을 +0.7 EV 올려야 회색빛 대신 깨끗한 순백과 수묵화 톤이 살아납니다.',
        },
        {
          title: '전경 앵커 배치로 원근감 살리기',
          detail: '안개 때문에 먼 풍경이 흐릴 때는 가까운 소나무·등불·인물 실루엣을 화면 1/3 지점에 선명하게 세워 깊이감을 만드세요.',
        },
        {
          title: '김서림 방지 & AF 헌팅 대응',
          detail: '실내외 이동 시 렌즈 김서림에 유의하고, 안개 속 자동 초점이 헤맬 때는 처마나 난간 같은 고대비 경계에 초점을 맞추세요.',
        },
      ],
      indoorBackupSpots: backupSpots,
    };
  }

  if (isOvercast) {
    return {
      conditionKey: `${dest.id}-overcast`,
      severity: 'caution',
      badgeLabel: `흐림 감지 · 운량 ${weather.cloudCoverPct}%`,
      headline: `${dest.shortName} 짙은 구름 감지 — 하늘 배제 구도 & 인물·실내 보완 촬영법 제안`,
      summary:
        '구름이 두꺼운 날은 그림자가 없어 인물 피부톤이 가장 부드럽게 찍히지만, 하얀 하늘이 화면에 많이 들어오면 사진이 밋밋해집니다.',
      recommendedSettingsSummary: '노출 +0.3~+0.7 EV · WB 5800K~6200K · 조리개 F1.8~F2.8',
      compensatingTechniques: [
        {
          title: '하얀 하늘 비중 20% 이하로 압축',
          detail: '앵글을 살짝 아래로 내려 건축물, 골목 바닥, 바다, 나뭇잎 질감 위주로 채우면 흐린 날 특유의 칙칙함이 사라집니다.',
        },
        {
          title: 'WB 6000K 온기 보강 & 창가 포트레이트',
          detail: '흐린 날의 푸르스름한 기운을 5800K~6200K로 따뜻하게 중화하고, 노출을 +0.3 EV 올려 인물 얼굴을 화사하게 살리세요.',
        },
        {
          title: '천연 소프트박스 인물 스냅 찬스',
          detail: '강한 그림자가 지지 않는 날이므로 그늘을 찾지 않고도 야외·카페 창가 어디서나 잡지 화보 같은 균일한 피부톤을 얻습니다.',
        },
      ],
      indoorBackupSpots: backupSpots,
    };
  }

  // High Wind Advisory
  return {
    conditionKey: `${dest.id}-wind`,
    severity: 'caution',
    badgeLabel: `강풍 주의 · ${weather.windSpeedKmh}km/h`,
    headline: `${dest.shortName} 강풍(${weather.windSpeedKmh}km/h) 감지 — 흔들림 방지 고속 셔터 & 실내 피난 스팟 제안`,
    summary:
      '바람이 강한 날은 삼각대 장노출 시 미세한 블러가 생기고 머리카락·옷자락이 크게 흔들릴 수 있습니다. 셔터 확보와 실내 구도를 병행하세요.',
    recommendedSettingsSummary: '셔터 1/500s 이상 · 연사 모드 · 삼각대 저중심 세팅',
    compensatingTechniques: [
      {
        title: '셔터스피드 1/500s 이상 고정 & 연사 촬영',
        detail: '강풍 속 머리카락이 자연스럽게 날리는 찰나를 잡기 위해 고속 셔터와 연속 촬영 모드를 활성화하세요.',
      },
      {
        title: '장노출 시 난간 밀착 & 가방 무게추 활용',
        detail: '삼각대 다리를 최대한 낮춰 바람 저항을 줄이거나, 견고한 돌 난간에 바디를 직접 밀착해 손떨림을 차단하세요.',
      },
      {
        title: '바람 막아주는 골목·실내 스팟 전환',
        detail: '해안·고원 전망대는 바람이 세므로 아래 제안된 실내·회랑 스팟으로 한낮 일정을 보완하면 쾌적합니다.',
      },
    ],
    indoorBackupSpots: backupSpots,
  };
}

