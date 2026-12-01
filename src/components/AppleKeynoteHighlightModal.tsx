import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Check,
  Sparkles,
  Camera,
  Compass,
  Sliders,
  CloudSun,
  Maximize2,
  Calendar,
  Share2,
} from 'lucide-react';
import {
  CameraModel,
  DestinationGuide,
  TechniqueOption,
  CameraStyleId,
  TechniqueId,
  DestinationMoodId,
} from '../data/photographyData';
import { ResilientImage } from './ResilientImage';
import { DestinationWeatherInfo } from '../services/weatherService';

interface AppleKeynoteHighlightModalProps {
  isOpen: boolean;
  onClose: () => void;
  persona: {
    code: string;
    title: string;
    englishSubtitle: string;
    description: string;
    strengthTip: string;
    recommendedStyle: CameraStyleId;
    recommendedTechnique: TechniqueId;
    recommendedMood: DestinationMoodId;
  };
  bestCamera: CameraModel;
  topDestination: DestinationGuide;
  technique: TechniqueOption;
  destinationWeather?: DestinationWeatherInfo;
  onApplyAndClose: () => void;
  onGoToPlanner: (dest: DestinationGuide) => void;
}

export const AppleKeynoteHighlightModal: React.FC<
  AppleKeynoteHighlightModalProps
