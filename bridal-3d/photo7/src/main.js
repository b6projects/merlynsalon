import photoUrl from './bride.webp?inline';
import depthUrl from './depth.png?inline';
import goldUrl from './gold.png?inline';
import { start } from '../../photo/src/portrait.js';

start({ photoUrl, depthUrl, goldUrl, W: 500, H: 667, CX: 240, CY: 304, ARCH: { w: 235, top: 101, bottom: -336 }, half: 375 });
