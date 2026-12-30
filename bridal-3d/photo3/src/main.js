import photoUrl from './bride.webp?inline';
import depthUrl from './depth.png?inline';
import goldUrl from './gold.png?inline';
import { start } from '../../photo/src/portrait.js';

start({ photoUrl, depthUrl, goldUrl, W: 500, H: 667, CX: 248, CY: 300, ARCH: { w: 250, top: 105, bottom: -355 }, half: 397 });
