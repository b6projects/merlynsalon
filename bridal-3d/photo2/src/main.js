import photoUrl from './bride.webp?inline';
import depthUrl from './depth.png?inline';
import goldUrl from './gold.png?inline';
import { start } from '../../photo/src/portrait.js';

start({ photoUrl, depthUrl, goldUrl, W: 507, H: 640, CX: 255, CY: 285, ARCH: { w: 250, top: 95, bottom: -345 }, half: 387, crown: true });
