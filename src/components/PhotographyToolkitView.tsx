import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  Smartphone,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  CheckCircle2,
  Circle,
  RotateCcw,
  CloudRain,
  Compass,
  ZoomIn,
  ZoomOut,
  Move,
  Grid,
  Upload,
  Download,
  Sparkles,
  Check,
  Target,
  ArrowUpRight,
  ArrowDownLeft,
  Columns2,
  Eye,
  Layers,
} from 'lucide-react';
import { CountryGroup, GENERATED_IMAGES } from '../data/photographyData';
import { ResilientImage } from './ResilientImage';

type ToolkitSubTab = 'focal' | 'light_clock' | 'packing';
type FrameAspectGuide = 'none' | '4:3' | '1:1' | '9:16';

interface BestFrameSpec {
  recommendedRatio: FrameAspectGuide;
  idealZoomRange: [number, number];
  defaultBestZoom: number;
  bestPanPct: { x: number; y: number };
  title: string;
  reason: string;
}

interface ZoomSceneOption {
  id: string;
  label: string;
  regionGroup: CountryGroup;
  src: string;
  subtitle: string;
  ambientTint: string;
  bestFrame: BestFrameSpec;
}

const FRAME_LABELS: Record<FrameAspectGuide, string> = {
  none: '전체(16:9)',
  '4:3': '4:3',
  '1:1': '1:1',
  '9:16': '9:16',
};

const GUIDE_BOX_HEIGHT_RATIO: Record<FrameAspectGuide, number> = {
  none: 1,
  '4:3': 0.86,
  '1:1': 0.86,
  '9:16': 0.9,
};

const ASPECT_CLASS_MAP: Record<FrameAspectGuide, string> = {
  none: 'aspect-video',
  '4:3': 'aspect-4/3',
  '1:1': 'aspect-square',
  '9:16': 'aspect-9/16',
};

const CUSTOM_BEST_FRAME: BestFrameSpec = {
  recommendedRatio: '4:3',
  idealZoomRange: [1.35, 2.25],
  defaultBestZoom: 1.75,
  bestPanPct: { x: 0, y: 0 },
  title: '4:3 균형 프레임 · 1.35x ~ 2.25x',
  reason:
    '직접 올린 사진은 4:3 비율에서 1.35x~2.25x 구간으로 가장자리 여백을 살짝 정리할 때 피사체 집중도가 가장 높아집니다.',
};

