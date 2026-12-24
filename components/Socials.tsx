const ICONS: Record<string, [string, React.ReactNode]> = {
  youtube: ["YouTube", <path key="p" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.200C.5 9.100.500 12 .500 12s0 2.900.500 4.800a3 3 0 0 0 2.100 2.100c1.900.500 8.900.500 8.900.500s7 0 8.900-.500a3 3 0 0 0 2.100-2.100c.500-1.900.500-4.800.500-4.800s0-2.900-.500-4.800ZM9.700 15.300V8.700L15.500 12l-5.800 3.300Z" />],
  tiktok: ["TikTok", <path key="p" d="M16.500 2h-3.300v13.400a2.900 2.900 0 1 1-2-2.800V9.200a6.200 6.200 0 1 0 5.300 6.200V8.600c1.300.900 2.800 1.400 4.500 1.400V6.700c-2.500 0-4.500-2.100-4.500-4.700Z" />],
  instagram: ["Instagram", <path key="p" fillRule="evenodd" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9Zm0 2a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5ZM17.300 5.500a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400Z" />],
  linktree: ["Linktree", <path key="p" d="M10.600 16.500h2.800V23h-2.800v-6.500ZM5 8.200h4.200L6.200 5.300 8 3.500l2.600 3V1h2.800v5.500l2.600-3 1.800 1.800-3 2.900H19v2.600h-4.300l3.100 3-1.800 1.800-4-4.100-4 4.100-1.800-1.800 3.100-3H5V8.200Z" />],
};

export default function Socials({ links, size = 18 }: { links: Record<string, string>; size?: number }) {
  return (
    <ul className="flex items-center gap-4">
      {Object.entries(ICONS).filter(([k]) => links[k]).map(([k, [label, path]]) => (
        <li key={k}>
          <a href={links[k]} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="block opacity-90 hover:opacity-100">
            <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{path}</svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
