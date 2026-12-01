import React, { useState } from 'react';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  RotateCcw,
  Calendar,
  Layers,
  MapPin,
  Maximize2,
  CloudSun,
} from 'lucide-react';
import {
  CameraModel,
  CameraStyleId,
  DestinationGuide,
  DestinationMoodId,
  TECHNIQUE_OPTIONS,
  TechniqueId,
} from '../data/photographyData';
import { ResilientImage } from './ResilientImage';
import { AppleKeynoteHighlightModal } from './AppleKeynoteHighlightModal';
import { DestinationWeatherInfo } from '../services/weatherService';

interface DiagnosisChoice {
  id: string;
  label: string;
  subtext: string;
  styleWeight: CameraStyleId;
  techniqueWeight: TechniqueId;
  moodWeight: DestinationMoodId;
  preferredCameraId: string;
  preferredDestIds: string[];
}

interface DiagnosisQuestion {
  step: number;
  shortTitle: string;
  context: string;
  question: string;
  choices: DiagnosisChoice[];
}

interface PersonaProfile {
  code: string;
  title: string;
  englishSubtitle: string;
  description: string;
  strengthTip: string;
  recommendedCameraId: string;
  recommendedStyle: CameraStyleId;
  recommendedTechnique: TechniqueId;
  recommendedMood: DestinationMoodId;
  topDestinationIds: string[];
}

