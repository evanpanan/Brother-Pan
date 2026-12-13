import type {Frame} from './Film';

// The brief determines the palette and event. No automatic fallback to a talking scene.
export const colors={background:'#fff',ink:'#111',accent:'#333'};
export function Art({beat}:Frame):React.JSX.Element{
  throw new Error('请为本期实现实际场景与动作 '+beat.id+'，用 beat.hit 对词');
}
export function CoverArt(_props:{layout:'portrait'|'landscape'}):React.JSX.Element{
  throw new Error('请按横封1440×1080、竖封1080×1440分别画满幅主题场景，为居中头像和标题留出自然负空间，不重复放字');
}
