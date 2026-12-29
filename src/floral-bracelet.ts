import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

/** Reconstructed visible details from the supplied photograph, not a measured CAD model. */
export function createFloralBracelet(gold:THREE.MeshStandardMaterial){
 const group=new THREE.Group();group.name='golbar-bracelet';
 function add(geometry:THREE.BufferGeometry,name:string){const mesh=new THREE.Mesh(geometry,gold);mesh.name=name;group.add(mesh);return mesh;}
 function pathTube(points:THREE.Vector3[],radius:number,segments=30,closed=false){return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,closed),segments,radius,7,closed);}
 // Flat, subtly bevelled rectangular arms; the section follows an elliptical wrist contour.
 function arm(from:number,to:number){
 const section=[[-.036,-.022],[.036,-.022],[.046,-.012],[.046,.012],[.036,.022],[-.036,.022],[-.046,.012],[-.046,-.012]];
 const vertices:number[]=[],indices:number[]=[];const steps=128;
 for(let i=0;i<=steps;i++){const a=THREE.MathUtils.lerp(from,to,i/steps);const center=new THREE.Vector3(Math.cos(a),1.9*Math.sin(a),0);const tangent=new THREE.Vector3(-Math.sin(a),1.9*Math.cos(a),0).normalize();const normal=new THREE.Vector3(tangent.y,-tangent.x,0);
 for(const [r,z] of section){vertices.push(center.x+normal.x*r,center.y+normal.y*r,z);}
 if(i<steps)for(let j=0;j<8;j++){const a=i*8+j,b=i*8+(j+1)%8,c=(i+1)*8+j,d=(i+1)*8+(j+1)%8;indices.push(a,c,b,b,c,d);}}
 for(let j=1;j<7;j++){indices.push(0,j,j+1);indices.push(steps*8,steps*8+j+1,steps*8+j);}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
 }
 const endpoint=THREE.MathUtils.degToRad(148),rear=THREE.MathUtils.degToRad(29);
 add(arm(rear,endpoint),'upper-flat-arm');add(arm(-endpoint,-rear),'lower-flat-arm');
 // Wrapped collars where the flat arms join the small articulated jump rings.
 function link(x:number,y:number,z:number,rx=.047,ry=.072,tilt=0,name='jump-ring'){
 const mesh=add(new THREE.TorusGeometry(1,.2,8,32),name);mesh.scale.set(rx,ry,Math.min(rx,ry));mesh.position.set(x,y,z);mesh.rotation.y=tilt;return mesh;
 }
 for(const side of [-1,1]){
 const x=Math.cos(endpoint),y=side*1.9*Math.sin(endpoint);
 for(let i=0;i<3;i++){const collar=link(x+(i-1)*.008,y+side*(i-1)*.032,0,.066,.022,0,'arm-collar');collar.rotation.z=side*.18;}
 link(-.89,side*.955,0,.043,.065,.2);link(-.96,side*.855,0,.04,.055,Math.PI/2);
 const ball=add(new THREE.SphereGeometry(.091,28,20),'polished-connector-bead');ball.position.set(-.98,side*.75,.014);
 link(-.985,side*.635,.005,.036,.058,.25);link(-.985,side*.555,.025,.032,.049,Math.PI/2);
 }
 // Four individual repoussé-style petals, each with a scalloped granulated edge and fan ribs.
 const shape=new THREE.Shape();shape.moveTo(0,.025);shape.bezierCurveTo(-.095,.09,-.205,.24,-.19,.385);shape.bezierCurveTo(-.18,.50,-.08,.55,0,.57);shape.bezierCurveTo(.08,.55,.18,.50,.19,.385);shape.bezierCurveTo(.205,.24,.095,.09,0,.025);shape.closePath();
 const petalBase=new THREE.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,steps:1,curveSegments:18});
 const outline=shape.getSpacedPoints(70);const beads=new THREE.InstancedMesh(new THREE.SphereGeometry(.013,8,6),gold,4*70);beads.name='petal-beaded-edges';
 const bases:THREE.BufferGeometry[]=[],ribs:THREE.BufferGeometry[]=[],rims:THREE.BufferGeometry[]=[];const origin=new THREE.Vector3(-.985,0,.065);const transform=new THREE.Matrix4();const beadTransform=new THREE.Matrix4();
 for(let petal=0;petal<4;petal++){
 const angle=petal*Math.PI/2+.08;transform.makeRotationZ(angle);transform.setPosition(origin);
 bases.push(petalBase.clone().applyMatrix4(transform));
 const rim=pathTube(outline.map(v=>new THREE.Vector3(v.x,v.y,.034)),.009,100,true);rims.push(rim.applyMatrix4(transform));
 for(let i=0;i<70;i++){const v=new THREE.Vector3(outline[i].x,outline[i].y,.043).applyMatrix4(transform);beadTransform.makeTranslation(v.x,v.y,v.z);beads.setMatrixAt(petal*70+i,beadTransform);}
 // Rays start close to the center and spread to the upper contour rather than crossing each other.
 const contour=shape.getPoints(96).filter(v=>v.y>.2);const rayCount=21;
 for(let i=0;i<rayCount;i++){const tip=contour[Math.floor(i*(contour.length-1)/(rayCount-1))];const start=new THREE.Vector3(tip.x*.035,.053,.055);const end=new THREE.Vector3(tip.x*.93,tip.y*.975,.042);
 const mid=start.clone().lerp(end,.56);mid.z=.073;const rib=pathTube([start,mid,end],.0075,18);ribs.push(rib.applyMatrix4(transform));}
 }
 petalBase.dispose();
 for(const [name,geometries] of [['petal-shells',bases],['petal-fan-ribs',ribs],['petal-edge-wires',rims]] as const){add(mergeGeometries([...geometries]),name);geometries.forEach(g=>g.dispose());}group.add(beads);
 for(const [x,y,r] of [[-.035,.02,.04],[.045,-.01,.035],[0,-.055,.032]]){const bead=add(new THREE.SphereGeometry(r,20,14),'flower-center-bead');bead.position.set(origin.x+x,y,.145);}
 // Visible adjustable oval chain on the rear half of the bracelet.
 for(let i=0;i<10;i++){const a=THREE.MathUtils.lerp(-rear,rear,i/9);const ring=link(Math.cos(a),1.9*Math.sin(a),0,.062,.106,i%2?.9:.05,'extension-chain-link');ring.rotation.z=-a*.48;}
 // Lobster clasp: a hollow curved body, separate spring gate, hinge and thumb lever.
 const claspCenter=new THREE.Vector3(1.025,.38,.07);const outlineClasp=[[-.055,-.10],[-.087,-.01],[-.06,.105],[.015,.155],[.085,.08],[.082,-.03],[.035,-.09]].map(([x,y])=>new THREE.Vector3(x,y,0).add(claspCenter));
 add(pathTube(outlineClasp,.032,64,false),'lobster-clasp-body');
 const gate=add(new THREE.CylinderGeometry(.016,.019,.15,12),'clasp-spring-gate');gate.position.copy(claspCenter).add(new THREE.Vector3(.025,-.015,.018));gate.rotation.z=.35;
 const hinge=add(new THREE.SphereGeometry(.027,16,10),'clasp-hinge');hinge.position.copy(claspCenter).add(new THREE.Vector3(.055,.06,.02));
 const lever=add(new THREE.CapsuleGeometry(.017,.066,4,10),'clasp-thumb-lever');lever.position.copy(claspCenter).add(new THREE.Vector3(.095,.005,.02));lever.rotation.z=-.5;
 group.rotation.set(.08,-.22,-.12);
 return group;
}
