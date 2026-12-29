const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('main.html','utf8'),i=html.indexOf('const VTEC_SAME='),j=html.indexOf('let awipsParsedText=',i);
assert(i>=0&&j>i);const ctx={STN:{'51':'VA','24':'MD','02':'AK'},D:{SAME:{'51059':'Fairfax','51061':'Fauquier','51063':'Floyd','24031':'Montgomery','02105':'Hoonah-Angoon','02282':'Yakutat','00000':'All'}}};vm.createContext(ctx);vm.runInContext(html.slice(i,j),ctx);
const v='/O.NEW.KLWX.TO.W.0001.251228T1200Z-251228T1300Z/',parse=x=>ctx.parseAwips(x);
let a=parse('WFO TEXT\nVAC059-061-063-MDC031-281300-\n'+v);assert.equal(a.event,'TOR');assert.deepEqual([...a.locs],['051059','051061','051063','024031']);assert.equal(a.unknown.length,0);
a=parse('VAC059>061-281300-\n'+v);assert.deepEqual([...a.locs],['051059','051061']);assert.deepEqual([...a.unknown],['VAC060']);
a=parse('VAZ059-281300-\n'+v);assert.equal(a.locs.length,0);assert.deepEqual([...a.unknown],['VAZ059']);
a=parse('VACALL-281300-\n'+v);assert.deepEqual([...a.unknown],['VACALL']);
assert.throws(()=>parse('VAC059-281300-\n'+v.replace('.NEW.','.CAN.')),/Only operational NEW/);
assert.throws(()=>parse('VAC059-281300-\n'+v+'\n'+v),/Multiple/);
assert.throws(()=>parse('VAC059-281300-\nDifferent segment\n'+v),/immediately/);
assert.throws(()=>parse(v),/UGC/);
const header='WUUS51 KLWX 281200\nTORLWX\n';
a=parse(header+'VAC059-281300-\n'+v);assert.equal(a.issue,'2025-12-28T12:00');assert.equal(a.duration.value,'0100');assert.equal(a.sender,'KLWX');
a=parse('WUUS51 KLWX 312355\nVAC059-010130-\n/O.NEW.KLWX.TO.W.0001.260101T0000Z-260101T0100Z/');assert.equal(a.issue,'2025-12-31T23:55');assert.equal(a.duration.value,'0130');assert.equal(a.duration.rounded,true);
a=parse('WUUS51 KLWX 281200\nVAC059-281300-\n/O.NEW.KLWX.TO.W.0001.000000T0000Z-251228T1300Z/');assert.equal(a.issue,'2025-12-28T12:00');assert.equal(a.duration.value,'0100');
a=parse('VAC059-281300-\n'+v);assert.equal(a.issue,'');assert.equal(a.duration,null);assert.equal(a.sender,'KLWX');
a=parse(header+'VAC059-281300-\n/O.NEW.KLWX.TO.W.0001.251228T1200Z-000000T0000Z/');assert.equal(a.issue,'2025-12-28T12:00');assert.equal(a.duration,null);
a=parse('WUUS51 KLWX 321200\nVAC059-281300-\n'+v);assert.equal(a.issue,'');assert.equal(a.duration,null);
a=parse('WUUS51 KLWX 281200\nWUUS51 KPHI 281200\nVAC059-281300-\n'+v);assert.equal(a.issue,'');assert.equal(a.sender,'KLWX');
console.log('AWIPS: UGC, VTEC, WMO timestamps, durations and ambiguity verified');
const elements={};for(const k of ['awipsDetails','awipsText','awipsToTts','ttsText','ttsStatus','awipsParse','awipsBuild','awipsStatus','awipsEvent','awipsLoc','awipsIssue','awipsDuration','awipsSender','sh'])elements['#'+k]={value:'',textContent:''};
Object.assign(ctx,{$:x=>elements[x],window:{confirm:()=>true},shParse:raw=>({m:{raw}}),shLive(){},customTextScopeStatus(){},pendingLocation:null});
const handlersStart=html.indexOf('let awipsParsedText=',j),handlersEnd=html.indexOf('// Guided builder uses',handlersStart);assert(handlersStart>=j&&handlersEnd>handlersStart);vm.runInContext(html.slice(handlersStart,handlersEnd),ctx);
elements['#awipsText'].value=header+'VAC059-281300-\n'+v;elements['#awipsParse'].onclick();
assert.equal(elements['#sh'].value,'ZCZC-WXR-TOR-051059+0100-3621200-KLWX-');assert.equal(elements['#awipsDetails'].open,false);assert.equal(elements['#awipsEvent'].value,'TOR');assert.equal(elements['#awipsLoc'].value,'051059');assert.equal(elements['#awipsIssue'].value,'2025-12-28T12:00');assert.equal(elements['#awipsDuration'].value,'0100');assert.equal(elements['#awipsSender'].value,'KLWX');assert.match(elements['#awipsStatus'].textContent,/verify or replace/);
elements['#awipsIssue'].value='2025-12-28T12:00';elements['#awipsDuration'].value='0100';elements['#awipsSender'].value='KLWX/NWS';elements['#awipsBuild'].onclick();
assert.equal(elements['#sh'].value,'ZCZC-WXR-TOR-051059+0100-3621200-KLWX/NWS-');
elements['#awipsText'].value+='\nEDIT';elements['#awipsBuild'].onclick();assert.match(elements['#awipsStatus'].textContent,/Read the current bulletin/);
elements['#awipsText'].value='VAC059-VAZ060-281300-\n'+v;elements['#awipsParse'].onclick();assert.equal(elements['#awipsLoc'].value,'');assert.equal(elements['#awipsDetails'].open,true);assert.equal(elements['#sh'].value,'ZCZC-WXR-TOR-051059+0100-3621200-KLWX/NWS-');assert.match(elements['#awipsStatus'].textContent,/No partial locations/);
elements['#awipsText'].value='VAC059-281300-\n'+v.replace('.NEW.','.CAN.');elements['#awipsParse'].onclick();assert.equal(elements['#awipsEvent'].value,'');assert.match(elements['#awipsStatus'].textContent,/Only operational NEW/);
console.log('AWIPS draft workflow validates user input and never encodes automatically');

