import {AtlasHost, type PoseProps} from './Hosts';

export const FrontPan = (props: PoseProps) => <AtlasHost {...props} front pan/>;
export const FrontChili = (props: PoseProps) => <AtlasHost {...props} front pan={false}/>;