const ZOOM_SCENES: ZoomSceneOption[] = [
  {
    id: 'kyoto',
    label: '교토 골목',
    regionGroup: '일본',
    src: GENERATED_IMAGES.destKyoto,
    subtitle: '처마와 골목 원근감이 살아있는 거리 풍경',
    ambientTint: 'rgba(245, 158, 11, 0.22)',
    bestFrame: {
      recommendedRatio: '9:16',
      idealZoomRange: [1.35, 1.95],
      defaultBestZoom: 1.6,
      bestPanPct: { x: -7, y: 0 },
      title: '9:16 세로 골목 프레임 · 1.35x ~ 1.95x',
      reason:
        '양옆 어두운 나무 벽면을 덜어내고 야사카의 탑과 기모노 보행자의 수직 원근감을 강조할 때 가장 영화 같은 비율입니다.',
    },
  },
  {
    id: 'seoul',
    label: '서울 경복궁',
    regionGroup: '대한민국',
    src: GENERATED_IMAGES.spotSeoulGyeongbok,
    subtitle: '단청 디테일부터 웅장한 전각 전체까지',
    ambientTint: 'rgba(56, 189, 248, 0.2)',
    bestFrame: {
      recommendedRatio: '1:1',
      idealZoomRange: [1.45, 2.15],
      defaultBestZoom: 1.75,
      bestPanPct: { x: 11, y: 1 },
      title: '1:1 대칭 반영 프레임 · 1.45x ~ 2.15x',
      reason:
        '우측 관광객 동선과 겹치는 처마 끝을 정리하고, 전각과 연못 수면 반영을 정중앙 정방형(1:1)에 맞출 때 가장 정갈합니다.',
    },
  },
  {
    id: 'paris',
    label: '파리 노을',
    regionGroup: '유럽',
    src: GENERATED_IMAGES.destParis,
    subtitle: '에펠탑 철제 디테일과 강변 분위기',
    ambientTint: 'rgba(251, 146, 60, 0.22)',
    bestFrame: {
      recommendedRatio: '9:16',
      idealZoomRange: [1.65, 2.45],
      defaultBestZoom: 2.0,
      bestPanPct: { x: -13, y: 2 },
      title: '9:16 에펠 협곡 프레임 · 1.65x ~ 2.45x',
      reason:
        '양쪽 파리 오스만 건축물 사이로 솟은 황금빛 에펠탑의 높이감과 골목 끝 시선을 수직 9:16 구도로 압축할 때 가장 돋보입니다.',
    },
  },
  {
    id: 'busan',
    label: '부산 흰여울',
    regionGroup: '대한민국',
    src: GENERATED_IMAGES.destBusan,
    subtitle: '바다와 골목길 프레임을 동시에 탐색',
    ambientTint: 'rgba(14, 165, 233, 0.24)',
    bestFrame: {
      recommendedRatio: '4:3',
      idealZoomRange: [1.5, 2.25],
      defaultBestZoom: 1.85,
      bestPanPct: { x: -3, y: 2 },
      title: '4:3 해안 골목 프레임 · 1.50x ~ 2.25x',
      reason:
        '가장자리 건물 외벽과 여백을 덜어내고 푸른 계단과 바다 수평선이 함께 읽히는 4:3 스냅 배율이 가장 조화롭습니다.',
    },
  },
  {
    id: 'jeju',
    label: '제주 해안',
    regionGroup: '대한민국',
    src: GENERATED_IMAGES.destJeju,
    subtitle: '수평선과 파도의 시원한 시야각 테스트',
    ambientTint: 'rgba(45, 212, 191, 0.2)',
    bestFrame: {
      recommendedRatio: 'none',
      idealZoomRange: [1.0, 1.4],
      defaultBestZoom: 1.1,
      bestPanPct: { x: 0, y: 0 },
      title: '전체(16:9) 와이드 프레임 · 1.00x ~ 1.40x',
      reason:
        '검은 현무암 파도에서 우측 끝 주황빛 등대까지 가로로 이어지는 개방감이 핵심이므로 자르지 않은 16:9 저배율이 가장 좋습니다.',
    },
  },
  {
    id: 'tokyo',
    label: '도쿄 야경',
    regionGroup: '일본',
    src: GENERATED_IMAGES.destTokyo,
    subtitle: '네온 간판 사이 디테일 줌인 탐색',
    ambientTint: 'rgba(59, 130, 246, 0.24)',
    bestFrame: {
      recommendedRatio: '4:3',
      idealZoomRange: [1.4, 2.05],
      defaultBestZoom: 1.7,
      bestPanPct: { x: 3, y: -5 },
      title: '4:3 네온 스트리트 프레임 · 1.40x ~ 2.05x',
      reason:
        '어두운 상단 전깃줄 비중을 줄이고 젖은 아스팔트 빛 반영과 간판, 우산 쓴 행인들의 밀도를 채우는 4:3 구도가 최적입니다.',
    },
  },
  {
    id: 'china-shanghai',
    label: '중국 상하이 와이탄',
    regionGroup: '중국 · 대만 · 몽골',
    src: GENERATED_IMAGES.destChinaShanghai,
    subtitle: '황푸강 수면 반영과 루자쭈이 마천루 스카이라인',
    ambientTint: 'rgba(244, 114, 182, 0.22)',
    bestFrame: {
      recommendedRatio: 'none',
      idealZoomRange: [1.05, 1.55],
      defaultBestZoom: 1.25,
      bestPanPct: { x: 0, y: -2 },
      title: '전체(16:9) 파노라마 스카이라인 · 1.05x ~ 1.55x',
      reason:
        '동방명주부터 상하이 타워까지 이어지는 수평 야경과 강물 반영을 한눈에 담으려면 와이드 16:9 구도가 가장 압도적입니다.',
    },
  },
  {
    id: 'mongolia-aurora',
    label: '몽골 홉스골 오로라',
    regionGroup: '중국 · 대만 · 몽골',
    src: GENERATED_IMAGES.destMongoliaAurora,
    subtitle: '초원 위 게르 불빛과 밤하늘 오로라·은하수',
    ambientTint: 'rgba(52, 211, 153, 0.25)',
    bestFrame: {
      recommendedRatio: '9:16',
      idealZoomRange: [1.2, 1.75],
      defaultBestZoom: 1.45,
      bestPanPct: { x: -4, y: -4 },
      title: '9:16 천체 수직 오로라 프레임 · 1.20x ~ 1.75x',
      reason:
        '하단 전경의 작은 게르 불빛을 앵커로 두고 머리 위까지 치솟은 에메랄드빛 오로라 기둥을 9:16 세로로 담으면 경외감이 극대화됩니다.',
    },
  },
  {
    id: 'swiss-lauterbrunnen',
    label: '스위스 라우터브루넨',
    regionGroup: '유럽',
    src: GENERATED_IMAGES.destSwissLauterbrunnen,
    subtitle: '알프스 수직 절벽 폭포와 초록 계곡 마을',
    ambientTint: 'rgba(34, 197, 94, 0.2)',
    bestFrame: {
      recommendedRatio: '9:16',
      idealZoomRange: [1.3, 1.9],
      defaultBestZoom: 1.55,
      bestPanPct: { x: 2, y: -2 },
      title: '9:16 알프스 협곡 스케일 · 1.30x ~ 1.90x',
      reason:
        '절벽에서 떨어지는 슈타우바흐 폭포와 뾰족한 교회 첨탑의 수직 스케일 대비를 살리려면 9:16 세로 구도로 양옆 암벽을 압축하는 것이 좋습니다.',
    },
  },
  {
    id: 'norway-lofoten',
    label: '노르웨이 로포텐',
    regionGroup: '유럽',
    src: GENERATED_IMAGES.destNorwayLofoten,
    subtitle: '화강암 설산 봉우리와 붉은 로르부 수상 가옥',
    ambientTint: 'rgba(56, 189, 248, 0.24)',
    bestFrame: {
      recommendedRatio: '4:3',
      idealZoomRange: [1.35, 2.05],
      defaultBestZoom: 1.65,
      bestPanPct: { x: -3, y: 2 },
      title: '4:3 북유럽 피오르드 밸런스 · 1.35x ~ 2.05x',
      reason:
        '붉은 목조 오두막(로르부)의 보색 포인트와 설산·바다 반영의 황금 3분할을 가장 안정적으로 담아내는 4:3 비율이 정석입니다.',
    },
  },
  {
    id: 'australia-sydney',
    label: '호주 시드니 하버',
    regionGroup: '미주 · 호주',
    src: GENERATED_IMAGES.destAustraliaSydney,
    subtitle: '오페라하우스 조개 껍데기 지붕과 하버브리지',
    ambientTint: 'rgba(251, 146, 60, 0.22)',
    bestFrame: {
      recommendedRatio: 'none',
      idealZoomRange: [1.1, 1.6],
      defaultBestZoom: 1.3,
      bestPanPct: { x: 4, y: 0 },
      title: '전체(16:9) 하버 노을 와이드 · 1.10x ~ 1.60x',
      reason:
        '오페라하우스와 하버브리지, 붉은 노을빛 페리의 궤적이 가로로 나란히 호흡하는 16:9 와이드 프레임이 시드니의 웅장함을 살립니다.',
    },
  },
  {
    id: 'canada-banff',
    label: '캐나다 밴프 모레인',
    regionGroup: '미주 · 호주',
    src: GENERATED_IMAGES.destCanadaBanff,
    subtitle: '터쿼이즈 빙하호수와 10개의 웅장한 봉우리',
    ambientTint: 'rgba(20, 184, 166, 0.24)',
    bestFrame: {
      recommendedRatio: '4:3',
      idealZoomRange: [1.25, 1.85],
      defaultBestZoom: 1.5,
      bestPanPct: { x: 0, y: 2 },
      title: '4:3 호수 반영 & 전경 카누 프레임 · 1.25x ~ 1.85x',
      reason:
        '전경의 나무 선착장 카누와 옥빛 호수, 그리고 산봉우리 반영의 상하 대칭 깊이를 모두 품기에는 4:3 표준 비율이 가장 안정적입니다.',
    },
  },
  {
    id: 'usa-newyork',
    label: '미국 뉴욕 덤보',
    regionGroup: '미주 · 호주',
    src: GENERATED_IMAGES.destUsaNewyork,
    subtitle: '붉은 벽돌 빌딩 사이로 걸린 맨해튼 브리지',
    ambientTint: 'rgba(245, 158, 11, 0.22)',
    bestFrame: {
      recommendedRatio: '9:16',
      idealZoomRange: [1.45, 2.15],
      defaultBestZoom: 1.8,
      bestPanPct: { x: 0, y: 0 },
      title: '9:16 아메리칸 딥 스트리트 · 1.45x ~ 2.15x',
      reason:
        '양옆 붉은 창고 빌딩을 대칭 액자로 삼고 철제 다리 교각 아래 엠파이어 스테이트 빌딩을 가두는 수직 9:16 줌인이 클래식 구도입니다.',
    },
  },
  {
    id: 'iceland-kirkjufell',
    label: '아이슬란드 키르큐펠',
    regionGroup: '유럽',
    src: GENERATED_IMAGES.destIcelandKirkjufell,
    subtitle: '원뿔형 화산 봉우리와 폭포 위의 에메랄드 오로라',
    ambientTint: 'rgba(16, 185, 129, 0.24)',
    bestFrame: {
      recommendedRatio: '4:3',
      idealZoomRange: [1.2, 1.75],
      defaultBestZoom: 1.45,
      bestPanPct: { x: 2, y: 0 },
      title: '4:3 폭포 전경 & 오로라 아치 · 1.20x ~ 1.75x',
      reason:
        '전경의 두 갈래 폭포 물줄기에서 시작해 우측 키르큐펠 산봉우리와 상단 오로라 띠까지 S자 리딩 라인으로 연결하는 4:3 구도가 베스트입니다.',
    },
  },
  {
    id: 'taipei',
    label: '대만 지우펀',
    regionGroup: '중국 · 대만 · 몽골',
    src: GENERATED_IMAGES.destTaipei,
    subtitle: '붉은 홍등이 켜진 비 내리는 돌계단 골목',
    ambientTint: 'rgba(239, 68, 68, 0.22)',
    bestFrame: {
      recommendedRatio: '9:16',
      idealZoomRange: [1.5, 2.25],
      defaultBestZoom: 1.85,
      bestPanPct: { x: -4, y: 3 },
      title: '9:16 홍등 골목 압축 프레임 · 1.50x ~ 2.25x',
      reason:
        '어두운 상단 지붕 여백을 정리하고 계단을 따라 겹쳐지는 붉은 홍등과 젖은 돌계단의 빛 반사를 세로 9:16으로 압축하면 영화 스틸컷이 됩니다.',
    },
  },
  {
    id: 'biei',
    label: '일본 비에이 설원',
    regionGroup: '일본',
    src: GENERATED_IMAGES.destBiei,
    subtitle: '끝없는 눈밭 위 외롭게 서 있는 자작나무',
    ambientTint: 'rgba(148, 163, 184, 0.2)',
    bestFrame: {
      recommendedRatio: '1:1',
      idealZoomRange: [1.4, 2.1],
      defaultBestZoom: 1.7,
      bestPanPct: { x: 6, y: 2 },
      title: '1:1 미니멀 여백 프레임 · 1.40x ~ 2.10x',
      reason:
        '불필요한 전봇대나 발자국을 덜어내고 하얀 설원 위에 나무 한 그루만 고요하게 남기는 정방형 1:1 미니멀리즘이 가장 감성적입니다.',
    },
  },
];

const SCENE_REGION_FILTERS: { id: 'all' | CountryGroup; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: '대한민국', label: '국내' },
  { id: '일본', label: '일본' },
  { id: '중국 · 대만 · 몽골', label: '중국·대만·몽골' },
  { id: '유럽', label: '유럽' },
  { id: '미주 · 호주', label: '미주·호주' },
];

const MIN_ZOOM = 1;
const MAX_ZOOM = 6;

interface LightWindow {
  hour: number;
  label: string;
  phaseName: string;
  skyGradient: string;
  sunHeightLabel: string;
  cameraRecipe: string;
  phoneRecipe: {
    ratio: string;
    exposure: string;
    warmth: string;
  };
  tip: string;
}

