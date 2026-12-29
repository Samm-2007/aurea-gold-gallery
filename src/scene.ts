import { createJewelry } from './jewelry';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export async function createScene(container:HTMLElement) {
 const scene = new THREE.Scene();
 const renderer = new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:import.meta.env.DEV});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setClearColor(0xf0eee7,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;container.appendChild(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','مدل سه‌بعدی تعاملی طلا؛ برای چرخش بکشید');
 const camera=new THREE.PerspectiveCamera(35,1,.1,50);camera.position.set(0,2.8,7.7);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.enablePan=false;controls.minDistance=3.8;controls.maxDistance=11;controls.autoRotate=true;controls.autoRotateSpeed=.55;controls.target.set(0,0,0);controls.maxPolarAngle=Math.PI*.88;
 const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
 const key=new THREE.DirectionalLight(0xffeed6,3);key.position.set(3,6,4);scene.add(key);scene.add(new THREE.HemisphereLight(0xffffff,0x807568,2));
 const gold=new THREE.MeshStandardMaterial({color:0xecc16b,metalness:1,roughness:.22,envMapIntensity:1.5});
 const darkGold=new THREE.MeshStandardMaterial({color:0xc9993d,metalness:1,roughness:.29});
 let model=new THREE.Group();scene.add(model);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=256;const ctx=shadowCanvas.getContext('2d')!;const gradient=ctx.createRadialGradient(128,128,10,128,128,125);gradient.addColorStop(0,'rgba(73,52,20,.24)');gradient.addColorStop(.5,'rgba(73,52,20,.10)');gradient.addColorStop(1,'rgba(73,52,20,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);const shadow=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.6;scene.add(shadow);
 function setProduct(id:string){
 model.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});scene.remove(model);model=createJewelry(id,gold,darkGold);scene.add(model);render();
 }
 function setFinish(index:number){gold.color.setHex([0xecc16b,0xe4a38c,0xe4e3df][index]);darkGold.color.setHex([0xc9993d,0xb87d6b,0xa9abb0][index]);render();}
 function resize(){const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();render();}const observer=new ResizeObserver(resize);observer.observe(container);
 let visible=true,frame=0;const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;});intersection.observe(container);
 function render(){renderer.render(scene,camera);}
 let last=0;function loop(time:number){frame=requestAnimationFrame(loop);if(document.hidden||!visible)return;if(time-last<1000/30)return;last=time;const changed=controls.update();if(changed||controls.autoRotate)render();}frame=requestAnimationFrame(loop);resize();
 // Exposed only in development for generating matching product photographs and browser checks.
 if(import.meta.env.DEV)(window as any).__gallery={setProduct,setFinish,renderer,scene,camera,controls,render,stats:()=>renderer.info.render};
 return {setProduct,setFinish,setAuto(value:boolean){controls.autoRotate=value;render();},reset(){camera.position.set(0,2.8,7.7);controls.target.set(0,0,0);controls.update();render();},zoom(factor:number){camera.position.sub(controls.target).multiplyScalar(factor).clampLength(controls.minDistance,controls.maxDistance).add(controls.target);controls.update();render();},dispose(){cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();controls.dispose();env.dispose();renderer.dispose();}};
}
