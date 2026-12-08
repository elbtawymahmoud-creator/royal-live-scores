const API = "https://v3.football.api-sports.io";

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#081827">
<title>ROYAL LIVE SCORES</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#081827;color:white;font-family:Tahoma,Arial}
header{background:#102b40;padding:20px;text-align:center;border-bottom:2px solid #d6ad48}
h1{color:#e7bd58;font-size:25px;margin:5px}
header p{color:#b7c8d5;font-size:13px}
nav{display:flex;gap:8px;padding:15px;overflow:auto}
button{border:0;cursor:pointer;font-family:inherit}
.tab{background:#17354b;color:white;padding:12px 18px;border-radius:9px;white-space:nowrap}
.tab.active{background:#e7bd58;color:#102030;font-weight:bold}
main{max-width:850px;margin:auto;padding:12px}
.top{display:flex;justify-content:space-between;align-items:center}
.top h2{font-size:17px}
.refresh{background:#23465d;color:white;padding:9px;border-radius:8px}
.card{background:#122d42;border:1px solid #25475e;border-radius:13px;padding:15px;margin:12px 0}
.league{color:#a9bdcc;font-size:12px;border-bottom:1px solid #29475c;padding-bottom:10px}
.teams{display:grid;grid-template-columns:1fr 65px 1fr;align-items:center;text-align:center;gap:5px;padding:18px 0}
.team img{width:38px;height:38px;object-fit:contain;display:block;margin:auto auto 7px}
.team{font-size:13px;font-weight:bold}
.score{font-size:22px;font-weight:bold;direction:ltr}
.time{font-size:11px;color:#c1d0db;margin-top:7px}
.live{color:#ff7777}
.foot{color:#91aabd;font-size:11px;display:flex;justify-content:space-between}
.box{background:#122d42;padding:25px;border-radius:12px;text-align:center;color:#b8cad6;margin-top:15px}
.error{color:#ffaaa0}
.detail{background:#122d42;padding:17px;border-radius:12px;margin-top:15px}
.back{background:none;color:#e7bd58;padding:8px}
.row{display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #29475c;font-size:12px;gap:8px}
</style>
</head>
<body>
<header>
<h1>ROYAL LIVE SCORES</h1>
<p>نتائج ومواعيد كرة القدم لحظة بلحظة</p>
</header>
<nav>
<button class="tab active" data-view="live">مباشر الآن</button>
<button class="tab" data-view="today">مباريات اليوم</button>
<button class="tab" data-view="next">القادمة</button>
</nav>
<main>
<div class="top">
<h2 id="heading">المباريات المباشرة</h2>
<button class="refresh" id="refresh">تحديث ↻</button>
</div>
<div id="updated" class="time"></div>
<div id="matches" class="box">جاري تحميل المباريات...</div>
<div id="details"></div>
</main>
<script>
const $=s=>document.querySelector(s);
let view="live",matches=[];

async function api(path){
 const r=await fetch("/api/"+path);
 const j=await r.json();
 if(!r.ok)throw Error(j.error||"تعذر تحميل البيانات");
 return j;
}

function card(m){
 const f=m.fixture,t=m.teams,g=m.goals,l=m.league;
 const live=["1H","HT","2H","ET","BT","P","LIVE"].includes(f.status.short);
 const time=f.status.elapsed!=null?f.status.elapsed+"'":
 new Date(f.date).toLocaleTimeString("ar-EG",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Dubai"});
 return `<div class="card" data-id="${f.id}">
 <div class="league">${l.country} · ${l.name}</div>
 <div class="teams">
 <div class="team"><img src="${t.home.logo}">${t.home.name}</div>
 <div class="score">${g.home??"-"} : ${g.away??"-"}<div class="time ${live?"live":""}">${live?"● ":""}${time}</div></div>
 <div class="team"><img src="${t.away.logo}">${t.away.name}</div>
 </div>
 <div class="foot"><span>${f.venue?.name||""}</span><span>${f.status.long}</span></div>
 </div>`;
}

async function load(){
 $("#matches").className="box";
 $("#matches").textContent="جاري تحميل المباريات...";
 $("#details").innerHTML="";
 try{
 let result;
 if(view==="live")result=await api("fixtures?live=all");
 if(view==="today")result=await api("fixtures?date="+new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Dubai"}));
 if(view==="next")result=await api("fixtures?next=30");
 matches=result.response||[];
 $("#heading").textContent=view==="live"?"المباريات المباشرة":view==="today"?"مباريات اليوم":"المباريات القادمة";
 $("#updated").textContent="آخر تحديث: "+new Date().toLocaleTimeString("ar-EG",{timeZone:"Asia/Dubai"});
 if(!matches.length){
 $("#matches").textContent=view==="live"?"لا توجد مباريات مباشرة الآن.":"لا توجد مباريات متاحة حالياً.";
 return;
 }
 $("#matches").className="";
 $("#matches").innerHTML=matches.map(card).join("");
 }catch(e){
 $("#matches").className="box error";
 $("#matches").textContent=e.message;
 }
}

async function details(id){
 const m=matches.find(x=>String(x.fixture.id)===String(id));
 if(!m)return;
 $("#details").innerHTML='<div class="box">جاري تحميل التفاصيل...</div>';
 try{
 const [events,stats]=await Promise.all([
 api("events?fixture="+id),
 api("statistics?fixture="+id)
 ]);
 let ev=events.response||[],st=stats.response||[];
 let eventHTML=ev.length?ev.map(x=>`<div class="row"><span>${x.time.elapsed}' · ${x.type} · ${x.detail}</span><span>${x.team?.name||""} ${x.player?.name||""}</span></div>`).join(""):"لا توجد أحداث متاحة";
 let statHTML=st.length?st[0].statistics.map((x,i)=>`<div class="row"><span>${x.value??"-"}</span><b>${x.type}</b><span>${st[1]?.statistics[i]?.value??"-"}</span></div>`).join(""):"الإحصائيات غير متاحة";
 $("#details").innerHTML=`<div class="detail">
 <button class="back" id="back">← رجوع</button>
 <h3 style="text-align:center">${m.teams.home.name} × ${m.teams.away.name}</h3>
 <h2 style="text-align:center;direction:ltr">${m.goals.home??"-"} : ${m.goals.away??"-"}</h2>
 <h3>أحداث المباراة</h3>${eventHTML}
 <h3>الإحصائيات</h3>${statHTML}
 </div>`;
 $("#back").onclick=()=>$("#details").innerHTML="";
 }catch(e){
 $("#details").innerHTML='<div class="box error">تعذر تحميل التفاصيل.</div>';
 }
}

document.addEventListener("click",e=>{
 const c=e.target.closest(".card");
 if(c)details(c.dataset.id);
 const b=e.target.closest(".tab");
 if(b){
 document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));
 b.classList.add("active");
 view=b.dataset.view;
 load();
 }
});
$("#refresh").onclick=load;
load();
setInterval(()=>{if(view==="live")load()},60000);
</script>
</body>
</html>`;

function response(data,status=200){
 return new Response(JSON.stringify(data),{
  status,
  headers:{"content-type":"application/json; charset=utf-8"}
 });
}

export default {
 async fetch(request,env){
  const url=new URL(request.url);

  if(url.pathname==="/" || url.pathname==="/index.html"){
   return new Response(html,{
    headers:{"content-type":"text/html; charset=utf-8"}
   });
  }

  if(url.pathname.startsWith("/api/")){
   if(!env.APIFOOTBALL_KEY){
    return response({error:"مفتاح API-Football غير مضبوط"},500);
   }

   const endpoint=url.pathname.slice(5);
   if(!["fixtures","events","statistics"].includes(endpoint)){
    return response({error:"طلب غير صحيح"},404);
   }

   const params=new URLSearchParams(url.search);
   if(endpoint==="fixtures"&&!params.has("timezone")){
    params.set("timezone","Asia/Dubai");
   }

   try{
    const r=await fetch(API+"/"+endpoint+"?"+params,{
     headers:{"x-apisports-key":env.APIFOOTBALL_KEY}
    });
    const data=await r.text();
    return new Response(data,{
     status:r.status,
     headers:{"content-type":"application/json; charset=utf-8"}
    });
   }catch(e){
    return response({error:"تعذر الاتصال بمصدر النتائج"},502);
   }
  }

  return response({error:"Not found"},404);
 }
};