const LIGHT_TIMELINE: LightWindow[] = [
  {
    hour: 7,
    label: '06:30 ~ 08:00',
    phaseName: '모닝 사광 & 물안개',
    skyGradient: 'from-sky-300 via-amber-100 to-orange-100',
    sunHeightLabel: '낮은 15° 부드러운 사광',
    cameraRecipe: 'A모드 · F2.8 · EV 0.0 · 5200K',
    phoneRecipe: { ratio: '4:3', exposure: '0.0 EV', warmth: '따뜻하게 +10' },
    tip: '관광객이 없는 한적한 골목과 호수 물안개를 담기 최고입니다. 대각선 햇살이 얼굴에 닿도록 서세요.',
  },
  {
    hour: 12,
    label: '11:30 ~ 14:30',
    phaseName: '정오 직사광 (강한 그림자)',
    skyGradient: 'from-blue-500 via-sky-400 to-cyan-200',
    sunHeightLabel: '머리 위 75° 강한 직사광',
    cameraRecipe: 'A모드 · F5.6 · EV -0.3 · 실내 창가 추천',
    phoneRecipe: { ratio: '1:1', exposure: '-0.3 EV', warmth: '표준 (0)' },
    tip: '눈 밑 다크서클 그림자가 지는 시간대입니다. 야외 인물보다는 카페 창가나 처마 아래 반그늘을 활용하세요.',
  },
  {
    hour: 17,
    label: '16:40 ~ 17:50',
    phaseName: '골든아워 (황금 역광)',
    skyGradient: 'from-indigo-900 via-orange-500 to-amber-300',
    sunHeightLabel: '지평선 10° 따뜻한 호박빛',
    cameraRecipe: 'A모드 · F2.0~2.8 · EV -0.7 · 5800K',
    phoneRecipe: { ratio: '16:9', exposure: '-1.0 EV (해 내림)', warmth: '따뜻하게 +35' },
    tip: '모든 피사체 테두리에 금빛 림라이트가 생깁니다. 노출을 살짝 어둡게 찍어야 황금빛이 날아가지 않습니다.',
  },
  {
    hour: 18,
    label: '18:00 ~ 18:35',
    phaseName: '블루아워 (코발트 매직아워)',
    skyGradient: 'from-slate-950 via-blue-800 to-indigo-500',
    sunHeightLabel: '일몰 직후 25분 · 가장 깊은 파랑',
    cameraRecipe: 'S모드 · 1/2s~2.0s · ISO 100 · 4400K',
    phoneRecipe: { ratio: '16:9', exposure: '-0.5 EV', warmth: '차갑게 -25' },
    tip: '밤하늘이 완전히 까매지기 전 가로등이 켜지는 25분! 건물 조명과 푸른 하늘이 완벽히 조화를 이룹니다.',
  },
  {
    hour: 21,
    label: '20:00 ~ 22:00',
    phaseName: '야경 & 네온 스트리트',
    skyGradient: 'from-zinc-950 via-slate-900 to-blue-950',
    sunHeightLabel: '야간 인공조명 환경',
    cameraRecipe: 'A모드 · F1.8 최대개방 · 1/60s · ISO 자동',
    phoneRecipe: { ratio: '16:9', exposure: '-0.7 EV', warmth: '차갑게 -30' },
    tip: '어두울수록 자동 노출이 사진을 억지로 밝히려 해 노이즈가 낍니다. 노출을 -0.7 EV 내려 간판 글씨를 지키세요.',
  },
  {
    hour: 23,
    label: '22:30 ~ 02:30',
    phaseName: '오로라 & 은하수 천체 장노출',
    skyGradient: 'from-slate-950 via-emerald-950 to-teal-900',
    sunHeightLabel: '몽골·아이슬란드·노르웨이·밴프 광공해 제로 밤하늘',
    cameraRecipe: 'M모드 · F1.8~2.8 · 4s~15s · ISO 1600~3200 · 수동초점(∞)',
    phoneRecipe: { ratio: '9:16', exposure: '야간모드 10s~30s (삼각대)', warmth: '표준 4200K' },
    tip: '오로라 커튼은 빠르게 춤추므로 셔터가 15초를 넘기면 초록빛 결이 뭉개집니다. 삼각대 고정 후 4~8초, ISO 2000으로 오로라의 생생한 물결을 담으세요.',
  },
];

interface PackingItem {
  id: string;
  name: string;
  detail: string;
  kit: 'camera' | 'phone' | 'common';
  weatherNote?: string;
}

const PACKING_ITEMS: PackingItem[] = [
  { id: 'pk-1', name: '여분 배터리 1~2개 완충', detail: '추운 날씨나 블루아워 장노출 시 소모 급증', kit: 'camera' },
  { id: 'pk-2', name: 'SD 메모리카드 (128GB+ V30)', detail: '카메라 본체 슬롯 삽입 여부 출발 전 더블 체크', kit: 'camera' },
  { id: 'pk-3', name: '초극세사 렌즈 융 & 블로워', detail: '바닷바람·물보라·지문 닦기 필수', kit: 'camera' },
  { id: 'pk-4', name: '미니 ND 필터 (ND8/ND16)', detail: '한낮 해변에서 조리개 F2.0 개방 촬영용', kit: 'camera' },
  { id: 'pk-5', name: '가벼운 카본/미니 삼각대', detail: '블루아워 2초 장노출 및 커플 셀프 타이머', kit: 'camera' },
  { id: 'pk-6', name: '렌즈 닦기 전용 알코올 스왑/융', detail: '휴대폰 지문 1개만 묻어도 야간 빛 번짐(플레어) 발생!', kit: 'phone' },
  { id: 'pk-7', name: '맥세이프 보조배터리 + 짧은 케이블', detail: '4K/연산 촬영·라이브 포토 연속 촬영 시 방전 대비', kit: 'phone' },
  { id: 'pk-8', name: '맥세이프 블루투스 그립 / 셀카봉', detail: '5x 망원 흔들림 방지 및 16:9 전신 앵글 확보', kit: 'phone' },
  { id: 'pk-9', name: '사진 저장공간 최소 15GB 확보', detail: '48MP HEIF Max / ProRAW / Expert RAW 촬영 대비', kit: 'phone' },
  { id: 'pk-10', name: '방수 파우치 & 투명 우산', detail: '비 오는 날 빗방울 보케와 아스팔트 반영 연출 소품', kit: 'common', weatherNote: '우천 대비' },
  { id: 'pk-11', name: '선글라스 · 모자 · 얇은 겉옷', detail: '인물 실루엣 포즈 연출 및 역광 눈부심 방지', kit: 'common' },
];

const PACKING_STORAGE_KEY = 'frame_journey_packing_checked_v1';

interface CroppedPhotoPreviewProps {
  src: string;
  alt: string;
  ratio: FrameAspectGuide;
  zoom: number;
  panPctX: number;
  panPctY: number;
  depthStrength: number; // 0 .. 100
  ambientTint: string;
  isHighlighted?: boolean;
}

/**
 * Renders a tactile 3D gallery print / lens viewfinder card with:
 * - Interactive 3D perspective tilt + specular glass glare on hover
 * - Radial optical bokeh & lens vignette for genuine 3D figure-ground relief
 * - Ambient stage rim lighting matching the photograph's atmosphere
 */
const CroppedPhotoPreview: React.FC<CroppedPhotoPreviewProps> = ({
  src,
  alt,
  ratio,
  zoom,
  panPctX,
  panPctY,
  depthStrength,
  ambientTint,
  isHighlighted = false,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number; active: boolean }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 40,
    active: false,
  });

  const heightScalePct = (1 / GUIDE_BOX_HEIGHT_RATIO[ratio]) * 100;
  const normalizedDepth = depthStrength / 100;
  const edgeBlurPx = (normalizedDepth * 3.8).toFixed(2);
  const contrastBoost = (1 + normalizedDepth * 0.08).toFixed(3);
  const saturateBoost = (1 + normalizedDepth * 0.1).toFixed(3);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width; // 0..1
    const ny = (e.clientY - rect.top) / rect.height; // 0..1
    const ry = (nx - 0.5) * 14; // -7deg .. +7deg
    const rx = (0.5 - ny) * 11; // -5.5deg .. +5.5deg
    setTilt({
      rx,
      ry,
      gx: nx * 100,
      gy: ny * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 40, active: false });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-[260px] sm:h-[300px] w-full rounded-[18px] flex items-center justify-center p-5 overflow-hidden select-none"
      style={{
        background: `radial-gradient(circle at 50% 38%, ${ambientTint} 0%, rgba(28,28,32,0.96) 52%, #111113 100%)`,
        perspective: '950px',
      }}
    >
      {/* Subtle Studio Ambient Floor Shadow beneath floating 3D print */}
      <div
        className="pointer-events-none absolute bottom-3 w-[68%] h-6 rounded-full blur-xl opacity-75 transition-transform duration-200"
        style={{
          background: 'rgba(0, 0, 0, 0.85)',
          transform: `translate3d(${(-tilt.ry * 1.1).toFixed(1)}px, 0, 0) scale(${tilt.active ? 1.04 : 1})`,
        }}
      />

      {/* Floating 3D Print Plate */}
      <div
        className={`relative overflow-hidden rounded-[10px] bg-black transition-transform duration-200 ease-out ${
          ratio === '9:16'
            ? 'h-full aspect-9/16'
            : ratio === '1:1'
            ? 'h-full aspect-square'
            : ratio === '4:3'
            ? 'h-full aspect-4/3 max-w-full'
            : 'w-full max-h-full aspect-video'
        }`}
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
            2
          )}deg) translateZ(${tilt.active ? 16 : 6}px) scale(${tilt.active ? 1.02 : 1})`,
          boxShadow: isHighlighted
            ? '0 26px 50px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(41, 151, 255, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.35)'
            : '0 24px 46px -12px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(255, 255, 255, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
        }}
      >
        {/* Crisp Subject Image Layer with Optical Micro-Contrast */}
        <div
          className="absolute left-1/2 top-1/2 aspect-video will-change-transform"
          style={{
            height: `${heightScalePct}%`,
            transform: `translate3d(calc(-50% + ${panPctX.toFixed(2)}%), calc(-50% + ${panPctY.toFixed(
              2
            )}%), 0) scale(${zoom})`,
            transformOrigin: 'center center',
            filter: `contrast(${contrastBoost}) saturate(${saturateBoost})`,
          }}
        >
          <ResilientImage
            src={src}
            alt={alt}
            className="w-full h-full object-cover pointer-events-none"
          />
        </div>

        {/* Optical Edge-Softening Bokeh Plane (Separates sharp center subject from periphery) */}
        {depthStrength > 4 && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              backdropFilter: `blur(${edgeBlurPx}px)`,
              WebkitBackdropFilter: `blur(${edgeBlurPx}px)`,
              maskImage:
                'radial-gradient(ellipse 60% 56% at 50% 48%, rgba(0,0,0,0) 42%, rgba(0,0,0,1) 96%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 60% 56% at 50% 48%, rgba(0,0,0,0) 42%, rgba(0,0,0,1) 96%)',
            }}
          />
        )}

        {/* Optical Lens Depth Vignette + Center Keylight Pop */}
        {depthStrength > 4 && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 75% 70% at 50% 45%, rgba(255,255,255,${(
                normalizedDepth * 0.08
              ).toFixed(3)}) 0%, rgba(0,0,0,0) 56%, rgba(0,0,0,${(
                normalizedDepth * 0.42
              ).toFixed(3)}) 100%)`,
            }}
          />
        )}

        {/* Interactive Glass Specular Highlight Sweep */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 0.55 : 0.2,
            background: `radial-gradient(circle 220px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 72%)`,
            mixBlendMode: 'overlay',
          }}
        />

        {/* Physical Bevel Inner Rim */}
        <div className="pointer-events-none absolute inset-0 rounded-[10px] ring-1 ring-inset ring-white/20" />
      </div>
    </div>
  );
};

