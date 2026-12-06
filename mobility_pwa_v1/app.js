const SESSIONS=window.MOBILITY_SESSIONS;
const $=id=>document.getElementById(id),KEY="mobility-pwa-v1";
let state=JSON.parse(localStorage.getItem(KEY)||"{}");state.week??=1;state.day??=0;state.done??={};state.assessments??=[];
let idx=0,remaining=0,deadline=0,interval=null,running=false,wakeLock=null,lastCue=0;
const session=()=>SESSIONS[state.day],ex=()=>session()[3][idx],dayKey=()=>`w${state.week}-d${state.day}`;
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
const fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
const say=t=>{if(!("speechSynthesis"in window))return;speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.rate=.9;u.pitch=1;speechSynthesis.speak(u)};
function render(){let focus=["Establish baseline","Build range tolerance","Develop active control","Deload and reassess"][state.week-1];$("focus").textContent=`Week ${state.week} · ${focus} · 15 minutes`;
$("weeks").innerHTML=[1,2,3,4].map(w=>`<button class="pill ${w===state.week?"active":""}" data-week="${w}">W${w}</button>`).join("");
$("days").innerHTML=SESSIONS.map((s,i)=>`<button class="day ${i===state.day?"active":""}" data-day="${i}">${s[0].slice(0,3)}<small>${Object.keys(state.done[`w${state.week}-d${i}`]||{}).length}/6</small></button>`).join("");
let n=Object.values(state.done).reduce((a,d)=>a+Object.values(d).filter(Boolean).length,0);$("count").textContent=`${n} / 168 movements`;$("pct").textContent=Math.round(n/168*100)+"%";$("bar").style.width=(n/168*100)+"%";
$("tag").textContent=session()[2];$("focusday").textContent=session()[1];let dn=Object.values(state.done[dayKey()]||{}).filter(Boolean).length;$("dayprogress").textContent=`${dn} of 6 movements complete`;$("daybar").style.width=dn/6*100+"%";
$("assessform").innerHTML=[["Deep squat comfort","squat"],["Ankle mobility","ankle"],["Front rack","front"],["Overhead position","overhead"]].map(([l,k])=>`<div class="assessment"><label>${l}</label><select id="a-${k}"><option value="">Choose rating</option>${["Restricted","Improving","Comfortable","Excellent"].map(x=>`<option>${x}</option>`).join("")}</select></div>`).join("");
$("assesshistory").innerHTML=state.assessments.slice().reverse().map(a=>`<div class="card"><b>Week ${a.week} · ${a.date}</b><p class="small">${Object.entries(a.ratings).map(([k,v])=>k+": "+(v||"—")).join(" · ")}</p><p class="small">${a.notes||""}</p></div>`).join("")||'<p class="small">No assessments saved yet.</p>'}
function tab(t){["home","guided","assess","history"].forEach(x=>$(x).classList.toggle("hidden",x!==t));document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.tab===t));if(t==="guided")draw();if(t==="history")$("historylist").innerHTML=Object.entries(state.done).map(([k,v])=>`<div class="card"><b>${k}</b><p class="small">${Object.values(v).filter(Boolean).length}/6 movements checked off</p></div>`).join("")||'<p class="small">No activity yet.</p>'}
function draw(){$("step").textContent=`MOVEMENT ${idx+1} OF 6`;$("exname").textContent=ex()[0];$("exdur").textContent=fmt(ex()[1])+" · Follow along";$("excue").textContent=ex()[2];$("clock").textContent=fmt(remaining||ex()[1]);$("timerstate").textContent=running?"In progress":"Ready when you are"}
async function wake(){try{if("wakeLock"in navigator)wakeLock=await navigator.wakeLock.request("screen")}catch(e){console.log("Wake lock unavailable",e)}}
async function releaseWake(){try{await wakeLock?.release()}catch(e){}wakeLock=null}
function stop(){clearInterval(interval);interval=null;running=false;releaseWake()}
function tick(){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));$("clock").textContent=fmt(remaining);if(remaining===3&&lastCue!==3){lastCue=3;say("Three, two, one.")}if(remaining===0){stop();$("start").textContent="Start";$("timerstate").textContent="Interval complete";say(idx===5?"Movement sequence complete. Well done.":"Time. Move to the next exercise.")}}
function start(){if(running){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));stop();$("start").textContent="Resume";$("timerstate").textContent="Paused";draw();return}if(!remaining)remaining=ex()[1];deadline=Date.now()+remaining*1000;running=true;lastCue=0;$("start").textContent="Pause";$("timerstate").textContent="In progress";say("Begin "+ex()[0]+". "+ex()[2]);wake();interval=setInterval(tick,250)}
function reset(){stop();remaining=ex()[1];$("start").textContent="Start";draw()}
function move(n){reset();idx=Math.max(0,Math.min(5,n));remaining=ex()[1];draw();if(n>idx)say("Next movement. "+ex()[0])}
$("weeks").onclick=e=>{let b=e.target.closest("[data-week]");if(!b)return;state.week=+b.dataset.week;save();render()};
$("days").onclick=e=>{let b=e.target.closest("[data-day]");if(!b)return;state.day=+b.dataset.day;save();render()};
$("open").onclick=()=>{idx=0;remaining=ex()[1];tab("guided")};$("back").onclick=()=>tab("home");
$("start").onclick=start;$("reset").onclick=reset;$("prev").onclick=()=>move(idx-1);
$("next").onclick=()=>{state.done[dayKey()]??={};state.done[dayKey()][idx]=true;save();render();if(idx===5){say("Today's movement list is complete. Great work.");tab("home")}else move(idx+1)};
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$("saveassess").onclick=()=>{let ratings={};["squat","ankle","front","overhead"].forEach(k=>ratings[k]=$("a-"+k).value);state.assessments.push({week:state.week,date:new Date().toLocaleDateString(),ratings,notes:$("notes").value});save();render();alert("Assessment saved on this device.")};
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&running){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));wake();tick()}});
window.MOBILITY_SESSIONS=window.MOBILITY_SESSIONS||[];
render();remaining=ex()[1];draw();
