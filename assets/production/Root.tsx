import {Composition, Still} from 'remotion';
import {Film, episode, lines} from './Film';
import {CoverArt, colors} from './Opening';
import {EpisodeFonts} from './EpisodeFonts';
import {SceneCover,publishCoverSize} from './library/PublishCover';
import brand from '../brand.json';

const cover=(layout:keyof typeof publishCoverSize)=>()=> <><EpisodeFonts/>
  <SceneCover layout={layout} title={lines} colors={colors} account={episode.account}
    placement={episode.coverLayouts?.[layout]}>
    <CoverArt layout={layout}/>
  </SceneCover></>;
const Portrait=cover('portrait'), Landscape=cover('landscape');
export const Root=()=> <>
  <Composition id="BrotherPan" component={Film} width={brand.format.width} height={brand.format.height}
    fps={episode.fps} durationInFrames={Math.max(1,...episode.scenes.map(s=>s.start+s.frames))}/>
  <Still id="BrotherPanPortrait" component={Portrait} {...publishCoverSize.portrait}/>
  <Still id="BrotherPanLandscape" component={Landscape} {...publishCoverSize.landscape}/>
</>;
