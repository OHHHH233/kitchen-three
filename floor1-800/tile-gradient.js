import * as THREE from './public/vendor/three/build/three.module.js';

export const TILE_COLORS=['#b3deff','#fdecfe'];
export const CEILING_COLORS=['#fed2c3','#cdfeeb'];

export function tileUV(polygon,worldSpace=false) {
  if(worldSpace)return polygon.flatMap(p=>[p[0]/1.6,p[1]/1.6]);
  const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);
  const minX=Math.min(...xs),minY=Math.min(...ys),width=Math.max(...xs)-minX,height=Math.max(...ys)-minY;
  return polygon.flatMap(p=>[(p[0]-minX)/(width||1),(p[1]-minY)/(height||1)]);
}

export function gradientTexture(colors) {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,128,128);
  gradient.addColorStop(0,colors[0]);gradient.addColorStop(1,colors[1]);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

export function porcelainTexture() {
  // Periodic value noise keeps the faint mineral grain seamless across UV wraps.
  let seed=739;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const grid=Float32Array.from({length:256*256},random);
  const smooth=t=>t*t*(3-2*t);
  function noise(u,v,n){
    const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),mask=n-1;
    const a=smooth(x-i),b=smooth(y-j);
    const l=i&mask,r=(i+1)&mask,t=(j&mask)*256,s=((j+1)&mask)*256;
    return (1-b)*(grid[t+l]*(1-a)+grid[t+r]*a)+b*(grid[s+l]*(1-a)+grid[s+r]*a);
  }
  const canvas=document.createElement('canvas');
  const size=canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size;
    const cloud=noise(u,v,8),fine=noise(u,v,32);
    const warp=.14*cloud+.032*fine+.008*noise(u,v,128);
    const vein=Math.abs(noise(u+warp,v+warp,4)-.51);
    const shade=253-5*cloud-2*fine-12*Math.exp(-vein*52)*fine+3*(random()-.5);
    const i=4*(y*size+x);
    image.data[i]=image.data[i+1]=shade;
    image.data[i+2]=shade-1;
    image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}
