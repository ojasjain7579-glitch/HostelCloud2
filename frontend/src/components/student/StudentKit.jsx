import { useEffect, useRef } from "react";

export const INK = "#0F1F1C";
export const H = { fontFamily: "'Bricolage Grotesque', 'Source Sans 3', sans-serif", letterSpacing: "-0.02em" };
export const HAND = { fontFamily: "'Caveat', cursive" };
export const stk = (o = 4) => ({ border: "3px solid " + INK, boxShadow: o + "px " + o + "px 0 " + INK });
export const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function KitCSS() {
  return (
    <style>{`
      @keyframes skIn{from{opacity:0;transform:translateY(22px) scale(.97)}to{opacity:1;transform:none}}
      @keyframes skFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
      @keyframes skShine{from{transform:translateX(-120%) skewX(-18deg)}to{transform:translateX(420%) skewX(-18deg)}}
      .sk-in{animation:skIn .6s cubic-bezier(.2,.8,.2,1) both}
      .sk-float{animation:skFloat 4s ease-in-out infinite}
      .sk-shine{animation:skShine 4.5s ease-in-out 1s infinite}
      .sk-lift{transition:transform .22s ease,box-shadow .22s ease}
      .sk-lift:hover{transform:translate(-3px,-4px);box-shadow:8px 8px 0 ${INK}!important}
      @media (prefers-reduced-motion: reduce){.sk-in,.sk-float,.sk-shine{animation:none!important}.sk-lift{transition:none}}
    `}</style>
  );
}

export function PageHead({ hand, title, sub, right }) {
  return (
    <div className="sk-in flex items-end justify-between flex-wrap gap-4">
      <div>
        <p className="text-3xl text-[#FF6A3D] leading-none" style={HAND}>{hand}</p>
        <h2 className="text-3xl md:text-4xl font-extrabold" style={H}>{title}</h2>
        {sub && <p className="text-sm text-[#0F1F1C]/60 mt-1">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Empty({ icon, title, text, children }) {
  return (
    <div className="sk-in bg-white rounded-3xl text-center py-16 px-6" style={stk(5)}>
      <div className="sk-float text-6xl text-[#0F1F1C]/25 flex justify-center">{icon}</div>
      <p className="mt-3 font-extrabold text-xl" style={H}>{title}</p>
      <p className="text-sm text-[#0F1F1C]/60 mt-1 mb-4">{text}</p>
      {children}
    </div>
  );
}

export function Loading({ text = "Loading..." }) {
  return (
    <div className="text-center py-20 text-[#0F1F1C]/50">
      <div className="w-10 h-10 border-4 border-[#7DF9C1] border-t-[#0F1F1C] rounded-full animate-spin mx-auto mb-4" />{text}
    </div>
  );
}

export function ErrorBox({ children }) {
  return <div className="bg-white text-[#FF6A3D] font-bold text-sm rounded-2xl px-4 py-3" style={stk(3)}>{children}</div>;
}

export function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.opacity = 0; el.style.transform = "translateY(26px)";
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.style.transition = "opacity .7s ease " + delay + "ms, transform .7s cubic-bezier(.2,.8,.2,1) " + delay + "ms"; el.style.opacity = 1; el.style.transform = "none"; io.disconnect(); }
    }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return <div ref={ref} className={className}>{children}</div>;
}
