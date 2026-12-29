import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {createJewelry} from './jewelry';

type Product={id:string;name:string};
export function createShowroom(container:HTMLElement,products:Product[],onSelect:(i:number,instance?:string)=>void){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#302d26');scene.fog=new THREE.Fog('#302d26',70,120);
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;container.appendChild(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','ویترین سه‌بعدی؛ روی زیورآلات یا شماره کنار آن‌ها کلیک کنید');
 const camera=new THREE.PerspectiveCamera(34,1,.1,80);const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.6,0);controls.enablePan=false;controls.enableZoom=false;controls.enableDamping=true;controls.minAzimuthAngle=-.24;controls.maxAzimuthAngle=.24;controls.minPolarAngle=.95;controls.maxPolarAngle=1.35;controls.rotateSpeed=.35;
 const envGenerator=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=envGenerator.fromScene(room,.04);scene.environment=env.texture;room.dispose();envGenerator.dispose();
 scene.add(new THREE.HemisphereLight(0xffffff,0xb2a18a,.85));
 const key=new THREE.DirectionalLight(0xfff4dd,2.4);key.position.set(-3,9,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.5,far:25});key.shadow.normalBias=.035;key.shadow.bias=-.0002;scene.add(key);
 const fill=new THREE.DirectionalLight(0xffffff,.7);fill.position.set(5,5,-1);scene.add(fill);
 const white=new THREE.MeshStandardMaterial({color:0xe8e4da,roughness:.84});const wood=new THREE.MeshStandardMaterial({color:0xab835c,roughness:.62});const edge=new THREE.MeshStandardMaterial({color:0xd7bb90,roughness:.56});const gold=new THREE.MeshStandardMaterial({color:0xd9a544,metalness:1,roughness:.2,envMapIntensity:1.4});const inset=new THREE.MeshStandardMaterial({color:0xe3ddd0,roughness:1});
 function box(w:number,h:number,d:number,x:number,y:number,z:number,material:THREE.Material=white,r=.035){const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,r),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
 function cylinder(r:number,h:number,x:number,y:number,z:number,material:THREE.Material=white){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,64),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
 // Small, locally generated material maps add grain without external texture downloads.
 function texture(kind:'leather'|'wood'|'stone'){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d')!;
 let seed=73;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 c.fillStyle=kind==='wood'?'#a58d70':kind==='stone'?'#c9c3b7':'#b8b5ad';c.fillRect(0,0,256,256);
 for(let i=0;i<(kind==='leather'?14000:1800);i++){const v=Math.floor(rand()*65+125);c.fillStyle=`rgba(${v},${v},${v},${kind==='leather'?.28:.12})`;const x=rand()*256,y=rand()*256;c.fillRect(x,y,kind==='wood'?rand()*90:1,kind==='wood'?.5:1);}
 if(kind==='stone'){for(let i=0;i<9;i++){c.beginPath();c.moveTo(rand()*256,0);c.bezierCurveTo(rand()*256,80,rand()*256,160,rand()*256,256);c.strokeStyle='#73695830';c.lineWidth=.3+rand();c.stroke();}}
 const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='wood'?2:4,4);return t;
 }
 const leatherMap=texture('leather');white.bumpMap=leatherMap;white.bumpScale=.022;white.roughness=.75;
 const woodMap=texture('wood');wood.map=woodMap;wood.bumpMap=woodMap;wood.bumpScale=.016;wood.color.setHex(0xe1c8a3);
 const stone=new THREE.MeshStandardMaterial({color:0xc4bbac,roughness:.38,map:texture('stone')});
 const brass=new THREE.MeshStandardMaterial({color:0xb49a62,metalness:.83,roughness:.28});
 // A layered white leather display, with warm timber edges like the reference.
 box(11.12,.3,5.5,0,-.2,0,stone);box(11.16,.025,5.54,0,-.36,0,brass);box(10.95,.16,5.35,0,.03,0,white);
 box(10.4,.32,2.55,0,.23,-1.15,wood);box(10.4,.09,2.55,0,.43,-1.15);
 box(3.5,.3,2.1,-3.1,.6,-1.2,wood);box(3.5,.09,2.1,-3.1,.79,-1.2);
 box(3,.13,1.8,3.5,.52,-1.2,wood);box(3,.08,1.8,3.5,.625,-1.2);
 // Studio architecture: recessed display wall, metal trims and soft light strips.
 const wall=new THREE.MeshStandardMaterial({color:0x494237,roughness:1});box(100,60,.2,0,18,-5,wall);box(13,7,.14,0,3.4,-4.7,inset);box(12.2,6.5,.12,0,3.4,-4.55,wall);
 const glow=new THREE.MeshBasicMaterial({color:0xffefd3});box(.035,6.3,.05,-6,3.4,-4.4,glow);box(.035,6.3,.05,6,3.4,-4.4,glow);box(12,.035,.05,0,6.55,-4.4,glow);
 box(100,.1,100,0,-.42,0,inset);
 // White necklace bust with a tapered neck, broad shoulders and an oval wooden foot.
 function bust(x:number,y:number,z:number,scale:number){
 const profile=[[.48,0],[.62,.15],[.84,.65],[.92,1.14],[.82,1.5],[.48,1.8],[.36,2.12],[.34,2.28],[0,2.29]].map(([r,h])=>new THREE.Vector2(r,h));
 const m=new THREE.Mesh(new THREE.LatheGeometry(profile,64),white);m.scale.set(scale,scale,scale*.48);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);
 const foot=cylinder(.64*scale,.12,x,y,z,wood);foot.scale.z=.58;
 }
 bust(-3.2,.87,-1.37,1.35);bust(-4.15,.56,-.13,.78);
 // Necklace card frames at the back, and a padded horizontal bracelet bar.
 box(2.25,2.5,.16,.05,1.85,-1.78,wood);box(2.07,2.32,.11,.05,1.85,-1.66);
 box(1.7,2.68,.16,3.45,2.02,-1.8,wood);box(1.51,2.5,.1,3.45,2.02,-1.68);
 box(.16,1.15,.18,-.95,1.06,-.25,wood);box(2.35,.13,.75,-.95,.53,-.25,wood);
 const bar=cylinder(.24,2.7,-.95,1.64,-.25);bar.rotation.z=Math.PI/2;
 // Foreground trays, padded ring rows and low oval pedestals.
 box(2.55,.15,1.42,-3.65,.21,1.48,wood);box(2.4,.08,1.28,-3.65,.32,1.48,inset);
 for(let z=1.05;z<2.0;z+=.22)box(2.28,.1,.16,-3.65,.4,z,white);
 const pad=cylinder(.96,.18,-.95,.28,1.52,wood);pad.scale.z=.76;const top=cylinder(.94,.12,-.95,.42,1.52);top.scale.z=.76;
 cylinder(.75,.18,1.15,.26,1.4,wood);cylinder(.73,.12,1.15,.4,1.4);
 box(2.0,.16,1.3,3.75,.22,1.45,wood);box(1.86,.1,1.17,3.75,.35,1.45);for(let x=3.1;x<4.5;x+=.33)box(.05,.08,1.07,x,.44,1.45,inset);
 const instances=new Map<string,THREE.Group>();const primary=new Map<number,THREE.Group>();
 const pickables:THREE.Object3D[]=[];
 const anchors=new Map<number,THREE.Vector3>();
 function jewelry(index:number,x:number,y:number,z:number,scale:number,rotation:[number,number,number],anchor=true){const m=createJewelry(products[index].id,gold);m.position.set(x,y,z);m.scale.setScalar(scale);m.rotation.set(...rotation);m.userData.product=index;instances.set(m.uuid,m);if(anchor)primary.set(index,m);m.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.userData.product=index;o.userData.instance=m.uuid;pickables.push(o);}});scene.add(m);if(anchor)anchors.set(index,new THREE.Vector3(x,y+.32,z+.25));return m;}
 jewelry(4,-3.2,2.36,-.66,.76,[0,0,0]);jewelry(4,-4.15,1.42,.27,.42,[0,0,0],false);
 jewelry(7,3.45,2.15,-1.4,.68,[0,0,0]);
 jewelry(0,-1.35,1.66,.04,.3,[1.15,.25,0]);jewelry(1,.05,1.84,-1.5,.55,[Math.PI/2,0,0]);
 jewelry(3,-.95,.62,1.52,.47,[.12,0,0]);jewelry(2,1.15,.9,1.4,.32,[Math.PI/2,0,0]);
 // Earrings on a small upright display in front of the necklace frame.
 box(1.1,1.2,.12,2.6,1.19,-.08,wood);box(.99,1.08,.07,2.6,1.19,.02);
 jewelry(5,2.6,1.32,.1,.52,[0,0,0]);
 for(let i=0;i<6;i++)jewelry(i===1?6:2,-4.35+(i%3)*.67,.63,1.2+Math.floor(i/3)*.53,i===1?.19:.13,[Math.PI/2,0,0],i===1);
 for(let i=0;i<3;i++)jewelry(i===0?8:5,3.2+i*.52,.67,1.52,i===0?.25:.18,[-Math.PI/2,0,0],i===0);
 // Tailored seams on leather pads, brass corner pins and layered frame mouldings.
 const stitchMaterial=new THREE.MeshStandardMaterial({color:0xc9bfac,roughness:.9});
 function seams(x:number,y:number,z:number,w:number,h:number){
 const positions:THREE.Vector3[]=[];for(let t=-w/2+.06;t<w/2;t+=.06){positions.push(new THREE.Vector3(x+t,y-h/2+.05,z),new THREE.Vector3(x+t,y+h/2-.05,z));}
 const horizontal=new THREE.InstancedMesh(new THREE.BoxGeometry(.023,.008,.008),stitchMaterial,positions.length);positions.forEach((p,i)=>horizontal.setMatrixAt(i,new THREE.Matrix4().makeTranslation(p.x,p.y,p.z)));scene.add(horizontal);
 const side:THREE.Vector3[]=[];for(let t=-h/2+.06;t<h/2;t+=.06)side.push(new THREE.Vector3(x-w/2+.05,y+t,z),new THREE.Vector3(x+w/2-.05,y+t,z));
 const vertical=new THREE.InstancedMesh(new THREE.BoxGeometry(.008,.023,.008),stitchMaterial,side.length);side.forEach((p,i)=>vertical.setMatrixAt(i,new THREE.Matrix4().makeTranslation(p.x,p.y,p.z)));scene.add(vertical);
 }
 seams(.05,1.85,-1.595,2.07,2.32);seams(3.45,2.02,-1.62,1.51,2.5);seams(2.6,1.19,.063,.99,1.08);
 for(const [x,y,z,w,h] of [[.05,1.85,-1.58,2.2,2.46],[3.45,2.02,-1.6,1.65,2.63]]){
 for(const side of [-1,1]){box(.018,h,.018,x+side*w/2,y,z,brass,.005);box(w,.018,.018,x,y+side*h/2,z,brass,.005);}
 for(const dx of [-1,1])for(const dy of [-1,1]){const pin=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),brass);pin.position.set(x+dx*(w/2-.07),y+dy*(h/2-.07),z+.016);scene.add(pin);}
 }
 // Circular stitched welts on the low stands.
 for(const [x,z,r,y] of [[-.95,1.52,.88,.487],[1.15,1.4,.67,.467]]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.007,4,100),stitchMaterial);ring.rotation.x=Math.PI/2;ring.position.set(x,y,z);if(x<0)ring.scale.y=.76;scene.add(ring);}
 // Small brass plaques and velvet slots give each display its own crafted base.
 for(const [x,z,w] of [[-3.2,-.67,.6],[-.95,.25,.55],[3.45,-.24,.55],[1.15,2.13,.36]]){box(w,.09,.015,x,.24,z,brass,.008);}
 for(let i=0;i<8;i++)box(.015,.009,1.12,-4.65+i*.285,.459,1.48,stitchMaterial,.002);
 for(const x of [-5.28,5.28]){box(.045,5.8,.045,x,2.55,-3.3,brass);box(.06,.06,5.1,x,-.06,-.35,brass);}
 // Boutique backdrop with fluted wall panels and warm inset display niches.
 for(let i=0;i<49;i++)box(.023,6.2,.045,-5.75+i*.24,3.35,-4.42,wood,.005);
 box(2.8,1.35,.12,0,4.8,-4.28,wall);
 const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=256;const sc=signCanvas.getContext('2d')!;sc.fillStyle='#cbb58b';sc.font='100px Georgia';sc.textAlign='center';sc.fillText('A U R E A',512,155);const signMap=new THREE.CanvasTexture(signCanvas);const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.35,.59),new THREE.MeshBasicMaterial({map:signMap,transparent:true}));sign.position.set(0,4.8,-4.2);scene.add(sign);
 for(const x of [-4.6,4.6]){box(1.05,2.5,.12,x,2.35,-4.26,brass);box(.94,2.39,.14,x,2.35,-4.16,wall);box(.85,.025,.22,x,1.2,-4.02,glow);}
 for(const x of [-4,-1.3,1.3,4]){const light=cylinder(.13,.04,x,6.3,-2.1,edge);const emitter=cylinder(.09,.045,x,6.27,-2.1);emitter.material=glow;light.castShadow=false;}
 // Additional matching pieces stay selectable, including the smaller tray items.
 jewelry(9,-2.12,.83,-.02,.28,[1.2,0,0]);jewelry(0,.12,1.64,-.23,.24,[1.15,.15,0],false);
 cylinder(.35,.07,4.6,.69,-.55,wood);cylinder(.33,.06,4.6,.75,-.55);jewelry(2,4.6,.95,-.55,.15,[Math.PI/2,0,0],false);
 // Dedicated padded stand for the bracelet reconstructed from the user's photograph.
 box(1.52,2.8,.13,1.65,2.05,-1.58,wood);box(1.4,2.68,.09,1.65,2.05,-1.47);seams(1.65,2.05,-1.417,1.4,2.68);
 jewelry(10,1.65,2.12,-1.32,.64,[0,0,0]);anchors.set(10,new THREE.Vector3(1.02,2.12,-1.18));
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const labels=document.createElement('div');labels.className='showroom-labels';container.appendChild(labels);
 const buttons=products.map((p,i)=>{const b=document.createElement('button');b.className='jewel-hotspot';b.dataset.jewel=String(i);b.innerHTML=`<span>${String(i+1).padStart(2,'0')}</span><b>${p.name}<small>نمای نزدیک ↗</small></b>`;b.setAttribute('aria-label',`نمای نزدیک ${p.name}`);b.onclick=()=>onSelect(i);labels.appendChild(b);return b;});
 function labelPositions(){anchors.forEach((v,i)=>{const p=v.clone().project(camera);buttons[i].style.left=`${(p.x+1)*.5*container.clientWidth}px`;buttons[i].style.top=`${(1-p.y)*.5*container.clientHeight}px`;});}
 const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();let down={x:0,y:0};
 function hit(event:PointerEvent){const bounds=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(pickables,false)[0];}
 let focused:THREE.Group|undefined;
 let floating:THREE.Group|undefined;
 let lift:{from:THREE.Vector3;to:THREE.Vector3;initialScale:number}|undefined;
 let transition:{from:THREE.Vector3;to:THREE.Vector3;startTarget:THREE.Vector3;endTarget:THREE.Vector3;start:number;duration:number}|undefined;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshBasicMaterial({color:0x17150f,transparent:true,opacity:.42,depthWrite:false}));backdrop.visible=false;scene.add(backdrop);
 const velocity=new THREE.Vector2();const pointers=new Map<number,THREE.Vector2>();let pinchDistance=0;let inspectScale=1;
 renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','برای چرخش جواهر بکشید؛ کلیدهای جهت‌دار برای چرخش و مثبت و منفی برای زوم');
 function rotate(dx:number,dy:number){if(!floating||transition)return;floating.rotateOnWorldAxis(new THREE.Vector3(0,1,0),dx);floating.rotateOnWorldAxis(new THREE.Vector3(1,0,0),dy);render();}
 renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};if(!floating)return;renderer.domElement.setPointerCapture(e.pointerId);pointers.set(e.pointerId,new THREE.Vector2(e.clientX,e.clientY));velocity.set(0,0);if(pointers.size===2){const [a,b]=[...pointers.values()];pinchDistance=a.distanceTo(b);}});
 renderer.domElement.addEventListener('pointermove',e=>{
 if(!floating){renderer.domElement.style.cursor=hit(e)?'pointer':'grab';return;}
 renderer.domElement.style.cursor=pointers.size?'grabbing':'grab';const prev=pointers.get(e.pointerId);if(!prev)return;
 const dx=(e.clientX-prev.x)*.008,dy=(e.clientY-prev.y)*.008;prev.set(e.clientX,e.clientY);
 if(pointers.size===2){const [a,b]=[...pointers.values()];const distance=a.distanceTo(b);if(pinchDistance>0)zoom(pinchDistance/distance);pinchDistance=distance;}else{velocity.set(dx,dy);rotate(dx,dy);}
 });
 renderer.domElement.addEventListener('pointerup',e=>{if(floating){pointers.delete(e.pointerId);if(renderer.domElement.hasPointerCapture(e.pointerId))renderer.domElement.releasePointerCapture(e.pointerId);return;}if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)return;const target=hit(e);if(target)onSelect(target.object.userData.product,target.object.userData.instance);});
 renderer.domElement.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);velocity.set(0,0);});
 renderer.domElement.addEventListener('wheel',e=>{if(!floating)return;e.preventDefault();zoom(Math.exp(e.deltaY*.001));},{passive:false});
 renderer.domElement.addEventListener('keydown',e=>{if(!floating)return;const directions:Record<string,[number,number]>={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]};if(directions[e.key]){e.preventDefault();rotate(...directions[e.key]);}if(e.key==='+'||e.key==='='){e.preventDefault();zoom(.85);}if(e.key==='-'){e.preventDefault();zoom(1.18);}});
 function render(){
 if(floating){backdrop.position.copy(camera.position).addScaledVector(camera.getWorldDirection(new THREE.Vector3()),camera.position.distanceTo(floating.position)+1.7);backdrop.quaternion.copy(camera.quaternion);}
 renderer.render(scene,camera);labelPositions();
 }
 function move(to:THREE.Vector3,target:THREE.Vector3,animate=true){
 controls.enabled=false;transition={from:camera.position.clone(),to,startTarget:controls.target.clone(),endTarget:target,start:performance.now(),duration:animate&&!reduced?1100:0};
 if(transition.duration===0){camera.position.copy(to);controls.target.copy(target);camera.lookAt(target);if(floating&&lift){floating.position.copy(lift.to);floating.scale.setScalar(inspectScale);}transition=undefined;lift=undefined;controls.enabled=!floating;render();}
 }
 function overviewPosition(){const ratio=container.clientWidth/container.clientHeight;const distance=Math.max(14.5,12.3/(2*Math.tan(THREE.MathUtils.degToRad(17))*ratio));return new THREE.Vector3(0,1.9+distance*.27,distance);}
 function clearInspection(){
 if(focused)focused.visible=true;
 if(floating){scene.remove(floating);const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();floating.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}
 floating=undefined;focused=undefined;lift=undefined;backdrop.visible=false;velocity.set(0,0);pointers.clear();renderer.shadowMap.needsUpdate=true;
 }
 function reset(animate=true){clearInspection();labels.inert=false;move(overviewPosition(),new THREE.Vector3(0,1.9,0),animate);}
 function frameInspection(animate:boolean){if(!floating)return;
 const mobile=container.clientWidth<700;const distance=mobile?(container.clientHeight<740?10.2:8.8):(container.clientWidth<1150?8:6.5);const target=floating.position.clone();if(mobile)target.y-=1.25;
 move(target.clone().add(new THREE.Vector3(0,.15,distance)),target,animate);
 }
 function focus(index:number,instance?:string,animate=true){
 clearInspection();focused=(instance?instances.get(instance):undefined)||primary.get(index);if(!focused)return;
 labels.inert=true;const sourceBounds=new THREE.Box3().setFromObject(focused);const center=sourceBounds.getCenter(new THREE.Vector3());
 const model=createJewelry(products[index].id,gold.clone());model.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(model);const size=bounds.getSize(new THREE.Vector3());const modelCenter=bounds.getCenter(new THREE.Vector3());
 const normalization=new THREE.Group();model.position.sub(modelCenter);normalization.add(model);normalization.scale.setScalar(2.15/Math.max(size.x,size.y,size.z));
 floating=new THREE.Group();floating.add(normalization);floating.position.copy(center).add(new THREE.Vector3(0,.8,2.5));scene.add(floating);focused.visible=false;inspectScale=1;backdrop.visible=true;
 renderer.shadowMap.needsUpdate=true;
 const destination=floating.position.clone();const initialScale=Math.min(1,sourceBounds.getSize(new THREE.Vector3()).length()/3.8);frameInspection(animate);
 if(transition){lift={from:center,to:destination,initialScale};floating.position.copy(center);floating.scale.setScalar(initialScale);}
 }
 function resize(){renderer.setSize(container.clientWidth,container.clientHeight);camera.aspect=container.clientWidth/container.clientHeight;camera.updateProjectionMatrix();if(floating){if(lift)floating.position.copy(lift.to);lift=undefined;floating.scale.setScalar(inspectScale);frameInspection(false);}else reset(false);}
 const observer=new ResizeObserver(resize);observer.observe(container);let visible=true;new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;}).observe(container);
 let previous=0;function loop(time:number){requestAnimationFrame(loop);if(!visible||document.hidden||time-previous<33)return;previous=time;
 if(transition){const progress=transition.duration?Math.min(1,(time-transition.start)/transition.duration):1;const ease=progress<.5?4*progress**3:1-(-2*progress+2)**3/2;camera.position.lerpVectors(transition.from,transition.to,ease);controls.target.lerpVectors(transition.startTarget,transition.endTarget,ease);camera.lookAt(controls.target);if(floating&&lift){floating.position.lerpVectors(lift.from,lift.to,ease);floating.scale.setScalar(THREE.MathUtils.lerp(lift.initialScale,inspectScale,ease));}render();if(progress===1){transition=undefined;lift=undefined;controls.enabled=!floating;if(!floating)controls.update();}}
 else if(floating){if(!pointers.size&&velocity.length()>.0005&&!reduced){rotate(velocity.x,velocity.y);velocity.multiplyScalar(.9);}}else if(controls.update())render();
 }requestAnimationFrame(loop);resize();
 function setFinish(index:number){if(!floating)return;floating.traverse(o=>{if(o instanceof THREE.Mesh){const material=o.material as THREE.MeshStandardMaterial;if(material.metalness>=.9)material.color.setHex([0xd9a544,0xd39a82,0xd5d9d8][index]);}});render();}
 function zoom(factor:number){if(!floating||transition)return;inspectScale=THREE.MathUtils.clamp(inspectScale/factor,.65,1.7);floating.scale.setScalar(inspectScale);render();}
 function resetAngle(){if(!floating)return;velocity.set(0,0);floating.quaternion.identity();inspectScale=1;floating.scale.setScalar(1);render();}
 if(import.meta.env.DEV)(window as any).__showroom={scene,camera,renderer,render,anchors,pickables,primary,get focused(){return focused;},get floating(){return floating;},get transitioning(){return Boolean(transition);}};
 return {reset,focus,setFinish,zoom,resetAngle,setLabels(value:boolean){labels.hidden=!value;}};
}
