# python bridal-3d/spray.py   -> public/assets/spray.webp, a spray of the roses and jasmine painted by src/effects/mala.js, for the bridal button and invite,
#                                   and public/assets/rose.webp, the rose that slides along the bridal list's scroll bar,
#                                   and public/assets/bouquet.webp, beside the bridal heading
import base64, io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).parent.parent; mala = (root / 'src/effects/mala.js').read_text(encoding='utf8')
flowers = mala[mala.index('  let seed = 7;'):mala.index('  let items = []')]
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome'); g = b.new_page()
    urls = g.evaluate('()=>{' + flowers + '''
      const c=document.createElement('canvas'),k=4;c.width=130*k;c.height=90*k;const x=c.getContext('2d');x.scale(k,k);x.imageSmoothingQuality='high';
      const put=(img,px,py,w,turn=0,foot)=>{const h=w*img.height/img.width;x.save();x.translate(px,py);x.rotate(turn);x.shadowColor='#1a0c0066';x.shadowBlur=5;x.shadowOffsetY=3;x.drawImage(img,-w/2,foot?-h:-h/2,w,h);x.restore()};
      const leaf=(px,py,len,turn)=>{x.save();x.translate(px,py);x.rotate(turn);const f=x.createLinearGradient(-len*.2,0,len*.2,0);f.addColorStop(0,'#6f8f3a');f.addColorStop(.5,'#3f6326');f.addColorStop(1,'#274617');
        x.fillStyle=f;x.shadowColor='#1a0c0066';x.shadowBlur=4;x.shadowOffsetY=2;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-len*.36,-len*.3,-len*.26,-len*.75,0,-len);x.bezierCurveTo(len*.26,-len*.75,len*.36,-len*.3,0,0);x.fill();
        x.shadowColor='#0000';x.strokeStyle='#b9c97a99';x.lineWidth=.6;x.beginPath();x.moveTo(0,0);x.lineTo(0,-len*.92);for(let i=1;i<5;i++){const y=-len*i*.17;x.moveTo(0,y);x.lineTo(-len*.15,y-len*.1);x.moveTo(0,y);x.lineTo(len*.15,y-len*.1)}x.stroke();x.restore()};
      leaf(34,40,30,1.2);leaf(30,48,26,2.5);leaf(26,34,27,-.5);leaf(22,46,24,-1.9);leaf(48,30,22,.75);leaf(30,54,24,3.3);
      // buds stand all round the string, as on the mala: far ones first, near ones last
      const string=(n,at,w0,w1)=>{for(let i=0;i<n;i++){const u=i/(n-1),[px,py]=at(u),[qx,qy]=at(u+.01),dir=Math.atan2(qy-py,qx-px)+Math.PI/2;
        for(const a of [-.95,.95,-.5,.5,0])put(buds[Math.abs(a)>.9?1:a?2:3],px+mix(-1,1),py+mix(-1,1),(w0+(w1-w0)*u)*mix(.88,1.1),dir+(a+mix(-.2,.2))*(1.1-u*.55),true)}};
      string(12,u=>[50+u*60,28-Math.sin(u*2.6)*12+u*12],8.6,5.4);string(5,u=>[25+u*5-u*u*8,54+u*15],8,5.4);
      for(const [px,py,w,t] of [[52,30,17,.3],[14,36,16,1],[36,60,17,.8],[44,20,14,2],[14,54,13,.1]])put(bloom,px,py,w,t);
      put(roses[1],42,38,25,.4);put(roses[2],22,27,21,1.9);put(roses[0],25,46,29,0);
      const spray=c.toDataURL();
      c.width=64*k;c.height=32*k;x.scale(k,k);x.imageSmoothingQuality='high';   // resizing clears the canvas and its settings
      leaf(25,17,24,-1.75);leaf(39,17,24,1.75);leaf(26,15,16,-1.05);leaf(38,15,16,1.05);leaf(26,19,15,-2.3);leaf(38,19,15,2.3);
      put(roses[0],32,16,27,.3);
      const bar=c.toDataURL();
      c.width=72*k;c.height=84*k;x.scale(k,k);x.translate(36,83);x.scale(.83,.83);x.translate(-36,-83);x.imageSmoothingQuality='high';
      const fill=(tones,draw)=>{const f=x.createLinearGradient(18,0,54,0);tones.forEach((t,i)=>f.addColorStop(i/(tones.length-1),t));x.fillStyle=f;x.beginPath();draw();x.fill()};
      leaf(20,34,24,-1.5);leaf(52,34,24,1.5);leaf(22,26,22,-.9);leaf(50,26,22,.9);leaf(28,22,20,-.35);leaf(44,22,20,.35);leaf(20,42,20,-2);leaf(52,42,20,2);
      // the satin wrap, gathered by a ribbon
      fill(['#b98428','#fbe9ae','#d9a83f','#fff4cf','#a8741e'],()=>{x.moveTo(13,40);x.quadraticCurveTo(24,56,31,66);x.quadraticCurveTo(27,75,22,82);x.lineTo(50,82);x.quadraticCurveTo(45,75,41,66);x.quadraticCurveTo(48,56,59,40)});
      x.strokeStyle='#8a5a1066';x.lineWidth=.8;for(const [a,b] of [[24,33],[31,35],[40,37],[48,39]]){x.beginPath();x.moveTo(a,46);x.lineTo(b,66);x.lineTo(a,81);x.stroke()}
      for(const [px,py,a] of [[14,34,-1.35],[58,34,1.35],[20,20,-.7],[52,20,.7],[36,13,0],[28,15,-.3],[44,15,.3]])for(const d of [-.35,0,.35])put(buds[2],px,py,8.5,a+d,true);
      for(const [px,py,w,t] of [[17,30,15,0],[55,30,15,1],[28,15,14,2],[45,15,14,.5],[36,52,14,1.4],[21,45,13,.3],[51,45,13,.8]])put(bloom,px,py,w,t);
      put(roses[1],25,24,20,.4);put(roses[2],47,24,20,1.4);put(roses[1],36,18,19,2.2);put(roses[2],27,39,21,.9);put(roses[0],46,39,21,2.6);put(roses[0],36,30,23,0);
      fill(['#8f1524','#d9364a','#8f1524'],()=>{x.ellipse(36,66,7,2.6,0,0,7)});for(const s of [-1,1]){fill(['#a81a2b','#e04a5c','#8f1524'],()=>{x.moveTo(36,66);x.bezierCurveTo(36+s*6,57,36+s*17,60,36+s*14,66);x.bezierCurveTo(36+s*15,71,36+s*6,71,36,66)})}
      return [spray,bar,c.toDataURL()]}''')
    b.close()
for name, url in zip(('spray', 'rose', 'bouquet'), urls):
    img = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))); img.save(root / f'public/assets/{name}.webp', quality=88, method=6); print(name, img.size)
