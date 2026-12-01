import React, { useState } from 'react';
import { Grid, Smartphone, Camera, Sun, Sliders, Maximize2 } from 'lucide-react';
import { GENERATED_IMAGES, TechniqueId } from '../data/photographyData';
import { ResilientImage } from './ResilientImage';

interface ExposureSimulatorProps {
  selectedTechnique: TechniqueId;
  selectedCameraName: string;
}

type DeviceSimulatorMode = 'camera' | 'iphone' | 'galaxy';
type AspectRatioOption = '4:3' | '16:9' | '9:16' | '1:1';

// ----------------------------------------------------
// 1. Mirrorless Camera Physical Dials
// ----------------------------------------------------
const CAMERA_APERTURE_STEPS = [
  { value: 'F1.8', label: '최대 개방', dofText: '물리적 조리개 날개 완전 개방 (광학 보케 극대화)' },
  { value: 'F2.8', label: '표준 개방', dofText: '인물 부각 + 여행지 배경 공존' },
  { value: 'F4.0', label: '레이어 스냅', dofText: '전경과 배경 윤곽이 자연스럽게 유지' },
  { value: 'F8.0', label: '풍경 조임', dofText: '발앞 바위부터 먼 수평선까지 전체 칼핀' },
];

const CAMERA_SHUTTER_STEPS = [
  { value: '1/1000s', motionText: '기계식 포컬플레인 고속 셔터 (찰나의 순간 정지)', isLong: false },
  { value: '1/250s', motionText: '안정적인 핸드헬드 스냅 (손떨림 완벽 방지)', isLong: false },
  { value: '1/4s', motionText: '모션 블러 (보행자·물결의 동적인 흐름 표현)', isLong: true },
  { value: '2.0s', motionText: '기계식 2초 장노출 (바다 파도가 실크 안개로 변함)', isLong: true },
];

const CAMERA_EV_STEPS = [
  { value: '-0.7 EV', brightnessClass: 'brightness-90 contrast-110', desc: '물리 노출 다이얼 언더 · 노을 색감 보호 & 실루엣' },
  { value: '0.0 EV', brightnessClass: 'brightness-100 contrast-100', desc: '표준 측광 노출 · 눈으로 보는 자연스러운 밸런스' },
  { value: '+0.7 EV', brightnessClass: 'brightness-110 contrast-95', desc: '하이키 화사함 · 인물 피부 톤 화사하게 부각' },
];

const CAMERA_TONE_STEPS = [
  { id: 'classic_neg', name: 'Classic Neg (필름 룩)', filterClass: 'sepia-[0.18] contrast-[1.08] saturate-[0.92]', temp: '5400K' },
  { id: 'reala_ace', name: 'Reala Ace (청량 표준)', filterClass: 'contrast-[1.03] saturate-[1.06]', temp: '5000K' },
  { id: 'golden_5800', name: 'Golden 5800K', filterClass: 'sepia-[0.28] saturate-[1.2] contrast-[1.05]', temp: '5800K' },
  { id: 'blue_4400', name: 'Blue 4400K', filterClass: 'hue-rotate-[8deg] saturate-[1.15] brightness-[0.95]', temp: '4400K' },
];

// ----------------------------------------------------
// 2. Smartphone Settings (Ratio, Exposure, Warm/Cool, Zoom, Depth)
// ----------------------------------------------------
const PHONE_ASPECT_RATIOS: { id: AspectRatioOption; label: string; desc: string; containerClass: string }[] = [
  {
    id: '4:3',
    label: '4:3 (기본)',
    desc: '스마트폰 이미지 센서 전체 화소를 손실 없이 기록 (인물·스냅 표준)',
    containerClass: 'h-full max-w-full aspect-4/3',
  },
  {
    id: '16:9',
    label: '16:9 (가로)',
    desc: '영화 같은 가로 시네마틱 비율 · 넓은 해안·스카이라인 추천',
    containerClass: 'w-full max-h-full aspect-video',
  },
  {
    id: '9:16',
    label: '9:16 (세로)',
    desc: '폭포·고층 빌딩·전신 인물·릴스/스토리에 최적화된 세로 풀스크린 비율',
    containerClass: 'h-full max-w-full aspect-9/16',
  },
  {
    id: '1:1',
    label: '1:1 (정방형)',
    desc: '피사체를 중앙에 집중시키는 미니멀 정사각형 · SNS 피드 맞춤 비율',
    containerClass: 'h-full max-w-full aspect-square',
  },
];

const PHONE_ZOOM_LEVELS = [
  { zoom: '0.5x', label: '0.5x 초광각', scaleClass: 'scale-[0.92]', desc: '넓은 건축물·풍경을 시원하게 담는 초광각' },
  { zoom: '1x', label: '1x 기본', scaleClass: 'scale-100', desc: '가장 화질이 뛰어난 메인 광각 센서' },
  { zoom: '2x', label: '2x 인물', scaleClass: 'scale-[1.1]', desc: '얼굴 왜곡 없이 단정한 스냅 구도' },
  { zoom: '5x', label: '5x 망원', scaleClass: 'scale-[1.22]', desc: '배경을 꽉 채워 압축하는 감성 망원 화각' },
];

