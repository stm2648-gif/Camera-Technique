import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  GripVertical,
  Check,
  RotateCcw,
  FileText,
  Plus,
  MoveVertical,
  Trash2,
  MapPin,
  Clock,
  Globe,
  CloudRain,
  CloudFog,
  Wind,
  Cloud,
  Umbrella,
  Building2,
  X,
  Sun,
} from 'lucide-react';
import {
  CameraModel,
  CountryGroup,
  DestinationGuide,
  DESTINATIONS,
  ScheduleSlot,
  SpotShotRecipe,
  TechniqueId,
  TECHNIQUE_OPTIONS,
} from '../data/photographyData';
import {
  DestinationWeatherInfo,
  getWeatherAdvisoryForDestination,
} from '../services/weatherService';
import { ResilientImage } from './ResilientImage';

export type WeatherOverrideMode = 'live' | 'clear' | 'overcast' | 'rain' | 'snow_fog';

interface ItineraryPlannerViewProps {
  selectedDestination: DestinationGuide;
  onSelectDestination: (dest: DestinationGuide) => void;
  selectedCamera: CameraModel;
  selectedTechnique: TechniqueId;
  activeWeather: DestinationWeatherInfo;
  weatherOverrideMode: WeatherOverrideMode;
  onChangeWeatherOverride: (mode: WeatherOverrideMode) => void;
  scheduleSlots: ScheduleSlot[];
  customSpots: SpotShotRecipe[];
  onAddCustomSpot: (
    destinationId: string,
    spotName: string,
    title: string,
    recommendedTimeSlot: ScheduleSlot['slotTime'],
    techniqueId: TechniqueId,
    options?: { autoAssignToSlot?: boolean; customMood?: string }
  ) => void;
  onAssignRecipeToSlot: (slotTime: ScheduleSlot['slotTime'], recipeId: string) => void;
  onSwapOrMoveSlots: (
    fromSlotTime: ScheduleSlot['slotTime'],
    toSlotTime: ScheduleSlot['slotTime']
  ) => void;
  onRemoveFromSlot: (slotTime: ScheduleSlot['slotTime']) => void;
  onUpdateSlotNote: (slotTime: ScheduleSlot['slotTime'], note: string) => void;
  onUpdateSlotTime: (slotTime: ScheduleSlot['slotTime'], customTime: string) => void;
  onAutoFillRecommended: () => void;
  onClearSchedule: () => void;
  onBackToCuration: () => void;
  onOpenExportModal: () => void;
}

const TIME_PRESETS = [
  '06:30',
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '12:30',
  '13:30',
  '14:30',
  '15:30',
  '16:30',
  '17:30',
  '18:30',
  '19:30',
  '20:00',
  '20:30',
  '21:30',
];

const COUNTRY_CATEGORIES: { id: 'all' | CountryGroup; label: string }[] = [
  { id: 'all', label: '전체 지역' },
  { id: '대한민국', label: '대한민국 (국내 원데이)' },
  { id: '일본', label: '일본' },
  { id: '중국 · 대만 · 몽골', label: '중국 · 대만 · 몽골' },
  { id: '유럽', label: '유럽 (스위스·노르웨이·아이슬란드·파리·포르투)' },
  { id: '미주 · 호주', label: '미주 · 호주 (미국·캐나다·호주)' },
];