export const DIAGNOSIS_QUESTIONS: DiagnosisQuestion[] = [
  {
    step: 1,
    shortTitle: '셔터의 순간',
    context: '촬영 동기와 본능',
    question: '여행지에서 무의식적으로 카메라를 꺼내 셔터를 누르고 싶어지는 순간은?',
    choices: [
      {
        id: 'q1-a',
        label: '어두운 골목 처마 끝으로 쏟아지는 황금빛 노을과 긴 그림자를 마주했을 때',
        subtext: '빛의 방향과 감성적인 림라이트 윤곽에 반응하는 성향',
        styleWeight: 'retro_compact',
        techniqueWeight: 'golden_backlight',
        moodWeight: 'wooden_alley',
        preferredCameraId: 'fujifilm-x100vi',
        preferredDestIds: ['kyoto-higashiyama', 'australia-sydney', 'porto-douro', 'gyeongju-tumuli'],
      },
      {
        id: 'q1-b',
        label: '유럽풍 노천카페나 도심 조명 속에서 함께 걷는 사람의 눈동자가 빛날 때',
        subtext: '배경을 부드럽게 지우고 인물을 영화처럼 돋보이게 하는 성향',
        styleWeight: 'fullframe_allround',
        techniqueWeight: 'bokeh_portrait',
        moodWeight: 'neon_metropolis',
        preferredCameraId: 'sony-a7cii-35gm',
        preferredDestIds: ['usa-newyork', 'china-shanghai', 'tokyo-shinjuku-shibuya', 'paris-montmartre'],
      },
      {
        id: 'q1-c',
        label: '창틀 너머로 우산을 쓰고 지나가는 행인, 비에 젖은 돌바닥의 반사광',
        subtext: '주변 사물을 프레임 삼아 입체적 공간을 포착하는 감각파',
        styleWeight: 'street_snap',
        techniqueWeight: 'street_layer',
        moodWeight: 'wooden_alley',
        preferredCameraId: 'ricoh-griiix-hdf',
        preferredDestIds: ['kyoto-higashiyama', 'usa-newyork', 'taipei-jiufen', 'china-shanghai'],
      },
      {
        id: 'q1-d',
        label: '해가 진 직후 푸른 빛이 감도는 해안 절벽, 설산 호수, 오로라 밤하늘',
        subtext: '육안을 뛰어넘는 시간의 흐름과 자연의 색온도를 기록하는 탐험파',
        styleWeight: 'hybrid_travel',
        techniqueWeight: 'long_exposure',
        moodWeight: 'coastal_basalt',
        preferredCameraId: 'fujifilm-xt50-23mm',
        preferredDestIds: ['norway-lofoten', 'iceland-kirkjufell', 'mongolia-aurora', 'canada-banff'],
      },
    ],
  },
  {
    step: 2,
    shortTitle: '무게와 휴대성',
    context: '휴대성과 일상 빈도',
    question: '당신이 가장 즐겁게 지속할 수 있는 카메라의 무게와 휴대 방식은?',
    choices: [
      {
        id: 'q2-a',
        label: '외투 주머니에 쏙 들어가며 손목 스트랩 하나로 언제든 1초 만에 켜지는 300g 미만',
        subtext: '기동성과 일상 스냅 최우선 (리코 GR 스타일)',
        styleWeight: 'street_snap',
        techniqueWeight: 'street_layer',
        moodWeight: 'neon_metropolis',
        preferredCameraId: 'ricoh-griiix-hdf',
        preferredDestIds: ['tokyo-shinjuku-shibuya', 'usa-newyork', 'busan-yeongdo', 'kyoto-higashiyama'],
      },
      {
        id: 'q2-b',
        label: '목이나 어깨에 메고 다녀도 패션 액세서리처럼 예쁘고 클래식한 500g 내외',
        subtext: '카메라 외관 감성과 아날로그 다이얼 조작감 중시',
        styleWeight: 'retro_compact',
        techniqueWeight: 'golden_backlight',
        moodWeight: 'wooden_alley',
        preferredCameraId: 'fujifilm-x100vi',
        preferredDestIds: ['swiss-lauterbrunnen', 'porto-douro', 'kyoto-higashiyama', 'gyeongju-tumuli'],
      },
      {
        id: 'q2-c',
        label: '약간의 무게(700g~800g)는 감수하더라도 압도적인 배경흐림과 야경·오로라 화질 보장',
        subtext: '화질과 얕은 피사계 심도·저조도 성능 최우선 풀프레임',
        styleWeight: 'fullframe_allround',
        techniqueWeight: 'bokeh_portrait',
        moodWeight: 'neon_metropolis',
        preferredCameraId: 'sony-a7cii-35gm',
        preferredDestIds: ['china-shanghai', 'mongolia-aurora', 'iceland-kirkjufell', 'usa-newyork'],
      },
      {
        id: 'q2-d',
        label: '가벼운 가방에 넣고 다니며 스위블 액정으로 대자연과 브이로그 영상까지 찍을 수 있는 500g급',
        subtext: '사진과 여행 영상까지 아우르는 올라운드',
        styleWeight: 'hybrid_travel',
        techniqueWeight: 'long_exposure',
        moodWeight: 'coastal_basalt',
        preferredCameraId: 'canon-eos-r8-35mm',
        preferredDestIds: ['canada-banff', 'norway-lofoten', 'australia-sydney', 'jeju-seopjikoji'],
      },
    ],
  },
  {
    step: 3,
    shortTitle: '색감과 후보정',
    context: '후보정 스타일',
    question: '촬영 후 결과물을 대하는 당신의 이상적인 작업 스타일은?',
    choices: [
      {
        id: 'q3-a',
        label: '라이트룸 후보정 없이 셔터만 누르면 바로 인스타에 올릴 수 있는 완성형 필름 색감',
        subtext: '후지필름 필름 시뮬레이션 선호',
        styleWeight: 'retro_compact',
        techniqueWeight: 'golden_backlight',
        moodWeight: 'wooden_alley',
        preferredCameraId: 'fujifilm-x100vi',
        preferredDestIds: ['swiss-lauterbrunnen', 'kyoto-higashiyama', 'porto-douro', 'australia-sydney'],
      },
      {
        id: 'q3-b',
        label: '빛 번짐이나 필터 효과(HDF)가 기본 내장되어 몽환적이고 아련한 느낌',
        subtext: '소프트 확산 필터와 로컬 빈티지 톤 선호',
        styleWeight: 'street_snap',
        techniqueWeight: 'street_layer',
        moodWeight: 'wooden_alley',
        preferredCameraId: 'ricoh-griiix-hdf',
        preferredDestIds: ['taipei-jiufen', 'china-shanghai', 'usa-newyork', 'busan-yeongdo'],
      },
      {
        id: 'q3-c',
        label: '정확하고 화사한 인물 피부톤과 실패 없는 AF 칼핀으로 건지는 고화질 컷',
        subtext: '소니·캐논의 깨끗하고 정밀한 인물 발색',
        styleWeight: 'fullframe_allround',
        techniqueWeight: 'bokeh_portrait',
        moodWeight: 'neon_metropolis',
        preferredCameraId: 'sony-a7cii-35gm',
        preferredDestIds: ['paris-montmartre', 'australia-sydney', 'tokyo-shinjuku-shibuya', 'gyeongju-tumuli'],
      },
      {
        id: 'q3-d',
        label: '필름 다이얼을 즉석에서 돌려 알프스·노르웨이 설산부터 은하수까지 다양하게 변주',
        subtext: '바디 상단 필름 다이얼 조작의 재미',
        styleWeight: 'hybrid_travel',
        techniqueWeight: 'long_exposure',
        moodWeight: 'alpine_forest',
        preferredCameraId: 'fujifilm-xt50-23mm',
        preferredDestIds: ['swiss-lauterbrunnen', 'canada-banff', 'norway-lofoten', 'biei-otaru'],
      },
    ],
  },
  {
    step: 4,
    shortTitle: '빛과 시간대',
    context: '가장 설레는 시간대',
    question: '여행지에서 당신의 가슴을 가장 뛰게 만드는 빛의 시간대는?',
    choices: [
      {
        id: 'q4-a',
        label: '오후 4시 30분 ~ 5시 30분, 온 세상이 호박빛으로 물드는 골든아워',
        subtext: '따뜻한 역광과 긴 그림자의 서정성',
        styleWeight: 'retro_compact',
        techniqueWeight: 'golden_backlight',
        moodWeight: 'wooden_alley',
        preferredCameraId: 'fujifilm-x100vi',
        preferredDestIds: ['australia-sydney', 'paris-montmartre', 'kyoto-higashiyama', 'porto-douro'],
      },
      {
        id: 'q4-b',
        label: '해가 완전히 진 뒤 네온사인과 가로등, 혹은 오로라와 은하수가 빛나는 밤',
        subtext: '어둠 속 보케 빛망울과 오로라·천체 장노출',
        styleWeight: 'fullframe_allround',
        techniqueWeight: 'bokeh_portrait',
        moodWeight: 'neon_metropolis',
        preferredCameraId: 'sony-a7cii-35gm',
        preferredDestIds: ['mongolia-aurora', 'china-shanghai', 'usa-newyork', 'iceland-kirkjufell'],
      },
      {
        id: 'q4-c',
        label: '일몰 직후 30분, 하늘이 코발트블루로 변하는 매직아워(블루아워)',
        subtext: '피오르드·호수·등대 불빛의 신비로운 색온도 대비',
        styleWeight: 'hybrid_travel',
        techniqueWeight: 'long_exposure',
        moodWeight: 'coastal_basalt',
        preferredCameraId: 'nikon-zf-40se',
        preferredDestIds: ['norway-lofoten', 'iceland-kirkjufell', 'canada-banff', 'jeju-seopjikoji'],
      },
      {
        id: 'q4-d',
        label: '이른 아침 7시, 관광객이 없는 조용한 골목과 호수의 부드러운 사광',
        subtext: '정적이고 차분한 아침 공기와 프레임 구도',
        styleWeight: 'street_snap',
        techniqueWeight: 'street_layer',
        moodWeight: 'wooden_alley',
        preferredCameraId: 'ricoh-griiix-hdf',
        preferredDestIds: ['swiss-lauterbrunnen', 'kyoto-higashiyama', 'canada-banff', 'seoul-oneday'],
      },
    ],
  },
  {
    step: 5,
    shortTitle: '남기고 싶은 사진',
    context: '최종 결과물 지향점',
    question: '이번 여행이 끝났을 때 앨범에 가장 많이 남아있길 바라는 한 장은?',
    choices: [
      {
        id: 'q5-a',
        label: '배경이 부드럽게 녹아내린 채 영화 속 주인공처럼 담긴 내 사람의 표정',
        subtext: '대구경 아웃포커싱 & 인물 보케 중심',
        styleWeight: 'fullframe_allround',
        techniqueWeight: 'bokeh_portrait',
        moodWeight: 'neon_metropolis',
        preferredCameraId: 'sony-a7cii-35gm',
        preferredDestIds: ['paris-montmartre', 'australia-sydney', 'china-shanghai', 'tokyo-shinjuku-shibuya'],
      },
      {
        id: 'q5-b',
        label: '남들은 그냥 지나치는 골목의 작은 틈, 낡은 간판, 대도시 횡단보도의 순간',
        subtext: '찰나의 일상 스냅과 다중 레이어 구도',
        styleWeight: 'street_snap',
        techniqueWeight: 'street_layer',
        moodWeight: 'wooden_alley',
        preferredCameraId: 'ricoh-griiix-hdf',
        preferredDestIds: ['usa-newyork', 'kyoto-higashiyama', 'china-shanghai', 'busan-yeongdo'],
      },
      {
        id: 'q5-c',
        label: '몽골 오로라, 스위스 설산, 노르웨이 피오르드, 밴프 빙하호 등 압도적인 대자연',
        subtext: '장노출 및 칼핀 풍경 심도(F5.6~F8.0) 중심',
        styleWeight: 'hybrid_travel',
        techniqueWeight: 'long_exposure',
        moodWeight: 'alpine_forest',
        preferredCameraId: 'fujifilm-xt50-23mm',
        preferredDestIds: ['mongolia-aurora', 'swiss-lauterbrunnen', 'norway-lofoten', 'canada-banff'],
      },
      {
        id: 'q5-d',
        label: '인물과 여행지 랜드마크 노을이 조화롭게 어우러진 감성 여행 기록',
        subtext: '골든아워 역광 및 필름 시뮬레이션 밸런스',
        styleWeight: 'retro_compact',
        techniqueWeight: 'golden_backlight',
        moodWeight: 'coastal_basalt',
        preferredCameraId: 'fujifilm-x100vi',
        preferredDestIds: ['australia-sydney', 'iceland-kirkjufell', 'porto-douro', 'seoul-oneday'],
      },
    ],
  },
];

