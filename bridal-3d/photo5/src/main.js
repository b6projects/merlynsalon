import photoUrl from './bride.webp?inline';
import depthUrl from './depth.png?inline';
import goldUrl from './gold.png?inline';
import { start } from '../../photo/src/portrait.js';

start({ photoUrl, depthUrl, goldUrl, W: 500, H: 830, CX: 250, CY: 417, ARCH: { w: 250, top: 122, bottom: -373 }, half: 415 });
