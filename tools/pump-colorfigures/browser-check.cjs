const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.COURSE_URL||'http://127.0.0.1:8813/',out=(process.env.PUMP_QA_DIR||require('node:os').tmpdir()+'/pump-course-qa')+'/';fs.mkdirSync(out,{recursive:true});
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
const context=await browser.newContext({viewport:{width:1440,height:1000},hasTouch:true}),page=await context.newPage(),errors=[],external=[],badHTTP=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url())});page.on('response',r=>{if(r.status()>=400)badHTTP.push([r.status(),r.url()])});
const click=async name=>page.getByRole('button',{name,exact:true}).click();
const state=()=>page.evaluate(()=>({...pumpDemo.state}));
await page.goto(url+'pump.html');await page.waitForFunction(()=>document.getElementById('offline-status').textContent==='本页基础内容与离线入口已保存');
assert.equal(await page.evaluate(()=>LearningFeedback.history().length),0);checks.push('只打开不伪造作答；全页资源缓存完成');
await page.locator('[data-page="2"]').click();assert.equal(await page.locator('#pump-transfer').isVisible(),true);
await page.locator('[data-page="1"]').click();assert.equal(await page.locator('#fig').isVisible(),true);checks.push('不提交答案也可直达实验与迁移，无门槛循环');
await page.evaluate(()=>localStorage.clear());await page.reload();
await page.locator('[data-choice="prediction"][data-value="0"]').click();await page.locator('#prediction-reason').fill('因为手一压空气就该出去');await click('留下判断，看解释');
const first=await page.evaluate(()=>pumpCourse.log.records[0].first);assert.equal(first.correct,false);assert.equal(first.helped,false);
await page.locator('[data-choice="prediction"][data-value="1"]').click();await page.locator('#prediction-reason').fill('需要先让筒压超过轮胎侧');await click('留下判断，看解释');
assert.deepEqual(await page.evaluate(()=>pumpCourse.log.records[0].first),first);assert.equal(await page.evaluate(()=>pumpCourse.log.records[0].attempts.length),2);assert.equal(await page.evaluate(()=>pumpCourse.log.records[0].attempts[1].helped),true);checks.push('首答与修改分开保留，理由不覆盖');
await click('直接看原理与实验 →');await click('下压一小段');assert.equal((await state()).phase,'compression');
for(let i=0;i<4;i++)await click('下压一小段');let s=await state();assert.equal(s.phase,'delivery');assert.ok(s.outlet&&!s.inlet);assert.match(await page.locator('#stepTitle').innerText(),/压过轮胎/);const tyre=s.tireGas;
await click('上拉一小段');assert.equal((await state()).phase,'expansion');for(let i=0;i<4;i++)await click('上拉一小段');s=await state();assert.equal(s.phase,'intake');assert.equal(s.tireGas,tyre);checks.push('实际按钮触发先压缩、再送气、残气膨胀、补气；轮胎不倒流');
await page.locator('[data-help-label="同位置对照示例"] summary').click();await click('① 胎压 2，同位置');assert.equal((await state()).phase,'delivery');assert.equal((await state()).position,.4);
await click('② 胎压 3.5，同位置');assert.equal((await state()).phase,'compression');assert.equal((await state()).position,.4);checks.push('对照示例控制同一位置，仅改变起始胎压');
await page.locator('#experiment-reason').fill('我把胎压调高，同位置未送气，因为筒压还不足。<img src=x onerror=alert(1)>');await click('收好这次观察');
assert.equal(await page.evaluate(()=>pumpCourse.log.records[1].first.correct),null);assert.ok(await page.evaluate(()=>pumpCourse.log.records[1].helps.some(h=>h.label==='同位置对照示例')));
await page.waitForTimeout(400);const before=await state();await page.reload();assert.equal(await page.evaluate(()=>pumpCourse.page),1);s=await state();assert.equal(s.position,before.position);assert.equal(s.tireGas,before.tireGas);assert.equal(s.phase,'stop');assert.match(await page.locator('#experiment-reason').inputValue(),/胎压调高/);checks.push('实验位置、草稿、帮助和解释刷新恢复，动画不自动重播');
await click('重置');await page.locator('.stage').scrollIntoViewIfNeeded();const bb=await page.locator('[data-act="handle"]').last().boundingBox();await page.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await page.mouse.down();await page.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2+95,{steps:10});await page.mouse.up();assert.ok((await state()).position<.8);assert.equal((await state()).phase,'stop');checks.push('可直接拖把手，放手后停止气流');
await page.locator('#stroke').focus();await page.keyboard.press('Home');assert.equal((await state()).position,0);await page.keyboard.press('End');assert.equal((await state()).position,1);checks.push('滑杆键盘可到达上下边界');
await click('慢放一个来回');await page.waitForTimeout(400);await click('暂停观察');const p=(await state()).position;await page.waitForTimeout(350);assert.equal((await state()).position,p);
await click('慢放一个来回');await page.waitForTimeout(250);await page.locator('[data-page="2"]').click();const p2=(await state()).position;await page.waitForTimeout(400);assert.equal((await state()).position,p2);checks.push('暂停与切换环节都停止后台打气');
await page.locator('[data-choice="route"][data-value="0"]').click();await click('核对这次判断');assert.match(await page.locator('#transfer-status').innerText(),/两个判断/);assert.equal(await page.evaluate(()=>pumpCourse.log.records[2].first),null);
await page.locator('[data-choice="valve"][data-value="0"]').click();await page.locator('#transfer-reason').fill('袋里60大于气室40，外侧阀不允许倒流');await click('核对这次判断');assert.equal(await page.evaluate(()=>pumpCourse.log.records[2].first.correct),true);assert.equal(await page.evaluate(()=>pumpCourse.log.records[2].first.helped),false);checks.push('迁移题独立双条件判定，未作答不当错误提交');
await page.locator('.pump-record-toggle summary').click();assert.equal(await page.locator('#pump-feedback img').count(),0);assert.match(await page.locator('#pump-feedback').innerText(),/onerror=alert/);checks.push('用户解释只显示文字，无HTML执行');
await page.locator('[data-page="1"]').click();await click('起始胎压 2');await click('慢放一个来回');await page.waitForFunction(()=>pumpDemo.state.position===1&&pumpDemo.state.phase==='stop'&&pumpDemo.state.totalOut>0,{},{timeout:25000});checks.push('完整自动来回结束，阀门与气流停止');
await page.waitForFunction(()=>document.getElementById('offline-status').textContent==='本页基础内容与离线入口已保存');
await context.setOffline(true);await page.reload();await page.waitForFunction(()=>typeof pumpCourse==='object');await click('下压一小段');assert.equal((await state()).phase,'compression');
await page.locator('[data-page="2"]').click();assert.equal(await page.locator('#pump-transfer').isVisible(),true);checks.push('真正断网后重载：三环节、模型、草稿、记录均可用');
await page.goto(url+'records.html');await page.waitForTimeout(250);assert.match(await page.locator('body').innerText(),/打气筒：给空气修一条单行道/);const exported=await page.evaluate(()=>LearningBackup.exportText().content);fs.writeFileSync(out+'backup-test.json',exported);checks.push('离线学习记录可查看，新课可用既有导出备份');
await context.setOffline(false);await page.evaluate(()=>localStorage.clear());await page.goto(url+'index.html');await page.waitForTimeout(200);assert.ok(await page.locator('#home-explore a[href="pump.html"]').count());await page.goto(url+'courses.html?group=explore');assert.equal(await page.locator('a.catalog-card[href="pump.html"]').count(),1);checks.push('首页探索区与课程库单一入口，已有课程保留');
await page.goto(url+'pump.html');
for(const [name,width,height] of [['macbook',1366,768],['ipad-portrait',820,1180],['ipad-landscape',1180,820],['ipad-small',1024,768]]){
 await page.setViewportSize({width,height});await page.locator('[data-page="1"]').click();await click('重置');for(let i=0;i<5;i++)await click('下压一小段');
 const layout=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,w:innerWidth,bad:[...document.querySelectorAll('button,input,textarea')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.left<-.5||r.right>innerWidth+.5)}).map(e=>e.id||e.textContent)}));
 assert.equal(layout.sw,layout.w,JSON.stringify(layout));assert.deepEqual(layout.bad,[]);if(width===820){assert.equal(await page.locator('#pump-live').isVisible(),true);assert.match(await page.locator('#pump-live').innerText(),/筒内 2.03 \/ 轮胎 2.01.*出气阀开/);}await page.screenshot({path:out+name+'-experiment.png',fullPage:true});
 await page.locator('[data-page="0"]').click();await page.screenshot({path:out+name+'-intro.png',fullPage:true});await page.locator('[data-page="2"]').click();await page.screenshot({path:out+name+'-transfer.png',fullPage:true});checks.push(name+' 三环节布局无横向溢出');
}
await page.setViewportSize({width:1440,height:1000});await page.locator('[data-page="1"]').click();
for(const [yaw,pitch] of [[45,35],[110,35],[170,35],[230,35],[300,35],[20,62],[200,70]])for(const xr of [0,1]){
 await page.evaluate(({yaw,pitch,xr})=>{setCam(yaw,pitch);pumpDemo.state.xr=pumpDemo.state.xrT=xr;pumpDemo.ui.render();},{yaw,pitch,xr});await page.waitForTimeout(60);
 const report=await page.evaluate(()=>({err:document.documentElement.dataset.errors||'',nan:/NaN|Infinity/.test(document.getElementById('art').innerHTML),tags:[...document.querySelectorAll('#art .tag rect')].map(e=>{const a=e.getBoundingClientRect(),b=document.querySelector('.stage').getBoundingClientRect();return a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom})}));assert.equal(report.err,'');assert.equal(report.nan,false);assert.ok(report.tags.every(Boolean),JSON.stringify({yaw,pitch,report}));await page.locator('.stage').screenshot({path:out+`angle-${yaw}-${pitch}-${xr}.png`});
}checks.push('七视角 × 实体/透视：有限坐标、标签不越界');
await page.goto(url+'pump.html?yaw=NaN&pitch=Infinity');assert.equal(await page.locator('html').getAttribute('data-errors'),null);checks.push('非法相机参数安全回退');
assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(badHTTP,[]);
const report={checks,errors,externalRequests:external,badHTTP,engine:'Desktop Chrome; iPad viewport emulation, not physical Safari',time:new Date().toISOString()};fs.writeFileSync(out+'browser-review.json',JSON.stringify(report,null,2));console.log(JSON.stringify({passed:checks.length,...report},null,2));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
