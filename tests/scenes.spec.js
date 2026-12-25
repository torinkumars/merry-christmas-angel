import {test,expect} from '@playwright/test';
const scenes=['gate','ask','nope','hub','letter','card','calls','gifts','polaroid-0','polaroid-1','lane','booth','finale'];
for(const viewport of [{name:'phone',width:390,height:844},{name:'laptop',width:1366,height:768}]){
 test(`all scenes render at ${viewport.name}`,async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('requestfailed',r=>errors.push(`request failed: ${r.url()}`));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await page.setViewportSize({width:viewport.width,height:viewport.height});
  for(const id of scenes){await page.goto(`http://127.0.0.1:4173/#${id}`);await page.waitForTimeout(1700);await expect(page.locator('section[data-scene]')).toHaveAttribute('data-scene',id);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();if(id==='letter')await page.locator('.typed-letter').click();await page.screenshot({path:`qa/${viewport.name}-${id}.png`,fullPage:true,animations:'disabled'});}
  await page.goto('http://127.0.0.1:4173/#lane');await page.locator('.lane-photo').first().click();await expect(page.locator('.lightbox')).toBeVisible();await page.screenshot({path:`qa/${viewport.name}-lightbox.png`,fullPage:true});
  expect(errors).toEqual([]);
 });
}