export const PhotographyToolkitView: React.FC<{ selectedCameraName: string }> = ({
  selectedCameraName,
}) => {
  const [activeTab, setActiveTab] = useState<ToolkitSubTab>('focal');

  // Tool 1: Free-form Zoom & Pan Composition Explorer
  const [sceneRegionFilter, setSceneRegionFilter] = useState<'all' | CountryGroup>('all');
  const [selectedSceneId, setSelectedSceneId] = useState<string>('kyoto');
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [customImageName, setCustomImageName] = useState<string>('');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [viewportDims, setViewportDims] = useState<{ w: number; h: number }>({ w: 800, h: 450 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [aspectGuide, setAspectGuide] = useState<FrameAspectGuide>('4:3');
  const [isPeekingBest, setIsPeekingBest] = useState<boolean>(false);
  const [opticalDepthStrength, setOpticalDepthStrength] = useState<number>(70);
  const [viewportTilt, setViewportTilt] = useState<{ rx: number; ry: number; px: number; py: number }>({
    rx: 0,
    ry: 0,
    px: 0,
    py: 0,
  });
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const viewportRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateDims = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportDims({ w: rect.width, h: rect.height });
      }
    };
    updateDims();
    const ro = new ResizeObserver(updateDims);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (customImageUrl) {
        URL.revokeObjectURL(customImageUrl);
      }
    };
  }, [customImageUrl]);

  const clampPan = useCallback((nextX: number, nextY: number, nextZoom: number) => {
    const el = viewportRef.current;
    if (!el || nextZoom <= 1) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const maxX = ((nextZoom - 1) * rect.width) / 2;
    const maxY = ((nextZoom - 1) * rect.height) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  }, []);

  const applyZoom = useCallback(
    (targetZoom: number, focalClientX?: number, focalClientY?: number) => {
      const clampedZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(targetZoom.toFixed(2))));
      setZoom((prevZoom) => {
        if (clampedZoom <= 1) {
          setPan({ x: 0, y: 0 });
          return 1;
        }
        const el = viewportRef.current;
        setPan((prevPan) => {
          if (!el || focalClientX === undefined || focalClientY === undefined) {
            const ratio = clampedZoom / prevZoom;
            return clampPan(prevPan.x * ratio, prevPan.y * ratio, clampedZoom);
          }
          const rect = el.getBoundingClientRect();
          const cx = focalClientX - (rect.left + rect.width / 2);
          const cy = focalClientY - (rect.top + rect.height / 2);
          const ratio = clampedZoom / prevZoom;
          const nextX = cx - (cx - prevPan.x) * ratio;
          const nextY = cy - (cy - prevPan.y) * ratio;
          return clampPan(nextX, nextY, clampedZoom);
        });
        return clampedZoom;
      });
    },
    [clampPan]
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || activeTab !== 'focal') return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const sensitivity = e.ctrlKey ? 0.012 : 0.0022;
      const factor = Math.exp(-e.deltaY * sensitivity);
      setZoom((prevZoom) => {
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prevZoom * factor).toFixed(2))));
        if (nextZoom <= 1) {
          setPan({ x: 0, y: 0 });
          return 1;
        }
        const rect = el.getBoundingClientRect();
        const cx = e.clientX - (rect.left + rect.width / 2);
        const cy = e.clientY - (rect.top + rect.height / 2);
        const ratio = nextZoom / prevZoom;
        setPan((prevPan) => {
          const nextX = cx - (cx - prevPan.x) * ratio;
          const nextY = cy - (cy - prevPan.y) * ratio;
          return clampPan(nextX, nextY, nextZoom);
        });
        return nextZoom;
      });
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [activeTab, clampPan]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, label, input')) return;
    if (isPeekingBest) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartRef.current = { dist, zoom };
      dragStartRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Subtle 2.5D spatial parallax when hovering over viewfinder (not dragging)
    if (!isDragging && opticalDepthStrength > 0 && e.pointerType === 'mouse') {
      const el = viewportRef.current;
      if (el && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const factor = opticalDepthStrength / 100;
        setViewportTilt({
          rx: -ny * 3.5 * factor,
          ry: nx * 4.5 * factor,
          px: -nx * 10 * factor,
          py: -ny * 8 * factor,
        });
      }
    }

    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchStartRef.current.dist > 0) {
        const nextZoom = (pinchStartRef.current.zoom * dist) / pinchStartRef.current.dist;
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        applyZoom(nextZoom, midX, midY);
      }
    } else if (pointersRef.current.size === 1 && dragStartRef.current && zoom > 1) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setIsDragging(false);
      dragStartRef.current = null;
    }
  };

  const handleViewportMouseLeave = () => {
    setViewportTilt({ rx: 0, ry: 0, px: 0, py: 0 });
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, label, input')) return;
    if (isPeekingBest) return;
    if (zoom > 1.2) {
      applyZoom(1);
    } else {
      applyZoom(bestFrame.defaultBestZoom, e.clientX, e.clientY);
    }
  };

  const handleResetView = () => {
    setIsPeekingBest(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customImageUrl) {
      URL.revokeObjectURL(customImageUrl);
    }
    const url = URL.createObjectURL(file);
    setCustomImageUrl(url);
    setCustomImageName(file.name);
    setSelectedSceneId('custom');
    handleResetView();
  };

  const handleSelectScene = (sceneId: string) => {
    setSelectedSceneId(sceneId);
    setIsPeekingBest(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const visibleZoomScenes =
    sceneRegionFilter === 'all'
      ? ZOOM_SCENES
      : ZOOM_SCENES.filter((s) => s.regionGroup === sceneRegionFilter);

  const handleSelectSceneRegion = (region: 'all' | CountryGroup) => {
    setSceneRegionFilter(region);
    if (region !== 'all') {
      const currentMeta = ZOOM_SCENES.find((s) => s.id === selectedSceneId);
      if (!currentMeta || currentMeta.regionGroup !== region) {
        const firstInRegion = ZOOM_SCENES.find((s) => s.regionGroup === region);
        if (firstInRegion) {
          handleSelectScene(firstInRegion.id);
        }
      }
    }
  };

  const activeSceneMeta =
    ZOOM_SCENES.find((s) => s.id === selectedSceneId) || ZOOM_SCENES[0];
  const activeImageSrc =
    selectedSceneId === 'custom' && customImageUrl
      ? customImageUrl
      : activeSceneMeta.src;
  const bestFrame =
    selectedSceneId === 'custom' ? CUSTOM_BEST_FRAME : activeSceneMeta.bestFrame;
  const ambientTint =
    selectedSceneId === 'custom' ? 'rgba(0, 102, 204, 0.2)' : activeSceneMeta.ambientTint;

  const handleApplyBestFrame = () => {
    setIsPeekingBest(false);
    setAspectGuide(bestFrame.recommendedRatio);
    setZoom(bestFrame.defaultBestZoom);
    const targetPanX = (bestFrame.bestPanPct.x / 100) * viewportDims.w;
    const targetPanY = (bestFrame.bestPanPct.y / 100) * viewportDims.h;
    setPan(clampPan(targetPanX, targetPanY, bestFrame.defaultBestZoom));
  };

  const userPanPctX = viewportDims.w > 0 ? (pan.x / viewportDims.w) * 100 : 0;
  const userPanPctY = viewportDims.h > 0 ? (pan.y / viewportDims.h) * 100 : 0;

  const displayZoom = isPeekingBest ? bestFrame.defaultBestZoom : zoom;
  const displayRatio = isPeekingBest ? bestFrame.recommendedRatio : aspectGuide;
  const displayPan = isPeekingBest
    ? clampPan(
        (bestFrame.bestPanPct.x / 100) * viewportDims.w,
        (bestFrame.bestPanPct.y / 100) * viewportDims.h,
        bestFrame.defaultBestZoom
      )
    : pan;

  const [minBestZoom, maxBestZoom] = bestFrame.idealZoomRange;
  const zoomDirection: 'too_low' | 'match' | 'too_high' =
    zoom < minBestZoom ? 'too_low' : zoom > maxBestZoom ? 'too_high' : 'match';
  const isFrameMatch = aspectGuide === bestFrame.recommendedRatio;
  const isOverallPerfect = zoomDirection === 'match' && isFrameMatch;

  const sliderSpan = MAX_ZOOM - MIN_ZOOM;
  const bandLeftPct = ((minBestZoom - MIN_ZOOM) / sliderSpan) * 100;
  const bandWidthPct = ((maxBestZoom - minBestZoom) / sliderSpan) * 100;

  const equivMm = Math.round(24 * zoom);
  const frameAreaPct = Math.max(1, Math.round((100 / (zoom * zoom)) * 10) / 10);

  const normalizedDepth = opticalDepthStrength / 100;
  const vpBlurPx = (normalizedDepth * 4.2).toFixed(2);
  const vpContrast = (1 + normalizedDepth * 0.08).toFixed(3);
  const vpSaturate = (1 + normalizedDepth * 0.1).toFixed(3);

  const getMiniMapBoxStyle = (): React.CSSProperties => {
    const widthPct = 100 / displayZoom;
    const heightPct = 100 / displayZoom;
    if (displayZoom <= 1) {
      return { width: '100%', height: '100%', left: '0%', top: '0%' };
    }
    const maxX = Math.max(1, ((displayZoom - 1) * viewportDims.w) / 2);
    const maxY = Math.max(1, ((displayZoom - 1) * viewportDims.h) / 2);
    const normX = 0.5 - (displayPan.x / maxX) * 0.5;
    const normY = 0.5 - (displayPan.y / maxY) * 0.5;
    const leftPct = normX * (100 - widthPct);
    const topPct = normY * (100 - heightPct);
    return {
      width: `${widthPct}%`,
      height: `${heightPct}%`,
      left: `${leftPct}%`,
      top: `${topPct}%`,
    };
  };

  const handleDownloadZoomedCrop = () => {
    const el = viewportRef.current;
    if (!el) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const rect = el.getBoundingClientRect();
      let guideW = rect.width;
      let guideH = rect.height;
      if (aspectGuide === '4:3') {
        guideH = rect.height * 0.86;
        guideW = guideH * (4 / 3);
      } else if (aspectGuide === '1:1') {
        guideH = rect.height * 0.86;
        guideW = guideH;
      } else if (aspectGuide === '9:16') {
        guideH = rect.height * 0.9;
        guideW = guideH * (9 / 16);
      }

      const outW = 1400;
      const outH = Math.round((outW * guideH) / guideW);
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = rect.width / rect.height;
      let drawW = rect.width;
      let drawH = rect.height;
      if (imgRatio > boxRatio) {
        drawW = rect.height * imgRatio;
      } else {
        drawH = rect.width / imgRatio;
      }

      const scaleToCanvas = outW / guideW;
      ctx.fillStyle = '#161617';
      ctx.fillRect(0, 0, outW, outH);

      ctx.save();
      ctx.filter = `contrast(${vpContrast}) saturate(${vpSaturate})`;
      ctx.translate(outW / 2 + pan.x * scaleToCanvas, outH / 2 + pan.y * scaleToCanvas);
      ctx.scale(zoom, zoom);
      ctx.drawImage(
        img,
        (-drawW * scaleToCanvas) / 2,
        (-drawH * scaleToCanvas) / 2,
        drawW * scaleToCanvas,
        drawH * scaleToCanvas
      );
      ctx.restore();

      const link = document.createElement('a');
      link.download = `frame-journey-${zoom.toFixed(1)}x.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setSaveFeedback(`${zoom.toFixed(1)}x 저장됨`);
      window.setTimeout(() => setSaveFeedback(null), 2400);
    };
    img.src = activeImageSrc;
  };

  // Tool 2: Light & Time Scrubber
  const [selectedLightIdx, setSelectedLightIdx] = useState<number>(2);

  // Tool 3: Packing Checklist
  const [kitMode, setKitMode] = useState<'camera' | 'phone'>('phone');
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(PACKING_STORAGE_KEY);
      return saved ? JSON.parse(saved) : ['pk-6'];
    } catch {
      return ['pk-6'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PACKING_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const activeLight = LIGHT_TIMELINE[selectedLightIdx];

  const relevantPackingItems = PACKING_ITEMS.filter(
    (item) => item.kit === kitMode || item.kit === 'common'
  );
  const completedCount = relevantPackingItems.filter((item) =>
    checkedIds.includes(item.id)
  ).length;
  const progressPct = Math.round(
    (completedCount / Math.max(1, relevantPackingItems.length)) * 100
  );

  const togglePackingItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="max-w-[980px] mx-auto space-y-10 animate-in fade-in duration-400">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-[12px] font-medium text-[#0066CC] tracking-wide font-mono-exif uppercase">
          05 · FIELD PHOTOGRAPHY TOOLKIT
        </p>
        <h2 className="text-[32px] sm:text-[44px] font-semibold tracking-tight text-[#1D1D1F] leading-[1.1]">
          출사 전 필수 연구실.
        </h2>
        <p className="text-[17px] text-[#86868B] leading-[1.47]">
          배경을 자유롭게 줌인하고 입체 심도를 더하며, 가장 잘 나오는 추천 비율 컷과 내 구도를 나란히 비교해 보세요.
        </p>

        {/* Sub-tool Segmented Switcher */}
        <div className="pt-3 flex justify-center">
          <div className="inline-flex p-1.5 bg-[#F5F5F7] rounded-full border border-[#D2D2D7]/60 shadow-xs gap-1 max-w-full overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('focal')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-medium rounded-full transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'focal'
                  ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                  : 'text-[#86868B] hover:text-[#1D1D1F]'
              }`}
            >
              <ZoomIn className="w-3.5 h-3.5 text-[#0066CC]" />
              <span>자유 줌인 &amp; 비율 비교</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('light_clock')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-medium rounded-full transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'light_clock'
                  ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                  : 'text-[#86868B] hover:text-[#1D1D1F]'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span>시간대별 빛 &amp; 색온도</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('packing')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-medium rounded-full transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'packing'
                  ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                  : 'text-[#86868B] hover:text-[#1D1D1F]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>패킹 체크리스트 ({completedCount}/{relevantPackingItems.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          TOOL 1: FREE-FORM CONTINUOUS ZOOM + 3D OPTICAL DEPTH + COMPARISON
          ===================================================================== */}
      {activeTab === 'focal' && (
        <div className="space-y-6">
          <div className="bg-[#F5F5F7] rounded-[22px] border border-[#D2D2D7]/50 overflow-hidden apple-card-shadow">
            {/* 3D Perspective Stage wrapping Interactive Free-Zoom Viewfinder */}
            <div
              className="p-3 sm:p-5"
              style={{
                background: `radial-gradient(circle at 50% 40%, ${ambientTint} 0%, #1C1C1F 55%, #111113 100%)`,
                perspective: '1200px',
              }}
            >
              <div
                ref={viewportRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onMouseLeave={handleViewportMouseLeave}
                onDoubleClick={handleDoubleClick}
                className={`relative aspect-16/10 sm:aspect-16/9 w-full rounded-[16px] bg-[#161617] overflow-hidden select-none touch-none transition-transform duration-200 ease-out ${
                  isPeekingBest
                    ? 'cursor-default'
                    : zoom > 1
                    ? isDragging
                      ? 'cursor-grabbing'
                      : 'cursor-grab'
                    : 'cursor-zoom-in'
                }`}
                style={{
                  transform: `rotateX(${viewportTilt.rx.toFixed(2)}deg) rotateY(${viewportTilt.ry.toFixed(
                    2
                  )}deg)`,
                  boxShadow:
                    '0 28px 60px -15px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
                }}
              >
                {/* Background Subject Image Layer with Optical Micro-Contrast + Micro-Parallax */}
                <div
                  className={`w-full h-full will-change-transform ${
                    isDragging ? '' : 'transition-transform duration-200 ease-out'
                  }`}
                  style={{
                    transform: `translate3d(${displayPan.x + viewportTilt.px}px, ${
                      displayPan.y + viewportTilt.py
                    }px, 0) scale(${displayZoom + (opticalDepthStrength > 0 ? 0.02 : 0)})`,
                    transformOrigin: 'center center',
                    filter: `contrast(${vpContrast}) saturate(${vpSaturate})`,
                  }}
                >
                  <ResilientImage
                    src={activeImageSrc}
                    alt="자유 줌인 구도 탐색 뷰파인더"
                    className="w-full h-full object-cover pointer-events-none"
                  />
                </div>

                {/* Optical Edge-Softening Bokeh Layer (3D Foreground/Background Separation) */}
                {opticalDepthStrength > 4 && (
                  <div
                    className="pointer-events-none absolute inset-0 z-[2] transition-opacity duration-200"
                    style={{
                      backdropFilter: `blur(${vpBlurPx}px)`,
                      WebkitBackdropFilter: `blur(${vpBlurPx}px)`,
                      maskImage:
                        'radial-gradient(ellipse 56% 54% at 50% 48%, rgba(0,0,0,0) 40%, rgba(0,0,0,1) 96%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 56% 54% at 50% 48%, rgba(0,0,0,0) 40%, rgba(0,0,0,1) 96%)',
                    }}
                  />
                )}

                {/* Atmospheric Keylight & Lens Depth Vignette */}
                {opticalDepthStrength > 4 && (
                  <div
                    className="pointer-events-none absolute inset-0 z-[3]"
                    style={{
                      background: `radial-gradient(ellipse 72% 68% at 50% 46%, rgba(255,255,255,${(
                        normalizedDepth * 0.09
                      ).toFixed(3)}) 0%, rgba(0,0,0,0) 56%, rgba(0,0,0,${(
                        normalizedDepth * 0.44
                      ).toFixed(3)}) 100%)`,
                    }}
                  />
                )}

                {/* Optional Rule-of-Thirds Grid (Floating Foreground Plane) */}
                {showGrid && (
                  <div
                    className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 z-10 transition-transform duration-200"
                    style={{
                      transform: `translate3d(${(-viewportTilt.px * 0.45).toFixed(
                        1
                      )}px, ${(-viewportTilt.py * 0.45).toFixed(1)}px, 0)`,
                    }}
                  >
                    <div className="border-r border-b border-white/25" />
                    <div className="border-r border-b border-white/25" />
                    <div className="border-b border-white/25" />
                    <div className="border-r border-b border-white/25" />
                    <div className="border-r border-b border-white/25" />
                    <div className="border-b border-white/25" />
                    <div className="border-r border-white/25" />
                    <div className="border-r border-white/25" />
                    <div />
                  </div>
                )}

                {/* Active Frame Guide Crop Box */}
                {displayRatio !== 'none' && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
                    <div
                      className={`relative border-2 shadow-[0_0_0_9999px_rgba(0,0,0,0.48)] transition-all duration-200 ${
                        isPeekingBest || isOverallPerfect
                          ? 'border-[#34D17A]'
                          : isFrameMatch
                          ? 'border-[#2997FF]'
                          : 'border-yellow-300/90'
                      } ${ASPECT_CLASS_MAP[displayRatio]}`}
                      style={{
                        height: `${GUIDE_BOX_HEIGHT_RATIO[displayRatio] * 100}%`,
                        transform: `translate3d(${(-viewportTilt.px * 0.6).toFixed(
                          1
                        )}px, ${(-viewportTilt.py * 0.6).toFixed(1)}px, 0)`,
                      }}
                    >
                      <span
                        className={`absolute -top-6 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-mono-exif font-bold whitespace-nowrap shadow-md ${
                          isPeekingBest || isOverallPerfect
                            ? 'bg-[#34D17A] text-[#04140A]'
                            : isFrameMatch
                            ? 'bg-[#0066CC] text-white'
                            : 'bg-black/75 text-yellow-200'
                        }`}
                      >
                        {isPeekingBest
                          ? `추천 비율 컷 (${FRAME_LABELS[displayRatio]} · ${displayZoom.toFixed(2)}x)`
                          : `${FRAME_LABELS[displayRatio]} 프레임${isFrameMatch ? ' · 추천 비율' : ''}`}
                      </span>
                    </div>
                  </div>
                )}

                {/* Top Floating Live HUD & Peek Comparison Toggle */}
                <div className="absolute top-4 inset-x-4 sm:inset-x-5 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-none">
                  <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
                    <div className="px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-white text-xs font-mono-exif flex items-center gap-2">
                      <span className="font-bold text-[#2997FF]">{displayZoom.toFixed(2)}x</span>
                      <span className="text-white/40">·</span>
                      <span>약 {Math.round(24 * displayZoom)}mm</span>
                      <span className="hidden sm:inline text-white/40">·</span>
                      <span className="hidden sm:inline text-white/75">
                        {isPeekingBest ? '추천 예시 컷' : `화면 ${frameAreaPct}%`}
                      </span>
                    </div>

                    {/* Live Zoom-Match Badge */}
                    {!isPeekingBest && (
                      <div
                        className={`px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-semibold inline-flex items-center gap-1.5 border ${
                          isOverallPerfect
                            ? 'bg-[#34D17A]/90 border-[#34D17A] text-[#04140A]'
                            : zoomDirection === 'match'
                            ? 'bg-[#0066CC]/85 border-[#2997FF] text-white'
                            : 'bg-black/70 border-amber-400/60 text-amber-200'
                        }`}
                      >
                        {isOverallPerfect ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>베스트 배율 · 비율 일치</span>
                          </>
                        ) : zoomDirection === 'match' ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>배율 적정 ({FRAME_LABELS[bestFrame.recommendedRatio]} 비율 추천)</span>
                          </>
                        ) : zoomDirection === 'too_low' ? (
                          <>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            <span>추천 {minBestZoom.toFixed(1)}x~{maxBestZoom.toFixed(1)}x (더 줌인)</span>
                          </>
                        ) : (
                          <>
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                            <span>추천 {minBestZoom.toFixed(1)}x~{maxBestZoom.toFixed(1)}x (조금 줌아웃)</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 pointer-events-auto">
                    <button
                      type="button"
                      onClick={() => setIsPeekingBest((prev) => !prev)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border backdrop-blur-md transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        isPeekingBest
                          ? 'bg-[#34D17A] border-[#34D17A] text-[#04140A] shadow-md'
                          : 'bg-white/95 hover:bg-white border-white text-[#1D1D1F] shadow-sm'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isPeekingBest ? '내 구도로 돌아가기' : '추천 예시 컷 겹쳐보기'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowGrid((prev) => !prev)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border backdrop-blur-md transition-colors cursor-pointer inline-flex items-center gap-1 ${
                        showGrid
                          ? 'bg-[#0066CC]/90 border-[#2997FF] text-white'
                          : 'bg-black/60 border-white/20 text-white/80 hover:text-white'
                      }`}
                    >
                      <Grid className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">격자</span>
                    </button>

                    {zoom > 1 && !isPeekingBest && (
                      <button
                        type="button"
                        onClick={handleResetView}
                        className="px-3 py-1.5 rounded-full bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] text-xs font-semibold shadow-md transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>1.0x</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Bottom-Left Gesture Hint */}
                <div className="absolute bottom-4 left-4 z-20 pointer-events-none hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] text-white/85">
                  <Move className="w-3.5 h-3.5 text-[#2997FF]" />
                  <span>
                    {isPeekingBest
                      ? '가장 잘 나오는 추천 비율·입체 구도 예시 (다시 누르면 내 구도로 복귀)'
                      : zoom > 1
                      ? '드래그로 시선 이동 · 휠/핀치로 배율 조절 · 마우스 움직임에 따라 입체 시선 반응'
                      : '휠·핀치·슬라이더로 자유롭게 줌인하고 아래 추천 비율 컷과 입체감을 비교해 보세요'}
                  </span>
                </div>

                {/* Bottom-Right Live Mini-Map Navigator */}
                {displayZoom > 1.05 && (
                  <div className="absolute bottom-4 right-4 z-20 w-28 sm:w-36 aspect-video rounded-lg overflow-hidden border border-white/40 bg-black/80 shadow-xl pointer-events-none">
                    <img
                      src={activeImageSrc}
                      alt="전체 미니맵"
                      className="w-full h-full object-cover opacity-55"
                    />
                    <div
                      className="absolute border-2 border-[#2997FF] bg-[#2997FF]/15 shadow-xs"
                      style={getMiniMapBoxStyle()}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Continuous Free-Zoom + 3D Optical Depth Control Deck */}
            <div className="p-6 sm:p-8 bg-white space-y-5">
              <div className="p-4 sm:p-5 rounded-[18px] bg-[#F5F5F7] border border-[#D2D2D7]/50 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#1D1D1F]">자유 배율 &amp; 입체 심도 조절</span>
                    <span className="text-xs font-mono-exif text-[#0066CC] font-semibold">
                      {zoom.toFixed(2)}x ({equivMm}mm)
                    </span>
                  </div>

                  {/* Frame Guide Ratio Selector */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#86868B] mr-0.5">내 프레임 비율:</span>
                    {(['none', '4:3', '1:1', '9:16'] as const).map((ratio) => {
                      const isRecRatio = ratio === bestFrame.recommendedRatio;
                      const isSelectedRatio = aspectGuide === ratio;
                      return (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => {
                            setIsPeekingBest(false);
                            setAspectGuide(ratio);
                          }}
                          className={`px-2.5 py-1 text-[11px] font-mono-exif font-semibold rounded-full transition-all cursor-pointer inline-flex items-center gap-1 ${
                            isSelectedRatio
                              ? isRecRatio
                                ? 'bg-[#0066CC] text-white shadow-xs'
                                : 'bg-[#1D1D1F] text-white'
                              : isRecRatio
                              ? 'bg-blue-50 text-[#0066CC] border border-[#0066CC]/40 hover:bg-blue-100'
                              : 'bg-white text-[#86868B] hover:text-[#1D1D1F] border border-[#D2D2D7]/50'
                          }`}
                        >
                          <span>{ratio === 'none' ? '전체' : ratio}</span>
                          {isRecRatio && (
                            <span
                              className={`text-[9px] font-sans font-bold ${
                                isSelectedRatio ? 'text-blue-100' : 'text-[#0066CC]'
                              }`}
                            >
                              추천
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Zoom Slider with Visual Target Zone Band */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPeekingBest(false);
                      applyZoom(zoom - 0.25);
                    }}
                    disabled={zoom <= MIN_ZOOM}
                    aria-label="줌 아웃"
                    className="w-9 h-9 rounded-full bg-white border border-[#D2D2D7]/70 flex items-center justify-center text-[#1D1D1F] hover:bg-[#EAEAEA] disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>

                  <div className="relative flex-1 flex items-center h-7">
                    <div className="absolute inset-x-0 h-2 rounded-full bg-[#D2D2D7]/70 overflow-hidden pointer-events-none">
                      <div
                        className={`h-full rounded-full transition-colors ${
                          zoomDirection === 'match' ? 'bg-[#34D17A]' : 'bg-[#0066CC]/45'
                        }`}
                        style={{
                          marginLeft: `${bandLeftPct}%`,
                          width: `${Math.max(4, bandWidthPct)}%`,
                        }}
                      />
                    </div>
                    <input
                      type="range"
                      min={MIN_ZOOM}
                      max={MAX_ZOOM}
                      step={0.05}
                      value={zoom}
                      onChange={(e) => {
                        setIsPeekingBest(false);
                        applyZoom(parseFloat(e.target.value));
                      }}
                      aria-label="자유 줌인 슬라이더"
                      className="relative z-10 w-full accent-[#0066CC] cursor-pointer bg-transparent"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPeekingBest(false);
                      applyZoom(zoom + 0.25);
                    }}
                    disabled={zoom >= MAX_ZOOM}
                    aria-label="줌 인"
                    className="w-9 h-9 rounded-full bg-white border border-[#D2D2D7]/70 flex items-center justify-center text-[#1D1D1F] hover:bg-[#EAEAEA] disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>

                {/* Optical 3D Depth / Bokeh Slider + Range Readout */}
                <div className="pt-2 border-t border-[#D2D2D7]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[11px] font-mono-exif text-[#86868B]">
                    <span>추천 배율 구간:</span>
                    <span className="text-[#0066CC] font-semibold">
                      {minBestZoom.toFixed(2)}x ~ {maxBestZoom.toFixed(2)}x
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 sm:min-w-[290px]">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D1D1F] whitespace-nowrap">
                      <Layers className="w-3.5 h-3.5 text-[#0066CC]" />
                      광학 입체감
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={opticalDepthStrength}
                      onChange={(e) => setOpticalDepthStrength(parseInt(e.target.value, 10))}
                      aria-label="사진 광학 입체감 강도 슬라이더"
                      className="flex-1 accent-[#0066CC] cursor-pointer"
                    />
                    <span className="text-[11px] font-mono-exif font-semibold text-[#0066CC] w-9 text-right">
                      {opticalDepthStrength}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Region Filter + Scene Selector + Custom Upload + Save Captured Frame */}
              <div className="space-y-3">
                {/* Region Category Filter Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#D2D2D7]/40">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 max-w-full">
                    {SCENE_REGION_FILTERS.map((rf) => {
                      const count =
                        rf.id === 'all'
                          ? ZOOM_SCENES.length
                          : ZOOM_SCENES.filter((s) => s.regionGroup === rf.id).length;
                      const isActive = sceneRegionFilter === rf.id;
                      return (
                        <button
                          key={rf.id}
                          type="button"
                          onClick={() => handleSelectSceneRegion(rf.id)}
                          className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                            isActive
                              ? 'bg-[#1D1D1F] text-white font-semibold'
                              : 'bg-[#F5F5F7] text-[#86868B] hover:text-[#1D1D1F]'
                          }`}
                        >
                          {rf.label} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-[11px] font-mono-exif text-[#86868B] hidden sm:inline">
                    {activeSceneMeta.subtitle}
                  </span>
                </div>

                {/* Scene Chips + Upload & Save */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                    {visibleZoomScenes.map((scene) => (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => handleSelectScene(scene.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                          selectedSceneId === scene.id
                            ? 'bg-[#0066CC] text-white font-semibold shadow-xs'
                            : 'bg-[#F5F5F7] text-[#86868B] hover:text-[#1D1D1F] border border-[#D2D2D7]/40'
                        }`}
                      >
                        {scene.label}
                      </button>
                    ))}
                    {customImageUrl && (
                      <button
                        type="button"
                        onClick={() => handleSelectScene('custom')}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 max-w-[140px] truncate ${
                          selectedSceneId === 'custom'
                            ? 'bg-[#0066CC] text-white font-semibold shadow-xs'
                            : 'bg-[#F5F5F7] text-[#86868B] hover:text-[#1D1D1F] border border-[#D2D2D7]/40'
                        }`}
                      >
                        {customImageName || '내 사진'}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleUploadPhoto}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#EAEAEA] border border-[#D2D2D7]/70 text-[#1D1D1F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#0066CC]" />
                      <span>내 사진 불러오기</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadZoomedCrop}
                      className="px-3.5 py-1.5 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{saveFeedback ? saveFeedback : '내 구도 저장'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* =====================================================================
              SIDE-BY-SIDE 3D GALLERY PRINT COMPARISON: 내 현재 구도 vs 추천 비율 컷
              ===================================================================== */}
          <div className="bg-white rounded-[22px] border border-[#D2D2D7]/50 p-6 sm:p-8 space-y-6 apple-card-shadow">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#D2D2D7]/50">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0066CC]">
                  <Columns2 className="w-4 h-4" />
                  <span>MY SHOT VS BEST RATIO RESULT · 3D DEPTH STAGE</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#1D1D1F]">
                  내 현재 구도 vs 추천 베스트 비율 완성 컷 비교
                </h3>
                <p className="text-xs sm:text-sm text-[#86868B]">
                  각 사진 위에 마우스를 올리면 3D 입체 틸트와 광학 깊이감을 실시간으로 확인할 수 있습니다.
                </p>
              </div>

              <button
                type="button"
                onClick={handleApplyBestFrame}
                className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer whitespace-nowrap ${
                  isOverallPerfect
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0066CC] hover:bg-[#0077ED] text-white shadow-xs'
                }`}
              >
                {isOverallPerfect ? '추천 컷과 일치함' : '오른쪽 추천 구도 그대로 따라하기'}
              </button>
            </div>

            {/* Side-by-side 3D Print Previews */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Left: User's Current Live Framed Shot */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#1D1D1F]">내 촬영 예상 컷</span>
                    <span className="text-xs font-mono-exif text-[#86868B]">
                      {FRAME_LABELS[aspectGuide]} · {zoom.toFixed(2)}x ({equivMm}mm)
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      isOverallPerfect
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#F5F5F7] text-[#86868B] border border-[#D2D2D7]/50'
                    }`}
                  >
                    {isOverallPerfect ? '베스트 일치' : '실시간 조정 중'}
                  </span>
                </div>

                <CroppedPhotoPreview
                  src={activeImageSrc}
                  alt="내 현재 비율과 배율로 찍은 예상 결과물"
                  ratio={aspectGuide}
                  zoom={zoom}
                  panPctX={userPanPctX}
                  panPctY={userPanPctY}
                  depthStrength={opticalDepthStrength}
                  ambientTint={ambientTint}
                />

                <p className="text-xs text-[#86868B] leading-relaxed px-1">
                  {isOverallPerfect
                    ? '완벽합니다! 현재 선택하신 비율과 배율이 오른쪽 추천 구도와 조화롭게 맞물렸습니다.'
                    : zoomDirection === 'match' && !isFrameMatch
                    ? `배율(${zoom.toFixed(2)}x)은 좋지만, 현재 ${FRAME_LABELS[aspectGuide]} 비율은 오른쪽 ${FRAME_LABELS[bestFrame.recommendedRatio]} 컷과 여백 느낌이 다릅니다.`
                    : zoomDirection === 'too_low'
                    ? `지금 구도는 주변 배경이 더 넓게 들어옵니다. ${minBestZoom.toFixed(1)}x 이상으로 당겨 오른쪽 컷과 밀도를 비교해 보세요.`
                    : `지금 구도는 피사체가 훨씬 크게 확대되었습니다. ${maxBestZoom.toFixed(1)}x 이하로 살짝 넓혀 비교해 보세요.`}
                </p>
              </div>

              {/* Right: Recommended Best Ratio Shot */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#0066CC] inline-flex items-center gap-1">
                      <Target className="w-3.5 h-3.5" />
                      가장 잘 나오는 추천 컷
                    </span>
                    <span className="text-xs font-mono-exif text-[#0066CC] font-semibold">
                      {FRAME_LABELS[bestFrame.recommendedRatio]} · {bestFrame.defaultBestZoom.toFixed(2)}x (
                      {Math.round(24 * bestFrame.defaultBestZoom)}mm)
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0066CC] border border-blue-200">
                    추천 비율
                  </span>
                </div>

                <CroppedPhotoPreview
                  src={activeImageSrc}
                  alt="이 배경에서 가장 잘 나오는 추천 비율 사진 예시"
                  ratio={bestFrame.recommendedRatio}
                  zoom={bestFrame.defaultBestZoom}
                  panPctX={bestFrame.bestPanPct.x}
                  panPctY={bestFrame.bestPanPct.y}
                  depthStrength={Math.max(opticalDepthStrength, 75)}
                  ambientTint={ambientTint}
                  isHighlighted
                />

                <p className="text-xs text-[#1D1D1F]/80 leading-relaxed px-1">
                  {bestFrame.reason}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TOOL 2: TIME-OF-DAY LIGHT & GOLDEN HOUR CALCULATOR
          ===================================================================== */}
      {activeTab === 'light_clock' && (
        <div className="bg-white rounded-[22px] border border-[#D2D2D7]/50 overflow-hidden apple-card-shadow">
          {/* Dynamic Sky Banner */}
          <div
            className={`relative p-8 sm:p-12 bg-gradient-to-br ${activeLight.skyGradient} text-white transition-all duration-500`}
          >
            <div className="absolute inset-0 bg-black/20" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-mono-exif font-semibold inline-block">
                  {activeLight.label}
                </span>
                <h3 className="text-3xl sm:text-4xl font-bold tracking-tight">
                  {activeLight.phaseName}
                </h3>
                <p className="text-white/90 text-sm sm:text-base flex items-center gap-2">
                  <Compass className="w-4 h-4" />
                  <span>{activeLight.sunHeightLabel}</span>
                </p>
              </div>

              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shrink-0">
                {activeLight.hour <= 8 ? (
                  <Sunrise className="w-8 h-8 text-amber-200" />
                ) : activeLight.hour <= 15 ? (
                  <Sun className="w-8 h-8 text-yellow-200" />
                ) : activeLight.hour <= 17 ? (
                  <Sunset className="w-8 h-8 text-orange-200" />
                ) : (
                  <Moon className="w-8 h-8 text-blue-200" />
                )}
              </div>
            </div>
          </div>

          <div className="p-7 sm:p-10 space-y-8">
            {/* Time Selector Buttons */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#1D1D1F]">촬영 시간대를 선택해 보세요</span>
                <span className="font-mono-exif text-[#0066CC]">시간대별 빛 &amp; 추천 세팅</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {LIGHT_TIMELINE.map((slot, idx) => (
                  <button
                    key={slot.hour}
                    type="button"
                    onClick={() => setSelectedLightIdx(idx)}
                    className={`p-3 rounded-[14px] text-center transition-all border cursor-pointer ${
                      idx === selectedLightIdx
                        ? 'bg-[#0066CC] text-white border-[#0066CC] shadow-sm'
                        : 'bg-[#F5F5F7] text-[#1D1D1F] border-[#D2D2D7]/40 hover:bg-white'
                    }`}
                  >
                    <div className="text-xs font-mono-exif font-bold">{slot.label.split(' ')[0]}</div>
                    <div
                      className={`text-[11px] mt-0.5 truncate ${
                        idx === selectedLightIdx ? 'text-white/90' : 'text-[#86868B]'
                      }`}
                    >
                      {slot.phaseName.split(' ')[0]}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Dual Recommendation: Camera vs Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-6 rounded-[18px] bg-[#F5F5F7] border border-[#D2D2D7]/50 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F]">
                  <Camera className="w-4 h-4 text-[#0066CC]" />
                  <span>미러리스 추천 설정 ({selectedCameraName})</span>
                </div>
                <p className="text-base font-bold font-mono-exif text-[#0066CC]">
                  {activeLight.cameraRecipe}
                </p>
              </div>

              <div className="p-6 rounded-[18px] bg-[#161617] text-white border border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#2997FF]">
                  <Smartphone className="w-4 h-4" />
                  <span>휴대폰 추천 설정 (비율 · 노출 · 색감)</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-exif">
                  <span className="px-2.5 py-1 rounded-full bg-white/15">
                    비율 {activeLight.phoneRecipe.ratio}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 font-semibold">
                    노출 {activeLight.phoneRecipe.exposure}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#2997FF]/25 text-[#2997FF] font-semibold">
                    {activeLight.phoneRecipe.warmth}
                  </span>
                </div>
              </div>
            </div>

            {/* Practical Tip */}
            <div className="p-5 rounded-[16px] bg-blue-50/70 border border-blue-200/70 flex items-start gap-3 text-sm">
              <Sparkles className="w-4 h-4 text-[#0066CC] shrink-0 mt-0.5" />
              <p className="text-[#1D1D1F] leading-relaxed">{activeLight.tip}</p>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TOOL 3: SMART PACKING CHECKLIST
          ===================================================================== */}
      {activeTab === 'packing' && (
        <div className="bg-white rounded-[22px] border border-[#D2D2D7]/50 p-7 sm:p-10 space-y-7 apple-card-shadow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D2D2D7]/50">
            <div>
              <h3 className="text-2xl font-bold text-[#1D1D1F]">
                출사 출발 전 1분 가방 체크리스트
              </h3>
              <p className="text-sm text-[#86868B] mt-1">
                체크 내역은 브라우저에 자동 저장됩니다. 현장에서 렌즈 지문이나 배터리 부족을 미리 방지하세요.
              </p>
            </div>

            <div className="inline-flex p-1 bg-[#F5F5F7] rounded-full border border-[#D2D2D7]/50 shrink-0 self-start">
              <button
                type="button"
                onClick={() => setKitMode('phone')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                  kitMode === 'phone'
                    ? 'bg-[#0066CC] text-white shadow-xs'
                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                }`}
              >
                📱 휴대폰 가벼운 출사
              </button>
              <button
                type="button"
                onClick={() => setKitMode('camera')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                  kitMode === 'camera'
                    ? 'bg-[#1D1D1F] text-white shadow-xs'
                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                }`}
              >
                📷 미러리스 풀키트
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#1D1D1F]">
                준비 완료율 ({completedCount} / {relevantPackingItems.length})
              </span>
              <span className="text-[#0066CC] font-mono-exif">{progressPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F5F5F7] overflow-hidden">
              <div
                className="h-full bg-[#0066CC] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Checklist Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {relevantPackingItems.map((item) => {
              const isChecked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => togglePackingItem(item.id)}
                  className={`p-4 rounded-[16px] border text-left flex items-start gap-3.5 transition-all cursor-pointer ${
                    isChecked
                      ? 'bg-[#F5F5F7]/70 border-[#0066CC]/40 opacity-85'
                      : 'bg-white border-[#D2D2D7]/60 hover:border-[#86868B]'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isChecked ? (
                      <CheckCircle2 className="w-5 h-5 text-[#0066CC]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#D2D2D7]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          isChecked ? 'line-through text-[#86868B]' : 'text-[#1D1D1F]'
                        }`}
                      >
                        {item.name}
                      </span>
                      {item.weatherNote && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-[#0066CC] shrink-0">
                          <CloudRain className="w-3 h-3" />
                          {item.weatherNote}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#86868B] mt-1 leading-relaxed">{item.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setCheckedIds([])}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>체크리스트 초기화</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
