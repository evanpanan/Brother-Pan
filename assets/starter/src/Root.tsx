import {Composition,Still} from 'remotion';
import {Film} from './Film';
import {DemoCover} from './Opening';
import {publishCoverSize} from './library/PublishCover';
import episode from './episode.json';
import brand from '../brand.json';

const Portrait=()=> <DemoCover layout="portrait"/>;
const Landscape=()=> <DemoCover layout="landscape"/>;
export const Root=()=> <>
  <Composition id="BrotherPan" component={Film} width={brand.format.width} height={brand.format.height}
    fps={episode.fps} durationInFrames={Math.max(...episode.scenes.map(s=>s.start+s.frames))}/>
  <Still id="BrotherPanPortrait" component={Portrait} {...publishCoverSize.portrait}/>
  <Still id="BrotherPanLandscape" component={Landscape} {...publishCoverSize.landscape}/>
</>;