const PERSONA_TEMPLATES: Record<
  CameraStyleId,
  Omit<
    PersonaProfile,
    | 'recommendedCameraId'
    | 'recommendedStyle'
    | 'recommendedTechnique'
    | 'recommendedMood'
    | 'topDestinationIds'
  >
> = {
  retro_compact: {
    code: 'TYPE 01 · ANALOG FILM FLÂNEUR',
    title: '골든아워 필름 산책자',
    englishSubtitle: 'Golden Hour Film Flâneur',
    description:
      '다이얼을 한 칸씩 돌리며 빛과 그림자를 기다리는 과정을 즐기는 성향입니다. 후보정 없이도 서정적인 색감이 완성되는 클래식 바디와 목조 골목의 사광이 만났을 때 최고의 만족감을 느낍니다.',
    strengthTip:
      '조리개 우선(A) 모드에서 노출보정을 -0.3 ~ -0.7 EV로 살짝 낮추면 필름 특유의 깊은 암부와 색감이 살아납니다.',
  },
  fullframe_allround: {
    code: 'TYPE 02 · BOKEH & NIGHT CINEMATOGRAPHER',
    title: '도심 & 인물 시네마토그래퍼',
    englishSubtitle: 'Bokeh & Night Cinematographer',
    description:
      '배경을 부드러운 빛망울(보케)로 녹여 주인공을 영화의 한 장면처럼 부각시키는 성향입니다. 어두운 밤거리나 네온사인 골목에서도 노이즈 없이 맑은 결과물을 만드는 풀프레임 대구경 조합이 정답입니다.',
    strengthTip:
      '피사체와 1.5m 가까이 다가서고 배경 불빛을 10m 이상 띄우면 둥근 원형 보케 크기가 극대화됩니다.',
  },
  street_snap: {
    code: 'TYPE 03 · 1-SECOND POCKET SNAPPER',
    title: '찰나 포착 미니멀 스내퍼',
    englishSubtitle: '1-Second Pocket Snapper',
    description:
      '무거운 장비 대신 외투 주머니에서 1초 만에 켜지는 바디로 골목의 창틀과 지나가는 행인의 찰나를 즉각적으로 낚아채는 감각파입니다. 다중 레이어 구도가 당신의 가장 강력한 무기입니다.',
    strengthTip:
      '창문이나 처마 그늘 안쪽에서 바깥의 밝은 피사체를 액자처럼 가두는 프레임 인 프레임 구도를 활용하세요.',
  },
  hybrid_travel: {
    code: 'TYPE 04 · BLUE HOUR HORIZON SEEKER',
    title: '매직아워 대자연 & 감성 기록가',
    englishSubtitle: 'Blue Hour Horizon & Storyteller',
    description:
      '에메랄드 해안선, 고원의 새벽 운해, 끝없는 설원의 색온도와 공기를 고스란히 담아내고 싶어 하는 성향입니다. 강력한 손떨림 방지와 색감 다이얼을 갖춘 올라운드 바디가 최적입니다.',
    strengthTip:
      '해가 진 뒤 30분 동안 하늘이 코발트블루로 물들 때 1~2초 장노출을 시도하면 육안보다 훨씬 신비로운 풍경을 얻습니다.',
  },
};

