import photoUrl from './bride.webp?inline';
import depthUrl from './depth.png?inline';
import goldUrl from './gold.png?inline';
import { start } from '../../photo/src/portrait.js';

start({ photoUrl, depthUrl, goldUrl, W: 500, H: 667, CX: 250, CY: 290, ARCH: { w: 250, top: 100, bottom: -350 }, half: 392, crown: true });
