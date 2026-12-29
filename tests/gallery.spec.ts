import {test,expect} from '@playwright/test';
const names=['النگو آفتاب','دستبند پیوند','انگشتر مدار','النگو گیسو','گردنبند هاله','گوشواره شبنم','انگشتر سپیده','گردنبند سرو','گوشواره مهتاب','دستبند ترمه'];
async function settled(page:any){await page.waitForFunction(()=>!(window as any).__showroom.transitioning);}
test('ten products lift into an independent inspection object and restore their display positions',async({page})=>{
 test.setTimeout(120000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await page.waitForFunction(()=>Boolean((window as any).__showroom));await expect(page.locator('[data-jewel]')).toHaveCount(10);
 for(const [index,name] of names.entries()){
 await page.locator(`[data-jewel="${index}"]`).click();await settled(page);await expect(page.locator('#product-name')).toHaveText(name);await expect(page.locator('canvas')).toHaveCount(1);
 const state=await page.evaluate(()=>{const s=(window as any).__showroom;return {hidden:!s.focused.visible,lifted:s.floating.position.y>s.focused.position.y,meshCount:s.floating.children.length};});expect(state.hidden).toBe(true);expect(state.lifted).toBe(true);expect(state.meshCount).toBeGreaterThan(0);
 await page.locator('#close-product').click();await settled(page);expect(await page.evaluate(i=>(window as any).__showroom.primary.get(i).visible,index)).toBe(true);await expect(page.locator('.style-gallery')).toBeHidden();
 }
 expect(errors).toEqual([]);
});
test('drag and keyboard rotate the jewel, not the camera; zoom and reset work',async({page})=>{
 await page.goto('/');await page.locator('[data-jewel="2"]').click();await settled(page);
 const initial=await page.evaluate(()=>{const s=(window as any).__showroom;return {camera:s.camera.position.toArray(),rotation:s.floating.quaternion.toArray()};});const canvas=page.locator('#showroom canvas');const box=(await canvas.boundingBox())!;
 await page.mouse.move(box.x+box.width*.5,box.y+box.height*.4);await page.mouse.down();await page.mouse.move(box.x+box.width*.62,box.y+box.height*.48,{steps:12});await page.mouse.up();
 const changed=await page.evaluate(()=>{const s=(window as any).__showroom;return {camera:s.camera.position.toArray(),rotation:s.floating.quaternion.toArray()};});expect(changed.camera).toEqual(initial.camera);expect(changed.rotation).not.toEqual(initial.rotation);
 await page.locator('#zoom-in').click();expect(await page.evaluate(()=>(window as any).__showroom.floating.scale.x)).toBeGreaterThan(1);await page.locator('#reset-angle').click();expect(await page.evaluate(()=>(window as any).__showroom.floating.quaternion.toArray())).toEqual([0,0,0,1]);
 await canvas.focus();await page.keyboard.press('ArrowRight');expect(await page.evaluate(()=>(window as any).__showroom.floating.quaternion.y)).not.toBe(0);
});
test('three-part layout and editorial carousel support image-only cards, arrows and swipe',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.goto('/');await page.locator('[data-jewel="4"]').click();await settled(page);const info=(await page.locator('#product-panel').boundingBox())!,story=(await page.locator('.style-gallery').boundingBox())!;expect(story.x+story.width).toBeLessThan(info.x);expect(info.x).toBeGreaterThan(1000);
 await page.waitForFunction(()=>{const img=document.querySelector<HTMLImageElement>('#style-track .is-active img');return img?.complete&&img.naturalWidth>0;});await expect(page.locator('#style-prev')).toBeDisabled();
 const first=await page.locator('#style-track').evaluate(el=>getComputedStyle(el).transform);
 await page.locator('#style-next').click();await expect(page.locator('#style-track')).toHaveAttribute('data-active-slide','1');await page.waitForTimeout(750);expect(await page.locator('#style-track').evaluate(el=>getComputedStyle(el).transform)).not.toBe(first);
 await page.locator('#style-next').click();await expect(page.locator('#style-track')).toHaveAttribute('data-active-slide','2');await expect(page.locator('#style-next')).toBeDisabled();
 const view=(await page.locator('.style-viewport').boundingBox())!;await page.mouse.move(view.x+view.width*.25,view.y+100);await page.mouse.down();await page.mouse.move(view.x+view.width*.75,view.y+100,{steps:6});await page.mouse.up();await expect(page.locator('#style-track')).toHaveAttribute('data-active-slide','1');
 await page.locator('#next').click();await expect(page.locator('#product-name')).toHaveText('گوشواره شبنم');await expect(page.locator('#style-track')).toHaveAttribute('data-active-slide','0');
});
test('finish preserves gemstones and favorites persist',async({page})=>{
 await page.goto('/');await page.locator('[data-jewel="7"]').click();await settled(page);
 const before=await page.evaluate(()=>{let color=0;(window as any).__showroom.floating.traverse((o:any)=>{if(o.material?.color?.getHex()===0x12684b)color=o.material.color.getHex();});return color;});expect(before).toBe(0x12684b);
 await page.locator('[data-finish="1"]').click();expect(await page.evaluate(()=>{let color=0;(window as any).__showroom.floating.traverse((o:any)=>{if(o.material?.color?.getHex()===0x12684b)color=o.material.color.getHex();});return color;})).toBe(before);
 await page.locator('#favorite').click();await page.reload();await page.locator('[data-jewel="7"]').click();await expect(page.locator('#favorite')).toHaveAttribute('aria-pressed','true');await page.keyboard.press('Escape');await expect(page.locator('#product-panel')).toBeHidden();
});
test('mobile information and carousel do not overlap and selection survives resizing',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.locator('[data-jewel="8"]').click();await settled(page);const info=(await page.locator('#product-panel').boundingBox())!,story=(await page.locator('.style-gallery').boundingBox())!;
 expect(story.x+story.width).toBeLessThanOrEqual(info.x+2);expect(info.x+info.width).toBeLessThanOrEqual(390);expect(info.y+info.height).toBeLessThan(844);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
 await page.setViewportSize({width:844,height:390});await expect(page.locator('#product-name')).toHaveText('گوشواره مهتاب');expect(await page.evaluate(()=>(window as any).__showroom.floating!==undefined)).toBe(true);
});
test('reduced motion disables transitions and autoplay',async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.locator('[data-jewel="6"]').click();expect(await page.evaluate(()=>(window as any).__showroom.transitioning)).toBe(false);await expect(page.locator('#style-track')).toHaveAttribute('data-active-slide','0');expect(await page.locator('#style-track').evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');});
test('image fallback includes all ten products',async({page})=>{await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type:string,...args:any[]){if(type.includes('webgl'))return null;return (original as any).call(this,type,...args);} as any;});await page.goto('/');await expect(page.locator('[data-fallback-product]')).toHaveCount(10);await page.locator('[data-fallback-product="9"]').click();await expect(page.locator('#product-name')).toHaveText('دستبند ترمه');await expect(page.locator('.style-gallery')).toBeVisible();});