const PHONE_DEPTH_STEPS = [
  { fStop: 'f/1.4', galaxyBlur: '블러 7', desc: '배경을 강하게 흐려 인물만 돋보이게 분리' },
  { fStop: 'f/2.8', galaxyBlur: '블러 5', desc: '가장 자연스럽고 인위적이지 않은 추천 심도' },
  { fStop: 'f/4.5', galaxyBlur: '블러 3', desc: '배경 풍경이 은은하게 읽히는 스냅 심도' },
  { fStop: 'OFF', galaxyBlur: '블러 0', desc: '풍경 전체를 또렷하게 담는 기본 모드' },
];

export const ExposureSimulator: React.FC<ExposureSimulatorProps> = ({
  selectedTechnique,
  selectedCameraName,
}) => {
  const [deviceMode, setDeviceMode] = useState<DeviceSimulatorMode>(
    selectedTechnique.includes('iphone')
      ? 'iphone'
      : selectedTechnique.includes('galaxy')
      ? 'galaxy'
      : 'camera'
  );

  React.useEffect(() => {
    if (selectedTechnique.includes('iphone')) {
      setDeviceMode('iphone');
    } else if (selectedTechnique.includes('galaxy')) {
      setDeviceMode('galaxy');
    } else {
      setDeviceMode('camera');
    }
    setPreviewScene(selectedTechnique);

    // Sync smartphone preset defaults cleanly when selecting a phone technique
    if (selectedTechnique === 'iphone_portrait_tele') {
      setPhoneRatio('4:3');
      setPhoneEv(0.3);
      setPhoneWarmth(20);
      setPhoneZoomIdx(3); // 5x
      setPhoneDepthIdx(1); // f/2.8
    } else if (selectedTechnique === 'iphone_ae_down') {
      setPhoneRatio('16:9');
      setPhoneEv(-1.0);
      setPhoneWarmth(35);
      setPhoneZoomIdx(1); // 1x
      setPhoneDepthIdx(3);
    } else if (selectedTechnique === 'iphone_live_long_exposure') {
      setPhoneRatio('4:3');
      setPhoneEv(-0.3);
      setPhoneWarmth(-15);
      setPhoneZoomIdx(1);
      setPhoneDepthIdx(3);
    } else if (selectedTechnique === 'galaxy_expert_raw') {
      setPhoneRatio('16:9');
      setPhoneEv(-0.5);
      setPhoneWarmth(-30);
      setPhoneZoomIdx(1);
      setPhoneDepthIdx(3);
    }
  }, [selectedTechnique]);

  const [previewScene, setPreviewScene] = useState<TechniqueId>(selectedTechnique);
  const [showGrid, setShowGrid] = useState<boolean>(true);

  // Mirrorless Camera Controls
  const [apertureIdx, setApertureIdx] = useState<number>(0);
  const [shutterIdx, setShutterIdx] = useState<number>(0);
  const [evIdx, setEvIdx] = useState<number>(1);
  const [toneIdx, setToneIdx] = useState<number>(0);

  // Smartphone Controls (Ratio, Exposure, Warm/Cool, Zoom, Depth)
  const [phoneRatio, setPhoneRatio] = useState<AspectRatioOption>('4:3');
  const [phoneCropX, setPhoneCropX] = useState<number>(50);
  const [phoneEv, setPhoneEv] = useState<number>(-0.3); // -2.0 ~ +2.0 EV
  const [phoneWarmth, setPhoneWarmth] = useState<number>(20); // -50 (차갑게) ~ +50 (따뜻하게)
  const [phoneZoomIdx, setPhoneZoomIdx] = useState<number>(1);
  const [phoneDepthIdx, setPhoneDepthIdx] = useState<number>(1);
  const [phoneAeLocked, setPhoneAeLocked] = useState<boolean>(true);
  const [iphoneLivePhoto, setIphoneLivePhoto] = useState<boolean>(true);
  const [customVerticalSrc, setCustomVerticalSrc] = useState<{ src: string; label: string } | null>(null);

  const SCENE_META: Record<TechniqueId, { src: string; label: string; shortBtn: string }> = {
    bokeh_portrait: { src: GENERATED_IMAGES.techBokehPortrait, label: '아웃포커싱 & 보케 샘플', shortBtn: '보케 인물' },
    golden_backlight: { src: GENERATED_IMAGES.techGoldenBacklight, label: '골든아워 역광 & 실루엣 샘플', shortBtn: '골든아워 역광' },
    long_exposure: { src: GENERATED_IMAGES.techLongExposure, label: '블루아워 장노출 파도 샘플', shortBtn: '블루아워 장노출' },
    street_layer: { src: GENERATED_IMAGES.techStreetLayer, label: '다중 레이어 창틀 프레임 샘플', shortBtn: '창틀 레이어' },
    iphone_portrait_tele: { src: GENERATED_IMAGES.techIphonePortrait, label: '아이폰 5x 망원 인물 샘플', shortBtn: '아이폰 5x 인물' },
    iphone_ae_down: { src: GENERATED_IMAGES.techIphoneAeDown, label: '아이폰 역광 노출 탭다운 샘플', shortBtn: '아이폰 노출 탭다운' },
    iphone_live_long_exposure: { src: GENERATED_IMAGES.techIphoneLiveLong, label: '아이폰 라이브 포토 장노출 샘플', shortBtn: '라이브 장노출' },
    galaxy_expert_raw: { src: GENERATED_IMAGES.techGalaxyNightRaw, label: '갤럭시 야경 쿨톤 샘플', shortBtn: '갤럭시 야경' },
  };

  const VERTICAL_SPOT_PRESETS: { id: string; label: string; src: string; posX: number }[] = [
    { id: 'v-paris', label: '파리 에펠 세로', src: GENERATED_IMAGES.destParis, posX: 40 },
    { id: 'v-swiss', label: '스위스 폭포 세로', src: GENERATED_IMAGES.destSwissLauterbrunnen, posX: 50 },
    { id: 'v-ny', label: '뉴욕 덤보 세로', src: GENERATED_IMAGES.destUsaNewyork, posX: 50 },
    { id: 'v-aurora', label: '몽골 오로라 세로', src: GENERATED_IMAGES.destMongoliaAurora, posX: 48 },
  ];

  const isSmartphoneMode = deviceMode === 'iphone' || deviceMode === 'galaxy';

  // Compute inline CSS filter for smartphone continuous Exposure + Warm/Cool sliders
  const getSmartphoneInlineStyle = (): React.CSSProperties => {
    const brightness = 1 + phoneEv * 0.16; // -2.0 -> 0.68, 0 -> 1.0, +2.0 -> 1.32
    const contrast = phoneEv < 0 ? 1 + Math.abs(phoneEv) * 0.08 : 1 - phoneEv * 0.03;

    if (phoneWarmth >= 0) {
      // Warmth: sepia + saturate boost
      const sepiaAmount = (phoneWarmth / 50) * 0.32;
      const saturateAmount = 1 + (phoneWarmth / 50) * 0.18;
      return {
        filter: `brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)}) sepia(${sepiaAmount.toFixed(2)}) saturate(${saturateAmount.toFixed(2)})`,
      };
    } else {
      // Coolness: slight hue shift toward cool cyan/blue + crisp contrast
      const absCool = Math.abs(phoneWarmth) / 50;
      const hueDeg = absCool * 14;
      const saturateAmount = 1 + absCool * 0.08;
      return {
        filter: `brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)}) hue-rotate(${hueDeg.toFixed(1)}deg) saturate(${saturateAmount.toFixed(2)})`,
      };
    }
  };

  // Compute warm/cool tint overlay for realistic smartphone color temperature feel
  const getSmartphoneTintOverlayStyle = (): React.CSSProperties => {
    if (phoneWarmth > 0) {
      return { backgroundColor: `rgba(255, 165, 60, ${(phoneWarmth / 50) * 0.18})` };
    }
    if (phoneWarmth < 0) {
      return { backgroundColor: `rgba(56, 152, 255, ${(Math.abs(phoneWarmth) / 50) * 0.18})` };
    }
    return { backgroundColor: 'transparent' };
  };

  const activeRatioMeta =
    PHONE_ASPECT_RATIOS.find((r) => r.id === phoneRatio) || PHONE_ASPECT_RATIOS[0];

  const getWarmthLabel = (val: number) => {
    if (val > 5) return `따뜻하게 +${val}`;
    if (val < -5) return `차갑게 ${val}`;
    return '표준 (0)';
  };

  const getCameraFilterClass = () => {
    const ev = CAMERA_EV_STEPS[evIdx].brightnessClass;
    const tone = CAMERA_TONE_STEPS[toneIdx].filterClass;
    return `${ev} ${tone}`;
  };

  return (
    <div className="bg-[#F5F5F7] rounded-[22px] border border-[#D2D2D7]/50 p-6 sm:p-10 space-y-7 apple-card-shadow">
      {/* 1. Header with Device Mode Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-[#D2D2D7]/50">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[12px] font-semibold text-[#0066CC] tracking-wide font-mono-exif uppercase">
              OPTICAL VS SMARTPHONE SIMULATOR
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#0066CC]">
              {deviceMode === 'camera'
                ? '미러리스 물리 다이얼'
                : deviceMode === 'iphone'
                ? '아이폰 비율 · 노출 · 색감'
                : '갤럭시 비율 · 노출 · 색감'}
            </span>
          </div>
          <h4 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#1D1D1F] leading-[1.15]">
            카메라 vs 휴대폰 실전 설정 시뮬레이터
          </h4>
          <p className="text-xs sm:text-[14px] text-[#86868B] mt-1 leading-[1.47]">
            {isSmartphoneMode
              ? '휴대폰의 핵심 조작인 비율(4:3·16:9·9:16·1:1), 노출(±EV), 따뜻하게/차갑게 색감을 실시간으로 맞춰보세요.'
              : `${selectedCameraName}의 물리적 조리개 날개와 기계식 셔터스피드 다이얼을 직접 돌려보세요.`}
          </p>
        </div>

        {/* 3-Way Device Switcher */}
        <div className="inline-flex p-1 bg-white rounded-full border border-[#D2D2D7]/60 shadow-xs self-start lg:self-center gap-1">
          <button
            type="button"
            onClick={() => setDeviceMode('camera')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs sm:text-[13px] font-medium rounded-full transition-all cursor-pointer ${
              deviceMode === 'camera'
                ? 'bg-[#1D1D1F] text-white shadow-xs font-semibold'
                : 'text-[#86868B] hover:text-[#1D1D1F]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>미러리스 카메라</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode('iphone')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs sm:text-[13px] font-medium rounded-full transition-all cursor-pointer ${
              deviceMode === 'iphone'
                ? 'bg-[#0066CC] text-white shadow-xs font-semibold'
                : 'text-[#86868B] hover:text-[#1D1D1F]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>아이폰</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode('galaxy')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs sm:text-[13px] font-medium rounded-full transition-all cursor-pointer ${
              deviceMode === 'galaxy'
                ? 'bg-[#161617] text-[#2997FF] shadow-xs font-semibold'
                : 'text-[#86868B] hover:text-[#1D1D1F]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>갤럭시</span>
          </button>
        </div>
      </div>

      {/* 2. Key Differentiation Strip */}
      <div className="p-4 rounded-[16px] bg-white border border-[#D2D2D7]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start sm:items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#0066CC] shrink-0 mt-1 sm:mt-0" />
          <p className="text-[#1D1D1F] leading-relaxed">
            <strong className="font-semibold text-[#0066CC]">설정 구조 차이: </strong>
            {deviceMode === 'camera' ? (
              <>
                카메라는 <strong>조리개(F1.8~F8)</strong>와 <strong>셔터스피드(1/1000s~2s)</strong>로 물리적인 빛과 심도를 제어합니다.
              </>
            ) : (
              <>
                휴대폰은 복잡한 조리개/셔터 대신 <strong>화면 비율(4:3·16:9·9:16 세로·1:1)</strong>, <strong>터치 노출(±2.0 EV)</strong>, <strong>색감 온도(따뜻하게 ↔ 차갑게)</strong>와 배율만으로 3초 만에 분위기를 바꿉니다.
              </>
            )}
          </p>
        </div>
        <span className="text-[11px] font-mono-exif text-[#86868B] shrink-0 self-end sm:self-center">
          {deviceMode === 'camera' ? '3:2 Optical Hardware' : `${phoneRatio} · ${phoneEv >= 0 ? `+${phoneEv.toFixed(1)}` : phoneEv.toFixed(1)} EV · ${getWarmthLabel(phoneWarmth)}`}
        </span>
      </div>

      {/* 3. Interactive Viewport + Device Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Viewfinder */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div
            className={`relative rounded-[20px] overflow-hidden bg-[#0E0E10] border border-[#27272A] shadow-inner select-none flex items-center justify-center ${
              isSmartphoneMode && phoneRatio === '9:16'
                ? 'h-[400px] sm:h-[440px] py-3 px-4'
                : 'aspect-video'
            }`}
          >
            {isSmartphoneMode ? (
              /* Smartphone Frame with Real Live Aspect Ratio Cropping */
              <div
                className={`relative overflow-hidden transition-all duration-300 shadow-2xl ${
                  phoneRatio === '9:16'
                    ? 'rounded-[22px] border-2 border-white/25'
                    : 'border-x border-white/15'
                } ${activeRatioMeta.containerClass}`}
              >
                <div
                  className="w-full h-full transition-all duration-150"
                  style={getSmartphoneInlineStyle()}
                >
                  <ResilientImage
                    src={customVerticalSrc ? customVerticalSrc.src : SCENE_META[previewScene].src}
                    alt="휴대폰 뷰파인더 시뮬레이션"
                    className={`w-full h-full object-cover transition-transform duration-300 ${PHONE_ZOOM_LEVELS[phoneZoomIdx].scaleClass}`}
                    style={{
                      objectPosition: phoneRatio === '16:9' ? 'center center' : `${phoneCropX}% center`,
                    }}
                  />
                </div>

                {/* Warm / Cool Tint Layer */}
                <div
                  className="pointer-events-none absolute inset-0 transition-colors duration-150 mix-blend-soft-light"
                  style={getSmartphoneTintOverlayStyle()}
                />

                {/* Top Phone Camera Status Bar */}
                <div
                  className={`absolute top-0 inset-x-0 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between text-white font-mono-exif ${
                    phoneRatio === '9:16' ? 'px-2.5 py-2 text-[10px]' : 'px-3.5 py-2.5 text-[11px]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-white/15 font-semibold">
                      {phoneRatio}
                    </span>
                    {deviceMode === 'iphone' && (
                      <button
                        type="button"
                        onClick={() => setIphoneLivePhoto((prev) => !prev)}
                        className={`px-1.5 py-0.5 rounded-full font-semibold transition-colors cursor-pointer ${
                          iphoneLivePhoto
                            ? 'bg-yellow-400/25 text-yellow-300 border border-yellow-400/40'
                            : 'text-white/50'
                        }`}
                      >
                        LIVE
                      </button>
                    )}
                    {deviceMode === 'galaxy' && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#2997FF]/25 text-[#2997FF] border border-[#2997FF]/40 font-semibold">
                        PRO
                      </span>
                    )}
                  </div>

                  {phoneAeLocked && (
                    <button
                      type="button"
                      onClick={() => setPhoneAeLocked((prev) => !prev)}
                      className="px-2 py-0.5 rounded-full bg-yellow-400 text-black font-bold text-[10px] cursor-pointer whitespace-nowrap"
                    >
                      AE/AF
                    </button>
                  )}

                  {phoneRatio !== '9:16' && (
                    <span className="px-2 py-0.5 rounded-full bg-black/50 text-white/90">
                      {getWarmthLabel(phoneWarmth)}
                    </span>
                  )}
                </div>

                {/* Center Focus Box & Dynamic Vertical Sun/Exposure Indicator */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className={`relative border border-yellow-400/85 rounded-sm ${
                      phoneRatio === '9:16' ? 'w-16 h-16' : 'w-24 h-24'
                    }`}
                  >
                    <div className="absolute -top-0.5 -left-0.5 w-2.5 h-2.5 border-t-2 border-l-2 border-yellow-400" />
                    <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 border-t-2 border-r-2 border-yellow-400" />
                    <div className="absolute -bottom-0.5 -left-0.5 w-2.5 h-2.5 border-b-2 border-l-2 border-yellow-400" />
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-b-2 border-r-2 border-yellow-400" />

                    {/* Sun Icon Sliding Vertically Based on phoneEv (-2.0 to +2.0) */}
                    <div className="absolute -right-7 top-1/2 -translate-y-1/2 flex flex-col items-center">
                      <div className="w-0.5 h-16 sm:h-20 bg-yellow-400/40 relative rounded-full">
                        <div
                          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-yellow-400 flex items-center justify-center shadow-md transition-all duration-100"
                          style={{ top: `${50 - (phoneEv / 2.0) * 42}%` }}
                        >
                          <Sun className="w-3 h-3 text-black" />
                        </div>
                      </div>
                      <span className="text-[10px] font-mono-exif text-yellow-300 mt-1.5 font-bold whitespace-nowrap bg-black/60 px-1.5 rounded">
                        {phoneEv >= 0 ? `+${phoneEv.toFixed(1)}` : phoneEv.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Phone Lens Multiplier Bar */}
                <div className="absolute bottom-3 inset-x-0 flex items-center justify-center pointer-events-auto">
                  <div className="flex items-center gap-1 p-1 bg-black/65 backdrop-blur-md rounded-full border border-white/20">
                    {PHONE_ZOOM_LEVELS.map((lens, idx) => (
                      <button
                        key={lens.zoom}
                        type="button"
                        onClick={() => setPhoneZoomIdx(idx)}
                        className={`rounded-full font-mono-exif font-bold transition-all flex items-center justify-center cursor-pointer ${
                          phoneRatio === '9:16' ? 'px-1.5 h-6 text-[10px]' : 'px-2 h-7 text-[11px]'
                        } ${
                          phoneZoomIdx === idx
                            ? 'bg-yellow-400 text-black scale-105 shadow-sm'
                            : 'text-white/80 hover:text-white'
                        }`}
                      >
                        {lens.zoom}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid Overlay inside Smartphone Crop Frame */}
                {showGrid && (
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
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
              </div>
            ) : (
              /* Mirrorless Camera 3:2/16:9 Optical Viewfinder */
              <div className="relative w-full h-full overflow-hidden">
                <div className={`w-full h-full transition-all duration-300 ${getCameraFilterClass()}`}>
                  <ResilientImage
                    src={customVerticalSrc ? customVerticalSrc.src : SCENE_META[previewScene].src}
                    alt="미러리스 뷰파인더 시뮬레이션"
                    className={`w-full h-full object-cover transition-all duration-300 ${
                      apertureIdx === 0 ? 'scale-[1.03]' : apertureIdx === 3 ? 'scale-100' : 'scale-[1.01]'
                    }`}
                  />
                </div>

                {/* Top Camera HUD */}
                <div className="absolute top-0 inset-x-0 px-5 py-3 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between text-xs text-white/90 font-mono-exif">
                  <span>AF-C · EYE FOCUS</span>
                  <span>{CAMERA_TONE_STEPS[toneIdx].name}</span>
                  <span>RAW+FINE (3:2)</span>
                </div>

                {/* Bottom Camera HUD Bar */}
                <div className="absolute bottom-0 inset-x-0 px-5 py-3.5 bg-gradient-to-t from-black/85 via-black/50 to-transparent flex items-center justify-between text-xs text-white font-mono-exif">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#2997FF]">A-MODE</span>
                    <span>{CAMERA_APERTURE_STEPS[apertureIdx].value}</span>
                    <span className="text-white/40">·</span>
                    <span>{CAMERA_SHUTTER_STEPS[shutterIdx].value}</span>
                    <span className="text-white/40">·</span>
                    <span>{CAMERA_EV_STEPS[evIdx].value}</span>
                    <span className="text-white/40">·</span>
                    <span>{CAMERA_TONE_STEPS[toneIdx].temp}</span>
                  </div>
                  <span className="text-white/70 text-[11px] hidden sm:inline">
                    {customVerticalSrc ? customVerticalSrc.label : SCENE_META[previewScene].label}
                  </span>
                </div>

                {showGrid && (
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                    <div className="border-r border-b border-white/20" />
                    <div className="border-r border-b border-white/20" />
                    <div className="border-b border-white/20" />
                    <div className="border-r border-b border-white/20" />
                    <div className="border-r border-b border-white/20 relative">
                      <div className="absolute right-4 bottom-4 w-9 h-9 border border-[#34D399] flex items-center justify-center">
                        <div className="w-1 h-1 bg-[#34D399]" />
                      </div>
                    </div>
                    <div className="border-b border-white/20" />
                    <div className="border-r border-white/20" />
                    <div className="border-r border-white/20" />
                    <div />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Scene Switcher & Vertical 9:16 Landmark Spots + Grid Toggle */}
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 p-1 bg-white rounded-full border border-[#D2D2D7]/50 max-w-full overflow-x-auto">
                {(Object.keys(SCENE_META) as TechniqueId[]).map((techKey) => (
                  <button
                    key={techKey}
                    type="button"
                    onClick={() => {
                      setCustomVerticalSrc(null);
                      setPreviewScene(techKey);
                      if (techKey.includes('iphone')) setDeviceMode('iphone');
                      else if (techKey.includes('galaxy')) setDeviceMode('galaxy');
                      else setDeviceMode('camera');
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      !customVerticalSrc && previewScene === techKey
                        ? 'bg-[#0066CC] text-white shadow-xs font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {SCENE_META[techKey].shortBtn}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowGrid((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showGrid
                    ? 'border-[#0066CC] bg-[#0066CC] text-white'
                    : 'border-[#D2D2D7] bg-white text-[#86868B] hover:text-[#1D1D1F]'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>3분할 격자 {showGrid ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            {/* Quick Vertical 9:16 Landmark Presets */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[11px] font-semibold text-[#0066CC] whitespace-nowrap shrink-0 mr-1">
                9:16 세로 추천 명소:
              </span>
              {VERTICAL_SPOT_PRESETS.map((vp) => {
                const isActive = customVerticalSrc?.src === vp.src && phoneRatio === '9:16';
                return (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => {
                      if (deviceMode === 'camera') setDeviceMode('iphone');
                      setPhoneRatio('9:16');
                      setPhoneCropX(vp.posX);
                      setCustomVerticalSrc({ src: vp.src, label: vp.label });
                    }}
                    className={`px-3 py-1 text-[11px] font-medium rounded-full border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#1D1D1F] text-white border-[#1D1D1F] font-semibold'
                        : 'bg-white text-[#86868B] hover:text-[#1D1D1F] border-[#D2D2D7]/50'
                    }`}
                  >
                    {vp.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Device-Specific Tactile Controls */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-5 bg-white p-6 rounded-[20px] border border-[#D2D2D7]/50">
          {isSmartphoneMode ? (
            /* =====================================================
               SMARTPHONE CONTROLS: 비율 · 노출 · 따뜻하게/차갑게 · 배율
               ===================================================== */
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#D2D2D7]/40">
                <span className="text-xs font-semibold text-[#0066CC] font-mono-exif uppercase">
                  {deviceMode === 'iphone' ? ' iPHONE CAMERA CONTROLS' : 'GALAXY CAMERA CONTROLS'}
                </span>
                <span className="text-xs text-[#86868B]">비율 · 노출 · 색온도</span>
              </div>

              {/* 1. 화면 비율 (4:3, 16:9, 9:16 세로, 1:1) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-[#0066CC]" />
                    화면 비율 (Aspect Ratio)
                  </span>
                  <span className="font-mono-exif text-[#0066CC] font-semibold">{phoneRatio}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#F5F5F7] rounded-xl border border-[#D2D2D7]/40">
                  {PHONE_ASPECT_RATIOS.map((ratio) => (
                    <button
                      key={ratio.id}
                      type="button"
                      onClick={() => setPhoneRatio(ratio.id)}
                      className={`py-2 px-1 text-[11px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        phoneRatio === ratio.id
                          ? 'bg-white text-[#1D1D1F] shadow-xs ring-1 ring-[#0066CC]/30'
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {ratio.label}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#86868B]">{activeRatioMeta.desc}</p>
                {phoneRatio !== '16:9' && (
                  <div className="flex items-center gap-2 pt-1 text-[11px]">
                    <span className="text-[#86868B] whitespace-nowrap">프레임 좌우 위치:</span>
                    <input
                      type="range"
                      min={10}
                      max={90}
                      value={phoneCropX}
                      onChange={(e) => setPhoneCropX(Number(e.target.value))}
                      aria-label="세로 프레임 좌우 위치 조정"
                      className="flex-1 accent-[#0066CC] cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* 2. 노출 (Exposure Slider -2.0 ~ +2.0 EV) */}
              <div className="space-y-2 p-3.5 rounded-xl bg-[#F5F5F7] border border-[#D2D2D7]/40">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    노출 조절 (Exposure)
                  </span>
                  <span className="font-mono-exif font-bold text-amber-600">
                    {phoneEv >= 0 ? `+${phoneEv.toFixed(1)}` : phoneEv.toFixed(1)} EV
                  </span>
                </div>
                <input
                  type="range"
                  min={-2.0}
                  max={2.0}
                  step={0.1}
                  value={phoneEv}
                  onChange={(e) => setPhoneEv(parseFloat(e.target.value))}
                  aria-label="휴대폰 노출 슬라이더"
                  className="w-full accent-[#0066CC] cursor-pointer"
                />
                <div className="flex items-center justify-between text-[10px] text-[#86868B] font-mono-exif">
                  <button type="button" onClick={() => setPhoneEv(-1.0)} className="hover:text-[#1D1D1F] cursor-pointer">
                    -1.0 (실루엣)
                  </button>
                  <button type="button" onClick={() => setPhoneEv(0)} className="hover:text-[#1D1D1F] cursor-pointer">
                    0.0 (표준)
                  </button>
                  <button type="button" onClick={() => setPhoneEv(0.7)} className="hover:text-[#1D1D1F] cursor-pointer">
                    +0.7 (화사함)
                  </button>
                </div>
              </div>

              {/* 3. 따뜻하게 / 차갑게 (Warm ↔ Cool Tone Slider) */}
              <div className="space-y-2 p-3.5 rounded-xl bg-[#F5F5F7] border border-[#D2D2D7]/40">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D1D1F]">색감 온도 (차갑게 ↔ 따뜻하게)</span>
                  <span
                    className={`font-mono-exif font-bold ${
                      phoneWarmth > 5
                        ? 'text-amber-600'
                        : phoneWarmth < -5
                        ? 'text-[#0066CC]'
                        : 'text-[#1D1D1F]'
                    }`}
                  >
                    {getWarmthLabel(phoneWarmth)}
                  </span>
                </div>
                <div className="relative pt-1">
                  <div className="h-2 rounded-full bg-gradient-to-r from-sky-500 via-gray-300 to-amber-500 mb-2" />
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    step={5}
                    value={phoneWarmth}
                    onChange={(e) => setPhoneWarmth(parseInt(e.target.value, 10))}
                    aria-label="색감 온도 따뜻하게 차갑게 슬라이더"
                    className="w-full accent-[#1D1D1F] cursor-pointer"
                  />
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setPhoneWarmth(-30)}
                    className={`py-1.5 text-[11px] font-semibold rounded-lg border transition-all cursor-pointer ${
                      phoneWarmth <= -20
                        ? 'bg-sky-50 border-sky-400 text-[#0066CC]'
                        : 'bg-white border-[#D2D2D7]/50 text-[#86868B] hover:text-[#1D1D1F]'
                    }`}
                  >
                    ❄️ 차갑게 (-30)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhoneWarmth(0)}
                    className={`py-1.5 text-[11px] font-semibold rounded-lg border transition-all cursor-pointer ${
                      phoneWarmth > -20 && phoneWarmth < 20
                        ? 'bg-white border-[#1D1D1F] text-[#1D1D1F]'
                        : 'bg-white border-[#D2D2D7]/50 text-[#86868B] hover:text-[#1D1D1F]'
                    }`}
                  >
                    표준 (0)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhoneWarmth(30)}
                    className={`py-1.5 text-[11px] font-semibold rounded-lg border transition-all cursor-pointer ${
                      phoneWarmth >= 20
                        ? 'bg-amber-50 border-amber-400 text-amber-700'
                        : 'bg-white border-[#D2D2D7]/50 text-[#86868B] hover:text-[#1D1D1F]'
                    }`}
                  >
                    ☀️ 따뜻하게 (+30)
                  </button>
                </div>
              </div>

              {/* 4. 가상 심도 / 인물 블러 & 배율 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D1D1F]">
                    {deviceMode === 'iphone' ? '인물 가상 심도 (f/값)' : '인물 블러 강도'}
                  </span>
                  <span className="font-mono-exif text-[#0066CC] font-semibold">
                    {deviceMode === 'iphone'
                      ? PHONE_DEPTH_STEPS[phoneDepthIdx].fStop
                      : PHONE_DEPTH_STEPS[phoneDepthIdx].galaxyBlur}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1 p-1 bg-[#F5F5F7] rounded-xl border border-[#D2D2D7]/40">
                  {PHONE_DEPTH_STEPS.map((item, idx) => (
                    <button
                      key={item.fStop}
                      type="button"
                      onClick={() => setPhoneDepthIdx(idx)}
                      className={`py-1.5 text-xs font-mono-exif font-semibold rounded-lg transition-all cursor-pointer ${
                        phoneDepthIdx === idx
                          ? 'bg-white text-[#1D1D1F] shadow-xs'
                          : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {deviceMode === 'iphone' ? item.fStop : item.galaxyBlur}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#86868B]">{PHONE_DEPTH_STEPS[phoneDepthIdx].desc}</p>
              </div>
            </div>
          ) : (
            /* =====================================================
               MIRRORLESS CAMERA CONTROLS: 물리 조리개 · 셔터 · ±EV · 필름
               ===================================================== */
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#D2D2D7]/40">
                <span className="text-xs font-semibold text-[#1D1D1F] font-mono-exif uppercase">
                  MIRRORLESS HARDWARE DIALS
                </span>
                <span className="text-xs text-[#86868B]">물리 렌즈 링 &amp; 셔터</span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D1D1F]">물리 조리개 링 (Aperture)</span>
                  <span className="font-mono-exif text-[#0066CC] font-semibold">
                    {CAMERA_APERTURE_STEPS[apertureIdx].value}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1 p-1 bg-[#F5F5F7] rounded-xl border border-[#D2D2D7]/40">
                  {CAMERA_APERTURE_STEPS.map((item, idx) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setApertureIdx(idx)}
                      className={`py-1.5 text-xs font-mono-exif font-semibold rounded-lg transition-all cursor-pointer ${
                        apertureIdx === idx ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {item.value}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#86868B]">{CAMERA_APERTURE_STEPS[apertureIdx].dofText}</p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D1D1F]">기계식 셔터스피드 다이얼</span>
                  <span className="font-mono-exif text-[#0066CC] font-semibold">
                    {CAMERA_SHUTTER_STEPS[shutterIdx].value}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1 p-1 bg-[#F5F5F7] rounded-xl border border-[#D2D2D7]/40">
                  {CAMERA_SHUTTER_STEPS.map((item, idx) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setShutterIdx(idx)}
                      className={`py-1.5 text-xs font-mono-exif font-semibold rounded-lg transition-all cursor-pointer ${
                        shutterIdx === idx ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {item.value}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#86868B]">{CAMERA_SHUTTER_STEPS[shutterIdx].motionText}</p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D1D1F]">노출보정 다이얼 (±EV Dial)</span>
                  <span className="font-mono-exif text-[#0066CC] font-semibold">
                    {CAMERA_EV_STEPS[evIdx].value}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 p-1 bg-[#F5F5F7] rounded-xl border border-[#D2D2D7]/40">
                  {CAMERA_EV_STEPS.map((item, idx) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setEvIdx(idx)}
                      className={`py-1.5 text-xs font-mono-exif font-semibold rounded-lg transition-all cursor-pointer ${
                        evIdx === idx ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {item.value}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#86868B]">{CAMERA_EV_STEPS[evIdx].desc}</p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D1D1F]">필름 시뮬레이션 / 컬러 프로파일</span>
                  <span className="font-mono-exif text-[#86868B]">{CAMERA_TONE_STEPS[toneIdx].temp}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CAMERA_TONE_STEPS.map((tone, idx) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => setToneIdx(idx)}
                      className={`px-3 py-2 text-xs font-medium rounded-xl border text-left transition-all truncate cursor-pointer ${
                        toneIdx === idx
                          ? 'border-[#0066CC] bg-[#F5F5F7] text-[#0066CC] font-semibold'
                          : 'border-[#D2D2D7]/50 text-[#86868B] hover:border-[#86868B]'
                      }`}
                    >
                      {tone.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Outcome Summary */}
          <div className="p-4 rounded-xl bg-[#F5F5F7] text-xs space-y-1.5 border border-[#D2D2D7]/40">
            <span className="font-semibold text-[#1D1D1F] block">
              {isSmartphoneMode
                ? `📱 ${deviceMode === 'iphone' ? '아이폰' : '갤럭시'} 세팅 결과 요약:`
                : '📷 미러리스 촬영 결과 요약:'}
            </span>
            <p className="text-[#86868B] leading-relaxed">
              {isSmartphoneMode ? (
                <>
                  <strong className="text-[#1D1D1F]">{phoneRatio}</strong> 프레임 비율에{' '}
                  <strong className="text-[#1D1D1F]">{PHONE_ZOOM_LEVELS[phoneZoomIdx].label}</strong> 배율,{' '}
                  <strong className="text-[#0066CC]">노출 {phoneEv >= 0 ? `+${phoneEv.toFixed(1)}` : phoneEv.toFixed(1)} EV</strong>와{' '}
                  <strong className="text-[#1D1D1F]">{getWarmthLabel(phoneWarmth)}</strong> 색감으로{' '}
                  {phoneWarmth >= 15
                    ? '따스한 필름·노을 무드의 여행 스냅'
                    : phoneWarmth <= -15
                    ? '맑고 도시적인 쿨톤 감성 사진'
                    : '깔끔하고 선명한 데일리 기록'}{' '}
                  을 완성합니다.
                </>
              ) : (
                <>
                  <strong className="text-[#1D1D1F]">{CAMERA_APERTURE_STEPS[apertureIdx].value}</strong> 실제 물리 조리개로 광학 심도를 제어하고,{' '}
                  <strong className="text-[#1D1D1F]">{CAMERA_SHUTTER_STEPS[shutterIdx].value}</strong> 셔터와{' '}
                  <strong className="text-[#1D1D1F]">{CAMERA_EV_STEPS[evIdx].value}</strong> 노출로 대형 센서 특유의 계조를 담습니다.
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
