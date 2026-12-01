/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Camera,
  Sliders,
  Compass,
  ArrowRight,
  Check,
  Copy,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';
import {
  CAMERA_MODELS,
  CAMERA_STYLE_OPTIONS,
  CameraStyleId,
  CountryGroup,
  DESTINATION_MOOD_OPTIONS,
  DestinationGuide,
  DestinationMoodId,
  DESTINATIONS,
  GENERATED_IMAGES,
  INITIAL_SCHEDULE_SLOTS,
  ScheduleSlot,
  SpotShotRecipe,
  TECHNIQUE_OPTIONS,
  TechniqueId,
} from './data/photographyData';
import {
  DestinationWeatherInfo,
  fetchAllDestinationsWeather,
  getFallbackWeatherForDestination,
  getSimulatedWeather,
  WeatherConditionType,
} from './services/weatherService';
import { ResilientImage } from './components/ResilientImage';
import { ExposureSimulator } from './components/ExposureSimulator';
import { ItineraryPlannerView } from './components/ItineraryPlannerView';
import { PersonaDiagnosisTest } from './components/PersonaDiagnosisTest';
import { TechniqueVisualGallery } from './components/TechniqueVisualGallery';
import { PhotographyToolkitView } from './components/PhotographyToolkitView';
import { ShareCommunityCard } from './components/ShareCommunityCard';

