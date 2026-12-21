import type { GestureKey } from './Duet';
/**
 * Individual beats, not a timed shot. x increases inward for both partners.
 * Use each clip on its own from frame 0, or join adjacent keys (no idle loop).
 * Only the wrist target and palm attitude are keyed. The rig solves both bones. The gaze, timing, and target live in
 * the episode. A second subject may answer with a different motion.
 */
export const gestureBook = {
  signal: [
    [0, 457, 854, -55, 'ready'],
    [11, 479, 754, -76, 'index'],
    [20, 465, 766, -68, 'index'],
    [30, 427, 751, -77, 'ready'],
  ],
  reachAndStop: [
    [0, 427, 751, -77, 'ready'],
    [5, 457, 776, -63, 'press'],
    [12, 551, 889, -27, 'press'],
    [16, 538, 870, -31, 'press'],
    [26, 465, 815, -63, 'index'],
  ],
  askBack: [
    [0, 465, 815, -63, 'index'],
    [9, 487, 927, -21, 'ask'],
    [20, 470, 906, -30, 'ask'],
  ],
  offerPalm: [
    [0, 470, 906, -30, 'ask'],
    [8, 510, 767, -65, 'five'],
    [18, 537, 662, -81, 'five'],
    [25, 539, 671, -82, 'five'],
    [37, 509, 717, -78, 'five'],
    [47, 505, 767, -68, 'five'],
  ],
  meetLeft: [
    [0, 505, 767, -68, 'five'],
    [13, 451, 771, -80, 'five'],
    [20, 418, 765, -87, 'five'],
    [26, 489, 700, -82, 'meet'],
    [30, 603, 624, -90, 'meet'],
    [32, 603, 628, -90, 'meet'],
    [38, 476, 707, -84, 'five'],
    [47, 438, 810, -65, 'ready'],
  ],
  approve: [
    [0, 438, 810, -65, 'ready'],
    [9, 491, 885, -38, 'ready'],
    [20, 513, 933, -15, 'thumb'],
    [30, 508, 890, -22, 'thumb'],
    [39, 502, 898, -22, 'thumb'],
    [47, 449, 951, -15, 'ready'],
    [56, 437, 925, -27, 'ready'],
    [59, 443, 929, -27, 'ready'],
  ],
  prepare: [
    [0, 489, 915, -26, 'ask'],
    [12, 481, 867, -45, 'ready'],
    [22, 455, 803, -60, 'ready'],
    [29, 485, 774, -52, 'press'],
  ],
  pushAndRelease: [
    [0, 485, 774, -52, 'press'],
    [6, 526, 866, -32, 'press'],
    [10, 548, 984, 0, 'press'],
    [13, 548, 1015, 0, 'press'],
    [16, 548, 1015, 0, 'press'],
    [20, 548, 984, 0, 'press'],
    [25, 481, 876, -38, 'ready'],
  ],
  liftFist: [
    [0, 481, 876, -38, 'ready'],
    [12, 454, 685, -83, 'ready'],
    [20, 449, 724, -80, 'ready'],
    [31, 434, 785, -72, 'ready'],
    [42, 474, 835, -59, 'ready'],
    [51, 467, 830, -64, 'ready'],
  ],
  realize: [
    [0, 467, 830, -64, 'ready'],
    [9, 507, 790, -69, 'index'],
    [22, 498, 815, -55, 'ask'],
  ],
  meetRight: [
    [0, 498, 815, -55, 'ask'],
    [12, 454, 771, -80, 'five'],
    [17, 431, 763, -85, 'five'],
    [22, 485, 700, -82, 'meet'],
    [26, 603, 624, -90, 'meet'],
    [28, 603, 628, -90, 'meet'],
    [34, 478, 715, -79, 'five'],
    [43, 437, 815, -64, 'ready'],
  ],
  reply: [
    [0, 437, 815, -64, 'ready'],
    [10, 447, 795, -68, 'ready'],
    [22, 482, 886, -39, 'ask'],
    [36, 456, 853, -44, 'ask'],
    [44, 453, 869, -44, 'ask'],
    [52, 421, 957, -18, 'ready'],
    [59, 436, 992, -17, 'ready'],
  ],
  brace: [
    [0, -66, 1108, 5, 'rest'],
    [16, -68, 1109, 5, 'rest'],
    [30, -73, 1106, 6, 'ready'],
    [42, -43, 1105, 6, 'ready'],
    [59, -89, 1108, 7, 'ready'],
  ],
  handToHeart: [
    [0, -89, 1108, 7, 'ready'],
    [12, -121, 933, -34, 'ask'],
    [24, -78, 1088, 1, 'rest'],
  ],
  anchorLeft: [
    [0, -78, 1088, 1, 'rest'],
    [16, -59, 1108, 9, 'rest'],
    [55, -84, 1104, 6, 'ready'],
    [71, -32, 1096, 9, 'ready'],
    [87, -69, 1107, 5, 'rest'],
  ],
  relaxLeft: [
    [0, -69, 1107, 5, 'rest'],
    [34, -60, 1109, 4, 'rest'],
    [59, -64, 1108, 4, 'rest'],
  ],
  steady: [
    [0, -76, 1106, 6, 'rest'],
    [28, -73, 1107, 6, 'rest'],
    [42, -46, 1103, 7, 'ready'],
    [55, -94, 1030, -4, 'ready'],
  ],
  cheer: [
    [0, -94, 1030, -4, 'ready'],
    [11, -82, 864, -49, 'ready'],
    [23, -75, 883, -39, 'ready'],
    [40, -101, 917, -37, 'ready'],
    [56, -65, 1107, 7, 'rest'],
  ],
  anchorRight: [
    [0, -65, 1107, 7, 'rest'],
    [30, -81, 1105, 5, 'ready'],
    [43, -30, 1096, 8, 'ready'],
    [59, -71, 1109, 4, 'rest'],
  ],
  relaxRight: [
    [0, -71, 1109, 4, 'rest'],
    [14, -105, 952, -32, 'ready'],
    [26, -78, 960, -31, 'ready'],
    [39, -92, 964, -32, 'ready'],
    [53, -88, 949, -30, 'ready'],
    [59, -87, 956, -31, 'ready'],
  ],
} as const satisfies Record<string, readonly GestureKey[]>;
export type GestureName = keyof typeof gestureBook;

export function phrase(name: GestureName, start = 0, duration?: number): GestureKey[] {
  const keys: readonly GestureKey[] = gestureBook[name];
  const last = keys[keys.length - 1][0];
  const span = duration ?? last;
  if (!Number.isFinite(start) || !Number.isFinite(span) || span <= 0)
    throw Error('Invalid gesture duration or start');
  return keys.map(([t, x, y, a, hand]) => [start + (t * span) / last, x, y, a, hand]);
}
