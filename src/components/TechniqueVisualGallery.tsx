import React, { useState } from 'react';
import { Smartphone, Camera, Sliders, MoveHorizontal } from 'lucide-react';
import { TECHNIQUE_OPTIONS, TechniqueId, TechniqueOption } from '../data/photographyData';
import { ResilientImage } from './ResilientImage';

interface TechniqueVisualGalleryProps {
  selectedTechnique: TechniqueId;
  onSelectTechnique: (techId: TechniqueId) => void;
  selectedCameraName: string;
}

type TechniqueThemeFilter = 'all' | 'camera' | 'smartphone';
type ComparisonMode = 'camera_pro' | 'split_compare' | 'smartphone_auto';
type LookbookFrameRatio = '16:9' | '4:3' | '9:16';

export const TechniqueVisualGallery: React.FC<TechniqueVisualGalleryProps> = ({
  selectedTechnique,
  onSelectTechnique,
}) => {
  const [themeFilter, setThemeFilter] = useState<TechniqueThemeFilter>('all');
  const [activeCalloutIdx, setActiveCalloutIdx] = useState<number>(0);
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>('camera_pro');
  const [splitPct, setSplitPct] = useState<number>(55);
  const [showCalloutPins, setShowCalloutPins] = useState<boolean>(true);
  const [frameRatio, setFrameRatio] = useState<LookbookFrameRatio>('16:9');
  const [verticalCropPosX, setVerticalCropPosX] = useState<number>(50);

  const activeTech: TechniqueOption =
    TECHNIQUE_OPTIONS.find((t) => t.id === selectedTechnique) || TECHNIQUE_OPTIONS[0];

  const currentCallout =
    activeTech.visualCallouts[activeCalloutIdx] || activeTech.visualCallouts[0];

  const filteredTechniques = TECHNIQUE_OPTIONS.filter((tech) => {
    if (themeFilter === 'camera') return tech.category !== 'smartphone';
    if (themeFilter === 'smartphone') return tech.category === 'smartphone';
    return true;
  });

  const handleSelectTech = (techId: TechniqueId) => {
    onSelectTechnique(techId);
    setActiveCalloutIdx(0);
    setComparisonMode('camera_pro');
  };

  const isSmartphoneTech = activeTech.category === 'smartphone';
  const isVerticalFrame = frameRatio === '9:16';

  return (
    <div className="space-y-8">
      {/* 1. Theme Category Selector */}
      <div className="flex flex-col items-center gap-3">
        <div className="inline-flex p-1.5 bg-[#F5F5F7] rounded-full border border-[#D2D2D7]/60 shadow-xs max-w-full overflow-x-auto gap-1">
          <button
            type="button"
            onClick={() => setThemeFilter('all')}
            className={`flex items-center gap-2 px-5 py-2 text-xs sm:text-[13px] font-medium rounded-full transition-all whitespace-nowrap cursor-pointer ${
              themeFilter === 'all'
                ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                : 'text-[#86868B] hover:text-[#1D1D1F]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>전체 기법 (8)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setThemeFilter('camera');
              if (activeTech.category === 'smartphone') {
                handleSelectTech('bokeh_portrait');
              }
            }}
            className={`flex items-center gap-2 px-5 py-2 text-xs sm:text-[13px] font-medium rounded-full transition-all whitespace-nowrap cursor-pointer ${
              themeFilter === 'camera'
                ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                : 'text-[#86868B] hover:text-[#1D1D1F]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>미러리스 광학 기법 (4)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setThemeFilter('smartphone');
              if (activeTech.category !== 'smartphone') {
                handleSelectTech('iphone_portrait_tele');
              }
            }}
            className={`flex items-center gap-2 px-5 py-2 text-xs sm:text-[13px] font-medium rounded-full transition-all whitespace-nowrap cursor-pointer ${
              themeFilter === 'smartphone'
                ? 'bg-[#0066CC] text-white shadow-sm font-semibold'
                : 'text-[#86868B] hover:text-[#1D1D1F]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>휴대폰 테마 · 아이폰 &amp; 갤럭시 (4)</span>
          </button>
        </div>

        {/* 2. Technique Sub-Navigation Pills */}
        <div className="flex justify-center max-w-full overflow-x-auto pb-1">
          <div className="inline-flex p-1 bg-[#F5F5F7] rounded-full border border-[#D2D2D7]/50 gap-1 overflow-x-auto">
            {filteredTechniques.map((tech) => {
              const isSelected = tech.id === selectedTechnique;
              const isPhone = tech.category === 'smartphone';
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => handleSelectTech(tech.id)}
                  className={`flex items-center gap-2 px-4 py-1.5 text-xs sm:text-[13px] font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold ring-1 ring-[#D2D2D7]/50'
                      : 'text-[#86868B] hover:text-[#1D1D1F]'
                  }`}
                >
                  {isPhone ? (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-50 text-[#0066CC] font-mono-exif">
                      {tech.deviceBadge?.includes('iPhone') ? 'iPhone' : 'Galaxy'}
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-gray-200/80 text-[#555] font-mono-exif">
                      Camera
                    </span>
                  )}
                  <span>{tech.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Main Feature Showcase Card */}
      <div className="bg-[#F5F5F7] rounded-[22px] border border-[#D2D2D7]/50 overflow-hidden apple-card-shadow">
        {/* Stage Header Strip with Frame Aspect Ratio Switcher (16:9 / 4:3 / 9:16 세로) */}
        <div className="px-4 sm:px-6 py-3 bg-[#1C1C1F] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-2 text-xs font-mono-exif">
            <span className="text-[#2997FF] font-semibold">LOOKBOOK FRAME</span>
            <span className="text-white/30">·</span>
            <span className="text-white/80">
              {isVerticalFrame
                ? '9:16 세로 구도 (폭포·고층건축·릴스/스토리 추천)'
                : frameRatio === '4:3'
                ? '4:3 스마트폰 센서 기본 비율'
                : '16:9 와이드 시네마틱 비율'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {frameRatio !== '16:9' && (
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 text-[11px]">
                <span className="text-white/75 whitespace-nowrap">좌우 위치</span>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={verticalCropPosX}
                  onChange={(e) => setVerticalCropPosX(Number(e.target.value))}
                  aria-label="세로 프레임 좌우 구도 위치"
                  className="w-16 accent-[#2997FF] cursor-pointer"
                />
              </div>
            )}

            <div className="inline-flex p-0.5 bg-black/50 rounded-full border border-white/15 text-[11px] font-mono-exif">
              {(
                [
                  { id: '16:9', label: '16:9 가로' },
                  { id: '4:3', label: '4:3 기본' },
                  { id: '9:16', label: '9:16 세로' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFrameRatio(opt.id)}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                    frameRatio === opt.id
                      ? 'bg-[#0066CC] text-white font-semibold shadow-xs'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Full Bleed or Centered 9:16 / 4:3 Studio Stage */}
        <div
          className={`relative w-full bg-[#161617] overflow-hidden select-none flex items-center justify-center ${
            isVerticalFrame
              ? 'h-[500px] sm:h-[560px] py-5 px-4'
              : frameRatio === '4:3'
              ? 'h-[420px] sm:h-[520px] py-4 px-4'
              : 'aspect-16/10 sm:aspect-16/9'
          }`}
        >
          {/* Ambient Blurred Backdrop when viewing 9:16 or 4:3 */}
          {frameRatio !== '16:9' && (
            <div className="pointer-events-none absolute inset-0 opacity-25 blur-2xl scale-110">
              <ResilientImage
                src={activeTech.sampleImage}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Inner Cropped Frame Container (Full stage for 16:9, Phone Frame for 9:16 / 4:3) */}
          <div
            className={`relative overflow-hidden transition-all duration-300 ${
              isVerticalFrame
                ? 'h-full aspect-9/16 rounded-[24px] border-2 border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.85)] bg-black'
                : frameRatio === '4:3'
                ? 'h-full max-w-full aspect-4/3 rounded-[18px] border border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.8)] bg-black'
                : 'w-full h-full'
            }`}
          >
            {/* Base Layer: Pro Result or Auto Mode */}
            <div
              className={`w-full h-full transition-all duration-300 ${
                comparisonMode === 'smartphone_auto'
                  ? 'brightness-115 contrast-75 saturate-75 blur-[0.4px]'
                  : 'brightness-100 contrast-100 saturate-100'
              }`}
            >
              <ResilientImage
                src={activeTech.sampleImage}
                alt={`${activeTech.title} 결과물`}
                className="w-full h-full object-cover"
                style={{
                  objectPosition: frameRatio === '16:9' ? 'center center' : `${verticalCropPosX}% center`,
                }}
              />
            </div>

            {/* Split Overlay Layer (Shows Auto Mode on Right Side of Divider) */}
            {comparisonMode === 'split_compare' && (
              <>
                <div
                  className="absolute inset-0 pointer-events-none brightness-120 contrast-75 saturate-75 blur-[0.4px]"
                  style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
                >
                  <ResilientImage
                    src={activeTech.sampleImage}
                    alt="일반 자동 모드 비교"
                    className="w-full h-full object-cover"
                    style={{
                      objectPosition: frameRatio === '16:9' ? 'center center' : `${verticalCropPosX}% center`,
                    }}
                  />
                </div>

                {/* Split Handle Line */}
                <div
                  className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.8)] pointer-events-none z-20"
                  style={{ left: `${splitPct}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white text-[#1D1D1F] shadow-xl flex items-center justify-center border border-[#D2D2D7]">
                    <MoveHorizontal className="w-4 h-4 text-[#0066CC]" />
                  </div>
                </div>

                {/* Left / Right Split Labels */}
                <div className="absolute top-14 sm:top-16 left-3 sm:left-5 z-20 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-[#0066CC]/85 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-semibold pointer-events-none">
                  {isSmartphoneTech ? '세팅 적용 (After)' : '광학 기법 (After)'}
                </div>
                <div className="absolute top-14 sm:top-16 right-3 sm:right-5 z-20 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-black/70 backdrop-blur-md text-white/90 text-[10px] sm:text-[11px] font-semibold pointer-events-none">
                  자동 촬영 (Before)
                </div>

                {/* Invisible Range Input for Smooth Dragging */}
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={splitPct}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  aria-label="전후 비교 슬라이더"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
                />
              </>
            )}

            {/* Interactive Optical / Mobile Callout Pins (01, 02, 03) */}
            {showCalloutPins &&
              comparisonMode === 'camera_pro' &&
              activeTech.visualCallouts.map((callout, idx) => {
                const isSelectedPin = activeCalloutIdx === idx;
                return (
                  <button
                    key={callout.id}
                    type="button"
                    onClick={() => setActiveCalloutIdx(idx)}
                    style={{ left: `${callout.xPct}%`, top: `${callout.yPct}%` }}
                    className={`-translate-x-1/2 -translate-y-1/2 absolute z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono-exif text-xs font-semibold transition-all cursor-pointer ${
                      isSelectedPin
                        ? isSmartphoneTech
                          ? 'bg-[#2997FF] text-white scale-110 shadow-lg ring-4 ring-white/40'
                          : 'bg-[#0066CC] text-white scale-110 shadow-lg ring-4 ring-white/40'
                        : 'bg-black/70 hover:bg-black text-white border border-white/30 backdrop-blur-md'
                    }`}
                  >
                    <span>{callout.badge}</span>
                    {!isVerticalFrame && (
                      <span className="hidden sm:inline text-[11px] font-sans font-medium whitespace-nowrap">
                        {callout.label.split(' ')[0]}
                      </span>
                    )}
                  </button>
                );
              })}

            {/* Compact 9:16 Top Notch Status Badge inside phone frame */}
            {isVerticalFrame && (
              <div className="pointer-events-none absolute top-3 inset-x-3 flex items-center justify-between text-[10px] font-mono-exif text-white z-20">
                <span className="px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-white/20 font-semibold">
                  9:16 세로
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#0066CC]/85 font-semibold">
                  {isSmartphoneTech ? activeTech.deviceBadge : '세로 구도'}
                </span>
              </div>
            )}
          </div>

          {/* Top Floating Glass Badge (Anchored to outer stage for 16:9, or side/top for 9:16) */}
          <div className="absolute top-4 sm:top-5 inset-x-4 sm:inset-x-6 flex flex-wrap items-center justify-between gap-3 text-white pointer-events-none z-20">
            {!isVerticalFrame && (
              <div className="pointer-events-auto px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-[20px] saturate-[180%] border border-white/20 text-[12px] font-mono-exif flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    comparisonMode === 'smartphone_auto'
                      ? 'bg-[#86868B]'
                      : isSmartphoneTech
                      ? 'bg-[#2997FF]'
                      : 'bg-[#0066CC]'
                  }`}
                />
                <span className="font-semibold text-white">
                  {comparisonMode === 'split_compare'
                    ? '좌우 드래그로 전후 비교 중'
                    : comparisonMode === 'camera_pro'
                    ? isSmartphoneTech
                      ? `${activeTech.deviceBadge} 설정 결과`
                      : '미러리스 광학 기법 결과물'
                    : '일반 자동 촬영 (보정 미적용)'}
                </span>
                <span className="text-white/30 hidden sm:inline">/</span>
                <span className="text-white/80 hidden sm:inline">{activeTech.sampleExif.locationLabel}</span>
              </div>
            )}

            <div className={`pointer-events-auto flex items-center gap-2 ${isVerticalFrame ? 'ml-auto' : ''}`}>
              {isSmartphoneTech && !isVerticalFrame && (
                <span className="px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-[20px] saturate-[180%] border border-white/30 text-[11px] font-semibold text-white">
                  {activeTech.deviceBrand}
                </span>
              )}
              {comparisonMode === 'camera_pro' && (
                <button
                  type="button"
                  onClick={() => setShowCalloutPins((prev) => !prev)}
                  className="px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-[20px] saturate-[180%] border border-white/20 text-[12px] text-white transition-colors cursor-pointer"
                >
                  {showCalloutPins ? '포인트 숨기기' : '포인트 보기'}
                </button>
              )}
            </div>
          </div>

          {/* Bottom Overlay Gradient (On 16:9 overlays bottom of stage; on 9:16 floats neatly as compact stage footer or left card) */}
          {!isVerticalFrame && (
            <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-white space-y-3 pointer-events-none z-20">
              {comparisonMode === 'camera_pro' && currentCallout && (
                <div className="max-w-xl p-3.5 rounded-[14px] bg-black/70 backdrop-blur-[20px] saturate-[180%] border border-white/15 text-xs space-y-1">
                  <div className="flex items-center gap-2 text-[#2997FF] font-mono-exif font-semibold">
                    <span>POINT {currentCallout.badge}</span>
                    <span className="text-white/40">·</span>
                    <span className="text-white font-sans">{currentCallout.label}</span>
                  </div>
                  <p className="text-white/85 leading-relaxed">{currentCallout.detail}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono-exif pt-1 text-white/90">
                {isSmartphoneTech && activeTech.phoneSettings ? (
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span className="px-2 py-0.5 rounded-full bg-[#0066CC] text-white font-bold text-[10px]">
                      {activeTech.deviceBadge?.includes('iPhone') ? ' iPhone 세팅' : 'Galaxy 세팅'}
                    </span>
                    <span className="font-bold text-white">비율 {activeTech.phoneSettings.aspectRatio.split(' ')[0]}</span>
                    <span className="text-white/30">·</span>
                    <span className="text-amber-300 font-semibold">노출 {activeTech.phoneSettings.exposure.split(' ')[0]}</span>
                    <span className="text-white/30">·</span>
                    <span className="text-[#2997FF] font-semibold">{activeTech.phoneSettings.colorTone.split(' (')[0]}</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span className="font-bold text-[#2997FF]">{activeTech.sampleExif.focalLength}</span>
                    <span className="text-white/30">/</span>
                    <span className="font-semibold text-white">{activeTech.sampleExif.aperture}</span>
                    <span className="text-white/30">/</span>
                    <span>{activeTech.sampleExif.shutter}</span>
                    <span className="text-white/30">/</span>
                    <span>{activeTech.sampleExif.iso}</span>
                    <span className="text-white/30">/</span>
                    <span>{activeTech.sampleExif.ev}</span>
                  </div>
                )}
                <span className="text-white/80 text-[11px] px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm">
                  {isSmartphoneTech && activeTech.phoneSettings
                    ? activeTech.phoneSettings.zoom
                    : activeTech.sampleExif.colorRecipe}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Dedicated Dark Info Strip below 9:16 Vertical Stage so vertical photo stays 100% unobstructed */}
        {isVerticalFrame && (
          <div className="px-5 sm:px-8 py-4 bg-[#161617] border-t border-white/10 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
            {comparisonMode === 'camera_pro' && currentCallout ? (
              <div className="space-y-1 text-xs max-w-xl">
                <div className="flex items-center gap-2 text-[#2997FF] font-mono-exif font-semibold">
                  <span>POINT {currentCallout.badge}</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white font-sans">{currentCallout.label}</span>
                </div>
                <p className="text-white/80 leading-relaxed">{currentCallout.detail}</p>
              </div>
            ) : (
              <div className="text-xs text-white/80">
                {comparisonMode === 'split_compare'
                  ? '9:16 세로 프레임 안쪽을 좌우로 드래그해 자동 촬영과 비교해 보세요.'
                  : '일반 자동 촬영 (9:16 세로 보정 미적용 상태)'}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-exif shrink-0">
              <span className="px-2.5 py-1 rounded-full bg-[#0066CC] text-white font-bold text-[11px]">
                비율 9:16 세로
              </span>
              {isSmartphoneTech && activeTech.phoneSettings ? (
                <>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-amber-300 font-semibold">
                    노출 {activeTech.phoneSettings.exposure.split(' ')[0]}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#2997FF] font-semibold">
                    {activeTech.phoneSettings.colorTone.split(' (')[0]}
                  </span>
                </>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-white/90">
                  {activeTech.sampleExif.focalLength} · {activeTech.sampleExif.aperture} · {activeTech.sampleExif.ev}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Storytelling Content Inside Bento Card */}
        <div className="p-7 sm:p-10 space-y-8 bg-white">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#D2D2D7]/50">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium text-[#0066CC] tracking-wide font-mono-exif uppercase">
                  {isSmartphoneTech ? 'SMARTPHONE SETTINGS · 비율 / 노출 / 색감' : 'OPTICAL STORY & FEEL'}
                </span>
                {activeTech.deviceBadge && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[#1D1D1F] border border-[#D2D2D7]/50 font-mono-exif">
                    {activeTech.deviceBadge}
                  </span>
                )}
              </div>
              <h4 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#1D1D1F] leading-[1.15] text-balance">
                {activeTech.vibeHeadline}
              </h4>
              <p className="text-sm sm:text-[17px] text-[#86868B] leading-[1.47]">
                {activeTech.vibeDescription}
              </p>
            </div>

            {/* 3-Way Comparison Switcher (Pro / Drag Split / Auto) */}
            <div className="inline-flex p-1 bg-[#F5F5F7] rounded-full border border-[#D2D2D7]/60 text-xs font-medium self-start lg:self-center">
              <button
                type="button"
                onClick={() => setComparisonMode('camera_pro')}
                className={`px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap cursor-pointer ${
                  comparisonMode === 'camera_pro'
                    ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                }`}
              >
                {isSmartphoneTech ? '세팅 적용 결과' : '광학 렌즈 감성'}
              </button>
              <button
                type="button"
                onClick={() => setComparisonMode('split_compare')}
                className={`px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap cursor-pointer ${
                  comparisonMode === 'split_compare'
                    ? 'bg-[#0066CC] text-white shadow-sm font-semibold'
                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                }`}
              >
                드래그 비교
              </button>
              <button
                type="button"
                onClick={() => setComparisonMode('smartphone_auto')}
                className={`px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap cursor-pointer ${
                  comparisonMode === 'smartphone_auto'
                    ? 'bg-white text-[#1D1D1F] shadow-sm font-semibold'
                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                }`}
              >
                일반 자동 촬영
              </button>
            </div>
          </div>

          {/* Smartphone Native 4-Pill Settings Breakdown OR Camera Checkpoints */}
          {isSmartphoneTech && activeTech.phoneSettings && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 rounded-[16px] bg-[#F5F5F7] border border-[#D2D2D7]/40 space-y-1">
                <span className="text-[11px] font-semibold text-[#86868B] block">① 화면 비율</span>
                <span className="text-sm font-bold text-[#1D1D1F]">{activeTech.phoneSettings.aspectRatio}</span>
              </div>
              <div className="p-4 rounded-[16px] bg-[#F5F5F7] border border-[#D2D2D7]/40 space-y-1">
                <span className="text-[11px] font-semibold text-[#86868B] block">② 노출 (Brightness)</span>
                <span className="text-sm font-bold text-[#0066CC]">{activeTech.phoneSettings.exposure}</span>
              </div>
              <div className="p-4 rounded-[16px] bg-[#F5F5F7] border border-[#D2D2D7]/40 space-y-1">
                <span className="text-[11px] font-semibold text-[#86868B] block">③ 따뜻하게 / 차갑게</span>
                <span className="text-sm font-bold text-[#1D1D1F]">{activeTech.phoneSettings.colorTone}</span>
              </div>
              <div className="p-4 rounded-[16px] bg-[#F5F5F7] border border-[#D2D2D7]/40 space-y-1">
                <span className="text-[11px] font-semibold text-[#86868B] block">④ 배율 &amp; 심도</span>
                <span className="text-sm font-bold text-[#1D1D1F]">{activeTech.phoneSettings.zoom}</span>
              </div>
            </div>
          )}

          {/* 3 Optical / Mobile Checkpoints */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeTech.visualCallouts.map((callout, idx) => {
              const isActive = activeCalloutIdx === idx;
              return (
                <button
                  key={callout.id}
                  type="button"
                  onClick={() => {
                    setComparisonMode('camera_pro');
                    setShowCalloutPins(true);
                    setActiveCalloutIdx(idx);
                  }}
                  className={`text-left p-5 rounded-[18px] transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#F5F5F7] border border-[#0066CC]/30 shadow-xs ring-1 ring-[#0066CC]/20'
                      : 'bg-transparent border border-transparent hover:bg-[#F5F5F7]/80'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5 font-mono-exif text-xs font-bold text-[#0066CC]">
                    <span>{callout.badge}</span>
                    <span className="text-[#1D1D1F] font-sans font-semibold text-[15px]">
                      {callout.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#86868B] leading-relaxed">
                    {callout.detail}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Smartphone Step Guide or Camera Formula Strip */}
          {isSmartphoneTech ? (
            <div className="p-6 rounded-[18px] bg-[#F5F5F7] border border-[#D2D2D7]/50 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#0066CC]" />
                  <span className="font-semibold text-[#1D1D1F] text-sm">
                    {activeTech.deviceBrand} 실전 촬영 가이드
                  </span>
                </div>
                <span className="text-xs font-mono-exif text-[#86868B]">
                  {activeTech.deviceBadge}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#D2D2D7]/40 text-xs">
                <div>
                  <span className="text-[#86868B] block mb-1 font-semibold">휴대폰 조작 공식</span>
                  <p className="font-medium text-[#1D1D1F] leading-relaxed font-mono-exif">
                    {activeTech.coreFormula}
                  </p>
                </div>
                <div>
                  <span className="text-[#0066CC] block mb-1 font-semibold">초보자 핵심 팁</span>
                  <p className="text-[#555] leading-relaxed">
                    {activeTech.beginnerTip}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-[18px] bg-[#F5F5F7] border border-[#D2D2D7]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#1D1D1F]">미러리스 공식:</span>
                <span className="font-mono-exif text-[#0066CC] font-semibold">
                  {activeTech.coreFormula}
                </span>
              </div>
              <p className="text-[#86868B]">
                Tip: {activeTech.beginnerTip}
              </p>
            </div>
          )}

          {/* Auto vs Pro Reality Comparison */}
          <div className="p-5 rounded-[18px] bg-white border border-[#D2D2D7]/50 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-red-500 font-semibold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                자동 모드로 그냥 찍었을 때
              </span>
              <p className="text-[#86868B] leading-relaxed">
                {activeTech.autoVsProDiff.smartphoneAuto}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[#0066CC] font-semibold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0066CC]" />
                이 기법을 적용했을 때의 차이
              </span>
              <p className="text-[#1D1D1F] leading-relaxed font-medium">
                {activeTech.autoVsProDiff.cameraTechnique}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