assert.match(html, /<details id="awipsDetails"><summary>Review or edit extracted fields<\/summary>/);
assert.doesNotMatch(html, /<details id="awipsDetails" open/);

elements['#awipsText'].value=header+'VAC059-281300-\n'+v;ctx.window.confirm=()=>false;elements['#awipsParse'].onclick();assert.equal(elements['#sh'].value,'ZCZC-WXR-TOR-051059+0100-3621200-KLWX/NWS-');assert.match(elements['#awipsStatus'].textContent,/not replaced/);
ctx.window.confirm=()=>true;ctx.shParse=()=>({err:'EAN ENCODING BLOCKED'});elements['#awipsParse'].onclick();assert.equal(elements['#awipsDetails'].open,true);assert.match(elements['#awipsStatus'].textContent,/EAN ENCODING BLOCKED/);assert.equal(elements['#sh'].value,'ZCZC-WXR-TOR-051059+0100-3621200-KLWX/NWS-');

assert.match(html, /"02105":"Hoonah-Angoon Census Area, AK"/);
const alaska=`WGAK81 PAJK 230500
FLSAJK
AKC105-282-230800-
/O.NEW.PAJK.FL.W.0001.261223T0500Z-261223T0800Z/
Hoonah-Angoon-Yakutat-
800 PM AKST Tue Dec 22 2026

The National Weather Service in Juneau has issued a Flood Warning.

* Flooding is occurring in some areas.

$$
`;
a=parse(alaska);assert.equal(a.event,'FLW');assert.deepEqual([...a.locs],['002105','002282']);assert.equal(a.issue,'2026-12-23T05:00');assert.equal(a.duration.value,'0300');
assert.equal(ctx.awipsMessage(alaska),'The National Weather Service in Juneau has issued a Flood Warning.\n\n* Flooding is occurring in some areas.');
assert.equal(ctx.awipsMessage('VAC059-281300-\n'+v+'\nNo recognizable date line.'),'');
ctx.shParse=raw=>({m:{raw}});ctx.window.confirm=()=>true;elements['#sh'].value='';elements['#awipsText'].value=alaska;elements['#awipsToTts'].checked=true;elements['#ttsText'].value='';elements['#awipsParse'].onclick();
assert.equal(elements['#sh'].value,'ZCZC-WXR-FLW-002105-002282+0300-3570500-PAJK-');assert.match(elements['#ttsText'].value,/Flood Warning/);assert.doesNotMatch(elements['#ttsText'].value,/AKC105|PAJK.FL|\$\$/);assert.match(elements['#awipsStatus'].textContent,/copied to TTS/);
let confirmCalls=0;ctx.window.confirm=()=>{confirmCalls++;return false};elements['#ttsText'].value='Keep this';elements['#sh'].value='';elements['#awipsParse'].onclick();assert.equal(elements['#ttsText'].value,'Keep this');assert.equal(confirmCalls,1);
elements['#awipsToTts'].checked=false;elements['#ttsText'].value='Original';elements['#sh'].value='';elements['#awipsParse'].onclick();assert.equal(elements['#ttsText'].value,'Original');
console.log('AWIPS Alaska header and opt-in TTS message extraction verified');
const sample=fs.readFileSync('tests/fixtures/awips-flood.txt','utf8');
ctx.D.SAME['02130']='Ketchikan Gateway';ctx.D.SAME['02198']='Prince of Wales-Hyder';ctx.D.SAME['02220']='Sitka';ctx.D.SAME['02275']='Wrangell';
a=parse(sample);assert.equal(a.event,'FLW');assert.deepEqual([...a.locs],['002105','002130','002198','002220','002275','002282']);assert.deepEqual([...a.unknown],[]);assert.equal(a.issue,'2001-12-23T05:00');assert.equal(a.duration.value,'0300');
const body=ctx.awipsMessage(sample);assert.match(body,/THE NATIONAL WEATHER SERVICE IN JUNEAU HAS ISSUED A/);assert.match(body,/YOU DID NOT SELECT EITHER/);assert.match(body,/CAPE SPENCER/);assert.doesNotMatch(body,/LAT\.\.\.LON|5999 14389|WRANGELL AK-HOONAH/);
ctx.window.confirm=()=>true;elements['#awipsToTts'].checked=true;elements['#ttsText'].value='';elements['#sh'].value='';elements['#awipsText'].value=sample;elements['#awipsParse'].onclick();assert.equal(elements['#sh'].value,'ZCZC-WXR-FLW-002105-002130-002198-002220-002275-002282+0300-3570500-PAJK-');assert.equal(elements['#ttsText'].value,body);assert.match(elements['#awipsStatus'].textContent,/placeholder or missing source\/event/);
for(const key of ['02198','02275'])assert.match(html,new RegExp('"'+key+'":'));
console.log('User-provided AWIPS flood bulletin converted, with placeholder warning');
