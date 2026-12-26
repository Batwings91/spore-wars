#!/usr/bin/env node
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path');
const root=path.dirname(__dirname),assets=path.join(root,'assets'),dist=path.join(root,'dist');
const credits=fs.readFileSync(path.join(root,'CREDITS.txt'),'utf8'),disclosure=credits.split('Art credits')[0];
const files=fs.readdirSync(assets).filter(name=>fs.statSync(path.join(assets,name)).isFile()).sort();
const manifest=credits.split('Runtime asset manifest')[1].split('Organic aftermath and weapons')[0];
const listed=new Set(manifest.match(/[a-z0-9_-]+\.(?:png|webp|wav|m4a)/gi));
const missingCredits=files.filter(name=>!listed.has(name));
assert.deepStrictEqual(missingCredits,[],'CREDITS.txt is missing assets: '+missingCredits.join(', '));
const aiAssets=['flight_kit.webp','wall_life.webp','boss_ordnance.webp','contact.wav','industrial_damage.webp','foundry_spider.webp','ordnance.webp','foreground.webp','touchdown.webp','arrival.webp','title_mark.webp','epilogue.webp','homebound.webp','orbit.webp','workshop_parts.webp','boss_parts.webp','brood_tissue.webp','alien_parts.webp','ray_wing.webp','foundry_wrecks.webp','armament.webp','late_creatures.webp','trial_parts.webp','rupture.webp','detonation.webp','foundry_fleet.webp','battleship_hull.webp','colony_body.webp','crawler_body.webp','ground_bunkers.webp','ground_sentries.webp','ground_wrecks.webp','snap_barb.png','spore_globule.png','lurker_body.webp','matriarch_body.webp','mech_body.webp','menu_hangar.webp','mothership_body.webp','needle_body.webp','player_hull.png','player_hd.webp','seeder_body.webp','spore_skimmer.webp','trader_shop.webp','wall_fauna.png','warden_body.webp','world_brood.webp','world_foundry.webp','world_heart.webp','world_labyrinth.webp','world_salvage.webp','world_wilds.webp'];
assert(/OpenAI Sound.*spoken.*cues.*contact\.wav/.test(disclosure),'Disclose generated voice and effects in contact.wav');
assert(!disclosure.includes('no AI-generated music, voice acting or sampled sound'),'Contradictory audio disclosure');
const missingDisclosure=aiAssets.filter(name=>!disclosure.includes(name));
assert.deepStrictEqual(missingDisclosure,[],'AI disclosure is missing runtime assets: '+missingDisclosure.join(', '));
assert(disclosure.includes('AI coding assistants')&&/no AI-generated music/i.test(disclosure),'AI disclosure must cover code assistance and excluded media');
const index=path.join(dist,'index.html');assert(fs.existsSync(index),'Run node tools/build.js before the release audit');
const initialBytes=fs.statSync(index).size,limit=8*1024*1024;
assert(initialBytes<limit,`Initial download is ${(initialBytes/1048576).toFixed(2)} MB, over the 8 MB target`);
assert(fs.existsSync(path.join(dist,'CREDITS.txt')),'Release build must include CREDITS.txt');
assert.strictEqual(fs.readFileSync(path.join(dist,'CREDITS.txt'),'utf8'),credits,'Release credits must match the source file');
const embedded=files.filter(name=>name.endsWith('.png')&&fs.statSync(path.join(assets,name)).size<=16384);
const deferred=files.filter(name=>!embedded.includes(name));
assert.deepStrictEqual(fs.readdirSync(dist).sort(),['CREDITS.txt','assets','index.html'],'Unexpected release root');
assert.deepStrictEqual(fs.readdirSync(path.join(dist,'assets')).sort(),deferred,'Unexpected release assets');
for(const name of deferred){const built=path.join(dist,'assets',name);assert(fs.existsSync(built),'Missing deferred release asset: '+name);assert(fs.readFileSync(built).equals(fs.readFileSync(path.join(assets,name))),'Release asset bytes differ: '+name);}
const html=fs.readFileSync(index,'utf8');for(const name of embedded){const key=JSON.stringify(path.basename(name,'.png'))+': "data:image/png;base64,';assert(html.includes(key+fs.readFileSync(path.join(assets,name)).toString('base64')),'PNG data must be embedded in release HTML: '+name);}
console.log(`release audit passed: ${(initialBytes/1048576).toFixed(2)} MB initial (<8 MB), ${files.length}/${files.length} assets credited, ${aiAssets.length} AI runtime assets disclosed, CREDITS.txt packaged`);
