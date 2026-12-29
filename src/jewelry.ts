import {createFloralBracelet} from './floral-bracelet';
import * as THREE from 'three';

export function createJewelry(id:string,gold:THREE.MeshStandardMaterial,darkGold=gold){
 if(id==='golbar')return createFloralBracelet(gold);
 const model=new THREE.Group();
 function mesh(geometry:THREE.BufferGeometry,material=gold){const m=new THREE.Mesh(geometry,material);model.add(m);return m;}
 function tube(points:THREE.Vector3[],radius:number,segments=360,radial=8){return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,true),segments,radius,radial,true);}
 if(id==='bangle'){
 // Lathed solid band: detailed external fluting and a polished interior.
 const profile=[new THREE.Vector2(1.37,-.29),new THREE.Vector2(1.41,-.34),new THREE.Vector2(1.49,-.34),new THREE.Vector2(1.53,-.29),new THREE.Vector2(1.53,.29),new THREE.Vector2(1.49,.34),new THREE.Vector2(1.41,.34),new THREE.Vector2(1.37,.29),new THREE.Vector2(1.37,-.29)];
 mesh(new THREE.LatheGeometry(profile,192));
 for(const y of [-.29,.29]){const rim=mesh(new THREE.TorusGeometry(1.49,.047,10,192));rim.rotation.x=Math.PI/2;rim.position.y=y;}
 const ribGeo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:13},(_,j)=>{const y=-.25+j/12*.5;const a=y*.24;return new THREE.Vector3(1.535*Math.cos(a),y,1.535*Math.sin(a));})),12,.012,5,false);
 const ribs=new THREE.InstancedMesh(ribGeo,gold,180);const matrix=new THREE.Matrix4();for(let i=0;i<180;i++){matrix.makeRotationY(i*Math.PI*2/180);ribs.setMatrixAt(i,matrix);}model.add(ribs);model.rotation.set(.65,.15,-.32);
 }else if(id==='chain'){
 const points=Array.from({length:49},(_,i)=>{const a=i/49*Math.PI*2;return new THREE.Vector3(Math.cos(a)*.29,Math.sin(a)*.18,0);});const geo=tube(points,.075,64,10);const links=new THREE.InstancedMesh(geo,gold,24);model.add(links);
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2;const link=new THREE.Object3D();link.position.set(Math.cos(a)*1.38,0,Math.sin(a)*1.38);const tangent=new THREE.Vector3(-Math.sin(a),0,Math.cos(a));const radial=new THREE.Vector3(Math.cos(a),0,Math.sin(a)).applyAxisAngle(tangent,i%2?1.15:.05);link.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tangent,radial,new THREE.Vector3().crossVectors(tangent,radial)));link.updateMatrix();links.setMatrixAt(i,link.matrix);}
 model.rotation.set(.55,0,-.25);
 }else if(id==='ring'){
 const profile:THREE.Vector2[]=[];for(let j=0;j<=48;j++){const a=j/48*Math.PI*2;profile.push(new THREE.Vector2(1.08+.22*Math.cos(a),.32*Math.sin(a)));}mesh(new THREE.LatheGeometry(profile,160));
 for(const y of [-.19,.19]){const rim=mesh(new THREE.TorusGeometry(1.235,.018,8,160),darkGold);rim.rotation.x=Math.PI/2;rim.position.y=y;}
 model.rotation.set(1.1,.3,-.35);model.scale.setScalar(1.15);
 }else if(id==='twist'){
 for(let strand=0;strand<2;strand++){const points=Array.from({length:361},(_,i)=>{const a=i/361*Math.PI*2;const phase=a*24+strand*Math.PI;const r=1.43+.085*Math.cos(phase);return new THREE.Vector3(r*Math.cos(a),.085*Math.sin(phase),r*Math.sin(a));});mesh(tube(points,.105,720,10));}
 model.rotation.set(.75,.1,-.32);
 }
 else if(id==='necklace'){
 const points=[[-.34,1.2,-.15],[-.67,.6,.04],[-.53,-.35,.12],[0,-1.2,.15],[.53,-.35,.12],[.67,.6,.04],[.34,1.2,-.15],[0,1.3,-.22]].map(p=>new THREE.Vector3(...p));
 const curve=new THREE.CatmullRomCurve3(points,true);const linkGeometry=new THREE.TorusGeometry(.025,.0075,5,10);linkGeometry.scale(.75,1.2,1);const necklaceLinks=new THREE.InstancedMesh(linkGeometry,gold,230);const dummy=new THREE.Object3D();const up=new THREE.Vector3(0,1,0);
 for(let i=0;i<230;i++){const t=i/230;dummy.position.copy(curve.getPointAt(t));dummy.quaternion.setFromUnitVectors(up,curve.getTangentAt(t));dummy.rotateY(i%2?Math.PI/2:0);dummy.updateMatrix();necklaceLinks.setMatrixAt(i,dummy.matrix);}model.add(necklaceLinks);
 const pendant=mesh(new THREE.TorusGeometry(.19,.043,10,48));pendant.position.y=-1.41;
 const gem=mesh(new THREE.OctahedronGeometry(.105,1));gem.position.set(0,-1.41,0);
 const clasp=mesh(new THREE.TorusGeometry(.065,.018,6,20));clasp.position.y=-1.23;
 }else if(id==='earrings'){
 for(const x of [-.48,.48]){
 const hoop=mesh(new THREE.TorusGeometry(.36,.055,12,64));hoop.position.set(x,-.25,0);
 const stud=mesh(new THREE.SphereGeometry(.075,12,8));stud.position.set(x,.55,0);
 const stem=mesh(new THREE.CylinderGeometry(.018,.018,.42,8));stem.position.set(x,.32,0);
 const drop=mesh(new THREE.OctahedronGeometry(.15,1));drop.scale.y=1.6;drop.position.set(x,-.7,0);
 }
 model.scale.setScalar(1.5);
 }
 if(id==='solitaire'){
 const band=mesh(new THREE.TorusGeometry(1,.09,12,120));band.rotation.x=Math.PI/2;
 const diamond=new THREE.MeshPhysicalMaterial({color:0xcbdbe3,metalness:.25,roughness:.07,clearcoat:1,envMapIntensity:2.4});
 const stone=mesh(new THREE.CylinderGeometry(.27,.06,.34,8,1),diamond);stone.position.set(0,.02,1.02);stone.rotation.x=Math.PI/2;
 const crown=mesh(new THREE.ConeGeometry(.27,.15,8),diamond);crown.rotation.x=Math.PI/2;crown.position.set(0,.02,1.26);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const prong=mesh(new THREE.CylinderGeometry(.025,.035,.38,8));prong.rotation.x=Math.PI/2;prong.position.set(Math.cos(a)*.25,Math.sin(a)*.25,1.06);const tip=mesh(new THREE.SphereGeometry(.035,8,6));tip.position.set(Math.cos(a)*.25,Math.sin(a)*.25,1.24);}
 for(const side of [-1,1])for(let j=0;j<8;j++){const a=side*(.38+j*.13);const gem=mesh(new THREE.OctahedronGeometry(.043,0),diamond);gem.position.set(Math.sin(a),.08,Math.cos(a));}
 model.rotation.set(-1.0,0,-.15);
 }else if(id==='emerald'){
 const chain=createJewelry('necklace',gold);model.add(chain);
 // Emerald-cut center, with clipped corners and two concentric stepped bezels.
 const emerald=new THREE.MeshPhysicalMaterial({color:0x12684b,metalness:.12,roughness:.12,clearcoat:1,envMapIntensity:2});
 const diamond=new THREE.MeshStandardMaterial({color:0xf6f0dc,metalness:.25,roughness:.14});
 const outline=[[-.15,-.22],[.15,-.22],[.22,-.15],[.22,.15],[.15,.22],[-.15,.22],[-.22,.15],[-.22,-.15]].map(([x,y])=>new THREE.Vector3(x,y-1.43,.1));
 mesh(tube(outline,.025,64,8));const shape=new THREE.Shape();outline.forEach((v,i)=>i?shape.lineTo(v.x,v.y):shape.moveTo(v.x,v.y));shape.closePath();const cut=new THREE.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.045,bevelThickness:.06});mesh(cut,emerald);const facets=mesh(new THREE.CylinderGeometry(.145,.22,.105,8,1),emerald);facets.rotation.x=Math.PI/2;facets.position.set(0,-1.43,.13);facets.rotation.y=Math.PI/8;
 for(const a of [Math.PI/4,3*Math.PI/4,5*Math.PI/4,7*Math.PI/4]){const prong=mesh(new THREE.SphereGeometry(.025,8,6));prong.position.set(.25*Math.cos(a),-1.43+.25*Math.sin(a),.18);}
 
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2;const gem=mesh(new THREE.OctahedronGeometry(.028,0),diamond);gem.position.set(.29*Math.cos(a),-1.43+.3*Math.sin(a),.16);}
 }else if(id==='pearl'){
 const pearl=new THREE.MeshPhysicalMaterial({color:0xf2e8d9,metalness:.12,roughness:.22,clearcoat:1,iridescence:.28,iridescenceIOR:1.25});
 const diamond=new THREE.MeshStandardMaterial({color:0xf5f1e9,metalness:.3,roughness:.12});
 for(const x of [-.45,.45]){const hoop=mesh(new THREE.TorusGeometry(.23,.035,10,64));hoop.position.set(x,.2,0);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const gem=mesh(new THREE.OctahedronGeometry(.025,0),diamond);gem.position.set(x+.23*Math.cos(a),.2+.23*Math.sin(a),.036);}
 const link=mesh(new THREE.TorusGeometry(.055,.014,8,20));link.position.set(x,-.09,0);const drop=mesh(new THREE.SphereGeometry(.21,32,24),pearl);drop.scale.y=1.25;drop.position.set(x,-.39,0);const cap=mesh(new THREE.SphereGeometry(.065,12,8));cap.position.set(x,-.13,0);}
 model.scale.setScalar(1.5);
 }else if(id==='cuff'){
 const sweep=Math.PI*1.72;
 for(const y of [-.25,.25]){const edge=mesh(new THREE.TorusGeometry(1.35,.04,10,160,sweep));edge.rotation.x=Math.PI/2;edge.position.y=y;
 const beadGeo=new THREE.SphereGeometry(.026,6,4);const beads=new THREE.InstancedMesh(beadGeo,gold,90);for(let i=0;i<90;i++){const a=i/89*sweep;beads.setMatrixAt(i,new THREE.Matrix4().makeTranslation(1.35*Math.cos(a),y,1.35*Math.sin(a)));}model.add(beads);}
 for(let phase=0;phase<2;phase++){const path=Array.from({length:181},(_,i)=>{const a=i/180*sweep;return new THREE.Vector3(1.35*Math.cos(a),.19*Math.sin(a*12+phase*Math.PI),1.35*Math.sin(a));});mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),360,.027,8,false));}
 for(const a of [0,sweep]){const end=mesh(new THREE.CylinderGeometry(.045,.045,.5,10));end.position.set(1.35*Math.cos(a),0,1.35*Math.sin(a));}
 model.rotation.set(.8,.35,-.2);
 }
 return model;
}
