const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const read = file => readFileSync(resolve(__dirname,'..',file),'utf8');

test('the games section is reachable outside the curriculum from all three hub pages',()=>{
  for (const file of ['index.html','courses.html','records.html']) {
    assert.match(read(file),/<a href="(?:\.\/)?#games">小站游戏<\/a>/);
  }
  const area = read('index.html').match(/<section id="games"[^]*?<\/section>/)?.[0];
  assert.match(area,/单人可用触屏/);
  assert.match(area,/class="game-entry" href="blaze-soccer\.html"/);
  assert.match(area,/href="blaze-soccer\.html" download="烈焰足球\.html"/);
  assert.doesNotMatch(read('catalog.js')+read('learning-feedback.js'),/blaze-soccer/);
});

test('the game downloads on demand and runs as a standalone page',()=>{
  const game=read('blaze-soccer.html');
  assert.match(game,/<title>烈焰足球/);
  assert.match(game,/data-action="solo"/);
  assert.match(game,/data-action="duel"/);
  assert.doesNotMatch(game,/<(?:img|audio|script|link)\b[^>]*?\b(?:href|src)="(?!data:)/);
  assert.doesNotMatch(read('sw.js').split('const CORE_URLS')[0],/blaze-soccer\.html/);
});
