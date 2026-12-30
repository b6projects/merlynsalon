import photoUrl from './bride.webp?inline';
import depthUrl from './depth.png?inline';
import goldUrl from './gold.png?inline';
import { start } from '../../photo/src/portrait.js';

start({ photoUrl, depthUrl, goldUrl, W: 500, H: 640, CX: 215, CY: 285, ARCH: { w: 215, top: 90, bottom: -305 }, half: 341 });
