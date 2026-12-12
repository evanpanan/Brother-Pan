import {useLayoutEffect} from 'react';
import {cancelRender,continueRender,delayRender,staticFile} from 'remotion';

// Resolve the local fonts and circular logo before exporting the first frame.
export function EpisodeFonts(){
  useLayoutEffect(()=>{
    const handle=delayRender('Episode fonts and avatar');
    const avatar=new Image();
    avatar.src=staticFile('pan-avatar.png');
    let active=true;
    const finish=()=>{if(active){active=false;continueRender(handle);}};
    Promise.all([avatar.decode(),...['Head','CoverBody','CoverBrush'].map(f=>document.fonts.load(`64px ${f}`,'潘哥'))])
      .then(finish)
      .catch(e=>{if(active)cancelRender(e);});
    return finish;
  },[]);
  const body=staticFile('head.woff');
  return <style>{`@font-face{font-family:Head;src:url('${body}')}
    @font-face{font-family:CoverBody;src:url('${body}')}
    @font-face{font-family:CoverBrush;src:url('${staticFile('MaShanZheng-Regular.ttf')}')}`}</style>;
}