> = ({
  isOpen,
  onClose,
  persona,
  bestCamera,
  topDestination,
  technique,
  destinationWeather,
  onApplyAndClose,
  onGoToPlanner,
}) => {
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [copiedKeynoteToast, setCopiedKeynoteToast] = useState(false);

  // Keyboard navigation: Arrow keys & Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'Space') {
        setActiveSlide((prev) => Math.min(3, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveSlide((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Reset slide on open
  useEffect(() => {
    if (isOpen) {
      setActiveSlide(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const slides = [
    { id: 0, label: '01 성향 진단 발표' },
    { id: 1, label: '02 맞춤 카메라 쇼케이스' },
    { id: 2, label: '03 광학 촬영 기법' },
    { id: 3, label: '04 첫 번째 출사 무대' },
  ];

  const handleShareKeynote = () => {
    const summary = `[FRAME & JOURNEY Keynote]\n나의 출사 성향: ${persona.title} (${persona.englishSubtitle})\n맞춤 카메라: ${bestCamera.brand} ${bestCamera.name}\n첫 출사지: ${topDestination.name}\n촬영 기법: ${technique.title}`;
    navigator.clipboard.writeText(summary);
    setCopiedKeynoteToast(true);
    setTimeout(() => setCopiedKeynoteToast(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/95 backdrop-blur-2xl flex flex-col justify-between text-[#F5F5F7] animate-in fade-in duration-300">
      {/* 1. Apple Keynote Top Bar (44px) */}
      <header className="sticky top-0 z-20 h-[44px] bg-[#161617]/80 backdrop-blur-md backdrop-saturate-180 border-b border-white/10 px-4 sm:px-8 flex items-center justify-between">
        {/* Left: Branding & Tag */}
        <div className="flex items-center gap-3">
          <span className="text-[12px] font-semibold tracking-tight text-white uppercase font-mono-exif flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#2997FF]" />
            FRAME &amp; JOURNEY KEYNOTE
          </span>
          <span className="text-[11px] text-[#86868B] hidden sm:inline">
            | 2026 Special Presentation
          </span>
        </div>

        {/* Center: Slide Switcher Pills */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {slides.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSlide(s.id)}
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-[12px] font-medium transition-all ${
                activeSlide === s.id
                  ? 'bg-white text-black font-semibold shadow-xs'
                  : 'text-[#86868B] hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShareKeynote}
            className="p-1.5 rounded-full text-[#86868B] hover:text-white hover:bg-white/10 transition-colors"
            title="요약 복사"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#86868B] hover:text-white hover:bg-white/10 transition-colors"
            title="닫기 (ESC)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. Keynote Stage Body */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center">
        {/* SLIDE 0: PERSONA REVEAL */}
        {activeSlide === 0 && (
          <div className="space-y-10 animate-in fade-in zoom-in-95 duration-400">
            {/* Apple Hero Typography */}
            <div className="text-center max-w-[980px] mx-auto space-y-4">
              <span className="text-[13px] font-semibold text-[#2997FF] uppercase tracking-widest font-mono-exif block">
                {persona.code}
              </span>
              <h1 className="text-[44px] sm:text-[64px] lg:text-[76px] font-bold tracking-tight text-[#F5F5F7] leading-[1.05] text-balance">
                당신의 시선에 닿는 순간,
                <br />
                <span className="text-white drop-shadow-sm">{persona.title}</span>
              </h1>
              <p className="text-[17px] sm:text-[21px] text-[#86868B] font-normal leading-[1.38] text-balance max-w-2xl mx-auto italic">
                “{persona.englishSubtitle}”
              </p>
              <p className="text-[15px] sm:text-[17px] text-[#D2D2D7] leading-[1.47] text-balance max-w-2xl mx-auto pt-2">
                {persona.description}
              </p>
            </div>

            {/* Apple Bento Grid 3-Card Alignment */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-[1080px] mx-auto pt-4">
              <div className="bg-[#161617] rounded-[22px] p-7 border border-white/10 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono-exif text-[#2997FF] font-medium uppercase">
                    01 · MATCHED HARDWARE
                  </span>
                  <h3 className="text-[22px] font-semibold text-white mt-2 leading-tight">
                    {bestCamera.brand} {bestCamera.name.split('(')[0]}
                  </h3>
                  <p className="text-xs text-[#86868B] mt-1 font-mono-exif">
                    {bestCamera.formFactorBadge}
                  </p>
                </div>
                <div className="pt-6 mt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#D2D2D7]">
                  <span>무게 {bestCamera.weight}</span>
                  <span className="text-[#2997FF] font-medium">최적 매칭 &gt;</span>
                </div>
              </div>

              <div className="bg-[#161617] rounded-[22px] p-7 border border-white/10 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono-exif text-[#2997FF] font-medium uppercase">
                    02 · SIGNATURE TECHNIQUE
                  </span>
                  <h3 className="text-[22px] font-semibold text-white mt-2 leading-tight">
                    {technique.title}
                  </h3>
                  <p className="text-xs text-[#86868B] mt-1 line-clamp-2">
                    {technique.vibeHeadline.replace(/“|”/g, '')}
                  </p>
                </div>
                <div className="pt-6 mt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#D2D2D7]">
                  <span>핵심: {technique.coreFormula.split('·')[0]}</span>
                  <span className="text-[#2997FF] font-medium">룩북 보기 &gt;</span>
                </div>
              </div>

              <div className="bg-[#161617] rounded-[22px] p-7 border border-white/10 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono-exif text-[#2997FF] font-medium uppercase">
                    03 · FIRST DESTINATION
                  </span>
                  <h3 className="text-[22px] font-semibold text-white mt-2 leading-tight">
                    {topDestination.name}
                  </h3>
                  <p className="text-xs text-[#86868B] mt-1">
                    {topDestination.region}
                  </p>
                </div>
                <div className="pt-6 mt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#D2D2D7]">
                  <span>추천: {topDestination.bestSeasonAndLight.split('/')[0].trim()}</span>
                  <span className="text-[#2997FF] font-medium">코스 확인 &gt;</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 1: MATCHED CAMERA SHOWCASE (Apple Bento Cards: Card 1 Light / Card 2 Dark) */}
        {activeSlide === 1 && (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-400">
            <div className="text-center max-w-[800px] mx-auto space-y-2">
              <span className="text-[13px] font-semibold text-[#2997FF] uppercase tracking-widest font-mono-exif block">
                OPTICAL SOULMATE
              </span>
              <h2 className="text-[36px] sm:text-[52px] font-bold tracking-tight text-white leading-[1.08]">
                {bestCamera.brand} {bestCamera.name}
              </h2>
              <p className="text-[17px] text-[#86868B]">
                {bestCamera.summary}
              </p>
            </div>

            {/* Apple Bento Grid Section (Matches user HTML structure!) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-[1100px] mx-auto">
              {/* Card 1: Light Card (#FFFFFF) with real product render */}
              <div className="bg-white text-[#1D1D1F] rounded-[22px] p-8 sm:p-10 flex flex-col justify-between min-h-[460px] shadow-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#F5F5F7] text-xs font-mono-exif text-[#86868B] border border-[#D2D2D7]">
                      {bestCamera.formFactorBadge}
                    </span>
                    <span className="text-xs font-mono-exif text-[#0066CC] font-semibold">
                      {bestCamera.finishColorName}
                    </span>
                  </div>
                  <h3 className="text-[28px] font-semibold text-[#1D1D1F] leading-tight mt-3 mb-1">
                    Camera Control
                  </h3>
                  <p className="text-[#86868B] text-[15px] sm:text-[17px]">
                    {bestCamera.designSignature}
                  </p>
                </div>

                {/* Real Product Image Showcase */}
                <div className="bg-[#F5F5F7] rounded-[18px] p-4 flex items-center justify-center overflow-hidden my-4 aspect-4/3 relative group">
                  <ResilientImage
                    src={bestCamera.image}
                    alt={bestCamera.name}
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute bottom-3 left-3 right-3 px-3 py-1.5 rounded-lg bg-black/75 backdrop-blur-md text-white text-[11px] font-mono-exif flex justify-between">
                    <span>{bestCamera.weight}</span>
                    <span>{bestCamera.lensSpec.split('(')[0]}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#86868B] pt-2 border-t border-[#D2D2D7]/60">
                  <span>센서: {bestCamera.sensor}</span>
                  <span className="font-semibold text-[#1D1D1F]">{bestCamera.priceApprox}</span>
                </div>
              </div>

              {/* Card 2: Dark Card (#161617) with Engineering & Why It Fits */}
              <div className="bg-[#161617] text-[#F5F5F7] rounded-[22px] p-8 sm:p-10 flex flex-col justify-between min-h-[460px] border border-white/10 shadow-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-exif text-[#2997FF] font-medium">
                      PERFORMANCE &amp; EMOTION
                    </span>
                    <span className="text-xs font-mono-exif text-[#86868B]">
                      {bestCamera.colorScience.split('(')[0]}
                    </span>
                  </div>
                  <h3 className="text-[28px] font-semibold leading-tight text-white mt-3 mb-1">
                    Unrivaled Color &amp; AF
                  </h3>
                  <p className="text-[#86868B] text-[15px] sm:text-[17px]">
                    2030 입문자가 이 카메라를 사랑할 수밖에 없는 이유
                  </p>
                </div>

                {/* 3 Proof Bullet Points */}
                <div className="space-y-3 my-4">
                  {bestCamera.why2030LovesIt.map((reason, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-[14px] bg-[#242426] border border-white/5 flex items-start gap-3"
                    >
                      <div className="w-5 h-5 rounded-full bg-[#2997FF]/20 text-[#2997FF] flex items-center justify-center font-mono-exif text-xs shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <p className="text-xs sm:text-sm text-[#D2D2D7] leading-relaxed">
                        {reason}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Starter Preset Pill Box */}
                <div className="p-3.5 rounded-[14px] bg-[#242426]/70 border border-white/5 space-y-1.5 text-xs font-mono-exif">
                  <div className="flex justify-between text-[#86868B]">
                    <span>추천 첫 세팅: {bestCamera.starterPreset.mode}</span>
                    <span className="text-[#2997FF]">조리개 {bestCamera.starterPreset.aperture}</span>
                  </div>
                  <div className="text-white truncate">
                    프로필: {bestCamera.starterPreset.colorProfile}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 2: TECHNIQUE & LIGHTING */}
        {activeSlide === 2 && (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-400">
            <div className="text-center max-w-[800px] mx-auto space-y-2">
              <span className="text-[13px] font-semibold text-[#2997FF] uppercase tracking-widest font-mono-exif block">
                OPTICAL TECHNIQUE
              </span>
              <h2 className="text-[36px] sm:text-[52px] font-bold tracking-tight text-white leading-[1.08]">
                {technique.title}
              </h2>
              <p className="text-[17px] text-[#86868B]">
                {technique.vibeHeadline}
              </p>
            </div>

            {/* Split Visual Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-[1100px] mx-auto items-center">
              {/* Sample Photograph */}
              <div className="lg:col-span-7 relative rounded-[22px] overflow-hidden aspect-4/3 bg-[#161617] border border-white/10 group">
                <ResilientImage
                  src={technique.sampleImage}
                  alt={technique.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6">
                  <div className="flex items-center justify-between text-xs font-mono-exif text-white/90">
                    <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20">
                      EXIF: {technique.sampleExif.focalLength} · {technique.sampleExif.aperture} · {technique.sampleExif.shutter} · {technique.sampleExif.iso}
                    </span>
                    <span className="hidden sm:inline text-white/70">
                      {technique.sampleExif.locationLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Technique Breakdown */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-[#161617] rounded-[20px] p-6 border border-white/10 space-y-3">
                  <span className="text-xs font-mono-exif text-[#2997FF] font-medium">
                    CORE FORMULA
                  </span>
                  <h4 className="text-lg font-semibold text-white">
                    {technique.coreFormula}
                  </h4>
                  <p className="text-xs text-[#86868B] leading-relaxed">
                    {technique.beginnerTip}
                  </p>
                </div>

                <div className="bg-[#161617] rounded-[20px] p-6 border border-white/10 space-y-3">
                  <span className="text-xs font-mono-exif text-[#86868B] font-medium">
                    SMARTPHONE VS CAMERA
                  </span>
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-red-950/30 border border-red-800/30 text-red-200">
                      <span className="font-semibold block text-red-300 mb-0.5">스마트폰 자동의 한계:</span>
                      {technique.autoVsProDiff.smartphoneAuto}
                    </div>
                    <div className="p-2.5 rounded-lg bg-blue-950/30 border border-blue-800/30 text-blue-200">
                      <span className="font-semibold block text-blue-300 mb-0.5">이 카메라 광학 기법:</span>
                      {technique.autoVsProDiff.cameraTechnique}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 3: FIRST DESTINATION STAGE */}
        {activeSlide === 3 && (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-400">
            <div className="text-center max-w-[800px] mx-auto space-y-2">
              <span className="text-[13px] font-semibold text-[#2997FF] uppercase tracking-widest font-mono-exif block">
                THE ULTIMATE STAGE
              </span>
              <h2 className="text-[36px] sm:text-[52px] font-bold tracking-tight text-white leading-[1.08]">
                {topDestination.name}
              </h2>
              <p className="text-[17px] text-[#86868B]">
                {topDestination.region}
              </p>
            </div>

            {/* Destination Highlight Bento */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-[1100px] mx-auto">
              <div className="md:col-span-8 relative rounded-[22px] overflow-hidden aspect-16/9 md:aspect-auto md:min-h-[380px] bg-[#161617] border border-white/10">
                <ResilientImage
                  src={topDestination.heroImage}
                  alt={topDestination.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6 sm:p-8">
                  <p className="text-white font-medium text-sm sm:text-base leading-snug max-w-xl">
                    “{topDestination.tagline}”
                  </p>
                  <p className="text-xs text-[#86868B] mt-2 font-mono-exif">
                    추천 시간대: {topDestination.bestSeasonAndLight}
                  </p>
                </div>
              </div>

              <div className="md:col-span-4 bg-[#161617] rounded-[22px] p-6 sm:p-7 border border-white/10 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <span className="text-xs font-mono-exif text-[#2997FF] font-medium flex items-center gap-1.5">
                      <CloudSun className="w-3.5 h-3.5" />
                      실시간 현지 기상
                    </span>
                    <span className="text-xs text-white font-mono-exif font-semibold">
                      {destinationWeather ? `${destinationWeather.temperatureC}°C` : '맑음'}
                    </span>
                  </div>

                  {destinationWeather && (
                    <div className="py-3 space-y-1.5 text-xs text-[#D2D2D7]">
                      <p className="font-semibold text-white">
                        {destinationWeather.conditionLabel} (운량 {destinationWeather.cloudCoverPct}%)
                      </p>
                      <p className="text-[#86868B] text-[11px] leading-relaxed">
                        노출 권장: {destinationWeather.cameraAdjustment.evShift} / WB: {destinationWeather.cameraAdjustment.whiteBalanceKelvin}
                      </p>
                    </div>
                  )}

                  <div className="pt-3 border-t border-white/10 space-y-1.5">
                    <span className="text-[11px] font-mono-exif text-[#86868B] uppercase">
                      추천 장비 체크리스트
                    </span>
                    <ul className="text-xs text-[#D2D2D7] space-y-1">
                      {topDestination.gearChecklist.slice(0, 3).map((item, idx) => (
                        <li key={idx} className="flex items-center gap-1.5 truncate">
                          <Check className="w-3 h-3 text-[#2997FF] shrink-0" />
                          <span className="truncate">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onApplyAndClose();
                      onGoToPlanner(topDestination);
                    }}
                    className="w-full py-3 px-5 rounded-full bg-[#0066CC] hover:bg-[#0077ED] text-white text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-xs"
                  >
                    <Calendar className="w-4 h-4 text-white" />
                    <span>이 여행지 출사 일정 짜기</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 3. Apple Keynote Bottom Navigation & Actions */}
      <footer className="sticky bottom-0 z-20 bg-[#161617]/90 backdrop-blur-md border-t border-white/10 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Previous / Next Slide Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={activeSlide === 0}
            onClick={() => setActiveSlide((prev) => Math.max(0, prev - 1))}
            className="p-2 rounded-full text-[#86868B] hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="이전 슬라이드 (←)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-mono-exif text-[#86868B] px-1">
            {activeSlide + 1} / {slides.length}
          </span>

          <button
            type="button"
            disabled={activeSlide === slides.length - 1}
            onClick={() => setActiveSlide((prev) => Math.min(slides.length - 1, prev + 1))}
            className="p-2 rounded-full text-[#86868B] hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="다음 슬라이드 (→)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Toast Notification */}
        {copiedKeynoteToast && (
          <span className="text-xs text-[#2997FF] animate-in fade-in">
            ✓ 발표 요약이 클립보드에 복사되었습니다
          </span>
        )}

        {/* Right: Primary Apple Pill Action */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onApplyAndClose}
            className="px-5 py-2 rounded-full bg-[#0066CC] hover:bg-[#0077ED] text-white text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 shadow-xs"
          >
            <Check className="w-3.5 h-3.5 text-white" />
            <span>추천 카메라 &amp; 여행지 전체 적용</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