export default function App() {
  // User's 3-axis preference state
  const [selectedStyle, setSelectedStyle] = useState<CameraStyleId>('retro_compact');
  const [selectedTechnique, setSelectedTechnique] = useState<TechniqueId>('bokeh_portrait');
  const [selectedMood, setSelectedMood] = useState<DestinationMoodId>('wooden_alley');

  // Input Mode: 5-Question Tendency Diagnosis (Default) vs Direct 3-Axis Selector
  const [curationInputMode, setCurationInputMode] = useState<'diagnosis_quiz' | 'manual_3axis'>('diagnosis_quiz');

  // Camera selection override
  const [manualCameraId, setManualCameraId] = useState<string | null>(null);

  // Active view: 'overview' | 'persona' | 'techniques' | 'destinations' | 'planner' | 'toolkit'
  const [activeView, setActiveView] = useState<
    'overview' | 'persona' | 'techniques' | 'destinations' | 'planner' | 'toolkit'
  >('overview');

  // Destination filter: 'all' | 'domestic' | 'overseas' | CountryGroup
  const [regionFilter, setRegionFilter] = useState<'all' | 'domestic' | 'overseas' | CountryGroup>('all');

  // Selected destination for the planner / details view
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>('seoul-oneday');

  // Real-time live weather state
  const [weatherMap, setWeatherMap] = useState<Record<string, DestinationWeatherInfo>>({});
  const [isRefreshingWeather, setIsRefreshingWeather] = useState<boolean>(false);

  // Interactive weather simulation override for testing camera adaptability
  const [weatherOverrideMode, setWeatherOverrideMode] = useState<'live' | 'clear' | 'overcast' | 'rain' | 'snow_fog'>('live');

  // Custom user-added local spots per destination
  const [customSpotsByDest, setCustomSpotsByDest] = useState<Record<string, SpotShotRecipe[]>>({});

  // Drag-and-drop itinerary timetable state (keyed by destinationId)
  const [schedulesByDest, setSchedulesByDest] = useState<Record<string, ScheduleSlot[]>>({
    'seoul-oneday': INITIAL_SCHEDULE_SLOTS.map((s, idx) => ({
      ...s,
      customTime:
        idx === 0
          ? '09:00'
          : idx === 1
          ? '12:30'
          : idx === 2
          ? '13:30'
          : idx === 3
          ? '16:30'
          : idx === 4
          ? '18:30'
          : '20:00',
      assignedRecipeId:
        idx === 0
          ? 'seoul-spot-1'
          : idx === 1
          ? 'seoul-spot-2'
          : idx === 2
          ? 'seoul-spot-3'
          : idx === 3
          ? 'seoul-spot-5'
          : idx === 4
          ? 'seoul-spot-7'
          : 'seoul-spot-8',
    })),
    'kyoto-higashiyama': INITIAL_SCHEDULE_SLOTS.map((s, idx) => ({
      ...s,
      assignedRecipeId:
        idx === 0
          ? 'kyoto-spot-1'
          : idx === 1
          ? 'kyoto-spot-2'
          : idx === 3
          ? 'kyoto-spot-4'
          : idx === 4
          ? 'kyoto-spot-5'
          : null,
    })),
  });

  // Modal states
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [copiedToast, setCopiedToast] = useState<boolean>(false);

  // Fetch real-time weather from Open-Meteo on initial load
  const loadLiveWeather = useCallback(async () => {
    setIsRefreshingWeather(true);
    try {
      const liveData = await fetchAllDestinationsWeather(DESTINATIONS);
      setWeatherMap(liveData);
    } catch {
      const fallbackData: Record<string, DestinationWeatherInfo> = {};
      DESTINATIONS.forEach((d) => {
        fallbackData[d.id] = getFallbackWeatherForDestination(d.id);
      });
      setWeatherMap(fallbackData);
    } finally {
      setIsRefreshingWeather(false);
    }
  }, []);

  useEffect(() => {
    loadLiveWeather();
  }, [loadLiveWeather]);

  const refreshLiveWeather = () => {
    loadLiveWeather();
  };

  // Compute effective weather considering simulation override
  const getEffectiveWeather = useCallback(
    (dest: DestinationGuide): DestinationWeatherInfo => {
      const live = weatherMap[dest.id] || getFallbackWeatherForDestination(dest.id);
      if (weatherOverrideMode === 'live') {
        return live;
      }
      return getSimulatedWeather(dest, weatherOverrideMode as WeatherConditionType);
    },
    [weatherMap, weatherOverrideMode]
  );

  // Match and rank cameras
  const rankedCameras = useMemo(() => {
    return [...CAMERA_MODELS].sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      if (a.styleId === selectedStyle) scoreA += 5;
      if (b.styleId === selectedStyle) scoreB += 5;
      if (a.bestTechniques.includes(selectedTechnique)) scoreA += 3;
      if (b.bestTechniques.includes(selectedTechnique)) scoreB += 3;
      if (a.bestMoods.includes(selectedMood)) scoreA += 2;
      if (b.bestMoods.includes(selectedMood)) scoreB += 2;
      return scoreB - scoreA;
    });
  }, [selectedStyle, selectedTechnique, selectedMood]);

  const activeCamera = useMemo(() => {
    if (manualCameraId) {
      const found = CAMERA_MODELS.find((c) => c.id === manualCameraId);
      if (found) return found;
    }
    return rankedCameras[0] || CAMERA_MODELS[0];
  }, [manualCameraId, rankedCameras]);

  // Match and rank destinations
  const rankedDestinations = useMemo(() => {
    return [...DESTINATIONS].sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      if (a.moodId === selectedMood) scoreA += 5;
      if (b.moodId === selectedMood) scoreB += 5;
      if (a.bestTechniques.includes(selectedTechnique)) scoreA += 3;
      if (b.bestTechniques.includes(selectedTechnique)) scoreB += 3;
      if (a.bestCameraStyles.includes(selectedStyle)) scoreA += 2;
      if (b.bestCameraStyles.includes(selectedStyle)) scoreB += 2;
      return scoreB - scoreA;
    });
  }, [selectedMood, selectedTechnique, selectedStyle]);

  const filteredRankedDestinations = useMemo(() => {
    if (regionFilter === 'all') return rankedDestinations;
    if (regionFilter === 'domestic' || regionFilter === 'overseas') {
      return rankedDestinations.filter((d) => d.countryCategory === regionFilter);
    }
    return rankedDestinations.filter((d) => d.countryGroup === regionFilter);
  }, [rankedDestinations, regionFilter]);

  const activeDestination = useMemo(() => {
    const found = DESTINATIONS.find((d) => d.id === selectedDestinationId);
    return found || rankedDestinations[0] || DESTINATIONS[0];
  }, [selectedDestinationId, rankedDestinations]);

  // Timetable slot helpers
  const currentScheduleSlots = useMemo(() => {
    return schedulesByDest[activeDestination.id] || INITIAL_SCHEDULE_SLOTS;
  }, [schedulesByDest, activeDestination.id]);

  const handleGoToDestinationPlanner = (dest: DestinationGuide) => {
    setSelectedDestinationId(dest.id);
    setActiveView('planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAssignRecipeToSlot = (
    slotTime: ScheduleSlot['slotTime'],
    recipeId: string
  ) => {
    setSchedulesByDest((prev) => {
      const currentList = prev[activeDestination.id] || INITIAL_SCHEDULE_SLOTS;
      const updated = currentList.map((slot) => {
        if (slot.slotTime === slotTime) {
          return { ...slot, assignedRecipeId: recipeId };
        }
        if (slot.assignedRecipeId === recipeId) {
          return { ...slot, assignedRecipeId: null };
        }
        return slot;
      });
      return { ...prev, [activeDestination.id]: updated };
    });
  };

  const handleSwapOrMoveSlots = (
    sourceSlotTime: ScheduleSlot['slotTime'],
    targetSlotTime: ScheduleSlot['slotTime']
  ) => {
    setSchedulesByDest((prev) => {
      const currentList = prev[activeDestination.id] || INITIAL_SCHEDULE_SLOTS;
      const sourceSlot = currentList.find((s) => s.slotTime === sourceSlotTime);
      const targetSlot = currentList.find((s) => s.slotTime === targetSlotTime);
      if (!sourceSlot || !targetSlot) return prev;

      const sourceRecipeId = sourceSlot.assignedRecipeId;
      const targetRecipeId = targetSlot.assignedRecipeId;

      const updated = currentList.map((slot) => {
        if (slot.slotTime === targetSlotTime) {
          return { ...slot, assignedRecipeId: sourceRecipeId };
        }
        if (slot.slotTime === sourceSlotTime) {
          return { ...slot, assignedRecipeId: targetRecipeId };
        }
        return slot;
      });
      return { ...prev, [activeDestination.id]: updated };
    });
  };

  const handleRemoveFromSlot = (slotTime: ScheduleSlot['slotTime']) => {
    setSchedulesByDest((prev) => {
      const currentList = prev[activeDestination.id] || INITIAL_SCHEDULE_SLOTS;
      const updated = currentList.map((slot) =>
        slot.slotTime === slotTime ? { ...slot, assignedRecipeId: null } : slot
      );
      return { ...prev, [activeDestination.id]: updated };
    });
  };

  const handleUpdateSlotNote = (slotTime: ScheduleSlot['slotTime'], note: string) => {
    setSchedulesByDest((prev) => {
      const currentList = prev[activeDestination.id] || INITIAL_SCHEDULE_SLOTS;
      const updated = currentList.map((slot) =>
        slot.slotTime === slotTime ? { ...slot, customNote: note } : slot
      );
      return { ...prev, [activeDestination.id]: updated };
    });
  };

  const handleUpdateSlotTime = (slotTime: ScheduleSlot['slotTime'], customTime: string) => {
    setSchedulesByDest((prev) => {
      const currentList = prev[activeDestination.id] || INITIAL_SCHEDULE_SLOTS;
      const updated = currentList.map((slot) =>
        slot.slotTime === slotTime ? { ...slot, customTime } : slot
      );
      return { ...prev, [activeDestination.id]: updated };
    });
  };

  const handleAddCustomSpot = (
    destinationId: string,
    spotName: string,
    title: string,
    recommendedTimeSlot: ScheduleSlot['slotTime'],
    techniqueId: TechniqueId,
    options?: { autoAssignToSlot?: boolean; customMood?: string }
  ) => {
    const tech = TECHNIQUE_OPTIONS.find((t) => t.id === techniqueId) || TECHNIQUE_OPTIONS[0];
    const newSpot: SpotShotRecipe = {
      id: `custom-spot-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      destinationId,
      spotName,
      title,
      recommendedTimeSlot,
      timeWindowLabel: `${recommendedTimeSlot} · ${options?.autoAssignToSlot ? '날씨 맞춤 대안 스팟' : '내 커스텀 스팟'}`,
      durationMinutes: 45,
      techniqueId,
      techniqueLabel: tech.title,
      exif: {
        mode: 'A (조리개 우선)',
        aperture: tech.sampleExif.aperture,
        shutter: tech.sampleExif.shutter,
        iso: tech.sampleExif.iso,
        ev: tech.sampleExif.ev,
        filmOrWb: tech.sampleExif.colorRecipe,
        focalLength: tech.sampleExif.focalLength,
      },
      compositionType: '삼분할 구도 & 피사체 시선 여백 확보',
      howToShoot: {
        stanceAndAngle: `${spotName}의 대표 배경이 한눈에 들어오는 거리에서 눈높이 또는 로우 앵글로 구도를 잡습니다.`,
        focusAndMetering: tech.coreFormula,
        shutterTiming: tech.beginnerTip,
      },
      mistakePrevention: '배경의 불필요한 간판이나 행인이 겹치지 않도록 한 걸음 좌우로 이동해 여백을 정리하세요.',
      sampleVisualMood: options?.customMood || `${spotName}에서 나만의 시선으로 담아낸 감성 스냅`,
    };

    setCustomSpotsByDest((prev) => ({
      ...prev,
      [destinationId]: [...(prev[destinationId] || []), newSpot],
    }));

    if (options?.autoAssignToSlot) {
      setSchedulesByDest((prev) => {
        const currentList = prev[destinationId] || INITIAL_SCHEDULE_SLOTS;
        const updated = currentList.map((slot) =>
          slot.slotTime === recommendedTimeSlot
            ? { ...slot, assignedRecipeId: newSpot.id }
            : slot
        );
        return { ...prev, [destinationId]: updated };
      });
    }
  };

  const handleAutoFillRecommended = () => {
    const allRecipes = [
      ...activeDestination.spotRecipes,
      ...(customSpotsByDest[activeDestination.id] || []),
    ];
    setSchedulesByDest((prev) => {
      const currentList = prev[activeDestination.id] || INITIAL_SCHEDULE_SLOTS;
      const usedIds = new Set<string>();
      const updated = currentList.map((slot, idx) => {
        const exact = allRecipes.find(
          (r) => r.recommendedTimeSlot === slot.slotTime && !usedIds.has(r.id)
        );
        const fallback = exact || allRecipes.find((r) => !usedIds.has(r.id)) || null;
        if (fallback) {
          usedIds.add(fallback.id);
        }
        const defaultTime =
          activeDestination.id === 'seoul-oneday'
            ? idx === 0
              ? '09:00'
              : idx === 1
              ? '12:30'
              : idx === 2
              ? '13:30'
              : idx === 3
              ? '16:30'
              : idx === 4
              ? '18:30'
              : '20:00'
            : slot.customTime;

        return {
          ...slot,
          customTime: defaultTime,
          assignedRecipeId: fallback ? fallback.id : slot.assignedRecipeId,
        };
      });
      return { ...prev, [activeDestination.id]: updated };
    });
  };

  const handleClearSchedule = () => {
    setSchedulesByDest((prev) => {
      const currentList = prev[activeDestination.id] || INITIAL_SCHEDULE_SLOTS;
      const updated = currentList.map((slot) => ({
        ...slot,
        assignedRecipeId: null,
        customNote: '',
      }));
      return { ...prev, [activeDestination.id]: updated };
    });
  };

  const activeDestCustomSpots = customSpotsByDest[activeDestination.id] || [];
  const activeDestAllRecipes = [...activeDestination.spotRecipes, ...activeDestCustomSpots];

  const handleCopyScheduleText = () => {
    const activeWeather = getEffectiveWeather(activeDestination);
    const lines: string[] = [
      `[FRAME & JOURNEY 출사 스케줄 & 카메라 세팅 치트시트]`,
      `• 추천 카메라: ${activeCamera.brand} ${activeCamera.name}`,
      `• 기본 프리셋: ${activeCamera.starterPreset.mode} / ${activeCamera.starterPreset.aperture} / ${activeCamera.starterPreset.colorProfile}`,
      `• 출사 지역: ${activeDestination.name} (${activeDestination.region})`,
      `• 현지 기상 상태: ${activeWeather.conditionLabel} (${activeWeather.temperatureC}°C · 운량 ${activeWeather.cloudCoverPct}% · 풍속 ${activeWeather.windSpeedKmh}km/h)`,
      `• 기상 맞춤 노출/WB 보정: ${activeWeather.cameraAdjustment.evShift} / ${activeWeather.cameraAdjustment.whiteBalanceKelvin} / ${activeWeather.cameraAdjustment.isoRecommendation}`,
      `----------------------------------------`,
    ];

    currentScheduleSlots.forEach((slot) => {
      const displayTime = slot.customTime || slot.slotTime;
      const recipe = activeDestAllRecipes.find(
        (r) => r.id === slot.assignedRecipeId
      );
      if (recipe) {
        lines.push(
          `[${displayTime}] ${recipe.spotName} — ${recipe.title}`,
          `  세팅: ${recipe.exif.aperture} · ${recipe.exif.shutter} · ${recipe.exif.iso} · ${recipe.exif.ev} (${recipe.exif.filmOrWb})`,
          `  촬영법: ${recipe.howToShoot.stanceAndAngle}`,
          slot.customNote ? `  메모: ${slot.customNote}` : ''
        );
      } else {
        lines.push(`[${displayTime}] (자유 이동 및 휴식)`);
      }
    });

    navigator.clipboard.writeText(lines.filter(Boolean).join('\n'));
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1D1D1F]">
      {/* 1. Global Navigation Bar: Height: 44px, Background: rgba(255,255,255,0.8), Blur: 20px, Saturate: 180% */}
      <header className="sticky top-0 z-50 h-[44px] bg-white/80 backdrop-blur-[20px] saturate-[180%] border-b border-[#D2D2D7]/50 flex items-center">
        <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between px-6">
          {/* Zone 1: Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveView('overview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-[14px] font-semibold tracking-tight text-[#1D1D1F] whitespace-nowrap shrink-0 hover:opacity-75 transition-opacity cursor-pointer"
          >
            FRAME &amp; JOURNEY
          </button>

          {/* Zone 2: Navigation Links: Text Color: #000000 (opacity: 0.8) */}
          <nav className="hidden md:flex items-center gap-7 text-[12px] font-normal text-[#1D1D1F]/80">
            <button
              type="button"
              onClick={() => {
                setActiveView('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#1D1D1F] transition-colors whitespace-nowrap cursor-pointer ${
                activeView === 'overview' ? 'text-[#0066CC] font-semibold' : ''
              }`}
            >
              소개
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('persona');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#1D1D1F] transition-colors whitespace-nowrap cursor-pointer ${
                activeView === 'persona' ? 'text-[#0066CC] font-semibold' : ''
              }`}
            >
              성향 진단 &amp; 카메라
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('techniques');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#1D1D1F] transition-colors whitespace-nowrap cursor-pointer ${
                activeView === 'techniques' ? 'text-[#0066CC] font-semibold' : ''
              }`}
            >
              촬영 기법 룩북
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('destinations');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#1D1D1F] transition-colors whitespace-nowrap cursor-pointer ${
                activeView === 'destinations' ? 'text-[#0066CC] font-semibold' : ''
              }`}
            >
              추천 여행지
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('planner');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#1D1D1F] transition-colors whitespace-nowrap cursor-pointer ${
                activeView === 'planner' ? 'text-[#0066CC] font-semibold' : ''
              }`}
            >
              출사 스케줄러
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('toolkit');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#1D1D1F] transition-colors whitespace-nowrap cursor-pointer ${
                activeView === 'toolkit' ? 'text-[#0066CC] font-semibold' : ''
              }`}
            >
              출사 툴킷
            </button>
          </nav>

          {/* Zone 3: Primary Action (Pill Button: #0066CC, Radius 980px) */}
          <div className="flex items-center gap-3 shrink-0">
            {activeView !== 'persona' && (
              <button
                type="button"
                onClick={() => {
                  setActiveView('persona');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3.5 py-1 text-[12px] font-medium text-white bg-[#0066CC] hover:bg-[#0077ED] rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                성향 진단 시작하기
              </button>
            )}
            {activeView === 'planner' && (
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="px-3.5 py-1 text-[12px] font-medium text-[#1D1D1F] bg-[#F5F5F7] hover:bg-[#EAEAEA] border border-[#D2D2D7]/60 rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                치트시트 내보내기
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Category Pill Bar (Below 44px header on small screens) */}
      <div className="md:hidden flex items-center gap-2 overflow-x-auto py-2 px-4 bg-[#F5F5F7] border-b border-[#D2D2D7]/50 text-xs shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveView('overview');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`px-3 py-1 rounded-full whitespace-nowrap cursor-pointer ${
            activeView === 'overview'
              ? 'bg-white font-semibold text-[#1D1D1F] shadow-xs'
              : 'text-[#86868B]'
          }`}
        >
          소개
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveView('persona');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`px-3 py-1 rounded-full whitespace-nowrap cursor-pointer ${
            activeView === 'persona'
              ? 'bg-white font-semibold text-[#1D1D1F] shadow-xs'
              : 'text-[#86868B]'
          }`}
        >
          성향 &amp; 카메라
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveView('techniques');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`px-3 py-1 rounded-full whitespace-nowrap cursor-pointer ${
            activeView === 'techniques'
              ? 'bg-white font-semibold text-[#1D1D1F] shadow-xs'
              : 'text-[#86868B]'
          }`}
        >
          기법 룩북
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveView('destinations');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`px-3 py-1 rounded-full whitespace-nowrap cursor-pointer ${
            activeView === 'destinations'
              ? 'bg-white font-semibold text-[#1D1D1F] shadow-xs'
              : 'text-[#86868B]'
          }`}
        >
          추천 여행지
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveView('planner');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`px-3 py-1 rounded-full whitespace-nowrap cursor-pointer ${
            activeView === 'planner'
              ? 'bg-white font-semibold text-[#1D1D1F] shadow-xs'
              : 'text-[#86868B]'
          }`}
        >
          스케줄러
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveView('toolkit');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`px-3 py-1 rounded-full whitespace-nowrap cursor-pointer ${
            activeView === 'toolkit'
              ? 'bg-white font-semibold text-[#1D1D1F] shadow-xs'
              : 'text-[#86868B]'
          }`}
        >
          출사 툴킷
        </button>
      </div>

      {/* Main Content Container */}
      <main id="top" className="flex-1 w-full mx-auto px-6 py-12 lg:py-16">
        {/* =========================================================================
            VIEW 1: OVERVIEW (홈페이지 소개 - 내려도 오직 서비스 소개로 완결되는 애플 랜딩)
            ========================================================================= */}
        {activeView === 'overview' && (
          <div className="space-y-16 sm:space-y-20 max-w-[1200px] mx-auto animate-in fade-in duration-400">
            {/* Hero Block: Top-Right Frameless Share Strip + Centered Headline + Lifted Hero Photo */}
            <div className="space-y-8 sm:space-y-10">
              {/* Top-Right Share Strip */}
              <div className="w-full flex justify-center lg:justify-end -mt-4 lg:-mt-8">
                <ShareCommunityCard />
              </div>

              {/* Hero Section */}
              <section className="text-center max-w-[980px] mx-auto space-y-5">
                <p className="text-[12px] sm:text-[14px] font-medium text-[#86868B] tracking-wide uppercase font-mono-exif">
                  FRAME &amp; JOURNEY
                </p>
                <h1 className="text-[44px] sm:text-[68px] lg:text-[78px] font-bold tracking-tight text-[#1D1D1F] leading-[1.05] text-balance">
                  빛을 아는 순간,
                  <br />
                  모든 여행은 영화가 됩니다.
                </h1>
                <p className="text-[17px] sm:text-[21px] text-[#86868B] font-normal leading-[1.38] text-balance max-w-2xl mx-auto">
                  복잡한 스펙표 대신 당신의 시선에서 출발합니다.
                  나를 닮은 첫 카메라부터, 빛을 다루는 4가지 핵심 기법,
                  그리고 실시간 날씨에 맞춘 출사 스케줄까지.
                </p>

                {/* Hero Action CTAs */}
                <div className="pt-1 flex flex-wrap items-center justify-center gap-4 text-[15px] sm:text-[17px]">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('persona');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-7 py-3 bg-[#0066CC] hover:bg-[#0077ED] text-white rounded-full font-semibold transition-all shadow-xs cursor-pointer"
                  >
                    나의 출사 성향 진단하기
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('techniques');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-[#0066CC] hover:text-[#0077ED] font-medium inline-flex items-center gap-1 group cursor-pointer"
                  >
                    <span>카메라 &amp; 스마트폰 룩북 둘러보기</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </section>

              {/* Hero Visual Bento (Lifted directly below Hero CTAs) */}
              <div className="relative rounded-[22px] overflow-hidden aspect-16/9 sm:aspect-21/9 w-full bg-[#161617] apple-card-shadow border border-[#D2D2D7]/40">
                <ResilientImage
                  src={GENERATED_IMAGES.heroEditorial}
                  alt="클래식 미러리스 카메라와 여행 지도"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 sm:p-10 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-[17px] sm:text-[21px] font-normal leading-[1.38] text-balance max-w-xl text-white/95">
                      “자동 모드에서 조리개 우선(A) 모드로 다이얼을 돌리는 순간, 평범한 여행이 영화 스틸컷이 됩니다.”
                    </p>
                    <div className="px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-[20px] saturate-[180%] border border-white/20 text-xs font-mono-exif text-white/90">
                      35mm · F2.0 · 1/1000s · GOLDEN HOUR
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Apple Bento Grid 4-Category Cards (User provided template style!) */}
            <section className="space-y-6">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <p className="text-[12px] font-medium text-[#0066CC] tracking-wider uppercase font-mono-exif">
                  CORE FEATURES
                </p>
                <h2 className="text-[32px] sm:text-[40px] font-bold tracking-tight text-[#1D1D1F] leading-tight">
                  오직 당신의 여행만을 위한 구성.
                </h2>
                <p className="text-[#86868B] text-[16px]">
                  각 영역을 선택하면 해당 카테고리에 온전히 집중할 수 있는 전용 화면으로 전환됩니다.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Bento Card 1: Persona & Gear */}
                <div className="bg-[#F5F5F7] rounded-[22px] p-8 sm:p-10 flex flex-col justify-between min-h-[380px] border border-[#D2D2D7]/50 apple-card-shadow">
                  <div>
                    <span className="text-xs font-mono-exif text-[#0066CC] font-semibold uppercase">
                      01 · CAMERA &amp; PERSONA
                    </span>
                    <h3 className="text-[26px] font-bold text-[#1D1D1F] leading-tight mt-2 mb-2">
                      내 시선에 꼭 맞는 단 하나의 카메라
                    </h3>
                    <p className="text-[#86868B] text-[15px] leading-relaxed">
                      5가지 질문에 답하는 순간, 6종의 고유한 입문용 카메라 중 당신의 소울메이트 기종과 하드웨어 조작계 시그니처가 영화처럼 발표됩니다.
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#D2D2D7]/50 flex items-center justify-between">
                    <span className="text-xs font-mono-exif text-[#86868B]">
                      5문항 성향 판별 · 키노트 하이라이트
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('persona');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-5 py-2 rounded-full bg-[#0066CC] hover:bg-[#0077ED] text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>성향 진단 시작하기</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Bento Card 2: Technique Lookbook */}
                <div className="bg-[#161617] text-[#F5F5F7] rounded-[22px] p-8 sm:p-10 flex flex-col justify-between min-h-[380px] border border-white/10 shadow-sm">
                  <div>
                    <span className="text-xs font-mono-exif text-[#2997FF] font-semibold uppercase">
                      02 · TECHNIQUE LOOKBOOK
                    </span>
                    <h3 className="text-[26px] font-bold text-white leading-tight mt-2 mb-2">
                      광학 렌즈부터 스마트폰 프로 세팅까지
                    </h3>
                    <p className="text-[#86868B] text-[15px] leading-relaxed">
                      미러리스 대구경 보케와 장노출부터 아이폰 5x 망원 인물, 역광 노출 탭다운, 라이브 포토 장노출, 갤럭시 Expert RAW 야경까지 8가지 실전 테크닉을 마스터하세요.
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs font-mono-exif text-[#86868B]">
                      카메라 4종 + 스마트폰 4종 룩북
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('techniques');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-5 py-2 rounded-full bg-white hover:bg-[#F5F5F7] text-black text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>기법 룩북 보기</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Bento Card 3: Destinations & Weather */}
                <div className="bg-[#161617] text-[#F5F5F7] rounded-[22px] p-8 sm:p-10 flex flex-col justify-between min-h-[380px] border border-white/10 shadow-sm">
                  <div>
                    <span className="text-xs font-mono-exif text-[#2997FF] font-semibold uppercase">
                      03 · DESTINATIONS &amp; WEATHER
                    </span>
                    <h3 className="text-[26px] font-bold text-white leading-tight mt-2 mb-2">
                      가장 완벽한 빛이 내리는 {DESTINATIONS.length}개 도시
                    </h3>
                    <p className="text-[#86868B] text-[15px] leading-relaxed">
                      서울·경주·제주부터 중국 상하이·몽골 오로라·일본·스위스·노르웨이·아이슬란드·캐나다·미국·호주까지. 실시간 현지 기상(온도, 운량, 풍속)에 맞춘 카메라 노출 보정 가이드를 함께 제공합니다.
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs font-mono-exif text-[#86868B]">
                      {DESTINATIONS.length}곳 국내외 출사지 · Open-Meteo 실시간 기상
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('destinations');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-5 py-2 rounded-full bg-white hover:bg-[#F5F5F7] text-black text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>추천 여행지 보기</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Bento Card 4: Itinerary Planner */}
                <div className="bg-[#F5F5F7] rounded-[22px] p-8 sm:p-10 flex flex-col justify-between min-h-[380px] border border-[#D2D2D7]/50 apple-card-shadow">
                  <div>
                    <span className="text-xs font-mono-exif text-[#0066CC] font-semibold uppercase">
                      04 · ITINERARY PLANNER
                    </span>
                    <h3 className="text-[26px] font-bold text-[#1D1D1F] leading-tight mt-2 mb-2">
                      현장에서 꺼내보는 촬영 치트시트
                    </h3>
                    <p className="text-[#86868B] text-[15px] leading-relaxed">
                      시간대별 골든아워 스팟 레시피를 자유롭게 드래그앤드롭하여 나만의 출사 일정을 계획하세요. 현지 기상에 맞춘 노출값과 메모까지 텍스트로 즉시 내보낼 수 있습니다.
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#D2D2D7]/50 flex items-center justify-between">
                    <span className="text-xs font-mono-exif text-[#86868B]">
                      드래그앤드롭 일정표 · 치트시트 내보내기
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDestinationId(rankedDestinations[0].id);
                        setActiveView('planner');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-5 py-2 rounded-full bg-[#0066CC] hover:bg-[#0077ED] text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>스케줄러 바로가기</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 3 Proof Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-center">
              <div className="p-6 rounded-[20px] bg-[#F5F5F7] border border-[#D2D2D7]/50">
                <p className="text-[40px] sm:text-[48px] font-bold font-mono-exif text-[#1D1D1F] leading-none">
                  6종
                </p>
                <p className="text-[17px] font-semibold text-[#1D1D1F] mt-2">
                  입문자 맞춤 카메라
                </p>
                <p className="text-[14px] text-[#86868B] mt-0.5">
                  262g 포켓 스냅부터 클래식 풀프레임까지
                </p>
              </div>

              <div className="p-6 rounded-[20px] bg-[#F5F5F7] border border-[#D2D2D7]/50">
                <p className="text-[40px] sm:text-[48px] font-bold font-mono-exif text-[#1D1D1F] leading-none">
                  8종
                </p>
                <p className="text-[17px] font-semibold text-[#1D1D1F] mt-2">
                  카메라 · 휴대폰 기법 룩북
                </p>
                <p className="text-[14px] text-[#86868B] mt-0.5">
                  광학 보케부터 휴대폰 비율·노출·색온도까지
                </p>
              </div>

              <div className="p-6 rounded-[20px] bg-[#F5F5F7] border border-[#D2D2D7]/50">
                <p className="text-[40px] sm:text-[48px] font-bold font-mono-exif text-[#0066CC] leading-none">
                  {DESTINATIONS.length}곳
                </p>
                <p className="text-[17px] font-semibold text-[#1D1D1F] mt-2">
                  국내외 출사지 &amp; 실시간 기상
                </p>
                <p className="text-[14px] text-[#86868B] mt-0.5">
                  현지 날씨 연동 EV 노출보정 &amp; 시간대별 레시피
                </p>
              </div>
            </div>

            {/* Credits & Sources Section (Bottom of First Screen) */}
            <section
              aria-label="Credits 및 출처"
              className="pt-8 border-t border-[#D2D2D7]/60"
            >
              <div className="bg-[#F5F5F7] rounded-[22px] p-6 sm:p-8 border border-[#D2D2D7]/50 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#D2D2D7]/50 pb-4">
                  <div>
                    <p className="text-[11px] font-mono-exif font-semibold text-[#0066CC] uppercase tracking-wider">
                      CREDITS &amp; SOURCES
                    </p>
                    <h2 className="text-[20px] sm:text-[22px] font-bold tracking-tight text-[#1D1D1F] mt-1">
                      제작 환경 · AI 사용 및 데이터 출처
                    </h2>
                  </div>
                  <p className="text-xs text-[#86868B]">
                    투명한 제작 과정과 실시간 연동 출처를 함께 안내합니다.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px] leading-relaxed">
                  {/* AI & Development Environment */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#1D1D1F] font-mono-exif">
                      AI 사용 &amp; 개발 도구
                    </h3>
                    <ul className="space-y-2 text-[#42403D]">
                      <li className="flex items-start gap-2">
                        <span className="text-[#0066CC] font-bold" aria-hidden="true">·</span>
                        <div>
                          <span className="font-semibold text-[#1D1D1F]">AI Studio 어플 사용</span>
                          <span className="text-[#86868B] mx-1.5">—</span>
                          <span>웹 애플리케이션 프로토타이핑, 실시간 빌드 및 프리뷰 환경 구성</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#0066CC] font-bold" aria-hidden="true">·</span>
                        <div>
                          <span className="font-semibold text-[#1D1D1F]">Gemini 사용</span>
                          <span className="text-[#86868B] mx-1.5">—</span>
                          <span>촬영 기법 룩북, 여행지별 레시피 큐레이션 및 화보·스팟 이미지 생성</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#0066CC] font-bold" aria-hidden="true">·</span>
                        <div>
                          <span className="font-semibold text-[#1D1D1F]">GitHub 사용</span>
                          <span className="text-[#86868B] mx-1.5">—</span>
                          <span>프로젝트 소스 코드 형상 관리 및 버전 히스토리 관리</span>
                        </div>
                      </li>
                    </ul>
                  </div>

                  {/* External Data & Reference Sources */}
                  <div className="space-y-2.5 md:border-l md:border-[#D2D2D7]/60 md:pl-6">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#1D1D1F] font-mono-exif">
                      데이터 &amp; 출처
                    </h3>
                    <ul className="space-y-2 text-[#42403D]">
                      <li className="flex items-start gap-2">
                        <span className="text-[#0066CC] font-bold" aria-hidden="true">·</span>
                        <div>
                          <span className="font-semibold text-[#1D1D1F]">Open-Meteo Weather API</span>
                          <span className="text-[#86868B] mx-1.5">—</span>
                          <span>세계 {DESTINATIONS.length}개 출사지 실시간 기온·운량·풍속·강수 및 WMO 기상 코드 연동</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#0066CC] font-bold" aria-hidden="true">·</span>
                        <div>
                          <span className="font-semibold text-[#1D1D1F]">카메라·스마트폰 레퍼런스</span>
                          <span className="text-[#86868B] mx-1.5">—</span>
                          <span>Fujifilm · Ricoh · Nikon · Canon · Sony · Apple · Samsung 공식 광학 스펙 참고</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#0066CC] font-bold" aria-hidden="true">·</span>
                        <div>
                          <span className="font-semibold text-[#1D1D1F]">시각 자료 &amp; 아이콘</span>
                          <span className="text-[#86868B] mx-1.5">—</span>
                          <span>Gemini 생성 에디토리얼 사진 에셋 및 Lucide Icons 오픈소스 아이콘</span>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* =========================================================================
            VIEW 2: PERSONA & CAMERA (성향 진단 & 카메라 전용 뷰)
            설문 중에는 오직 설문지만 -> 설문 완료 시 하이라이트 발표 화면 전환!
            ========================================================================= */}
        {activeView === 'persona' && (
          <div className="max-w-[1100px] mx-auto space-y-10 animate-in fade-in duration-400">
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-[12px] font-medium text-[#0066CC] tracking-wide font-mono-exif uppercase">
                01 · PERSONA &amp; GEAR
              </p>
              <h2 className="text-[32px] sm:text-[44px] font-semibold tracking-tight text-[#1D1D1F] leading-[1.1]">
                당신의 시선에 꼭 맞는 카메라.
              </h2>
              <p className="text-[17px] text-[#86868B] leading-[1.47]">
                5문항 설문으로 내 사진 성향을 진단하거나, 원하는 카메라 스타일을 직접 선택해보세요.
              </p>

              {/* Apple Segmented Switcher */}
              <div className="pt-2 flex justify-center">
                <div className="inline-flex p-1 bg-[#F5F5F7] rounded-full border border-[#D2D2D7]/60">
                  <button
                    type="button"
                    onClick={() => setCurationInputMode('diagnosis_quiz')}
                    className={`px-5 py-1.5 text-[13px] font-medium rounded-full transition-all whitespace-nowrap cursor-pointer ${
                      curationInputMode === 'diagnosis_quiz'
                        ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F]'
                    }`}
                  >
                    5문항 출사 성향 진단
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurationInputMode('manual_3axis')}
                    className={`px-5 py-1.5 text-[13px] font-medium rounded-full transition-all whitespace-nowrap cursor-pointer ${
                      curationInputMode === 'manual_3axis'
                        ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F]'
                    }`}
                  >
                    직접 선택하기
                  </button>
                </div>
              </div>
            </div>

            {/* Persona Quiz Component (Phase 1: Questionnaire only -> Phase 2: Reveal highlight on screen!) */}
            {curationInputMode === 'diagnosis_quiz' ? (
              <PersonaDiagnosisTest
                cameras={CAMERA_MODELS}
                destinations={DESTINATIONS}
                destinationWeather={getEffectiveWeather(activeDestination)}
                onApplyDiagnosis={(style, tech, mood, camId, topDestId) => {
                  setSelectedStyle(style);
                  setSelectedTechnique(tech);
                  setSelectedMood(mood);
                  setManualCameraId(camId);
                  setSelectedDestinationId(topDestId);
                }}
                onGoToDestinationPlanner={(dest) => handleGoToDestinationPlanner(dest)}
                onNavigateTab={(tab) => {
                  setActiveView(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : (
              /* Manual 3-Axis Selection Mode */
              <div className="space-y-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {/* Column 1: Camera Style */}
                  <div className="bg-[#F5F5F7] rounded-[20px] border border-[#D2D2D7]/50 p-6 sm:p-7 space-y-4 apple-card-shadow">
                    <div className="flex items-center justify-between pb-2 border-b border-[#D2D2D7]/40">
                      <span className="text-[17px] font-semibold text-[#1D1D1F]">
                        1. 희망 카메라 스타일
                      </span>
                      <Camera className="w-4 h-4 text-[#86868B]" />
                    </div>
                    <div className="space-y-2.5">
                      {CAMERA_STYLE_OPTIONS.map((option) => {
                        const isSelected = selectedStyle === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              setSelectedStyle(option.id);
                              setManualCameraId(null);
                            }}
                            className={`w-full text-left p-4 rounded-[16px] border transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#0066CC] bg-white ring-1 ring-[#0066CC] shadow-xs'
                                : 'border-[#D2D2D7]/50 bg-white/70 hover:border-[#86868B]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[15px] font-semibold text-[#1D1D1F]">
                                {option.title}
                              </span>
                              {isSelected && (
                                <Check className="w-4 h-4 text-[#0066CC] shrink-0" />
                              )}
                            </div>
                            <p className="text-[12px] text-[#86868B] mt-1 leading-relaxed">
                              {option.subtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Column 2: Shooting Technique */}
                  <div className="bg-[#F5F5F7] rounded-[20px] border border-[#D2D2D7]/50 p-6 sm:p-7 space-y-4 apple-card-shadow">
                    <div className="flex items-center justify-between pb-2 border-b border-[#D2D2D7]/40">
                      <span className="text-[17px] font-semibold text-[#1D1D1F]">
                        2. 배우고 싶은 촬영 기법
                      </span>
                      <Sliders className="w-4 h-4 text-[#86868B]" />
                    </div>
                    <div className="space-y-2.5">
                      {TECHNIQUE_OPTIONS.map((tech) => {
                        const isSelected = selectedTechnique === tech.id;
                        return (
                          <button
                            key={tech.id}
                            type="button"
                            onClick={() => setSelectedTechnique(tech.id)}
                            className={`w-full text-left p-4 rounded-[16px] border transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#0066CC] bg-white ring-1 ring-[#0066CC] shadow-xs'
                                : 'border-[#D2D2D7]/50 bg-white/70 hover:border-[#86868B]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[15px] font-semibold text-[#1D1D1F]">
                                {tech.title}
                              </span>
                              {isSelected && (
                                <Check className="w-4 h-4 text-[#0066CC] shrink-0" />
                              )}
                            </div>
                            <p className="text-[12px] text-[#86868B] mt-1 leading-relaxed line-clamp-2">
                              {tech.vibeHeadline.replace(/“|”/g, '')}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Column 3: Destination Mood */}
                  <div className="bg-[#F5F5F7] rounded-[20px] border border-[#D2D2D7]/50 p-6 sm:p-7 space-y-4 apple-card-shadow">
                    <div className="flex items-center justify-between pb-2 border-b border-[#D2D2D7]/40">
                      <span className="text-[17px] font-semibold text-[#1D1D1F]">
                        3. 로망하는 여행지 무드
                      </span>
                      <Compass className="w-4 h-4 text-[#86868B]" />
                    </div>
                    <div className="space-y-2.5">
                      {DESTINATION_MOOD_OPTIONS.map((mood) => {
                        const isSelected = selectedMood === mood.id;
                        return (
                          <button
                            key={mood.id}
                            type="button"
                            onClick={() => setSelectedMood(mood.id)}
                            className={`w-full text-left p-4 rounded-[16px] border transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#0066CC] bg-white ring-1 ring-[#0066CC] shadow-xs'
                                : 'border-[#D2D2D7]/50 bg-white/70 hover:border-[#86868B]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[15px] font-semibold text-[#1D1D1F]">
                                {mood.title}
                              </span>
                              {isSelected && (
                                <Check className="w-4 h-4 text-[#0066CC] shrink-0" />
                              )}
                            </div>
                            <p className="text-[12px] text-[#86868B] mt-1 leading-relaxed">
                              {mood.subtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Matched Camera Showcase */}
                <div className="bg-[#F5F5F7] rounded-[20px] border border-[#D2D2D7]/50 p-7 sm:p-11 apple-card-shadow">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    <div className="lg:col-span-5 relative rounded-[18px] overflow-hidden aspect-4/3 bg-white border border-[#D2D2D7]/50 p-3 flex items-center justify-center">
                      <ResilientImage
                        src={activeCamera.image}
                        alt={`${activeCamera.brand} ${activeCamera.name}`}
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-mono-exif text-[#0066CC] font-semibold border border-[#D2D2D7]/60 shadow-xs">
                        {activeCamera.formFactorBadge}
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-black/75 backdrop-blur-[20px] saturate-[180%] text-white text-xs font-mono-exif flex justify-between">
                        <span>{activeCamera.finishColorName.split('&')[0].trim()}</span>
                        <span>{activeCamera.weight}</span>
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-5">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[12px] font-medium text-[#0066CC] tracking-wide font-mono-exif uppercase">
                            BEST MATCH CAMERA
                          </p>
                          <span className="text-xs font-mono-exif text-[#86868B]">
                            {activeCamera.priceApprox}
                          </span>
                        </div>
                        <h3 className="text-[28px] sm:text-[34px] font-bold text-[#1D1D1F] tracking-tight leading-[1.15]">
                          {activeCamera.brand} {activeCamera.name}
                        </h3>
                        <p className="text-xs font-mono-exif text-[#0066CC]">
                          {activeCamera.finishColorName} · {activeCamera.sensor}
                        </p>
                        <p className="text-[13px] text-[#86868B] font-mono-exif">
                          시그니처: {activeCamera.designSignature}
                        </p>
                        <p className="text-[15px] text-[#1D1D1F] leading-[1.47] pt-1">
                          {activeCamera.summary}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-[#D2D2D7]/40">
                        {activeCamera.why2030LovesIt.map((reason) => (
                          <div key={reason} className="flex items-start gap-2.5 text-[14px] text-[#1D1D1F]">
                            <Check className="w-4 h-4 text-[#0066CC] shrink-0 mt-0.5" />
                            <span>{reason}</span>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 rounded-[16px] bg-white border border-[#D2D2D7]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                          <span className="text-[#86868B] block">추천 기본 세팅</span>
                          <span className="font-mono-exif font-bold text-[#0066CC]">
                            {activeCamera.starterPreset.mode} · {activeCamera.starterPreset.aperture} · {activeCamera.starterPreset.colorProfile}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleGoToDestinationPlanner(rankedDestinations[0])}
                          className="px-4 py-2 rounded-full bg-[#0066CC] hover:bg-[#0077ED] text-white font-semibold transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <span>출사 일정 짜기</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            VIEW 3: TECHNIQUE LOOKBOOK (촬영 기법 룩북 전용 뷰)
            ========================================================================= */}
        {activeView === 'techniques' && (
          <div className="max-w-[980px] mx-auto space-y-12 animate-in fade-in duration-400">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-[12px] font-medium text-[#0066CC] tracking-wide font-mono-exif uppercase">
                02 · TECHNIQUE LOOKBOOK
              </p>
              <h2 className="text-[32px] sm:text-[44px] font-semibold tracking-tight text-[#1D1D1F] leading-[1.1]">
                이런 감성으로 찍힙니다.
              </h2>
              <p className="text-[17px] text-[#86868B] leading-[1.47]">
                조리개를 여는 미러리스 광학부터 아이폰·갤럭시의 숨겨진 프로 조작법까지, 셔터 하나로 감성 화보가 완성됩니다.
              </p>
            </div>

            {/* Technique Gallery */}
            <TechniqueVisualGallery
              selectedTechnique={selectedTechnique}
              onSelectTechnique={(techId) => setSelectedTechnique(techId)}
              selectedCameraName={`${activeCamera.brand} ${activeCamera.name}`}
            />

            {/* Viewfinder Simulator */}
            <ExposureSimulator
              selectedTechnique={selectedTechnique}
              selectedCameraName={`${activeCamera.brand} ${activeCamera.name}`}
            />

            {/* Bottom Next Step Link */}
            <div className="text-center pt-4">
              <button
                type="button"
                onClick={() => {
                  setActiveView('destinations');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-7 py-3 rounded-full bg-[#0066CC] hover:bg-[#0077ED] text-white font-semibold text-sm transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>이 기법으로 떠날 추천 여행지 보기</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            VIEW 4: DESTINATIONS & WEATHER (추천 여행지 및 실시간 기상 전용 뷰)
            ========================================================================= */}
        {activeView === 'destinations' && (
          <div className="max-w-[980px] mx-auto space-y-10 animate-in fade-in duration-400">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-[12px] font-medium text-[#0066CC] tracking-wide font-mono-exif uppercase">
                03 · DESTINATIONS &amp; WEATHER
              </p>
              <h2 className="text-[32px] sm:text-[44px] font-semibold tracking-tight text-[#1D1D1F] leading-[1.1]">
                가장 완벽한 빛이 내리는 곳으로.
              </h2>
              <p className="text-[17px] text-[#86868B] leading-[1.47]">
                내 카메라와 기법이 가장 빛나는 {DESTINATIONS.length}개 도시. 실시간 기상 상태에 맞춘 노출 가이드를 함께 제공합니다.
              </p>

              {/* Filter Switchers */}
              <div className="pt-2 space-y-2.5">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <div className="inline-flex p-1 bg-[#F5F5F7] rounded-full border border-[#D2D2D7]/60">
                    <button
                      type="button"
                      onClick={() => setRegionFilter('all')}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                        regionFilter === 'all'
                          ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      전체 ({DESTINATIONS.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegionFilter('domestic')}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                        regionFilter === 'domestic'
                          ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      국내 ({DESTINATIONS.filter((d) => d.countryCategory === 'domestic').length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegionFilter('overseas')}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                        regionFilter === 'overseas'
                          ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      해외 ({DESTINATIONS.filter((d) => d.countryCategory === 'overseas').length})
                    </button>
                  </div>

                  {/* Weather Override Pills */}
                  <div className="inline-flex p-1 bg-[#F5F5F7] rounded-full border border-[#D2D2D7]/60">
                    <button
                      type="button"
                      onClick={() => setWeatherOverrideMode('live')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                        weatherOverrideMode === 'live'
                          ? 'bg-[#0066CC] text-white shadow-xs font-semibold'
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      실시간
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeatherOverrideMode('clear')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                        weatherOverrideMode === 'clear'
                          ? 'bg-[#0066CC] text-white shadow-xs font-semibold'
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      맑음
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeatherOverrideMode('overcast')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                        weatherOverrideMode === 'overcast'
                          ? 'bg-[#0066CC] text-white shadow-xs font-semibold'
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      흐림
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeatherOverrideMode('rain')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                        weatherOverrideMode === 'rain'
                          ? 'bg-[#0066CC] text-white shadow-xs font-semibold'
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      비
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={refreshLiveWeather}
                    disabled={isRefreshingWeather}
                    className="p-1.5 rounded-full border border-[#D2D2D7]/60 hover:bg-[#F5F5F7] text-[#1D1D1F] transition-colors cursor-pointer"
                    title="날씨 새로고침"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingWeather ? 'animate-spin text-[#0066CC]' : ''}`} />
                  </button>
                </div>

                {/* Regional Continent Sub-filters */}
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {(['일본', '중국 · 대만 · 몽골', '유럽', '미주 · 호주'] as CountryGroup[]).map((group) => {
                    const count = DESTINATIONS.filter((d) => d.countryGroup === group).length;
                    const isActive = regionFilter === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        onClick={() => setRegionFilter(isActive ? 'all' : group)}
                        className={`px-3 py-1 text-[11px] font-medium rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-[#1D1D1F] text-white border-[#1D1D1F] font-semibold'
                            : 'bg-white text-[#86868B] hover:text-[#1D1D1F] border-[#D2D2D7]/60'
                        }`}
                      >
                        {group} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Destination Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRankedDestinations.map((dest, idx) => {
                const weather = getEffectiveWeather(dest);
                const isTopMatch = idx === 0;

                return (
                  <div
                    key={dest.id}
                    className={`group bg-[#F5F5F7] rounded-[20px] border overflow-hidden flex flex-col justify-between transition-all apple-card-shadow ${
                      isTopMatch
                        ? 'border-[#0066CC] ring-1 ring-[#0066CC]'
                        : 'border-[#D2D2D7]/50 hover:border-[#86868B]'
                    }`}
                  >
                    <div>
                      {/* Photo Frame */}
                      <div className="relative aspect-4/3 overflow-hidden bg-[#161617]">
                        <ResilientImage
                          src={dest.heroImage}
                          alt={dest.name}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-between p-4 text-white">
                          <div className="flex items-center justify-between text-xs font-mono-exif">
                            <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-[20px] saturate-[180%] text-[11px]">
                              {dest.countryCategory === 'domestic' ? '국내' : '해외'} · {dest.region}
                            </span>
                            <span className="font-semibold text-[#2997FF]">
                              {weather.conditionLabel} · {weather.temperatureC}°C
                            </span>
                          </div>

                          <div>
                            <h3 className="text-[22px] font-semibold tracking-tight">
                              {dest.name}
                            </h3>
                            <p className="text-[12px] text-white/80 line-clamp-1 mt-0.5">
                              {dest.tagline}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Minimal Synergy & Weather Tip */}
                      <div className="p-4 sm:p-5 space-y-3 bg-white">
                        <p className="text-xs text-[#86868B] leading-relaxed line-clamp-2">
                          {dest.synergyExplanation}
                        </p>

                        <div className="p-2.5 rounded-[12px] bg-[#F5F5F7] border border-[#D2D2D7]/40 flex items-center justify-between text-xs font-mono-exif">
                          <span className="text-[#86868B]">기상 보정</span>
                          <span className="font-semibold text-[#0066CC]">
                            {weather.cameraAdjustment.evShift} · {weather.cameraAdjustment.whiteBalanceKelvin}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Button: Primary Pill Button */}
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 bg-white">
                      <button
                        type="button"
                        onClick={() => handleGoToDestinationPlanner(dest)}
                        className={`w-full py-2.5 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          isTopMatch
                            ? 'bg-[#0066CC] hover:bg-[#0077ED] text-white'
                            : 'bg-[#F5F5F7] hover:bg-[#0066CC] hover:text-white text-[#1D1D1F]'
                        }`}
                      >
                        <span>출사 일정 짜기</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =========================================================================
            VIEW 5: ITINERARY PLANNER (스케줄러 전용 뷰)
            ========================================================================= */}
        {activeView === 'planner' && (
          <div className="max-w-[1200px] mx-auto animate-in fade-in duration-400">
            <ItineraryPlannerView
              selectedDestination={activeDestination}
              onSelectDestination={(dest) => setSelectedDestinationId(dest.id)}
              selectedCamera={activeCamera}
              selectedTechnique={selectedTechnique}
              activeWeather={getEffectiveWeather(activeDestination)}
              weatherOverrideMode={weatherOverrideMode}
              onChangeWeatherOverride={setWeatherOverrideMode}
              scheduleSlots={currentScheduleSlots}
              customSpots={activeDestCustomSpots}
              onAddCustomSpot={handleAddCustomSpot}
              onAssignRecipeToSlot={handleAssignRecipeToSlot}
              onSwapOrMoveSlots={handleSwapOrMoveSlots}
              onRemoveFromSlot={handleRemoveFromSlot}
              onUpdateSlotNote={handleUpdateSlotNote}
              onUpdateSlotTime={handleUpdateSlotTime}
              onAutoFillRecommended={handleAutoFillRecommended}
              onClearSchedule={handleClearSchedule}
              onBackToCuration={() => {
                setActiveView('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenExportModal={() => setIsExportModalOpen(true)}
            />
          </div>
        )}

        {/* =========================================================================
            VIEW 6: PHOTOGRAPHY TOOLKIT (화각 비교 · 빛 계산기 · 패킹 체크리스트)
            ========================================================================= */}
        {activeView === 'toolkit' && (
          <PhotographyToolkitView selectedCameraName={`${activeCamera.brand} ${activeCamera.name}`} />
        )}
      </main>

      {/* Global Minimal Apple Footer */}
      <footer className="border-t border-[#D2D2D7]/50 bg-[#F5F5F7] mt-16">
        <div className="max-w-[1200px] w-full mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#86868B]">
          <div>
            <span className="font-semibold text-[#1D1D1F]">FRAME &amp; JOURNEY</span>
            <span className="mx-2">·</span>
            <span>2030 입문자를 위한 맞춤형 카메라, 촬영 기법 &amp; 출사 스케줄러</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setActiveView('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#0066CC] transition-colors cursor-pointer"
            >
              소개
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('persona');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#0066CC] transition-colors cursor-pointer"
            >
              성향 진단
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('techniques');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#0066CC] transition-colors cursor-pointer"
            >
              기법 룩북
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('destinations');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#0066CC] transition-colors cursor-pointer"
            >
              추천 여행지
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('planner');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#0066CC] transition-colors cursor-pointer"
            >
              출사 스케줄러
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('toolkit');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#0066CC] transition-colors cursor-pointer"
            >
              출사 툴킷
            </button>
          </div>
        </div>
      </footer>

      {/* EXPORT / FIELD CHEAT-SHEET MODAL */}
      {isExportModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[20px] saturate-[180%] flex items-center justify-center p-4"
          onClick={() => setIsExportModalOpen(false)}
        >
          <div
            className="bg-white rounded-[20px] max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-6 border border-[#D2D2D7]/60 apple-card-shadow"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#D2D2D7]/50 pb-4">
              <div>
                <p className="text-[12px] font-mono-exif font-medium text-[#0066CC]">
                  SHOOTING CHEAT-SHEET
                </p>
                <h3 className="text-[22px] font-semibold text-[#1D1D1F] mt-0.5 leading-[1.15]">
                  {activeDestination.name} 출사 스케줄 &amp; 카메라 세팅
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="w-7 h-7 rounded-full bg-[#F5F5F7] hover:bg-[#EAEAEA] text-[#1D1D1F] flex items-center justify-center text-xs font-semibold transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Camera & Technique Summary Box */}
            <div className="p-4 rounded-[16px] bg-[#F5F5F7] border border-[#D2D2D7]/40 space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1D1D1F]">
                  {activeCamera.brand} {activeCamera.name}
                </span>
                <span className="font-mono-exif text-[#0066CC] font-semibold">
                  {activeCamera.starterPreset.mode} · {activeCamera.starterPreset.aperture}
                </span>
              </div>
              <p className="text-[#86868B]">
                프리셋: {activeCamera.starterPreset.colorProfile}
              </p>
            </div>

            {/* Scheduled Spots List */}
            <div className="space-y-2">
              {currentScheduleSlots.map((slot) => {
                const displayTime = slot.customTime || slot.slotTime;
                const recipe = activeDestAllRecipes.find(
                  (r) => r.id === slot.assignedRecipeId
                );
                return (
                  <div
                    key={slot.slotTime}
                    className="p-3.5 rounded-[16px] border border-[#D2D2D7]/50 space-y-1 text-xs bg-white"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-exif font-semibold text-[#1D1D1F]">
                        {displayTime}
                      </span>
                      {recipe && (
                        <span className="font-mono-exif text-[#0066CC]">
                          {recipe.exif.aperture} · {recipe.exif.shutter} · {recipe.exif.ev}
                        </span>
                      )}
                    </div>

                    {recipe ? (
                      <div>
                        <p className="font-semibold text-[#1D1D1F]">
                          {recipe.spotName} — {recipe.title}
                        </p>
                        <p className="text-[#86868B] text-[12px] mt-0.5">
                          {recipe.howToShoot.stanceAndAngle}
                        </p>
                        {slot.customNote && (
                          <p className="text-[#0066CC] text-[11px] mt-1">
                            메모: {slot.customNote}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-[#86868B]">
                        (자유 이동 및 카페 휴식)
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#D2D2D7]/50">
              <button
                type="button"
                onClick={handleAutoFillRecommended}
                className="px-4 py-2 text-xs font-medium rounded-full border border-[#D2D2D7] hover:bg-[#F5F5F7] text-[#1D1D1F]"
              >
                추천 동선 자동 채우기
              </button>

              <button
                type="button"
                onClick={handleCopyScheduleText}
                className="px-5 py-2 text-xs font-semibold rounded-full bg-[#0066CC] hover:bg-[#0077ED] text-white inline-flex items-center gap-1.5 shadow-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>
                  {copiedToast ? '복사 완료' : '전체 복사하기'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
