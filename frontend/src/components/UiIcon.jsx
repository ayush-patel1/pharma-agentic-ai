const paths = {
  atom: <><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></>,
  home: <><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  file: <><path d="M14 3H5v18h14V8zM14 3v5h5M8 12h8M8 16h8"/></>,
  chat: <path d="M20 16a2 2 0 0 1-2 2H9l-5 3v-5a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2zM8 10h.01M12 10h.01M16 10h.01"/>,
  graph: <><circle cx="12" cy="4" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 7v2.5M10 14l-3 2M14 14l3 2M7.5 18h9"/></>,
  report: <><path d="M5 3h14v18H5zM8 17v-4M12 17V8M16 17v-6"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/></>,
  workspace: <><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  bolt: <path d="m13 2-9 12h7l-1 8 10-12h-7z"/>,
  folder: <path d="M3 6h7l2 2h9v12H3z"/>,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
  reset: <><path d="M3 12a9 9 0 1 1 3 7M3 5v7h7"/></>,
  play: <path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none"/>,
  pause: <><path d="M9 5v14M15 5v14"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
  shield: <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="m8 12 3 3 5-5"/></>,
}
export default function UiIcon({name, size = 20, ...props}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>{paths[name] || paths.atom}</svg>
}
