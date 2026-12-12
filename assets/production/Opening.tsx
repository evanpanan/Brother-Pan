import type {Frame} from './Film';

// The brief determines the palette and event. No automatic fallback to a talking scene.
export const colors={background:'#fff',ink:'#111',accent:'#333'};
export function Art({beat}:Frame):React.JSX.Element{
  throw new Error('请为本期实现实际场景与动作 '+beat.id+'，用 beat.hit 对词');
}
export function CoverArt(_props:{layout:'portrait'|'landscape'}):React.JSX.Element{
  throw new Error('请将本期事件主体重排在 900×900 内，勿重复放标题');
}
