import React, { useEffect, useRef, useState } from 'react';
import { Check, Link2, Share2, Users, X } from 'lucide-react';

interface SpringState {
  x: number;
  v: number;
  t: number;
  k: number;
  c: number;
}

interface MemberItem {
  id: string;
  el: HTMLButtonElement;
  name: string;
  av: number;
  X: SpringState;
  K: SpringState;
  L: SpringState;
  out: boolean;
}

interface FlyerItem {
  el: HTMLDivElement;
  name: string;
  av: number;
  t: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  w0: number;
}

interface RollItem {
  el: HTMLSpanElement;
  y: SpringState;
  o: SpringState;
  dead: boolean;
}

const GAP = 20;
const MAXF = 5;
const FLY_SIZE = 26;
const STORAGE_KEY = 'fj_shared_members_v1';

const INITIAL_SHARERS: Array<{ name: string; av: number }> = [
  { name: '김민지', av: 2 },
  { name: '이도현', av: 9 },
  { name: '박서연', av: 1 },
  { name: '정준호', av: 6 },
  { name: '최하은', av: 3 },
  { name: '강우진', av: 7 },
];

export const ShareCommunityCard: React.FC = () => {
  const cardRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLSpanElement>(null);
  const moreNumRef = useRef<HTMLSpanElement>(null);
  const cntRef = useRef<HTMLSpanElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const mailRef = useRef<HTMLInputElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);

  const [emailInput, setEmailInput] = useState('');
  const [isBad, setIsBad] = useState(false);
  const [sentState, setSentState] = useState<'idle' | 'sent'>('idle');
  const [copiedLink, setCopiedLink] = useState(false);
  const [viewerCount, setViewerCount] = useState(34);
  const [sharerCount, setSharerCount] = useState(INITIAL_SHARERS.length);
  const [hoveredMember, setHoveredMember] = useState<string | null>(null);
  const [lastActionNotice, setLastActionNotice] = useState<string | null>(null);

  const triggerInviteRef = useRef<((email: string, customLabel?: string) => void) | null>(null);
  const clearBadRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const viewerInterval = window.setInterval(() => {
      setViewerCount((prev) => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        return Math.max(27, Math.min(44, prev + delta));
      });
    }, 5200);
    return () => window.clearInterval(viewerInterval);
  }, []);

  useEffect(() => {
    const cardEl = cardRef.current;
    const stackEl = stackRef.current;
    const moreEl = moreRef.current;
    const moreNumEl = moreNumRef.current;
    const cntEl = cntRef.current;
    const formEl = formRef.current;
    const mailEl = mailRef.current;
    const goEl = goRef.current;

    if (!cardEl || !stackEl || !moreEl || !moreNumEl || !cntEl || !formEl || !mailEl || !goEl) {
      return;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = (x: number, k = 400, c = 30): SpringState => ({ x, v: 0, t: x, k, c });
    const tune = (s: SpringState, k: number, c: number) => {
      s.k = k;
      s.c = reduceMotion ? 2 * Math.sqrt(k) : c;
    };
    const step = (s: SpringState, dt: number) => {
      const a = -s.k * (s.x - s.t) - s.c * s.v;
      s.v += a * dt;
      s.x += s.v * dt;
    };
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

    const T_POP: [number, number] = [520, 16];
    const T_SOFT: [number, number] = [260, 24];
    const T_FADE: [number, number] = [420, 32];
    const T_SETTLE: [number, number] = [280, 22];

    const createRoller = (el: HTMLElement, h: number) => {
      let items: RollItem[] = [];
      let cur: string | null = null;
      return {
        set(key: string, label: string) {
          if (key === cur) return;
          const up = cur == null ? 0 : 1;
          items.forEach((o) => {
            o.y.t = -h;
            o.o.t = 0;
            o.dead = true;
            tune(o.y, 680, 40);
          });
          const sp = document.createElement('span');
          sp.textContent = label;
          sp.style.position = 'absolute';
          sp.style.top = '0';
          sp.style.lineHeight = `${h}px`;
          sp.style.whiteSpace = 'nowrap';
          sp.style.willChange = 'transform,opacity';
          if (el === cntEl) {
            sp.style.right = '0';
          } else {
            sp.style.left = '0';
            sp.style.right = '0';
            sp.style.textAlign = 'center';
          }
          el.appendChild(sp);

          const o: RollItem = { el: sp, y: S(up * h), o: S(up ? 0 : 1), dead: false };
          tune(o.y, ...T_FADE);
          tune(o.o, ...T_FADE);
          o.y.t = 0;
          o.o.t = 1;
          items.push(o);
          cur = key;
        },
        step(dt: number) {
          items.forEach((o) => {
            step(o.y, dt);
            step(o.o, dt);
          });
          items = items.filter((o) => {
            if (o.dead && o.o.x < 0.02) {
              o.el.remove();
              return false;
            }
            return true;
          });
        },
        render() {
          items.forEach((o) => {
            o.el.style.transform = `translateY(${o.y.x.toFixed(2)}px)`;
            const v = clamp(o.o.x, 0, 1);
            o.el.style.opacity = v.toFixed(3);
            o.el.style.filter = v > 0.98 ? '' : `blur(${((1 - v) * 2).toFixed(2)}px)`;
          });
        },
        cleanup() {
          items.forEach((o) => o.el.remove());
          items = [];
        },
      };
    };

    const cntRoll = createRoller(cntEl, 18);
    const moreRoll = createRoller(moreNumEl, FLY_SIZE);

    let members: MemberItem[] = [];
    let flyers: FlyerItem[] = [];
    let avNext = 4;
    let hover: MemberItem | null = null;
    let sentTimer: number | null = null;
    let badTimer: number | null = null;

    const SH = S(0);
    const MO = S(0);
    const MX = S(MAXF * GAP);
    tune(SH, 700, 12);
    tune(MO, ...T_POP);
    tune(MX, ...T_SOFT);

    const live = () => members.filter((m) => !m.out);

    const persistMembers = () => {
      try {
        const snapshot = live().map((m) => ({ name: m.name, av: m.av }));
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignore storage errors
      }
    };

    const syncCount = () => {
      const n = live().length + flyers.length;
      setSharerCount(n);
      if (hover && !hover.out) {
        cntRoll.set(`hover:${hover.id}`, `${hover.name} · 제외`);
      } else {
        cntRoll.set(`cnt:${n}`, `${n}명 공유 중`);
      }
    };

    const relayout = (openSlots = 0) => {
      const l = live();
      l.forEach((m, i) => {
        const shown = i + openSlots < MAXF;
        m.X.t = (i + openSlots) * GAP;
        m.K.t = shown ? 1 : 0;
        m.el.style.zIndex = String(20 - i);
        m.el.tabIndex = shown ? 0 : -1;
        m.el.setAttribute('aria-label', `${m.name} 공유 기록 삭제`);
      });
      const extra = l.length + openSlots - MAXF;
      MO.t = extra > 0 ? 1 : 0;
      if (extra > 0) {
        moreRoll.set(`+${extra}`, `+${extra}`);
      }
      MX.t = Math.min(MAXF, l.length + openSlots) * GAP;
      syncCount();
    };

    const removeMember = (m: MemberItem) => {
      if (m.out) return;
      m.out = true;
      m.K.t = 0;
      m.L.t = 0;
      m.el.tabIndex = -1;
      m.el.style.pointerEvents = 'none';
      if (hover === m) {
        hover = null;
        setHoveredMember(null);
      }
      relayout();
      persistMembers();
    };

    const setHoverMember = (m: MemberItem | null) => {
      hover = m;
      setHoveredMember(m ? m.name : null);
      syncCount();
    };

    const addMember = (name: string, av: number, at?: number, instant = false) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'absolute left-0 top-[1px] w-[30px] h-[30px] p-[2px] border-0 rounded-full bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066CC] focus-visible:outline-offset-1';
      btn.style.willChange = 'transform';

      const avSpan = document.createElement('span');
      avSpan.className = 'av-mesh relative block w-full h-full rounded-full overflow-hidden';
      avSpan.setAttribute('data-av', String(av));

      const xOverlay = document.createElement('span');
      xOverlay.className =
        'av-close-overlay absolute inset-[2px] rounded-full opacity-0 hover:opacity-100 focus:opacity-100 grid place-items-center transition-opacity duration-150 bg-black/45 text-white';
      xOverlay.innerHTML =
        '<svg viewBox="0 0 24 24" class="w-[11px] h-[11px]" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';

      btn.appendChild(avSpan);
      btn.appendChild(xOverlay);
      stackEl.appendChild(btn);

      const currentLive = live();
      const idx = at === undefined ? currentLive.length : at;
      const m: MemberItem = {
        id: `${name}-${Date.now()}-${Math.random()}`,
        el: btn,
        name,
        av,
        X: S(idx * GAP),
        K: S(instant ? 1 : 0.001),
        L: S(0),
        out: false,
      };
      tune(m.X, ...T_SOFT);
      tune(m.K, ...T_POP);
      tune(m.L, ...T_SETTLE);
      m.K.t = 1;

      btn.addEventListener('click', () => removeMember(m));
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') {
          xOverlay.style.opacity = '1';
          setHoverMember(m);
        }
      });
      btn.addEventListener('pointerleave', () => {
        xOverlay.style.opacity = '0';
        if (hover === m) setHoverMember(null);
      });
      btn.addEventListener('focus', () => {
        xOverlay.style.opacity = '1';
        setHoverMember(m);
      });
      btn.addEventListener('blur', () => {
        xOverlay.style.opacity = '0';
        if (hover === m) setHoverMember(null);
      });

      const targetMember = currentLive[idx];
      const insertPos = targetMember ? members.indexOf(targetMember) : -1;
      if (insertPos > -1) {
        members.splice(insertPos, 0, m);
      } else {
        members.push(m);
      }
      relayout();
      return m;
    };

    let seed = INITIAL_SHARERS;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          seed = parsed;
        }
      }
    } catch {
      seed = INITIAL_SHARERS;
    }
    seed.forEach((item) => addMember(item.name, item.av, undefined, true));

    const isValidEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(val);

    clearBadRef.current = () => {
      setIsBad(false);
    };

    triggerInviteRef.current = (rawValue: string, customLabel?: string) => {
      const v = rawValue.trim();
      const isQuickLink = Boolean(customLabel);

      if (!isQuickLink && !isValidEmail(v)) {
        SH.v += 360;
        setIsBad(true);
        if (badTimer) window.clearTimeout(badTimer);
        badTimer = window.setTimeout(() => setIsBad(false), 1800);
        return;
      }

      const cardRect = cardEl.getBoundingClientRect();
      const inputRect = (isQuickLink ? goEl : mailEl).getBoundingClientRect();
      const stackRect = stackEl.getBoundingClientRect();

      const fly = document.createElement('div');
      fly.className =
        'absolute left-0 top-0 h-[26px] rounded-full bg-[#E5E5EA] pointer-events-none z-30';
      fly.style.willChange = 'transform,width';

      const av = avNext;
      do {
        avNext = (avNext % 12) + 1;
      } while ([2, 9, 1].includes(avNext));

      const tx = document.createElement('span');
      tx.className =
        'absolute left-[10px] top-0 leading-[26px] text-[12px] font-medium text-[#1D1D1F] whitespace-nowrap';
      tx.style.willChange = 'opacity,filter';
      tx.textContent = isQuickLink ? '링크 복사됨' : v;

      const flyAv = document.createElement('span');
      flyAv.className = 'av-mesh absolute inset-0 rounded-full';
      flyAv.setAttribute('data-av', String(av));
      flyAv.style.transform = 'scale(0)';
      flyAv.style.willChange = 'transform';

      fly.appendChild(tx);
      fly.appendChild(flyAv);
      cardEl.appendChild(fly);

      const tw = tx.offsetWidth;
      const derivedName = isQuickLink
        ? customLabel!
        : v
            .split('@')[0]
            .split(/[._-]/)
            .map((p) => p.replace(/^./, (c) => c.toUpperCase()))
            .join(' ');

      flyers.push({
        el: fly,
        name: derivedName,
        av,
        t: 0,
        x0: inputRect.left - cardRect.left + 4,
        y0: inputRect.top - cardRect.top + 4,
        x1: stackRect.left - cardRect.left + 2,
        y1: stackRect.top - cardRect.top + 3,
        w0: Math.min(Math.max(inputRect.width - 8, 72), tw + 20),
      });

      if (!isQuickLink) {
        setEmailInput('');
      }
      relayout(flyers.length);

      setSentState('sent');
      setLastActionNotice(
        isQuickLink
          ? '초대 링크를 복사했습니다.'
          : `${derivedName}님에게 출사 가이드를 공유했습니다.`
      );
      if (sentTimer) window.clearTimeout(sentTimer);
      sentTimer = window.setTimeout(() => {
        setSentState('idle');
      }, 1600);

      try {
        const shareText = `[FRAME & JOURNEY] 빛을 아는 순간, 모든 여행은 영화가 됩니다. 나만의 카메라 진단 & 출사 스케줄러: ${window.location.href}`;
        navigator.clipboard?.writeText(shareText);
      } catch {
        // Clipboard permission ignored silently
      }
    };

    const io = (u: number) =>
      u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    const out = (u: number) => 1 - Math.pow(1 - u, 3);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      const sub = 4;
      const sdt = dt / sub;
      for (let k = 0; k < sub; k++) {
        step(SH, sdt);
        step(MO, sdt);
        step(MX, sdt);
        cntRoll.step(sdt);
        moreRoll.step(sdt);

        const l = live();
        const hi = hover ? l.indexOf(hover) : -1;
        l.forEach((m, i) => {
          m.L.t =
            hi < 0
              ? 0
              : i === hi
              ? -4
              : (i < hi ? -1 : 1) * Math.max(0, 4.5 - 1.6 * Math.abs(i - hi));
        });

        members.forEach((m) => {
          step(m.X, sdt);
          step(m.K, sdt);
          step(m.L, sdt);
        });

        members = members.filter((m) => {
          if (m.out && m.K.x < 0.02) {
            m.el.remove();
            return false;
          }
          return true;
        });

        flyers.forEach((f) => {
          f.t += sdt;
        });
        const landed = flyers.filter((f) => f.t >= 0.95);
        if (landed.length) {
          flyers = flyers.filter((f) => f.t < 0.95);
          landed.forEach((f) => {
            f.el.remove();
            const m = addMember(f.name, f.av, flyers.length, true);
            m.K.x = 0.82;
            m.K.v = 0;
            m.X.x = m.X.t;
          });
          persistMembers();
          relayout(flyers.length);
        }
      }

      const l = live();
      const hi = hover ? l.indexOf(hover) : -1;
      members.forEach((m) => {
        const i = l.indexOf(m);
        const lift = i === hi ? m.L.x : 0;
        const side = i === hi ? 0 : m.L.x;
        const scale = Math.max(0, m.K.x * (1 + (i === hi ? -m.L.x * 0.016 : 0)));
        m.el.style.transform = `translate(${(m.X.x + side).toFixed(1)}px,${lift.toFixed(
          2
        )}px) scale(${scale.toFixed(3)})`;
      });

      const mo = Math.max(0, MO.x);
      moreEl.style.transform = `translateX(${MX.x.toFixed(1)}px) scale(${mo.toFixed(3)})`;
      formEl.style.transform = `translateX(${(SH.x * 0.5).toFixed(2)}px)`;

      cntRoll.render();
      moreRoll.render();

      flyers.forEach((f) => {
        const a = clamp(f.t / 0.3, 0, 1);
        const ea = out(a);
        const u = io(clamp((f.t - 0.3) / 0.65, 0, 1));
        const w = f.w0 + (FLY_SIZE - f.w0) * io(a);
        const arc = Math.sin(u * Math.PI);
        const x = f.x0 + (f.x1 - f.x0) * u;
        const y = f.y0 - ea * 4 + (f.y1 - f.y0 + 4) * u - arc * 28;
        f.el.style.width = `${w.toFixed(1)}px`;
        f.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(
          1
        )}px) scale(${(1 + arc * 0.1).toFixed(3)})`;
        const tv = clamp(1 - a * 1.8, 0, 1);
        const txChild = f.el.firstChild as HTMLSpanElement;
        const avChild = f.el.lastChild as HTMLSpanElement;
        if (txChild) {
          txChild.style.opacity = tv.toFixed(3);
          txChild.style.filter = tv > 0.98 ? '' : `blur(${((1 - tv) * 3).toFixed(2)}px)`;
        }
        const p = clamp((f.t - 0.22) / 0.25, 0, 1);
        const pop =
          p <= 0 ? 0 : 1 + Math.sin(p * Math.PI) * 0.18 * (1 - p) - (1 - p) * (1 - p);
        if (avChild) {
          avChild.style.transform = `scale(${Math.max(0, pop).toFixed(3)})`;
        }
      });

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (sentTimer) window.clearTimeout(sentTimer);
      if (badTimer) window.clearTimeout(badTimer);
      cntRoll.cleanup();
      moreRoll.cleanup();
      members.forEach((m) => m.el.remove());
      flyers.forEach((f) => f.el.remove());
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerInviteRef.current?.(emailInput);
  };

  const handleQuickLinkShare = () => {
    setCopiedLink(true);
    triggerInviteRef.current?.('link-share', '나의 공유');
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <div
      ref={cardRef}
      className="relative w-full max-w-[356px] bg-transparent text-left space-y-1.5"
    >
      {/* Frameless Live Viewer & Share Copy integrated directly on the canvas */}
      <div className="flex items-start gap-1.5 text-[11.5px] font-medium text-[#1D1D1F]/80 leading-snug">
        <Users className="w-3.5 h-3.5 text-[#0066CC] shrink-0 mt-0.5" />
        <p>
          지금{' '}
          <span className="font-mono-exif font-semibold text-[#0066CC] tabular-nums">
            {viewerCount}명
          </span>
          이 보고 있고,{' '}
          <span className="font-mono-exif font-semibold text-[#1D1D1F] tabular-nums">
            {sharerCount}명
          </span>
          이 다른 사람들에게 공유 중이거나 공유했습니다.
        </p>
      </div>

      {/* Overlapping Avatar Stack + Rolling Status Line */}
      <div className="flex items-center justify-between gap-2">
        <div
          ref={stackRef}
          className="relative h-[32px] w-[136px] shrink-0"
          aria-label="출사 가이드를 공유한 여행자 목록"
        >
          <span
            ref={moreRef}
            aria-hidden="true"
            className="absolute left-0 top-[1px] w-[30px] h-[30px] p-[2px] rounded-full bg-white grid place-items-center pointer-events-none"
            style={{ willChange: 'transform' }}
          >
            <span
              ref={moreNumRef}
              className="relative block w-full h-[26px] rounded-full bg-[#1D1D1F]/[0.06] overflow-hidden text-[10px] font-bold text-[#1D1D1F] font-mono-exif"
            />
          </span>
        </div>

        <span
          ref={cntRef}
          aria-live="polite"
          title={hoveredMember ? `${hoveredMember} · 클릭 시 제외` : undefined}
          className="relative block flex-1 h-[18px] overflow-hidden text-[11px] font-medium text-[#86868B] font-mono-exif"
        />
      </div>

      {/* Ultra-soft Frameless Pill Input & Share Controls */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="flex items-center gap-1.5"
        style={{ willChange: 'transform' }}
      >
        <input
          ref={mailRef}
          type="email"
          value={emailInput}
          onChange={(e) => {
            setEmailInput(e.target.value);
            if (isBad) clearBadRef.current?.();
          }}
          placeholder="친구 이메일로 공유하기"
          autoComplete="off"
          spellCheck={false}
          aria-label="공유할 친구 이메일 주소"
          className={`flex-1 min-w-0 h-[34px] px-3.5 rounded-full text-[12px] font-medium outline-none transition-colors ${
            isBad
              ? 'bg-[#FF3B30]/[0.08] text-[#FF3B30] placeholder:text-[#FF3B30]/60'
              : 'bg-[#1D1D1F]/[0.045] hover:bg-[#1D1D1F]/[0.065] focus:bg-[#1D1D1F]/[0.07] text-[#1D1D1F] placeholder:text-[#86868B]'
          }`}
        />

        <button
          ref={goRef}
          type="submit"
          className={`h-[34px] px-3.5 rounded-full text-[12px] font-semibold inline-flex items-center justify-center gap-1 transition-all active:scale-95 shrink-0 cursor-pointer whitespace-nowrap ${
            sentState === 'sent'
              ? 'bg-[#34D17A] text-[#04140A]'
              : 'bg-[#1D1D1F]/90 hover:bg-[#1D1D1F] text-white'
          }`}
        >
          {sentState === 'sent' ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>공유됨</span>
            </>
          ) : (
            <>
              <Share2 className="w-3 h-3" />
              <span>공유</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleQuickLinkShare}
          title="초대 링크 복사 및 공유"
          className="h-[34px] px-2.5 rounded-full bg-[#1D1D1F]/[0.045] hover:bg-[#1D1D1F]/[0.08] text-[#1D1D1F]/80 text-[11.5px] font-semibold inline-flex items-center gap-1 transition-all active:scale-95 shrink-0 cursor-pointer whitespace-nowrap"
        >
          {copiedLink ? (
            <>
              <Check className="w-3 h-3 text-[#34D17A]" />
              <span>복사됨</span>
            </>
          ) : (
            <>
              <Link2 className="w-3 h-3 text-[#0066CC]" />
              <span>링크</span>
            </>
          )}
        </button>
      </form>

      {isBad && (
        <p className="text-[11px] font-medium text-[#FF3B30] pl-2">
          올바른 이메일 주소를 입력해주세요
        </p>
      )}
      {!isBad && lastActionNotice && (
        <div className="flex items-center justify-between text-[11px] font-medium text-[#0066CC] pl-2">
          <span>{lastActionNotice}</span>
          <button
            type="button"
            onClick={() => setLastActionNotice(null)}
            aria-label="알림 닫기"
            className="text-[#86868B] hover:text-[#1D1D1F] p-0.5 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