interface PersonaDiagnosisTestProps {
  cameras: CameraModel[];
  destinations: DestinationGuide[];
  destinationWeather?: DestinationWeatherInfo;
  onApplyDiagnosis: (
    style: CameraStyleId,
    technique: TechniqueId,
    mood: DestinationMoodId,
    cameraId: string,
    topDestId: string
  ) => void;
  onGoToDestinationPlanner: (dest: DestinationGuide) => void;
  onNavigateTab?: (tab: 'techniques' | 'destinations' | 'planner') => void;
}

export const PersonaDiagnosisTest: React.FC<PersonaDiagnosisTestProps> = ({
  cameras,
  destinations,
  destinationWeather,
  onApplyDiagnosis,
  onGoToDestinationPlanner,
  onNavigateTab,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isKeynoteModalOpen, setIsKeynoteModalOpen] = useState<boolean>(false);
  const [answers, setAnswers] = useState<Record<number, DiagnosisChoice>>({});
  const [hasAppliedToast, setHasAppliedToast] = useState<boolean>(false);

  // Compute persona & recommendations
  const computedResult = React.useMemo(() => {
    const styleCounts: Record<CameraStyleId, number> = {
      retro_compact: 0,
      fullframe_allround: 0,
      street_snap: 0,
      hybrid_travel: 0,
    };
    const techCounts: Record<TechniqueId, number> = {
      bokeh_portrait: 0,
      golden_backlight: 0,
      long_exposure: 0,
      street_layer: 0,
      iphone_portrait_tele: 0,
      iphone_ae_down: 0,
      iphone_live_long_exposure: 0,
      galaxy_expert_raw: 0,
    };
    const moodCounts: Record<DestinationMoodId, number> = {
      wooden_alley: 0,
      coastal_basalt: 0,
      neon_metropolis: 0,
      alpine_forest: 0,
    };
    const camScores: Record<string, number> = {};
    const destScores: Record<string, number> = {};

    Object.values(answers).forEach((choice) => {
      styleCounts[choice.styleWeight] += 1;
      techCounts[choice.techniqueWeight] += 1;
      moodCounts[choice.moodWeight] += 1;
      camScores[choice.preferredCameraId] =
        (camScores[choice.preferredCameraId] || 0) + 3;
      choice.preferredDestIds.forEach((dId, idx) => {
        destScores[dId] = (destScores[dId] || 0) + (3 - idx);
      });
    });

    const topStyle = (Object.keys(styleCounts) as CameraStyleId[]).sort(
      (a, b) => styleCounts[b] - styleCounts[a]
    )[0];
    const topTech = (Object.keys(techCounts) as TechniqueId[]).sort(
      (a, b) => techCounts[b] - techCounts[a]
    )[0];
    const topMood = (Object.keys(moodCounts) as DestinationMoodId[]).sort(
      (a, b) => moodCounts[b] - moodCounts[a]
    )[0];

    const bestCamera = [...cameras].sort((a, b) => {
      const scoreA =
        (camScores[a.id] || 0) +
        (a.styleId === topStyle ? 4 : 0) +
        (a.bestTechniques.includes(topTech) ? 2 : 0);
      const scoreB =
        (camScores[b.id] || 0) +
        (b.styleId === topStyle ? 4 : 0) +
        (b.bestTechniques.includes(topTech) ? 2 : 0);
      return scoreB - scoreA;
    })[0];

    const topDestinations = [...destinations].sort((a, b) => {
      const scoreA =
        (destScores[a.id] || 0) +
        (a.moodId === topMood ? 3 : 0) +
        (a.bestTechniques.includes(topTech) ? 2 : 0);
      const scoreB =
        (destScores[b.id] || 0) +
        (b.moodId === topMood ? 3 : 0) +
        (b.bestTechniques.includes(topTech) ? 2 : 0);
      return scoreB - scoreA;
    });

    const template = PERSONA_TEMPLATES[topStyle];

    return {
      persona: {
        ...template,
        recommendedCameraId: bestCamera.id,
        recommendedStyle: topStyle,
        recommendedTechnique: topTech,
        recommendedMood: topMood,
        topDestinationIds: topDestinations.slice(0, 3).map((d) => d.id),
      },
      bestCamera,
      topDestinations: topDestinations.slice(0, 3),
    };
  }, [answers, cameras, destinations]);

  const activeQ = DIAGNOSIS_QUESTIONS[currentStep];
  const selectedChoice = answers[currentStep];

  const handleSelectChoice = (choice: DiagnosisChoice) => {
    const updated = { ...answers, [currentStep]: choice };
    setAnswers(updated);

    if (currentStep < DIAGNOSIS_QUESTIONS.length - 1) {
      setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, 160);
    } else {
      // Completed question 5! Reveal the highlight on screen!
      setTimeout(() => {
        setIsCompleted(true);
        // Automatically sync to app context
        const { persona, bestCamera, topDestinations } = computedResult;
        onApplyDiagnosis(
          persona.recommendedStyle,
          persona.recommendedTechnique,
          persona.recommendedMood,
          bestCamera.id,
          topDestinations[0].id
        );
      }, 300);
    }
  };

  const handleRestartQuiz = () => {
    setAnswers({});
    setCurrentStep(0);
    setIsCompleted(false);
  };

  const handleApplyToEntireApp = () => {
    const { persona, bestCamera, topDestinations } = computedResult;
    onApplyDiagnosis(
      persona.recommendedStyle,
      persona.recommendedTechnique,
      persona.recommendedMood,
      bestCamera.id,
      topDestinations[0].id
    );
    setHasAppliedToast(true);
    setTimeout(() => setHasAppliedToast(false), 2500);
  };

  const matchedTech =
    TECHNIQUE_OPTIONS.find(
      (t) => t.id === computedResult.persona.recommendedTechnique
    ) || TECHNIQUE_OPTIONS[0];

  /* =========================================================================
     PHASE 1: 설문 진행 중 (Answering Phase)
     사용자 요청: "설문할 때는 설문지만 있고" -> 화면에 오직 설문지 카드만 단독 배치!
     ========================================================================= */
  if (!isCompleted) {
    return (
      <div className="max-w-[760px] mx-auto space-y-8 animate-in fade-in duration-300">
        {/* Apple Style Focused Questionnaire Card */}
        <div className="bg-[#F5F5F7] rounded-[22px] border border-[#D2D2D7]/60 p-7 sm:p-12 space-y-8 apple-card-shadow">
          {/* Stepper Progress Bar */}
          <div className="flex items-center justify-between border-b border-[#D2D2D7]/50 pb-5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0066CC] text-white flex items-center justify-center text-xs font-mono-exif font-semibold">
                {currentStep + 1}
              </span>
              <span className="text-xs font-mono-exif text-[#86868B]">
                총 5문항 중 {currentStep + 1}번째 질문
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {DIAGNOSIS_QUESTIONS.map((q, idx) => (
                <div
                  key={q.step}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentStep
                      ? 'w-6 bg-[#0066CC]'
                      : answers[idx]
                      ? 'w-3 bg-[#1D1D1F]/40'
                      : 'w-2 bg-[#D2D2D7]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Question Title */}
          <div className="space-y-2">
            <p className="text-[12px] font-medium text-[#0066CC] tracking-wider uppercase font-mono-exif">
              {activeQ.context}
            </p>
            <h2 className="text-[26px] sm:text-[34px] font-bold tracking-tight text-[#1D1D1F] leading-[1.12] text-balance">
              {activeQ.question}
            </h2>
          </div>

          {/* 4 Spacious Choice Options */}
          <div className="space-y-3">
            {activeQ.choices.map((choice) => {
              const isSelected = selectedChoice?.id === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handleSelectChoice(choice)}
                  className={`w-full text-left p-4 sm:p-5 rounded-[18px] border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                    isSelected
                      ? 'border-[#0066CC] bg-white ring-1 ring-[#0066CC] shadow-xs'
                      : 'border-[#D2D2D7]/70 bg-white/70 hover:border-[#86868B] hover:bg-white'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-[15px] sm:text-[16px] font-semibold text-[#1D1D1F] leading-snug">
                      {choice.label}
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#86868B] leading-relaxed">
                      {choice.subtext}
                    </p>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                      isSelected
                        ? 'border-[#0066CC] bg-[#0066CC] text-white'
                        : 'border-[#D2D2D7] bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Step Navigation Arrows */}
          <div className="flex items-center justify-between pt-4 border-t border-[#D2D2D7]/50 text-xs font-medium">
            <button
              type="button"
              disabled={currentStep === 0}
              onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[#86868B] hover:text-[#1D1D1F] disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>이전 질문</span>
            </button>

            <span className="text-[11px] font-mono-exif text-[#86868B]">
              선택 시 자동으로 다음 문항으로 넘어갑니다
            </span>

            {selectedChoice && currentStep < DIAGNOSIS_QUESTIONS.length - 1 && (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => prev + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[#0066CC] font-semibold hover:bg-white/80 transition-colors cursor-pointer"
              >
                <span>다음 질문</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================================
     PHASE 2: 설문 완료 (Completed - The Keynote Reveal!)
     사용자 요청: "설문이 끝나면 나에게 맞는 카메라, 장소가 화면에 나오는 거를 나는 생각했었던거야"
     ========================================================================= */
  return (
    <div className="space-y-12 animate-in fade-in zoom-in-95 duration-500">
      {/* 1. Keynote Announcement Header */}
      <div className="text-center max-w-[840px] mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0066CC]/10 text-[#0066CC] text-xs font-mono-exif font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[#0066CC]" />
          <span>{computedResult.persona.code}</span>
        </div>

        <h2 className="text-[36px] sm:text-[56px] font-bold tracking-tight text-[#1D1D1F] leading-[1.05] text-balance">
          당신의 시선에 닿는 순간,
          <br />
          <span className="text-[#0066CC]">{computedResult.persona.title}</span>
        </h2>

        <p className="text-[17px] sm:text-[20px] text-[#86868B] italic">
          “{computedResult.persona.englishSubtitle}”
        </p>

        <p className="text-[15px] sm:text-[17px] text-[#1D1D1F] leading-[1.47] max-w-2xl mx-auto pt-1">
          {computedResult.persona.description}
        </p>

        {/* Action Pills Bar */}
        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onGoToDestinationPlanner(computedResult.topDestinations[0])}
            className="px-6 py-2.5 rounded-full bg-[#0066CC] hover:bg-[#0077ED] text-white text-sm font-semibold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-white" />
            <span>{computedResult.topDestinations[0].name} 출사 일정 계획하기</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsKeynoteModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-[#161617] hover:bg-black text-white text-sm font-medium transition-all shadow-xs inline-flex items-center gap-2 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#2997FF]" />
            <span>전체화면 프레젠테이션 모드</span>
          </button>

          <button
            type="button"
            onClick={handleRestartQuiz}
            className="px-4 py-2.5 rounded-full border border-[#D2D2D7] text-[#86868B] hover:text-[#1D1D1F] text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>설문 다시 하기</span>
          </button>
        </div>
      </div>

      {/* 2. Apple Bento Grid Reveal Section (카메라 & 기법 & 출사지 3대 핵심 쇼케이스) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-[1100px] mx-auto">
        {/* Card 1: The Hardware (White Bento Card) */}
        <div className="bg-[#F5F5F7] rounded-[22px] border border-[#D2D2D7]/50 p-7 flex flex-col justify-between apple-card-shadow">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#D2D2D7]/40">
              <span className="text-xs font-mono-exif text-[#0066CC] font-semibold">
                01 · THE CAMERA
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white text-[11px] font-mono-exif text-[#86868B] border border-[#D2D2D7]/60">
                {computedResult.bestCamera.formFactorBadge}
              </span>
            </div>

            <div className="pt-4 space-y-1">
              <h3 className="text-[22px] font-bold text-[#1D1D1F] leading-tight">
                {computedResult.bestCamera.brand} {computedResult.bestCamera.name}
              </h3>
              <p className="text-xs text-[#0066CC] font-mono-exif">
                {computedResult.bestCamera.finishColorName}
              </p>
              <p className="text-xs text-[#86868B] leading-relaxed pt-1">
                {computedResult.bestCamera.designSignature}
              </p>
            </div>

            {/* Product Image */}
            <div className="relative rounded-[16px] overflow-hidden aspect-4/3 bg-white border border-[#D2D2D7]/40 my-4 p-3 flex items-center justify-center">
              <ResilientImage
                src={computedResult.bestCamera.image}
                alt={computedResult.bestCamera.name}
                className="w-full h-full object-contain"
              />
              <div className="absolute bottom-2.5 left-2.5 right-2.5 px-3 py-1 rounded-lg bg-black/75 text-white text-[11px] font-mono-exif flex justify-between">
                <span>{computedResult.bestCamera.weight}</span>
                <span>{computedResult.bestCamera.priceApprox}</span>
              </div>
            </div>

            {/* Starter Preset */}
            <div className="p-3 rounded-[14px] bg-white border border-[#D2D2D7]/40 space-y-1 text-xs font-mono-exif">
              <span className="text-[#86868B] block text-[11px]">첫 출사 추천 세팅</span>
              <p className="font-semibold text-[#1D1D1F]">
                {computedResult.bestCamera.starterPreset.mode} · {computedResult.bestCamera.starterPreset.aperture}
              </p>
              <p className="text-[#0066CC] truncate text-[11px]">
                {computedResult.bestCamera.starterPreset.colorProfile}
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#D2D2D7]/40 flex items-center justify-between text-xs text-[#86868B]">
            <span>센서: {computedResult.bestCamera.sensor.split(' ')[0]}</span>
            <span className="font-semibold text-[#1D1D1F]">
              {computedResult.bestCamera.priceApprox}
            </span>
          </div>
        </div>

        {/* Card 2: The Optical Technique (Dark Bento Card) */}
        <div className="bg-[#161617] text-[#F5F5F7] rounded-[22px] border border-white/10 p-7 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-xs font-mono-exif text-[#2997FF] font-semibold">
                02 · THE TECHNIQUE
              </span>
              <span className="text-[11px] font-mono-exif text-[#86868B]">
                광학 깊이
              </span>
            </div>

            <div className="pt-4 space-y-1">
              <h3 className="text-[22px] font-bold text-white leading-tight">
                {matchedTech.title}
              </h3>
              <p className="text-xs text-[#86868B] line-clamp-2">
                {matchedTech.vibeHeadline.replace(/“|”/g, '')}
              </p>
            </div>

            {/* Technique Sample Image */}
            <div className="relative rounded-[16px] overflow-hidden aspect-4/3 bg-[#242426] my-4 border border-white/10">
              <ResilientImage
                src={matchedTech.sampleImage}
                alt={matchedTech.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-3">
                <span className="text-[11px] font-mono-exif text-white/90">
                  {matchedTech.sampleExif.focalLength} · {matchedTech.sampleExif.aperture} · {matchedTech.sampleExif.shutter}
                </span>
              </div>
            </div>

            {/* Formula & Difference */}
            <div className="p-3 rounded-[14px] bg-[#242426] border border-white/5 space-y-1.5 text-xs">
              <span className="text-[#2997FF] font-semibold block text-[11px]">
                핵심 공식
              </span>
              <p className="text-[#D2D2D7] leading-relaxed">
                {matchedTech.coreFormula}
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/10">
            {onNavigateTab ? (
              <button
                type="button"
                onClick={() => onNavigateTab('techniques')}
                className="text-xs text-[#2997FF] hover:underline flex items-center justify-between w-full font-medium cursor-pointer"
              >
                <span>4대 기법 룩북 전체 보기</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="text-xs text-[#86868B]">
                {matchedTech.beginnerTip}
              </span>
            )}
          </div>
        </div>

        {/* Card 3: The Stage (Destination & Weather Bento) */}
        <div className="bg-[#F5F5F7] rounded-[22px] border border-[#D2D2D7]/50 p-7 flex flex-col justify-between apple-card-shadow md:col-span-2 lg:col-span-1">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#D2D2D7]/40">
              <span className="text-xs font-mono-exif text-[#0066CC] font-semibold">
                03 · THE DESTINATION
              </span>
              <span className="text-xs text-[#1D1D1F] font-mono-exif font-medium flex items-center gap-1">
                <CloudSun className="w-3.5 h-3.5 text-[#0066CC]" />
                {destinationWeather ? `${destinationWeather.temperatureC}°C` : '맑음'}
              </span>
            </div>

            <div className="pt-4 space-y-1">
              <h3 className="text-[22px] font-bold text-[#1D1D1F] leading-tight">
                {computedResult.topDestinations[0].name}
              </h3>
              <p className="text-xs text-[#86868B]">
                {computedResult.topDestinations[0].region}
              </p>
              <p className="text-xs text-[#1D1D1F] line-clamp-2 pt-1">
                {computedResult.topDestinations[0].tagline}
              </p>
            </div>

            {/* Destination Image */}
            <div className="relative rounded-[16px] overflow-hidden aspect-4/3 bg-white border border-[#D2D2D7]/40 my-4">
              <ResilientImage
                src={computedResult.topDestinations[0].heroImage}
                alt={computedResult.topDestinations[0].name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-3">
                <span className="text-[11px] font-mono-exif text-white/90">
                  골든아워: {computedResult.topDestinations[0].bestSeasonAndLight.split('/')[0].trim()}
                </span>
              </div>
            </div>

            {/* Weather Camera Adjustment */}
            {destinationWeather && (
              <div className="p-3 rounded-[14px] bg-white border border-[#D2D2D7]/40 space-y-1 text-xs">
                <span className="text-[#0066CC] font-semibold block text-[11px]">
                  현지 기상 상태: {destinationWeather.conditionLabel}
                </span>
                <p className="text-[#86868B] text-[11px] leading-relaxed">
                  노출 보정: {destinationWeather.cameraAdjustment.evShift} / WB: {destinationWeather.cameraAdjustment.whiteBalanceKelvin}
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-[#D2D2D7]/40">
            <button
              type="button"
              onClick={() => onGoToDestinationPlanner(computedResult.topDestinations[0])}
              className="text-xs text-[#0066CC] hover:underline flex items-center justify-between w-full font-semibold cursor-pointer"
            >
              <span>이 여행지로 스케줄표 짜기</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Top 3 Recommended Destinations Row */}
      <div className="max-w-[1100px] mx-auto p-6 rounded-[20px] bg-[#F5F5F7] border border-[#D2D2D7]/50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono-exif text-[#86868B]">
            함께 어울리는 추천 출사지 TOP 3
          </span>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {computedResult.topDestinations.map((d, idx) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onGoToDestinationPlanner(d)}
                className="px-3 py-1 rounded-full bg-white hover:bg-[#0066CC] hover:text-white transition-colors text-xs font-medium border border-[#D2D2D7]/60 flex items-center gap-1.5 cursor-pointer"
              >
                <span className="font-mono-exif text-[#0066CC] group-hover:text-white font-bold">
                  0{idx + 1}
                </span>
                <span>{d.name}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleApplyToEntireApp}
          className="px-5 py-2 rounded-full bg-[#0066CC] hover:bg-[#0077ED] text-white text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Check className="w-3.5 h-3.5 text-white" />
          <span>
            {hasAppliedToast ? '전체 앱에 적용되었습니다' : '이 결과 전체 앱에 적용'}
          </span>
        </button>
      </div>

      {/* Fullscreen Keynote Presentation Modal */}
      <AppleKeynoteHighlightModal
        isOpen={isKeynoteModalOpen}
        onClose={() => setIsKeynoteModalOpen(false)}
        persona={computedResult.persona}
        bestCamera={computedResult.bestCamera}
        topDestination={computedResult.topDestinations[0]}
        technique={matchedTech}
        destinationWeather={destinationWeather}
        onApplyAndClose={() => {
          handleApplyToEntireApp();
          setIsKeynoteModalOpen(false);
        }}
        onGoToPlanner={(dest) => {
          setIsKeynoteModalOpen(false);
          handleApplyToEntireApp();
          onGoToDestinationPlanner(dest);
        }}
      />
    </div>
  );
};
