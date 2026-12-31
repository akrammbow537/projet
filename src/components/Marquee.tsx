import Sticker, { type StickerProps } from "./Sticker";

export default function Transition({ items }: { items: StickerProps[] }) {
  return (
    <div className="relative z-10 -my-9 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 md:gap-x-12">
      {items.map((s, i) => <Sticker key={s.text} delay={i * 0.08} rotate={i % 2 ? 6 : -6} {...s} />)}
    </div>
  );
}
