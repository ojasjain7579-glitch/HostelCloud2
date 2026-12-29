// Clean empty state illustration, replaces the party emoji
export default function EmptyArt({ size = 88 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true" style={{ display: "block", margin: "0 auto 8px" }}>
      <ellipse cx="48" cy="82" rx="30" ry="5" fill="currentColor" opacity=".08" />
      <path d="M16 54 28 30h40l12 24v20a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V54Z" fill="var(--soft,#EEF2EB)" stroke="var(--line,#D5DDD1)" strokeWidth="2" />
      <path d="M16 54h20a4 4 0 0 1 4 4 8 8 0 0 0 16 0 4 4 0 0 1 4-4h20" stroke="var(--mute,#8DA096)" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="48" cy="22" r="10" fill="var(--ac,#1FCB8D)" opacity=".18" />
      <path d="m43 22 4 4 7-8" stroke="var(--ac,#1FCB8D)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 22l-4-3M76 22l4-3M24 12l-2-4" stroke="var(--mute,#8DA096)" strokeWidth="2" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}
