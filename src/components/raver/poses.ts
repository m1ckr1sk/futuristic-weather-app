import type { AnticName } from '../../figure/antics';
import type { Outfit } from '../../figure/dressFor';
import type { Point } from './palette';

/** Shoulder, elbow and hand, left then right (as you look at him). */
export type Arm = [Point, Point, Point];

const POSES: Record<'hug' | 'down' | 'rave', [Arm, Arm]> = {
  hug: [
    [[47, 58], [40, 78], [66, 74]],
    [[73, 58], [80, 78], [54, 74]],
  ],
  // Hands on his hips, elbows out.
  down: [
    [[47, 58], [37, 76], [45, 90]],
    [[73, 58], [83, 76], [75, 90]],
  ],
  rave: [
    [[47, 58], [35, 43], [31, 22]],
    [[73, 58], [89, 51], [101, 37]],
  ],
};
const UMBRELLA_ARM: Arm = [[73, 58], [85, 76], [88, 60]];

/** Where his left arm goes for an antic; the rest keep the pose they are in. */
const ANTIC_ARMS: Partial<Record<AnticName, Arm>> = {
  horns: [[47, 58], [37, 44], [35, 26]],
  glowstick: [[47, 58], [36, 44], [31, 28]],
  whistle: [[47, 58], [37, 57], [53, 47]],
  pogo: [[47, 58], [42, 40], [40, 22]],
};
const POGO_RIGHT_ARM: Arm = [[73, 58], [78, 40], [80, 22]];

/**
 * Where his arms are: dancing when warm, hands on hips when mild, hugging himself in the
 * cold. With an umbrella his right hand holds the handle beside him; antics use his left.
 * Also says which arms are doing the antic.
 */
export function armsFor(outfit: Outfit, umbrella: boolean, antic: AnticName | null) {
  const pose = POSES[outfit === 'warm' ? 'rave' : outfit === 'mild' ? 'down' : 'hug'];
  const anticLeft = antic ? ANTIC_ARMS[antic] : undefined;
  const anticRight = antic === 'pogo' && !umbrella;
  return {
    arms: [anticLeft ?? pose[0], umbrella ? UMBRELLA_ARM : anticRight ? POGO_RIGHT_ARM : pose[1]] as [Arm, Arm],
    inAntic: [!!anticLeft, anticRight] as [boolean, boolean],
  };
}