export const ItineraryPlannerView: React.FC<ItineraryPlannerViewProps> = ({
  selectedDestination,
  onSelectDestination,
  selectedCamera,
  selectedTechnique,
  activeWeather,
  weatherOverrideMode,
  onChangeWeatherOverride,
  scheduleSlots,
  customSpots,
  onAddCustomSpot,
  onAssignRecipeToSlot,
  onSwapOrMoveSlots,
  onRemoveFromSlot,
  onUpdateSlotNote,
  onUpdateSlotTime,
  onAutoFillRecommended,
  onClearSchedule,
  onBackToCuration,
  onOpenExportModal,
}) => {
  const [countryCategoryFilter, setCountryCategoryFilter] = useState<'all' | CountryGroup>(
    selectedDestination.countryGroup
  );
  const [techniqueFilter, setTechniqueFilter] = useState<TechniqueId | 'all'>('all');
  const [draggedRecipeId, setDraggedRecipeId] = useState<string | null>(null);
  const [draggedFromSlot, setDraggedFromSlot] = useState<ScheduleSlot['slotTime'] | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<ScheduleSlot['slotTime'] | null>(null);
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(
    selectedDestination.spotRecipes[0]?.id || null
  );
  const [activePracticeRecipe, setActivePracticeRecipe] = useState<SpotShotRecipe | null>(null);
  const [dismissedAdvisoryKey, setDismissedAdvisoryKey] = useState<string | null>(null);

  const weatherAdvisory = getWeatherAdvisoryForDestination(selectedDestination, activeWeather);

  // Custom local spot adder state
  const [isAddingCustomSpot, setIsAddingCustomSpot] = useState<boolean>(false);
  const [newSpotName, setNewSpotName] = useState<string>('');
  const [newSpotTitle, setNewSpotTitle] = useState<string>('');
  const [newSpotTime, setNewSpotTime] = useState<ScheduleSlot['slotTime']>('10:00');
  const [newSpotTech, setNewSpotTech] = useState<TechniqueId>('bokeh_portrait');

  useEffect(() => {
    setExpandedRecipeId(selectedDestination.spotRecipes[0]?.id || null);
  }, [selectedDestination.id, selectedDestination.spotRecipes]);

  // Cities visible in Tier 2 based on Tier 1 Country Category
  const citiesInCategory =
    countryCategoryFilter === 'all'
      ? DESTINATIONS
      : DESTINATIONS.filter((d) => d.countryGroup === countryCategoryFilter);

  const handleSelectCountryCategory = (category: 'all' | CountryGroup) => {
    setCountryCategoryFilter(category);
    if (category !== 'all' && selectedDestination.countryGroup !== category) {
      const candidates = DESTINATIONS.filter((d) => d.countryGroup === category);
      // Prefer Seoul when clicking 대한민국
      const preferred =
        candidates.find((d) => d.id === 'seoul-oneday') || candidates[0];
      if (preferred) {
        onSelectDestination(preferred);
      }
    }
  };

  const recipes = [...selectedDestination.spotRecipes, ...customSpots];
  const filteredRecipes =
    techniqueFilter === 'all'
      ? recipes
      : recipes.filter((r) => r.techniqueId === techniqueFilter);

  const scheduledRecipeIds = new Set(
    scheduleSlots.map((s) => s.assignedRecipeId).filter(Boolean) as string[]
  );

  const filledCount = scheduledRecipeIds.size;
  const totalMinutes = scheduleSlots.reduce((acc, slot) => {
    if (!slot.assignedRecipeId) return acc;
    const found = recipes.find((r) => r.id === slot.assignedRecipeId);
    return acc + (found ? found.durationMinutes : 0);
  }, 0);

  const handleCreateCustomSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpotName.trim()) return;
    onAddCustomSpot(
      selectedDestination.id,
      newSpotName.trim(),
      newSpotTitle.trim() || `${newSpotName.trim()} 감성 스냅 촬영`,
      newSpotTime,
      newSpotTech
    );
    setNewSpotName('');
    setNewSpotTitle('');
    setIsAddingCustomSpot(false);
  };

  const handleDragStartFromCard = (e: React.DragEvent, recipeId: string) => {
    setDraggedRecipeId(recipeId);
    setDraggedFromSlot(null);
    e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'card', recipeId }));
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  const handleDragStartFromSlot = (
    e: React.DragEvent,
    slotTime: ScheduleSlot['slotTime'],
    recipeId: string
  ) => {
    setDraggedRecipeId(recipeId);
    setDraggedFromSlot(slotTime);
    e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'slot', slotTime, recipeId }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOverSlot = (e: React.DragEvent, slotTime: ScheduleSlot['slotTime']) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = draggedFromSlot ? 'move' : 'copy';
    if (dragOverSlot !== slotTime) {
      setDragOverSlot(slotTime);
    }
  };

  const handleDropOnSlot = (e: React.DragEvent, targetSlotTime: ScheduleSlot['slotTime']) => {
    e.preventDefault();
    setDragOverSlot(null);

    try {
      const raw = e.dataTransfer.getData('text/plain');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.type === 'slot' && parsed.slotTime) {
          onSwapOrMoveSlots(parsed.slotTime, targetSlotTime);
        } else if (parsed.type === 'card' && parsed.recipeId) {
          onAssignRecipeToSlot(targetSlotTime, parsed.recipeId);
        }
      } else if (draggedFromSlot) {
        onSwapOrMoveSlots(draggedFromSlot, targetSlotTime);
      } else if (draggedRecipeId) {
        onAssignRecipeToSlot(targetSlotTime, draggedRecipeId);
      }
    } catch {
      if (draggedRecipeId) {
        onAssignRecipeToSlot(targetSlotTime, draggedRecipeId);
      }
    }

    setDraggedRecipeId(null);
    setDraggedFromSlot(null);
  };

  const handleDragEnd = () => {
    setDraggedRecipeId(null);
    setDraggedFromSlot(null);
    setDragOverSlot(null);
  };

  return (
    <div className="space-y-8">
      {/* Top Breadcrumb & 2-Tier Country / Local Region Picker */}
      <div className="bg-white rounded-[22px] border border-[#D2D2D7]/60 p-6 sm:p-8 apple-card-shadow space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D2D2D7]/40">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToCuration}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-[#1D1D1F] bg-[#F5F5F7] hover:bg-[#EAEAEA] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>소개로 돌아가기</span>
            </button>
            <span className="text-xs font-mono-exif text-[#86868B] hidden sm:inline">
              STEP 02 · 지역별 하루 출사 동선 &amp; 타임테이블
            </span>
          </div>

          <span className="text-xs font-mono-exif text-[#0066CC] font-medium">
            {selectedDestination.countryGroup} · {selectedDestination.shortName} ({recipes.length}개 스팟)
          </span>
        </div>

        {/* 2-Tier Country & City Category Selector */}
        <div className="space-y-3 bg-[#F5F5F7] rounded-[18px] p-4 sm:p-5 border border-[#D2D2D7]/40">
          {/* Tier 1: Country / Region Category */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F] shrink-0 min-w-[120px]">
              <Globe className="w-3.5 h-3.5 text-[#0066CC]" />
              <span>나라 · 권역 선택</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {COUNTRY_CATEGORIES.map((cat) => {
                const count =
                  cat.id === 'all'
                    ? DESTINATIONS.length
                    : DESTINATIONS.filter((d) => d.countryGroup === cat.id).length;
                const isActive = countryCategoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCountryCategory(cat.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#1D1D1F] text-white shadow-xs font-semibold'
                        : 'bg-white text-[#86868B] hover:text-[#1D1D1F] border border-[#D2D2D7]/50'
                    }`}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tier 2: Specific City / One-Day Area */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2.5 border-t border-[#D2D2D7]/50">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F] shrink-0 min-w-[120px]">
              <MapPin className="w-3.5 h-3.5 text-[#0066CC]" />
              <span>출사 도시 선택</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {citiesInCategory.map((dest) => {
                const isSelected = selectedDestination.id === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => onSelectDestination(dest)}
                    className={`px-4 py-1.5 text-xs rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#0066CC] text-white font-semibold shadow-xs'
                        : 'bg-white text-[#1D1D1F] hover:bg-[#EAEAEA] border border-[#D2D2D7]/60'
                    }`}
                  >
                    <span>{dest.shortName}</span>
                    <span
                      className={`text-[11px] font-mono-exif ${
                        isSelected ? 'text-white/85' : 'text-[#86868B]'
                      }`}
                    >
                      {dest.spotRecipes.length}스팟
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Destination Hero Summary + Chosen Camera Synergy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <div className="lg:col-span-5 relative rounded-[18px] overflow-hidden min-h-[240px] bg-[#161617]">
            <ResilientImage
              src={selectedDestination.heroImage}
              alt={selectedDestination.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6 text-white">
              <p className="text-xs text-white/80 mb-1">{selectedDestination.region}</p>
              <h2 className="text-2xl font-bold tracking-tight text-balance">
                {selectedDestination.name}
              </h2>
              <p className="text-xs text-white/85 mt-2 leading-relaxed">
                {selectedDestination.bestSeasonAndLight}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#86868B] mb-2">
                <span>매칭된 내 카메라: {selectedCamera.brand} {selectedCamera.name}</span>
                <span aria-hidden="true">·</span>
                <span>기본 세팅: {selectedCamera.starterPreset.mode} / {selectedCamera.starterPreset.aperture}</span>
              </div>
              <h3 className="text-lg lg:text-xl font-bold text-[#1D1D1F] tracking-tight">
                {selectedDestination.tagline}
              </h3>
              <p className="text-sm text-[#42403D] leading-relaxed mt-2">
                {selectedDestination.synergyExplanation}
              </p>
            </div>

            {/* Live Weather & Camera Setting Adjustment + Gear Bar */}
            <div className="p-4 rounded-[16px] bg-[#F5F5F7] border border-[#D2D2D7]/50 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs pb-2.5 border-b border-[#D2D2D7]/50">
                <div className="flex flex-wrap items-center gap-2 text-[#1D1D1F]">
                  <span className="font-semibold">현지 기상 연동 세팅:</span>
                  <span className="font-mono-exif font-bold text-[#0066CC]">
                    {activeWeather.conditionLabel} · {activeWeather.temperatureC}°C
                  </span>
                  <span aria-hidden="true" className="text-[#D2D2D7]">·</span>
                  <span className="font-mono-exif text-[#86868B]">
                    운량 {activeWeather.cloudCoverPct}% / 풍속 {activeWeather.windSpeedKmh}km/h
                  </span>
                </div>

                {/* Quick Weather Condition Simulator Switcher */}
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'live', label: '실시간' },
                      { id: 'clear', label: '맑음' },
                      { id: 'overcast', label: '흐림' },
                      { id: 'rain', label: '비' },
                      { id: 'snow_fog', label: '안개/눈' },
                    ] as const
                  ).map((mode) => {
                    const isActive = weatherOverrideMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => {
                          onChangeWeatherOverride(mode.id);
                          setDismissedAdvisoryKey(null);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          isActive
                            ? mode.id === 'rain'
                              ? 'bg-[#0066CC] text-white font-semibold'
                              : 'bg-[#1D1D1F] text-white font-semibold'
                            : 'bg-white text-[#86868B] hover:text-[#1D1D1F] border border-[#D2D2D7]/60'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[#86868B] block">기상 맞춤 노출보정</span>
                  <span className="font-mono-exif font-semibold text-[#1D1D1F]">
                    {activeWeather.cameraAdjustment.evShift}
                  </span>
                </div>
                <div>
                  <span className="text-[#86868B] block">권장 감도 &amp; 셔터</span>
                  <span className="font-mono-exif font-semibold text-[#1D1D1F]">
                    {activeWeather.cameraAdjustment.isoRecommendation} ·{' '}
                    {activeWeather.cameraAdjustment.shutterRecommendation}
                  </span>
                </div>
                <div>
                  <span className="text-[#86868B] block">권장 화이트밸런스</span>
                  <span className="font-mono-exif font-semibold text-[#1D1D1F]">
                    {activeWeather.cameraAdjustment.whiteBalanceKelvin}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#D2D2D7]/50 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#86868B]">
                <span className="font-semibold text-[#1D1D1F]">필수 준비물:</span>
                {selectedDestination.gearChecklist.map((item, idx) => (
                  <React.Fragment key={item}>
                    <span>{item}</span>
                    {idx < selectedDestination.gearChecklist.length - 1 && (
                      <span aria-hidden="true" className="text-[#D2D2D7]">·</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Weather Advisory Alert Banner (비 · 안개/눈 · 흐림 · 강풍 감지 시 자동 표시) */}
      {weatherAdvisory &&
        (dismissedAdvisoryKey === weatherAdvisory.conditionKey ? (
          <div className="flex items-center justify-between gap-3 px-5 py-3 rounded-[16px] bg-white border border-[#D2D2D7]/70 text-xs">
            <div className="flex items-center gap-2 text-[#42403D]">
              <Umbrella className="w-4 h-4 text-[#0066CC] shrink-0" />
              <span className="font-medium">{weatherAdvisory.badgeLabel}</span>
              <span className="text-[#86868B] hidden sm:inline">
                · 실내 대체 스팟과 보완 촬영 가이드를 다시 열어볼 수 있습니다.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDismissedAdvisoryKey(null)}
              className="px-3 py-1 rounded-full bg-[#F5F5F7] hover:bg-[#EAEAEA] text-[#0066CC] font-semibold cursor-pointer whitespace-nowrap"
            >
              날씨 알림 다시 보기
            </button>
          </div>
        ) : (
          (() => {
            const isRain = activeWeather.conditionType === 'rain';
            const isSnowFog = activeWeather.conditionType === 'snow_fog';
            const isOvercast = activeWeather.conditionType === 'overcast';

            const containerTheme = isRain
              ? 'bg-[#F0F7FF] border-[#0066CC]/30'
              : isSnowFog
              ? 'bg-[#F3F6FA] border-[#64748B]/30'
              : 'bg-[#FFFBEB] border-amber-300/80';

            const badgeTheme = isRain
              ? 'bg-[#0066CC] text-white'
              : isSnowFog
              ? 'bg-[#334155] text-white'
              : 'bg-amber-600 text-white';

            const accentText = isRain
              ? 'text-[#0066CC]'
              : isSnowFog
              ? 'text-[#334155]'
              : 'text-amber-700';

            const WeatherIcon = isRain
              ? CloudRain
              : isSnowFog
              ? CloudFog
              : isOvercast
              ? Cloud
              : Wind;

            return (
              <section
                aria-label="기상 대응 촬영 알림 배너"
                className={`rounded-[22px] border p-5 sm:p-6 apple-card-shadow transition-all ${containerTheme}`}
              >
                {/* Header Row */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/10">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ${badgeTheme}`}
                      >
                        <WeatherIcon className="w-3.5 h-3.5" />
                        <span>{weatherAdvisory.badgeLabel}</span>
                      </span>
                      <span className="font-mono-exif text-[11px] font-semibold text-[#1D1D1F] bg-white/85 px-2.5 py-1 rounded-full border border-black/10">
                        권장 세팅: {weatherAdvisory.recommendedSettingsSummary}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#1D1D1F] tracking-tight">
                      {weatherAdvisory.headline}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#42403D] leading-relaxed">
                      {weatherAdvisory.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDismissedAdvisoryKey(weatherAdvisory.conditionKey)}
                    aria-label="날씨 알림 배너 닫기"
                    className="p-1.5 rounded-full bg-white/80 hover:bg-white text-[#86868B] hover:text-[#1D1D1F] border border-black/10 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Content Grid: Compensating Techniques (Left) + Indoor Backup Spots (Right) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4">
                  {/* Left: 3 Compensating Shooting Techniques */}
                  <div className="lg:col-span-7 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D1D1F]">
                      <Sun className={`w-3.5 h-3.5 ${accentText}`} />
                      <span>기상 악화 · 변화 대응 보완 촬영법</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {weatherAdvisory.compensatingTechniques.map((tip, idx) => (
                        <div
                          key={tip.title}
                          className="p-3.5 rounded-[14px] bg-white/95 border border-black/8 space-y-1.5"
                        >
                          <span className={`font-mono-exif text-[10px] font-bold ${accentText}`}>
                            TIP 0{idx + 1}
                          </span>
                          <h4 className="text-xs font-bold text-[#1D1D1F] leading-snug">
                            {tip.title}
                          </h4>
                          <p className="text-[11px] text-[#42403D] leading-relaxed">
                            {tip.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: 2 Curated Indoor / Covered Backup Spots with 1-Click Scheduling */}
                  <div className="lg:col-span-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D1D1F]">
                        <Building2 className={`w-3.5 h-3.5 ${accentText}`} />
                        <span>{selectedDestination.shortName} 추천 실내 · 회랑 대피 스팟</span>
                      </div>
                      <span className="text-[11px] text-[#86868B]">원클릭 일정 추가</span>
                    </div>

                    <div className="space-y-2.5">
                      {weatherAdvisory.indoorBackupSpots.map((spot) => {
                        const alreadyAdded = customSpots.some(
                          (c) => c.spotName === spot.spotName
                        );
                        const techLabel =
                          TECHNIQUE_OPTIONS.find((t) => t.id === spot.techniqueId)?.title ||
                          spot.techniqueId;

                        return (
                          <div
                            key={spot.spotName}
                            className="p-3.5 rounded-[14px] bg-white/95 border border-black/10 flex flex-col justify-between gap-2.5"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#1D1D1F]">
                                  {spot.spotName}
                                </span>
                                <span className="font-mono-exif text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[#1D1D1F] shrink-0">
                                  추천 {spot.recommendedTimeSlot} · {techLabel}
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold text-[#0066CC]">
                                {spot.title}
                              </p>
                              <p className="text-[11px] text-[#42403D] leading-relaxed">
                                {spot.reason}
                              </p>
                            </div>

                            <div className="flex justify-end">
                              <button
                                type="button"
                                disabled={alreadyAdded}
                                onClick={() =>
                                  onAddCustomSpot(
                                    selectedDestination.id,
                                    spot.spotName,
                                    spot.title,
                                    spot.recommendedTimeSlot,
                                    spot.techniqueId,
                                    {
                                      autoAssignToSlot: true,
                                      customMood: spot.reason,
                                    }
                                  )
                                }
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                                  alreadyAdded
                                    ? 'bg-[#E8F5E9] text-[#1B5E20] cursor-default'
                                    : 'bg-[#1D1D1F] hover:bg-[#0066CC] text-white'
                                }`}
                              >
                                {alreadyAdded ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{spot.recommendedTimeSlot} 슬롯에 추가됨</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>{spot.recommendedTimeSlot} 일정에 추가 &amp; 배치</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          })()
        ))}

      {/* Main Split Workspace: Left (Spot Shooting Recipes) + Right (Drag-and-Drop Timetable) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN (7 cols): Spot-by-Spot Concrete How-to-Shoot Cards */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white border border-[#D2D2D7]/60 rounded-[20px] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#1D1D1F]">
                  {selectedDestination.shortName} 지역 촬영 스팟 ({filteredRecipes.length}곳)
                </h3>
                <p className="text-xs text-[#86868B] mt-0.5">
                  카드를 우측 스케줄표 시간대로 드래그하거나 버튼을 눌러 하루 일정을 채우세요.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddingCustomSpot((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0066CC] bg-[#F5F5F7] hover:bg-[#EAEAEA] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAddingCustomSpot ? '닫기' : '나만의 장소 직접 추가'}</span>
              </button>
            </div>

            {/* Collapsible Custom Local Spot Builder */}
            {isAddingCustomSpot && (
              <form
                onSubmit={handleCreateCustomSpot}
                className="p-4 rounded-[16px] bg-[#F5F5F7] border border-[#D2D2D7]/60 space-y-3"
              >
                <p className="text-xs font-semibold text-[#1D1D1F]">
                  {selectedDestination.shortName}에 방문하고 싶은 장소를 직접 추가하세요
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={newSpotName}
                    onChange={(e) => setNewSpotName(e.target.value)}
                    placeholder="장소 이름 (예: 서울 가로수길, 청계천)"
                    className="px-3 py-2 text-xs rounded-xl bg-white border border-[#D2D2D7] text-[#1D1D1F] focus:outline-none focus:border-[#0066CC]"
                  />
                  <input
                    type="text"
                    value={newSpotTitle}
                    onChange={(e) => setNewSpotTitle(e.target.value)}
                    placeholder="촬영 컨셉 메모 (예: 카페 야외 테라스 스냅)"
                    className="px-3 py-2 text-xs rounded-xl bg-white border border-[#D2D2D7] text-[#1D1D1F] focus:outline-none focus:border-[#0066CC]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={newSpotTime}
                      onChange={(e) => setNewSpotTime(e.target.value as ScheduleSlot['slotTime'])}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D2D2D7] text-[#1D1D1F]"
                    >
                      <option value="07:00">오전 시간대 (07:00~09:00)</option>
                      <option value="10:00">낮 오전 시간대 (10:00~12:30)</option>
                      <option value="13:30">오후 시간대 (13:30~15:30)</option>
                      <option value="16:30">노을 골든아워 (16:30~18:00)</option>
                      <option value="18:30">블루아워 (18:30~19:30)</option>
                      <option value="20:30">야경 스냅 (20:00~21:30)</option>
                    </select>
                    <select
                      value={newSpotTech}
                      onChange={(e) => setNewSpotTech(e.target.value as TechniqueId)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D2D2D7] text-[#1D1D1F]"
                    >
                      {TECHNIQUE_OPTIONS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold bg-[#0066CC] hover:bg-[#0077ED] text-white rounded-full transition-colors cursor-pointer"
                  >
                    스팟 목록에 추가
                  </button>
                </div>
              </form>
            )}

            {/* Interactive Technique Filter Buttons */}
            <div className="flex items-center gap-1 bg-[#F5F5F7] p-1 rounded-full overflow-x-auto">
              <button
                type="button"
                onClick={() => setTechniqueFilter('all')}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  techniqueFilter === 'all'
                    ? 'bg-white text-[#1D1D1F] shadow-xs font-semibold'
                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                }`}
              >
                전체 ({recipes.length})
              </button>
              {TECHNIQUE_OPTIONS.slice(0, 4).map((tech) => (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => setTechniqueFilter(tech.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    techniqueFilter === tech.id
                      ? 'bg-white text-[#1D1D1F] shadow-xs font-semibold'
                      : 'text-[#86868B] hover:text-[#1D1D1F]'
                  }`}
                >
                  {tech.title.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Recipe Cards List */}
          <div className="space-y-4">
            {filteredRecipes.map((recipe, index) => {
              const isScheduled = scheduledRecipeIds.has(recipe.id);
              const isExpanded = expandedRecipeId === recipe.id;
              const isPreferredTech = recipe.techniqueId === selectedTechnique;

              return (
                <div
                  key={recipe.id}
                  draggable
                  onDragStart={(e) => handleDragStartFromCard(e, recipe.id)}
                  onDragEnd={handleDragEnd}
                  className={`bg-white rounded-[20px] border transition-all cursor-grab active:cursor-grabbing ${
                    draggedRecipeId === recipe.id
                      ? 'opacity-50 border-[#0066CC] scale-[0.99]'
                      : isScheduled
                      ? 'border-[#0066CC] ring-1 ring-[#0066CC]/30'
                      : 'border-[#D2D2D7]/60 hover:border-[#86868B]'
                  }`}
                >
                  {/* Card Header */}
                  <div className="p-5 lg:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div
                          className="mt-1 p-1.5 rounded-lg bg-[#F5F5F7] text-[#86868B] shrink-0"
                          title="드래그하여 스케줄표에 놓기"
                        >
                          <GripVertical className="w-4 h-4" />
                        </div>

                        <div>
                          {/* Clean unboxed metadata line */}
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#86868B] mb-1">
                            <span className="font-mono-exif font-semibold text-[#0066CC]">
                              {recipe.timeWindowLabel.split('·')[0].trim()}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#1D1D1F]">{recipe.spotName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-exif">{recipe.durationMinutes}분 소요</span>
                            {isPreferredTech && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[#0066CC]">선호 기법 일치</span>
                              </>
                            )}
                          </div>

                          <h4 className="text-base lg:text-lg font-bold text-[#1D1D1F] tracking-tight">
                            {String(index + 1).padStart(2, '0')}. {recipe.title}
                          </h4>
                        </div>
                      </div>

                      {/* Quick Add / Status Button */}
                      <div className="flex items-center gap-2 shrink-0">
                        {isScheduled ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0066CC]/10 text-xs font-semibold text-[#0066CC] whitespace-nowrap">
                            <Check className="w-3.5 h-3.5" />
                            <span>배치됨</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onAssignRecipeToSlot(recipe.recommendedTimeSlot, recipe.id)
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#1D1D1F] text-white rounded-full hover:bg-[#0066CC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>스케줄 담기</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Visual Technique Result Mood Strip */}
                    <div className="mt-4 p-3 rounded-[14px] bg-[#F5F5F7] border border-[#D2D2D7]/40 flex flex-col sm:flex-row items-start sm:items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => setActivePracticeRecipe(recipe)}
                        className="relative w-full sm:w-36 aspect-4/3 rounded-xl overflow-hidden shrink-0 bg-[#161617] group cursor-pointer"
                        title="클릭하여 장소 뷰파인더 구도 크게 보기"
                      >
                        <ResilientImage
                          src={recipe.spotImage || selectedDestination.heroImage}
                          alt={recipe.spotName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute bottom-0 inset-x-0 px-1.5 py-0.5 bg-black/75 text-[10px] font-mono-exif text-white text-center truncate">
                          {recipe.spotName.split('·')[0].trim()}
                        </div>
                      </button>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#0066CC]">
                            이런 감성으로 찍힙니다
                          </span>
                          <span aria-hidden="true" className="text-[#D2D2D7]">·</span>
                          <span className="font-mono-exif text-[#86868B]">
                            {recipe.exif.mode} · {recipe.exif.aperture} · {recipe.exif.shutter} · {recipe.exif.iso} · {recipe.exif.ev}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#1D1D1F] leading-relaxed">
                          “{recipe.sampleVisualMood}”
                        </p>
                      </div>
                    </div>

                    {/* Concrete 3-Step Shooting Instructions */}
                    <div className="mt-4 space-y-2 text-xs lg:text-sm text-[#42403D]">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3">
                        <span className="sm:col-span-3 font-semibold text-[#1D1D1F]">
                          1. 서는 위치·앵글
                        </span>
                        <p className="sm:col-span-9 leading-relaxed">
                          {recipe.howToShoot.stanceAndAngle}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3">
                        <span className="sm:col-span-3 font-semibold text-[#1D1D1F]">
                          2. 초점·노출 고정
                        </span>
                        <p className="sm:col-span-9 leading-relaxed">
                          {recipe.howToShoot.focusAndMetering}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3">
                        <span className="sm:col-span-3 font-semibold text-[#1D1D1F]">
                          3. 셔터 타이밍
                        </span>
                        <p className="sm:col-span-9 leading-relaxed">
                          {recipe.howToShoot.shutterTiming}
                        </p>
                      </div>
                    </div>

                    {/* Expandable Composition & Mistake Prevention Footer */}
                    <div className="mt-4 pt-3 border-t border-[#D2D2D7]/40 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-[#86868B]">
                        <span className="font-semibold text-[#1D1D1F]">구도 공식:</span>{' '}
                        {recipe.compositionType}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedRecipeId(isExpanded ? null : recipe.id)
                          }
                          className="text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isExpanded ? '접기' : '실패 방지 팁 & 시간대 직접 선택'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivePracticeRecipe(recipe)}
                          className="px-3 py-1 text-xs font-medium rounded-full border border-[#D2D2D7] hover:border-[#1D1D1F] text-[#1D1D1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          뷰파인더 구도
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 p-4 rounded-[14px] bg-[#F5F5F7] border border-[#D2D2D7]/40 space-y-3">
                        <p className="text-xs text-[#42403D] leading-relaxed">
                          <strong className="text-[#0066CC]">실패 방지 체크포인트:</strong>{' '}
                          {recipe.mistakePrevention}
                        </p>

                        {/* Manual Slot Assignment Buttons */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#D2D2D7]/40">
                          <span className="text-xs font-medium text-[#86868B]">
                            원하는 시간대 슬롯에 바로 배치:
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {scheduleSlots.map((slot) => {
                              const displayTime = slot.customTime || slot.slotTime;
                              return (
                                <button
                                  key={slot.slotTime}
                                  type="button"
                                  onClick={() => onAssignRecipeToSlot(slot.slotTime, recipe.id)}
                                  className={`px-2.5 py-1 text-xs font-mono-exif font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                                    slot.assignedRecipeId === recipe.id
                                      ? 'bg-[#0066CC] text-white border-[#0066CC]'
                                      : 'bg-white text-[#1D1D1F] border-[#D2D2D7] hover:border-[#0066CC]'
                                  }`}
                                >
                                  {displayTime}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN (5 cols): Sticky Drag-and-Drop Shooting Schedule Board */}
        <div className="lg:col-span-5 lg:sticky lg:top-16 space-y-4">
          <div className="bg-white border border-[#D2D2D7]/60 rounded-[22px] p-6 apple-card-shadow">
            {/* Timetable Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#D2D2D7]/40">
              <div>
                <p className="text-[11px] font-mono-exif font-semibold text-[#0066CC] uppercase">
                  {selectedDestination.shortName} DAY-TRIP SCHEDULE
                </p>
                <h3 className="text-xl font-bold text-[#1D1D1F] tracking-tight mt-0.5">
                  나만의 출사 스케줄표
                </h3>
                <div className="flex items-center gap-2 text-xs text-[#86868B] mt-1 font-mono-exif">
                  <span>배치된 스팟 {filledCount}/6</span>
                  <span>·</span>
                  <span>총 촬영 시간 약 {totalMinutes}분</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onAutoFillRecommended}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-[#F5F5F7] hover:bg-[#EAEAEA] text-[#1D1D1F] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="해당 지역의 대표 스팟을 시간대별로 자동 배치합니다"
                >
                  추천 동선 채우기
                </button>
                <button
                  type="button"
                  onClick={onClearSchedule}
                  className="p-1.5 text-[#86868B] hover:text-[#1D1D1F] rounded-full border border-[#D2D2D7]/60 transition-colors cursor-pointer"
                  title="스케줄 초기화"
                  aria-label="스케줄 초기화"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drag & Time Edit Instruction Hint */}
            <div className="my-4 px-3.5 py-2.5 rounded-[12px] bg-[#F5F5F7] border border-dashed border-[#D2D2D7] text-xs text-[#86868B] flex items-center justify-between gap-2">
              <span>스팟 카드를 끌어다 놓고, 각 슬롯의 출발 시각(예: 09:00, 12:30)을 자유롭게 조정하세요.</span>
              <MoveVertical className="w-4 h-4 text-[#86868B] shrink-0" />
            </div>

            {/* Time Slots Drop Zones */}
            <div className="space-y-3">
              {scheduleSlots.map((slot) => {
                const assignedRecipe = recipes.find((r) => r.id === slot.assignedRecipeId);
                const isDragOver = dragOverSlot === slot.slotTime;
                const displayTime = slot.customTime || slot.slotTime;

                return (
                  <div
                    key={slot.slotTime}
                    onDragOver={(e) => handleDragOverSlot(e, slot.slotTime)}
                    onDragLeave={() => setDragOverSlot(null)}
                    onDrop={(e) => handleDropOnSlot(e, slot.slotTime)}
                    className={`rounded-[16px] border transition-all p-4 ${
                      isDragOver
                        ? 'border-2 border-[#0066CC] bg-[#0066CC]/5'
                        : assignedRecipe
                        ? 'border-[#D2D2D7] bg-white shadow-2xs'
                        : 'border-dashed border-[#D2D2D7] bg-[#F5F5F7]/70 hover:border-[#86868B]'
                    }`}
                  >
                    {/* Editable Slot Time & Light Condition Header */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 text-xs min-w-0">
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F5F7] border border-[#D2D2D7]/70 shrink-0">
                          <Clock className="w-3 h-3 text-[#0066CC]" />
                          <select
                            aria-label={`${slot.slotTime} 슬롯 시각 변경`}
                            value={displayTime}
                            onChange={(e) => onUpdateSlotTime(slot.slotTime, e.target.value)}
                            className="bg-transparent font-mono-exif font-bold text-[#1D1D1F] text-xs focus:outline-none cursor-pointer"
                          >
                            {!TIME_PRESETS.includes(displayTime) && (
                              <option value={displayTime}>{displayTime}</option>
                            )}
                            {TIME_PRESETS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                        <span className="text-[#D2D2D7]">·</span>
                        <span className="text-[#86868B] truncate">{slot.lightCondition}</span>
                      </div>

                      {assignedRecipe && (
                        <button
                          type="button"
                          onClick={() => onRemoveFromSlot(slot.slotTime)}
                          className="text-[#86868B] hover:text-[#0066CC] transition-colors p-1 cursor-pointer"
                          title="이 슬롯에서 제거"
                          aria-label="이 슬롯에서 제거"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Assigned Recipe Content or Empty Drop Prompt */}
                    {assignedRecipe ? (
                      <div
                        draggable
                        onDragStart={(e) =>
                          handleDragStartFromSlot(e, slot.slotTime, assignedRecipe.id)
                        }
                        onDragEnd={handleDragEnd}
                        className="cursor-grab active:cursor-grabbing space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-16 h-12 rounded-xl overflow-hidden shrink-0 bg-[#161617] border border-[#D2D2D7]/50">
                              <ResilientImage
                                src={assignedRecipe.spotImage || selectedDestination.heroImage}
                                alt={assignedRecipe.spotName}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0066CC] truncate">
                                {assignedRecipe.spotName}
                              </p>
                              <h4 className="text-sm font-bold text-[#1D1D1F] leading-snug line-clamp-2">
                                {assignedRecipe.title}
                              </h4>
                            </div>
                          </div>
                          <GripVertical className="w-4 h-4 text-[#86868B] shrink-0 mt-0.5" />
                        </div>

                        {/* Compact EXIF Reminder */}
                        <div className="text-[11px] font-mono-exif text-[#1D1D1F] bg-[#F5F5F7] px-2.5 py-1.5 rounded-lg border border-[#D2D2D7]/40">
                          {assignedRecipe.exif.aperture} · {assignedRecipe.exif.shutter} ·{' '}
                          {assignedRecipe.exif.iso} · {assignedRecipe.exif.ev}
                        </div>

                        {/* Key Action Reminder */}
                        <p className="text-xs text-[#86868B] line-clamp-2">
                          팁: {assignedRecipe.howToShoot.stanceAndAngle}
                        </p>

                        {/* Personal Memo Input */}
                        <input
                          type="text"
                          value={slot.customNote}
                          onChange={(e) => onUpdateSlotNote(slot.slotTime, e.target.value)}
                          placeholder="개인 메모 (예: 점심 식사 후 이동, 삼각대 지참)"
                          className="w-full text-xs px-3 py-1.5 rounded-lg bg-[#F5F5F7] border border-[#D2D2D7]/60 text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#0066CC]"
                        />
                      </div>
                    ) : (
                      <div className="py-3 text-center">
                        <p className="text-xs text-[#86868B]">
                          {displayTime} 시간대에 촬영할 장소를 여기에 드롭하세요
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Primary CTA: Export / View Full Field Cheat-Sheet */}
            <div className="mt-6 pt-4 border-t border-[#D2D2D7]/40">
              <button
                type="button"
                onClick={onOpenExportModal}
                className="w-full py-3 px-4 bg-[#0066CC] hover:bg-[#0077ED] text-white text-sm font-semibold rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <FileText className="w-4 h-4" />
                <span>완성된 출사 스케줄표 &amp; 카메라 세팅 치트시트 보기</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Viewfinder Composition Guide Modal */}
      {activePracticeRecipe && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActivePracticeRecipe(null)}
        >
          <div
            className="bg-white rounded-[22px] max-w-2xl w-full p-6 lg:p-8 space-y-5 border border-[#D2D2D7]/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#D2D2D7]/50 pb-4">
              <div>
                <p className="text-xs text-[#0066CC] font-mono-exif font-semibold">
                  VIEWFINDER COMPOSITION &amp; EXIF GUIDE
                </p>
                <h3 className="text-xl font-bold text-[#1D1D1F] mt-0.5">
                  {activePracticeRecipe.spotName} — {activePracticeRecipe.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePracticeRecipe(null)}
                className="px-3 py-1 text-xs font-medium rounded-full bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#EAEAEA] cursor-pointer"
              >
                닫기 ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative rounded-2xl overflow-hidden aspect-4/3 bg-[#161617]">
                <ResilientImage
                  src={
                    (
                      TECHNIQUE_OPTIONS.find(
                        (t) => t.id === activePracticeRecipe.techniqueId
                      ) || TECHNIQUE_OPTIONS[0]
                    ).sampleImage
                  }
                  alt={activePracticeRecipe.techniqueLabel}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-0 inset-x-0 p-2.5 bg-gradient-to-b from-black/80 to-transparent text-white text-[11px] font-mono-exif">
                  <span className="text-[#FBBF24] font-semibold">TARGET VIBE</span> ·{' '}
                  {activePracticeRecipe.techniqueLabel}
                </div>
                <div className="absolute bottom-0 inset-x-0 p-2.5 bg-black/80 text-white text-xs">
                  “{activePracticeRecipe.sampleVisualMood}”
                </div>
              </div>

              <div className="relative rounded-2xl overflow-hidden aspect-4/3 bg-[#161617]">
                <ResilientImage
                  src={activePracticeRecipe.spotImage || selectedDestination.heroImage}
                  alt={activePracticeRecipe.spotName}
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  <div className="border-r border-b border-white/30" />
                  <div className="border-r border-b border-white/30" />
                  <div className="border-b border-white/30" />
                  <div className="border-r border-b border-white/30" />
                  <div className="border-r border-b border-white/30 flex items-center justify-center p-1">
                    <div className="px-2 py-1 rounded bg-black/75 text-white text-[11px] font-mono-exif border border-[#34D399] text-center">
                      {activePracticeRecipe.compositionType}
                    </div>
                  </div>
                  <div className="border-b border-white/30" />
                  <div className="border-r border-white/30" />
                  <div className="border-r border-white/30" />
                  <div />
                </div>
                <div className="absolute bottom-0 inset-x-0 p-2.5 bg-black/80 text-white font-mono-exif text-[11px] flex items-center justify-between">
                  <span>
                    {activePracticeRecipe.exif.mode} · {activePracticeRecipe.exif.aperture} ·{' '}
                    {activePracticeRecipe.exif.shutter} · {activePracticeRecipe.exif.ev}
                  </span>
                  <span className="text-[#FBBF24]">{activePracticeRecipe.exif.filmOrWb}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm text-[#42403D]">
              <p>
                <strong className="text-[#1D1D1F]">1. 앵글 &amp; 자세:</strong>{' '}
                {activePracticeRecipe.howToShoot.stanceAndAngle}
              </p>
              <p>
                <strong className="text-[#1D1D1F]">2. 초점 &amp; 노출:</strong>{' '}
                {activePracticeRecipe.howToShoot.focusAndMetering}
              </p>
              <p>
                <strong className="text-[#1D1D1F]">3. 셔터 찬스:</strong>{' '}
                {activePracticeRecipe.howToShoot.shutterTiming}
              </p>
              <p className="text-xs text-[#0066CC] pt-1">
                주의사항: {activePracticeRecipe.mistakePrevention}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#D2D2D7]/50">
              <button
                type="button"
                onClick={() => {
                  onAssignRecipeToSlot(
                    activePracticeRecipe.recommendedTimeSlot,
                    activePracticeRecipe.id
                  );
                  setActivePracticeRecipe(null);
                }}
                className="px-5 py-2 text-xs font-semibold bg-[#0066CC] hover:bg-[#0077ED] text-white rounded-full cursor-pointer"
              >
                권장 시간대({activePracticeRecipe.recommendedTimeSlot}) 스케줄에 담기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
