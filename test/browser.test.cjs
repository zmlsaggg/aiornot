const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

test('AIOrNot renders a report and resets cleanly',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  await page.goto(pathToFileURL(path.resolve('index.html')).href);
  await page.locator('#sample').click();
  assert.notEqual(await page.locator('#score').innerText(),'—');
  assert.ok(await page.locator('.signal').count()>0);
  assert.equal(await page.locator('#export').isDisabled(),false);
  await page.locator('#clear').click();
  assert.equal(await page.locator('#score').innerText(),'—');
  assert.equal(await page.locator('#export').isDisabled(),true);
 }finally{await browser.close()}
});

test('AIOrNot handles a too-short snippet without a fake score',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  await page.goto(pathToFileURL(path.resolve('index.html')).href);
  await page.locator('#code').fill('const x = 1;');
  await page.locator('#run').click();
  assert.equal(await page.locator('#score').innerText(),'—');
  assert.match(await page.locator('#status').innerText(),/context/i);
 }finally{await browser.close()}
});
