'use strict';
// Enable only after the app accepts public /signup registrations.
const openRegistration = false;
if (openRegistration) {
  document.querySelectorAll('[data-access]').forEach(link => {
    link.href = 'https://app.patchflow.io/signup';
    link.textContent = 'Create account';
  });
}
const menu = document.querySelector('.menu');
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  document.querySelector('nav').classList.toggle('open', open);
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { showMenu(false); menu.focus(); }
});
const icons = {
  Audio:'M2 10v4M6 6v12M10 2v20M14 8v8M18 5v14M22 10v4',
  Stage:'M4 11h16l3 8H1zM12 11V4m-3 0h6M6 15h12',
  Lighting:'M8 16c0-3-3-3-3-8a7 7 0 1 1 14 0c0 5-3 5-3 8zM9 19h6M10 22h4',
  Video:'M2 5h14v14H2zM16 10l6-4v12l-6-4',
  Network:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4m-7 4v-4h14v4',
  mic:'M9 5a3 3 0 1 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 1 0 14 0v-1M12 18v4m-4 0h8',
  drum:'M3 9Q12 4 21 9V18Q12 23 3 18ZM3 9Q12 14 21 9M7 11v8m5-7v8m5-9v8M2 2l8 7m12-7-8 7',
  keys:'M2 5h20v14H2zM6 11v8m4-8v8m4-8v8m4-8v8M6 6v3m4-3v3m8-3v3',
  guitar:'M9 11C9 8 12 7 14 9L19 4V2H22V5H20L15 10C17 13 15 15 13 15C12 19 10 22 6 21C2 20 1 15 4 13Q5 12 9 11ZM10 14L16 8M6 16L8 18',
  box:'M2 5h20v14H2zM6 10h1m4 0h1m4 0h1M6 14h1m4 0h1m4 0h1'
};
function icon(name,size=19) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
}
const tracks=[
  ['Drums','01–08','A 01–08','8 microphones','drum',70,28],
  ['Bass','09','B 01','Direct box','guitar',47,28],
  ['Electric guitar','10','B 02','Amp modeler','guitar',26,62],
  ['Acoustic','11','B 03','Direct box','guitar',74,62],
  ['Keys','12–13','C 01–02','Stereo DI','keys',23,28],
  ['Lead vocal','14','B 04','SM58','mic',50,70],
  ['Vocal 2','15','B 05','SM58','mic',50,70]
];
const boards = {
  Audio:{color:'#80b4ff',title:'Audio inputs',sub:'FOH · M32',labels:['Channel','Stage jack','Source'],rows:tracks},
  Stage:{color:'#63d6c6',title:'Stage plot',sub:'32 × 20 ft',labels:['Channel','Stage jack','Source'],rows:tracks.slice(0,6)},
  Lighting:{color:'#cb9bff',title:'Lighting patch',sub:'Universe 1',labels:['Fixture ID','DMX address','Mode'],rows:[
    ['Front wash L','101','001–016','16 ch'],['Front wash R','102','017–032','16 ch'],['Back wash L','103','033–048','16 ch'],['Back wash R','104','049–064','16 ch'],['Spot L','201','065–088','24 ch'],['Spot R','202','089–112','24 ch'],['Blinders','301','113–116','4 ch']]},
  Video:{color:'#ffa46a',title:'Video sources',sub:'Switcher A',labels:['Source','Switcher input','Signal'],rows:[
    ['Camera 1','Wide','IN 01','SDI'],['Camera 2','Close','IN 02','SDI'],['Camera 3','Stage','IN 03','SDI'],['Lyrics','Fill','IN 04','SDI'],['Lyrics','Key','IN 05','SDI'],['Playback','Media','IN 06','HDMI']]},
  Network:{color:'#70d6ee',title:'Network devices',sub:'Production LAN',labels:['Device IP','Switch port','Location'],rows:[
    ['FOH console','10.0.1.11','01','Booth'],['Broadcast console','10.0.1.12','02','Studio'],['Lighting desk','10.0.1.13','03','Booth'],['DMX node','10.0.1.14','04','Stage'],['Video switcher','10.0.1.15','05','Booth'],['Playback Mac','10.0.1.16','06','Stage']]}
};
const tray=document.querySelector('.switch'), display=document.querySelector('#display');
const names=Object.keys(boards);
tray.innerHTML=names.map(n=>'<button style="--color:'+boards[n].color+'">'+icon(n)+'<span>'+n+'</span></button>').join('');
let active;
function pick(i) {
  const data=boards[active], row=data.rows[i];
  display.querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));
  const jack=row[2].split(' ')[0];
  let path;
  if(active==='Stage'||active==='Audio') path=['Snake '+jack,'S32','M32'];
  if(active==='Video') path=[row[3],'Switcher A'];
  if(active==='Network') path=['Port '+row[2],'Switch A'];
  if(active==='Lighting') path=['Universe 1','DMX '+row[2].split('–')[0]];
  const board=display.querySelector('.map');
  if(board) {
    const x=row[5],y=row[6];
    board.querySelector('.route').innerHTML='<path d="M'+x+' '+(y-3)+'V46 H87" stroke="#78b4ff" fill="none" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>';
    board.querySelector('.box span').textContent='Snake '+jack;
  }
  display.querySelector('.inspector').innerHTML='<div class="eyebrow">'+active+' / '+(active==='Stage'?'Position':'Details')+'</div><h3>'+row[0]+'</h3>'+data.labels.map((key,k)=>'<div class="detail-line">'+key+'<b>'+row[k+1]+'</b></div>').join('')+'<div class="path">'+path.map(t=>'<div>'+t+'</div>').join(' → ')+'</div><p class="tip">'+(board?'Select a position to trace its signal to the console.':'Select a row to inspect its patch details.')+'</p>';
}
function explore(name) {
  active=name;
  [...tray.children].forEach((el,k)=>el.setAttribute('aria-pressed',String(names[k]===name)));
  const d=boards[name], plot=name==='Stage';
  display.style.setProperty('--color',d.color);
  const body=plot?'<div class="map"><div class="deck"></div><svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg><div class="node box" style="left:87%;top:49%"><i>'+icon('box',23)+'</i><span></span></div>'+d.rows.map(r=>'<button class="node" style="left:'+r[5]+'%;top:'+r[6]+'%"><i>'+icon(r[4],25)+'</i><span>'+r[0]+'</span></button>').join('')+'</div>':d.rows.map(r=>'<button class="row"><span>'+r[1]+'</span><b>'+r[0]+'</b><span>'+r[2]+'</span></button>').join('');
  display.innerHTML='<div class="board '+(plot?'blueprint':'')+'"><div class="title">'+d.title+'<small>'+d.sub+'</small></div>'+body+'</div><div class="inspector" aria-live="polite" aria-atomic="true"></div>';
  display.querySelectorAll('button').forEach((el,k)=>el.onclick=()=>pick(k));
  pick(plot||name==="Audio"?5:0);
}
[...tray.children].forEach((el,i)=>el.onclick=()=>explore(names[i]));
const segments=document.querySelectorAll('.seg button');
function compare(sunday) {
  segments.forEach((el,i)=>el.setAttribute('aria-pressed',String(Boolean(i)===sunday)));
  document.querySelector('#lead').textContent=tracks[5][2]=sunday?'C 04':'B 04';
  document.querySelector('.sheetTitle').innerHTML=sunday?'Sunday Gathering <small>REV 02</small>':'Normal setup <small>REV 01</small>';
  document.querySelector('.paper').classList.toggle('revised',sunday);
  document.querySelector('.event').textContent=sunday?'Sunday Gathering':'Normal setup';
  explore(active||'Audio');
}
segments.forEach((el,i)=>el.onclick=()=>compare(Boolean(i)));
compare(true);
