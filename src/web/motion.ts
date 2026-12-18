import { Spring, runSpringTask } from '../core/spring';

interface MorphingCard {
  el: HTMLElement;
  spring?: Spring;
}

export function resizeWithSpring(item: MorphingCard, before: number): void {
  const node = item.el;
  node.style.removeProperty('height');
  const height = node.offsetHeight;
  if (!before || !height || (before === height && !item.spring)) return;
  if (item.spring) {
    item.spring.to = height;
    return;
  }
  const spring = new Spring(before, { stiffness: 265, damping: 26 });
  spring.to = height;
  item.spring = spring;
  node.style.height = `${before}px`;
  runSpringTask((dt) => {
    const running = node.isConnected && spring.step(dt);
    if (running) node.style.height = `${Math.max(1, spring.x)}px`;
    else {
      node.style.removeProperty('height');
      item.spring = undefined;
    }
    return running;
  });
}

export function getRobotSvg(c: string): string {
  const dot = (x: number, y = 18) => `<circle cx="${x}" cy="${y}" r="2" fill="currentColor"/>`;
  const eyes = dot(12) + dot(20);
  const ant = '<path d="M16 4v6M12 4h8"/>';
  const map: Record<string, string> = {
    wave: `${eyes}${ant}<path d="M2 14l4 4M30 10l-4 4"/>`,
    success: `<path d="M11 18l3 3 7-7"/>${ant}`,
    error: `<path d="M12 16l8 8M20 16l-8 8"/>${ant}`,
    think: `${eyes}<path d="M12 22h8M16 4v6"/>`,
    loading:
      '<circle cx="16" cy="18" r="4" stroke-dasharray="16" stroke-linecap="round"/><path d="M16 4v6"/>',
    sleep: '<path d="M10 18h4M18 18h4M16 4v6"/>',
    shock: `${dot(12, 16)}${dot(20, 16)}${dot(16, 22)}<path d="M16 4v6"/>`,
    search: '<circle cx="14" cy="18" r="4"/><path d="M17 21l4 4M16 4v6"/>',
    headPalm: `${dot(12)}<path d="M18 16h6v6M16 4v6"/>`,
  };
  return `<svg viewBox="0 0 32 32" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"${c === 'loading' ? ' class="gk-spin"' : ''}><rect x="6" y="10" width="20" height="16" rx="4"/>${map[c] ?? eyes + ant}</svg>`;
}
