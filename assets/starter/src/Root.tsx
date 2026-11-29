import {Composition} from 'remotion';
import {Film} from './Film';
import episode from './episode.json';
import brand from '../brand.json';
export const Root=()=> <Composition id="BrotherPan" component={Film} width={brand.format.width} height={brand.format.height} fps={episode.fps} durationInFrames={Math.max(...episode.scenes.map(s=>s.start+s.frames))}/>;
