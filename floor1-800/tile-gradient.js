import * as THREE from './public/vendor/three/build/three.module.js';

export const TILE_COLORS=['#b3deff','#fdecfe'];
export const CEILING_COLORS=['#fed2c3','#cdfeeb'];

export function gradientTexture(colors) {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,128,128);
  gradient.addColorStop(0,colors[0]);gradient.addColorStop(1,colors[1]);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

export function porcelainTexture() {
  const canvas=document.createElement('canvas');
  const size=canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fcfdff';
  ctx.fillRect(0,0,size,size);
  // Five diagonal repeats per metre at the 1.6 m UV scale.
  const pitch=size/8;
  ctx.strokeStyle='#dfedfa';
  ctx.lineWidth=2.6;
  ctx.beginPath();
  for(let i=-size;i<=size;i+=pitch){
    ctx.moveTo(i,0);
    ctx.lineTo(i+size,size);
  }
  ctx.stroke();
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}



// Anchor the grain to each finished piece, preserving the scale of cut tiles.
export function tileUV(polygon,key){
  const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);
  const left=Math.min(...xs),bottom=Math.min(...ys);
  if(key===null){
    const w=Math.max(...xs)-left||1,h=Math.max(...ys)-bottom||1;
    return polygon.flatMap(([x,y])=>[(x-left)/w,(y-bottom)/h]);
  }
  let seed=17;
  for(const ch of key)seed=(Math.imul(seed,31)+ch.codePointAt(0))>>>0;
  const phase=(seed*0.61803398875%1)/8;
  const angle=((seed*0.41421356237%1)-.5)*.18;
  const c=Math.cos(angle)/1.6,s=Math.sin(angle)/1.6;
  return polygon.flatMap(([x,y])=>{
    const u=x-left,v=y-bottom;
    return [u*c-v*s+phase,u*s+v*c];
  });
}
