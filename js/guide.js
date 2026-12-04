/* ISCMU Guide: checklists, settings, calendar and contacts for every guide page.
   Each part returns quietly when its container is not on the page.
   Storage keys keep the "iscmu-guide:" prefix so ticks and settings carry across pages. */
(function(){
  "use strict";

  var $=function(id){return document.getElementById(id);};
  var KEY="iscmu-guide:";
  var reduceMotion=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- data ---------- */

  var PROGRAM_LABEL={first_year:"First-Year Undergraduate",masters:"Master's / Graduate",heinz:"Heinz College",tepper_mba:"Tepper MBA",mscf:"Computational Finance",phd:"PhD / Doctoral"};
  var SEPARATE_CAL={heinz:1,tepper_mba:1,mscf:1,phd:1};

  var HOODS=[
    {k:"oakland",n:"North Oakland",x:"Fewer CMU students. Bus stop right in front of campus.",loc:"The closest area and mostly walkable, right next to Pitt. Busy and full of students, a short walk to class.",groc:"A Giant Eagle and smaller markets nearby, plus CVS and convenience stores.",eat:"Cheap student eats and halal carts along Craig Street and Forbes Avenue."},
    {k:"squirrel",n:"Squirrel Hill",x:"Bus stop right in front of campus.",loc:"Southeast of campus, a 20 to 30 minute walk or a short bus. Quiet and residential, the heart of the Jewish community, with the Murray and Forbes strip. Very popular with students.",groc:"Giant Eagle on Murray, Trader Joe's nearby, and Asian markets like Lotus Food and Many More for Indonesian staples.",eat:"Murray Avenue is packed: hotpot, ramen, boba, kosher delis, and more."},
    {k:"shadyside",n:"Shadyside",x:"Price can be more expensive compared to other locations.",loc:"North of campus, a 25 to 35 minute walk or a quick bus. Leafy and upscale, with the Walnut Street shops.",groc:"Giant Eagle and Trader Joe's close by, with Whole Foods in nearby East Liberty.",eat:"Walnut Street brunch spots, cafes, and restaurants, with coffee everywhere."},
    {k:"bloomfield",n:"Bloomfield",loc:"Pittsburgh's Little Italy, north of campus, about a 10 to 15 minute bus. Lively, affordable, and walkable along Liberty Avenue.",groc:"Local grocers and an Asian market on Liberty, with a Giant Eagle nearby.",eat:"Italian classics, diners, Thai and Vietnamese spots, and late-night food on Liberty."},
    {k:"eastliberty",n:"East Liberty",loc:"Northeast of campus, a 10 to 15 minute bus. Recently rebuilt, with bigger apartments and family houses with yards.",groc:"Trader Joe's, Whole Foods, Target, and Giant Eagle all here, the easiest area for shopping.",eat:"A growing scene from casual to trendy, plus cafes and a movie theater."},
    {k:"friendship",n:"Friendship",loc:"A small, quiet pocket between Bloomfield and East Liberty, a 10 to 15 minute bus. Tree-lined and calm.",groc:"Shares Bloomfield and East Liberty stores, so Trader Joe's, Whole Foods, and Giant Eagle are close.",eat:"Walk to Liberty Avenue or the East Liberty restaurants nearby."},
    {k:"highlandpark",n:"Highland Park",loc:"Northeast near the park and the zoo, a 15 to 25 minute bus or drive. Calm and leafy with houses and yards, popular with families, and a few CMU families live here.",groc:"About 10 minutes to Target, Trader Joe's, and Giant Eagle in East Liberty.",eat:"A small set of neighborhood cafes and restaurants, with East Liberty close."},
    {k:"greenfield",n:"Greenfield",loc:"South of Squirrel Hill, a 15 to 25 minute bus. Quiet, residential, and often cheaper, good if you want more space.",groc:"Close to the Squirrel Hill Giant Eagle and local markets.",eat:"A few neighborhood spots, with Squirrel Hill's Murray Avenue a short hop away."},
    {k:"pointbreeze",n:"Point Breeze",loc:"East of Squirrel Hill near Frick Park, a 20 to 30 minute bus. Quiet, green, and good for families.",groc:"Near the Squirrel Hill and East Liberty stores, including Giant Eagle and Trader Joe's.",eat:"A handful of cafes and restaurants, with Regent Square nearby."}
  ];

  var EVENTS=[
    // Fall 2026
    {d:"2026-08-16",end:"2026-08-21",t:"First-Year Orientation",term:"fall",firstYearOnly:true},
    {d:"2026-08-20",t:"Convocation",term:"fall"},
    {d:"2026-08-24",t:"First day of classes",term:"fall"},
    {d:"2026-08-28",t:"Last day to add or drop a Mini-1",term:"fall"},
    {d:"2026-09-04",t:"Last day to add or drop a semester course (last day with tuition adjustment)",term:"fall"},
    {d:"2026-09-07",t:"Labor Day, university closed",term:"fall"},
    {d:"2026-10-09",t:"Last day of Mini-1 classes",term:"fall"},
    {d:"2026-10-12",end:"2026-10-16",t:"Fall Break, no classes",term:"fall"},
    {d:"2026-10-19",t:"First day of Mini-2 classes",term:"fall"},
    {d:"2026-11-03",t:"Democracy Day, no daytime classes",term:"fall"},
    {d:"2026-11-16",end:"2026-11-20",t:"Spring 2027 registration week",term:"fall"},
    {d:"2026-11-25",end:"2026-11-27",t:"Thanksgiving Break, campus closed Nov 26 to 27",term:"fall"},
    {d:"2026-12-04",t:"Last day of classes",term:"fall"},
    {d:"2026-12-07",end:"2026-12-14",t:"Final exams",term:"fall"},
    {d:"2026-12-16",t:"Fall grades due",term:"fall"},
    // Winter break
    {d:"2026-12-24",end:"2027-01-01",t:"Campus closed for the winter holidays",term:"winter"},
    // Spring 2027
    {d:"2027-01-18",t:"Martin Luther King Jr. Day, university closed",term:"spring"},
    {d:"2027-01-19",t:"First day of classes",term:"spring"},
    {d:"2027-02-01",t:"Last day to add or drop a semester course (last day with tuition adjustment)",term:"spring"},
    {d:"2027-03-08",end:"2027-03-12",t:"Spring Break, no classes",term:"spring"},
    {d:"2027-03-17",t:"Mid-semester grades due",term:"spring"},
    {d:"2027-04-15",end:"2027-04-17",t:"Spring Carnival",term:"spring"},
    {d:"2027-04-19",end:"2027-04-23",t:"Fall 2027 registration week",term:"spring"},
    {d:"2027-04-30",t:"Last day of classes",term:"spring"},
    {d:"2027-05-03",end:"2027-05-11",t:"Final exams",term:"spring"},
    {d:"2027-05-16",t:"Commencement",term:"spring"},
    {d:"2027-05-18",t:"Spring grades due",term:"spring"},
    // Summer 2027
    {d:"2027-05-17",t:"First day of summer session",term:"summer"},
    {d:"2027-05-31",t:"Memorial Day, university closed",term:"summer"},
    {d:"2027-06-18",t:"Juneteenth, university closed",term:"summer"},
    {d:"2027-06-28",t:"First day of Mini-6 classes",term:"summer"},
    {d:"2027-07-05",t:"Independence Day, university closed",term:"summer"},
    {d:"2027-08-05",t:"Last day of summer classes",term:"summer"},
    {d:"2027-08-06",t:"Summer final exams",term:"summer"},
    {d:"2027-08-10",t:"Summer grades due",term:"summer"}
  ];
  var TERMS=[["fall","Fall 2026"],["winter","Winter break, 2026 to 2027"],["spring","Spring 2027"],["summer","Summer 2027"]];

  /* The same four numbers are written out on safety.html; this list builds the contacts file. */
  var CONTACTS=[
    {n:"CMU Police",p:"412 268 2323",note:"Campus emergencies and safe-walk escorts"},
    {n:"Office of International Education",p:"412 268 5231",note:"Visa and immigration questions"},
    {n:"University Health Services",p:"412 268 2157",note:"Medical care and vaccinations"},
    {n:"Counseling (CaPS)",p:"412 268 2922",note:"Free, confidential mental health support"}
  ];

  /* Checklists. Every item has a short stable id, so ticks survive when the list changes. */
  var FLY=[
    {id:"flights",t:"Book your flights at least a month ahead to get normal prices."},
    {id:"connections",t:"Leave at least 3 hours between connecting flights. Leave more time at your first US airport for the immigration lines. JFK is especially crowded."},
    {id:"phone",t:"Set up a phone plan that works as soon as you land. Use roaming from your Indonesian provider, or a US eSIM such as Mint Mobile or Visible."},
    {id:"power",t:"Pack a voltage adaptor and a spare charging cable. Only bring electronics rated 100 to 240V."},
    {id:"clothes",t:"Buy thermal base layers, a sweater, and thick socks in Indonesia. Leave the bulky winter jacket at home and buy one here."},
    {id:"bags",t:"Keep each bag under 23 kg. Aim for 21 kg to be safe. Bring bags in a few sizes so they fit inside each other in Pittsburgh."},
    {id:"boxes",t:"Wrap any boxes in plastic to keep them dry, and stay within the airline size limit of about 62 inches total. You can throw the boxes away once you arrive."},
    {id:"cash",t:"Carry some US dollars in cash for your first day, in case a card does not work."},
    {id:"valas",t:"Open a Mandiri foreign-currency (valas) account before you leave. It makes transfers between your Indonesian and US accounts much easier."},
    {id:"seeds",t:"Do not pack seeds or fresh leaves. US customs can search your bags and will not let them through."},
    {id:"boa",t:"Book your Bank of America appointment now. The branch near campus fills up fast once everyone arrives."},
    {id:"license",t:"If you stay more than a year and plan to drive, bring your Indonesian driver's license. It is accepted for about a year after you enter the US."}
  ];

  function docsList(s){
    var a=[
      {id:"passport",t:"Passport that is valid for at least six months after you enter the US, with your F-1 or J-1 visa inside."},
      {id:"i20",t:"The original of your I-20 form (for an F-1 visa) or DS-2019 form (for a J-1 visa), the form CMU sends you."},
      {id:"ds160",t:"Confirmation page of your DS-160 (the online visa application form)."},
      {id:"sevis",t:"Receipt for your SEVIS fee (I-901)."},
      {id:"interview",t:"Confirmation of your visa interview appointment."},
      {id:"photo",t:"Visa photo that meets the photo requirements."},
      {id:"funding",t:"Financial guarantee or scholarship letter."},
      {id:"vaccines",t:"Vaccination record."}
    ];
    if(s.housing!=="on") a.push({id:"lease",t:"A copy of your lease, or proof of your Airbnb payment, to show where you will stay for now."});
    a.push({id:"folder",t:"Keep the originals together in one folder, and save scanned copies to the cloud."});
    a.push({id:"i94",t:"After you land, download and save your I-94 arrival record from the CBP website."});
    return a;
  }

  function weekList(s){
    var a=[
      {id:"phone",day:0,t:"Turn on your US phone service. Activate your eSIM or buy a SIM card."},
      {id:"kbri",day:1,t:"Report your arrival to the Indonesian Embassy (KBRI). The report is called Lapor Kedatangan."},
      {id:"bank",day:2,t:"Open a US bank account. The steps are in the <a href='money.html#bank'>bank section</a>."},
      {id:"studentid",day:3,t:"Pick up your CMU student ID card."},
      {id:"realid",day:5,t:"Apply for your Pennsylvania REAL ID."}
    ];
    if(s.housing!=="on"){
      if(s.housing==="undecided") a.push({id:"utilities",day:4,t:"Once you have a place off campus, set up utilities: electricity, gas, water, and internet."});
      else a.push({id:"utilities",day:1,t:"Set up utilities for your place: electricity, gas, water, and internet."});
    }
    a.push({id:"credit",day:7,t:"Apply for a credit card once you have put money into your bank account."});
    a.push({id:"ssn",day:5,t:"Apply for a Social Security Number (SSN) if your role requires one. If not, ask for an SSN denial letter. You use the SSN or the denial letter for ID and driver's license steps."});
    a.push({id:"permit",day:10,t:"If you stay more than a year, get a PA learner's permit and PA ID at PennDOT. Go after you have your SSN or denial letter. No appointment needed."});
    // stable sort by day
    return a.map(function(it,i){return {it:it,i:i};})
      .sort(function(x,y){return (x.it.day-y.it.day)||(x.i-y.i);})
      .map(function(x){return x.it;});
  }

  /* ---------- helpers ---------- */

  function escapeHTML(s){return String(s).replace(/[&<>"']/g,function(c){return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c];});}
  function stripTags(s){return String(s).replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();}
  function parseDate(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2]);}
  function fmtShort(s){return parseDate(s).toLocaleDateString("en-US",{month:"short",day:"numeric"});}
  function rangeLabel(ev){return ev.end?fmtShort(ev.d)+" to "+fmtShort(ev.end):fmtShort(ev.d);}
  function fmtDow(d){return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});}
  function daysBetween(a,b){return Math.round((b-a)/86400000);}
  function plusDay(s){var d=parseDate(s);d.setDate(d.getDate()+1);return d;}
  function pad(n){return String(n).padStart(2,"0");}
  function icsDate(d){return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate());}
  function isoOf(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
  function todayMidnight(){var t=new Date();t.setHours(0,0,0,0);return t;}
  function plural(n,word){return n+" "+word+(n===1?"":"s");}
  function hasOwn(o,k){return Object.prototype.hasOwnProperty.call(o,k);}

  function icsText(s){return String(s).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n");}
  function buildICS(events,prefix){
    if(prefix===undefined) prefix="CMU ";
    var lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//ISCMU//ISCMU Guide//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH"];
    var stamp=new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
    events.forEach(function(ev,i){
      var start=icsDate(parseDate(ev.d));
      var end=icsDate(ev.end?plusDay(ev.end):plusDay(ev.d)); // all-day, exclusive end date
      lines.push("BEGIN:VEVENT");
      lines.push("UID:iscmu-"+i+"-"+start+"@cmu");
      lines.push("DTSTAMP:"+stamp);
      lines.push("DTSTART;VALUE=DATE:"+start);
      lines.push("DTEND;VALUE=DATE:"+end);
      lines.push("SUMMARY:"+icsText(prefix+ev.t));
      if(ev.note) lines.push("DESCRIPTION:"+icsText(ev.note));
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  function telClean(p){var c=p.replace(/[^\d]/g,"");if(c.charAt(0)==="1")c=c.slice(1);return "+1"+c;}
  function vcText(s){return String(s).replace(/\\/g,"\\\\").replace(/,/g,"\\,").replace(/;/g,"\\;");}
  function vcard(c){return ["BEGIN:VCARD","VERSION:3.0","FN:"+vcText(c.n),"ORG:Carnegie Mellon University","TEL;TYPE=WORK,VOICE:"+telClean(c.p),"NOTE:"+vcText(c.note),"END:VCARD"].join("\r\n");}

  function download(name,text,mime){
    var blob=new Blob([text],{type:mime||"text/plain;charset=utf-8"});
    var url=URL.createObjectURL(blob);
    var a=document.createElement("a");
    a.href=url;a.download=name;
    document.body.appendChild(a);a.click();
    setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(url);},200);
  }

  /* Toast: one live region per page, made here so the page markup stays content only. */
  var toastEl=document.createElement("div");
  toastEl.className="toast";
  toastEl.setAttribute("role","status");
  toastEl.setAttribute("aria-live","polite");
  document.body.appendChild(toastEl);
  var toastTimer;
  function toast(msg){
    toastEl.textContent=msg;toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){toastEl.classList.remove("show");},3200);
  }

  function save(name,val){try{localStorage.setItem(KEY+name,JSON.stringify(val));}catch(e){}}
  function load(name){try{var v=localStorage.getItem(KEY+name);return v?JSON.parse(v):null;}catch(e){return null;}}

  /* ---------- state ---------- */

  function housingOptions(program){
    var opts=[];
    if(program==="first_year") opts.push(["on","On campus (dorm)"]);
    HOODS.forEach(function(h){opts.push([h.k,h.n]);});
    opts.push(["undecided","Not decided yet"]);
    return opts;
  }
  function validHousing(program,h){
    var opts=housingOptions(program);
    for(var i=0;i<opts.length;i++){if(opts[i][0]===h) return h;}
    return program==="first_year"?"on":"undecided";
  }

  var settings={program:"masters",arrival:"",housing:"undecided"};
  (function(){
    var saved=load("settings");
    if(!saved||typeof saved!=="object") return;
    if(hasOwn(PROGRAM_LABEL,saved.program)) settings.program=saved.program;
    if(typeof saved.arrival==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(saved.arrival)) settings.arrival=saved.arrival;
    if(typeof saved.housing==="string") settings.housing=saved.housing;
  })();
  settings.housing=validHousing(settings.program,settings.housing);

  var ticks=load("ticks");
  if(!ticks||typeof ticks!=="object"||Array.isArray(ticks)) ticks={};

  var openState={};   // rows the reader opened or closed on this page, by data-key
  var nextTerm="fall";

  /* ---------- rendering ---------- */

  function arrivalSentence(s){
    if(!s.arrival) return "";
    var fy=s.program==="first_year";
    var startKey=fy?"2026-08-16":"2026-08-24";
    var when=" ("+fmtShort(startKey)+")";
    var arr=parseDate(s.arrival);
    var out=[];
    var toFly=daysBetween(todayMidnight(),arr);
    if(toFly>0) out.push("You fly in "+plural(toFly,"day")+".");
    var buffer=daysBetween(arr,parseDate(startKey));
    if(buffer<-30){
      /* Arriving long after Fall started: count to the Spring 2027 start instead. */
      var springKey="2027-01-19";
      var sb=daysBetween(arr,parseDate(springKey));
      var sw=" ("+fmtShort(springKey)+")";
      if(sb>0) out.push("You land "+plural(sb,"day")+" before the first day of Spring classes"+sw+".");
      else if(sb===0) out.push("You land on the first day of Spring classes"+sw+".");
      else if(sb>=-30) out.push("You land "+plural(-sb,"day")+" after the first day of Spring classes"+sw+". Leave time to catch up.");
      return out.join(" ");
    }
    if(buffer>0) out.push("You land "+plural(buffer,"day")+" before "+(fy?"orientation":"the first day of classes")+when+".");
    else if(buffer===0) out.push("You land on "+(fy?"the first day of orientation":"the first day of classes")+when+".");
    else out.push("You land "+plural(-buffer,"day")+" after "+(fy?"orientation starts":"the first day of classes")+when+". Leave time to catch up.");
    return out.join(" ");
  }

  function renderArrival(s){
    var el=$("arrival-note");
    if(!el) return;
    var note=arrivalSentence(s);
    el.textContent=note;
    el.hidden=!note;
  }

  function checklistHTML(list,items,whenFn){
    return items.map(function(it){
      var id=list+":"+it.id;
      var when=whenFn?'<span class="when">'+escapeHTML(whenFn(it))+'</span>':"";
      return '<li><label class="check-row"><input type="checkbox" class="tick" data-list="'+list+'" data-id="'+escapeHTML(id)+'"'+(ticks[id]?" checked":"")+'>'
        +'<span class="check-body">'+when+'<span class="check-text">'+it.t+'</span></span></label></li>';
    }).join("");
  }
  function updateCount(list){
    var ul=$("list-"+list), out=$("count-"+list);
    if(!ul||!out) return;
    var boxes=ul.querySelectorAll("input.tick");
    var done=0;
    for(var i=0;i<boxes.length;i++){if(boxes[i].checked)done++;}
    out.textContent=done+" of "+boxes.length+" done";
  }
  function renderList(list,items,whenFn){
    var ul=$("list-"+list);
    if(!ul) return;
    ul.innerHTML=checklistHTML(list,items,whenFn);
    updateCount(list);
  }

  function weekDate(s,day){var d=parseDate(s.arrival);d.setDate(d.getDate()+day);return d;}
  function renderWeek(s){
    if(!$("list-week")) return;
    var items=weekList(s);
    var hasDate=!!s.arrival;
    var lead=$("week-lead");
    if(lead){
      if(hasDate) lead.textContent="Each task has a date, counted from your arrival date.";
      else lead.innerHTML='Set your arrival date in <a href="guide.html#about">About you</a> to see the real dates.';
    }
    renderList("week",items,function(it){
      if(hasDate) return fmtDow(weekDate(s,it.day));
      return it.day===0?"Arrival day":"Day "+(it.day+1);
    });
    var acts=$("week-actions");
    if(acts) acts.hidden=!hasDate;
  }
  function weekEvents(s){
    if(!s.arrival) return [];
    return weekList(s).map(function(it){return {d:isoOf(weekDate(s,it.day)),t:stripTags(it.t)};});
  }

  function calendarEvents(s){
    var fy=s.program==="first_year";
    return EVENTS.filter(function(e){return fy||!e.firstYearOnly;});
  }
  function renderCalendar(s){
    var box=$("cal-terms");
    if(!box) return;
    var evs=calendarEvents(s);
    var today=todayMidnight(), best=null;
    evs.forEach(function(ev){
      if(parseDate(ev.end||ev.d)>=today&&(!best||ev.d<best.d)) best=ev;
    });
    nextTerm=best?best.term:TERMS[0][0];
    var html="";
    TERMS.forEach(function(grp){
      var inGrp=evs.filter(function(e){return e.term===grp[0];});
      if(!inGrp.length) return;
      html+='<details class="topic" data-key="cal-'+grp[0]+'"><summary>'+escapeHTML(grp[1])
        +'<span class="sum-extra">'+plural(inGrp.length,"date")+'</span></summary><div class="topic-body"><ul class="dates">';
      inGrp.forEach(function(ev){
        html+='<li><span class="d">'+escapeHTML(rangeLabel(ev))+'</span><span class="ev">'+escapeHTML(ev.t)+'</span></li>';
      });
      html+='</ul></div></details>';
    });
    box.innerHTML=html;
    var sep=!!SEPARATE_CAL[s.program];
    if($("sep-cal")) $("sep-cal").hidden=!sep;
    if($("sep-name")) $("sep-name").textContent=sep?PROGRAM_LABEL[s.program]:"";
  }

  function renderProgram(s){
    var fy=s.program==="first_year";
    if($("block-first-year")) $("block-first-year").hidden=!fy;
    if($("block-grad")) $("block-grad").hidden=fy;
    if($("block-address")) $("block-address").hidden=s.housing!=="on";
  }

  function renderHoods(s){
    var box=$("hoods");
    if(!box) return;
    var list=HOODS.slice(), pickName="";
    for(var i=0;i<list.length;i++){
      if(list[i].k===s.housing){pickName=list[i].n;list.unshift(list.splice(i,1)[0]);break;}
    }
    var lead=$("hoods-lead");
    if(lead) lead.textContent=pickName
      ?"You picked "+pickName+", so it comes first. The others are the areas where Indonesian and CMU students often live."
      :"These are the areas where Indonesian and CMU students often live, from the closest to a short bus ride away.";
    box.innerHTML=list.map(function(h){
      var pick=h.k===s.housing;
      return '<details class="topic'+(pick?' is-pick':'')+'" data-key="hood-'+h.k+'"><summary>'+escapeHTML(h.n)+(pick?' <span class="pick">Your pick</span>':"")+'</summary>'
        +'<div class="topic-body hood-body">'
        +(h.x?'<p>'+escapeHTML(h.x)+'</p>':"")
        +'<p><strong>Location.</strong> '+escapeHTML(h.loc)+'</p>'
        +'<p><strong>Groceries.</strong> '+escapeHTML(h.groc)+'</p>'
        +'<p><strong>Eating out.</strong> '+escapeHTML(h.eat)+'</p></div></details>';
    }).join("");
  }

  function defaultOpen(key){
    if(key.indexOf("cal-")===0) return key==="cal-"+nextTerm;
    if(key.indexOf("hood-")===0) return key==="hood-"+settings.housing;
    return false;
  }
  function applyOpen(){
    var all=document.querySelectorAll("details[data-key]");
    for(var i=0;i<all.length;i++){
      var d=all[i], k=d.getAttribute("data-key");
      var want=hasOwn(openState,k)?openState[k]:defaultOpen(k);
      if(d.open!==want) d.open=want;
    }
  }

  function render(){
    var s=settings;
    renderArrival(s);
    renderList("fly",FLY);
    renderList("docs",docsList(s));
    renderWeek(s);
    renderCalendar(s);
    renderProgram(s);
    renderHoods(s);
    applyOpen();
  }

  /* ---------- settings (edited on guide.html only) ---------- */

  var progSel=$("set-program"), houseSel=$("housing"), arrIn=$("arrival");

  function fillHousing(){
    if(!houseSel) return;
    settings.housing=validHousing(settings.program,settings.housing);
    while(houseSel.firstChild) houseSel.removeChild(houseSel.firstChild);
    housingOptions(settings.program).forEach(function(o){
      var op=document.createElement("option");op.value=o[0];op.textContent=o[1];houseSel.appendChild(op);
    });
    houseSel.value=settings.housing;
  }
  function onSettingsChange(e){
    var prevHousing=settings.housing;
    if(progSel) settings.program=progSel.value;
    if(arrIn) settings.arrival=arrIn.value||"";
    if(houseSel) settings.housing=houseSel.value;
    if(e&&e.target===progSel) fillHousing();
    if(settings.housing!==prevHousing){
      delete openState["hood-"+prevHousing];
      delete openState["hood-"+settings.housing];
    }
    save("settings",settings);
    render();
  }

  if(progSel&&houseSel&&arrIn){
    progSel.value=settings.program;
    fillHousing();
    arrIn.value=settings.arrival;
    progSel.addEventListener("change",onSettingsChange);
    houseSel.addEventListener("change",onSettingsChange);
    arrIn.addEventListener("change",onSettingsChange);
    arrIn.addEventListener("input",onSettingsChange);
  }

  /* Another tab changed settings or ticks: show the same state here. */
  window.addEventListener("storage",function(e){
    if(!e.key||e.key.indexOf(KEY)!==0) return;
    var t=load("ticks");
    ticks=(t&&typeof t==="object"&&!Array.isArray(t))?t:{};
    var s=load("settings");
    if(s&&typeof s==="object"){
      if(hasOwn(PROGRAM_LABEL,s.program)) settings.program=s.program;
      if(typeof s.arrival==="string") settings.arrival=/^\d{4}-\d{2}-\d{2}$/.test(s.arrival)?s.arrival:"";
      if(typeof s.housing==="string") settings.housing=validHousing(settings.program,s.housing);
      if(progSel&&houseSel&&arrIn){progSel.value=settings.program;fillHousing();arrIn.value=settings.arrival;}
    }
    render();
  });

  /* ---------- ticks ---------- */

  document.addEventListener("change",function(e){
    var t=e.target;
    if(!t||!t.classList||!t.classList.contains("tick")||!t.hasAttribute("data-id")) return;
    var id=t.getAttribute("data-id");
    if(t.checked){
      ticks[id]=true;
      if(!reduceMotion){t.classList.remove("pop");void t.offsetWidth;t.classList.add("pop");}
    }else delete ticks[id];
    save("ticks",ticks);
    updateCount(t.getAttribute("data-list"));
  });
  document.addEventListener("animationend",function(e){
    if(e.target&&e.target.classList&&e.target.classList.contains("pop")) e.target.classList.remove("pop");
  });

  /* ---------- expandable rows ---------- */

  var printSnap=null;
  document.addEventListener("toggle",function(e){
    var d=e.target;
    if(printSnap||!d||!d.getAttribute) return;
    var k=d.getAttribute("data-key");
    if(k) openState[k]=d.open;
  },true);

  function finishAnim(d){
    if(d._anim){d._anim.onfinish=null;d._anim.cancel();d._anim=null;}
    d.style.overflow="";
    d._closing=false;
  }
  document.addEventListener("click",function(e){
    if(reduceMotion||printSnap) return;
    var sum=e.target&&e.target.closest?e.target.closest("details.topic > summary"):null;
    if(!sum) return;
    var d=sum.parentNode;
    if(!d.animate) return;
    e.preventDefault();
    var startH=d.offsetHeight, opening=!d.open||d._closing, endH;
    finishAnim(d);
    d.style.overflow="hidden";
    if(opening){
      d.open=true;
      endH=d.offsetHeight;
    }else{
      endH=sum.offsetHeight;
      d._closing=true;
    }
    var anim=d.animate([{height:startH+"px"},{height:endH+"px"}],{duration:opening?320:240,easing:"cubic-bezier(.2,.75,.25,1)"});
    d._anim=anim;
    anim.onfinish=function(){
      var closing=d._closing;
      d._anim=null;
      finishAnim(d);
      if(closing) d.open=false;
    };
  });

  /* ---------- print ---------- */

  function openAllForPrint(){
    if(printSnap) return;
    printSnap=[];
    var all=document.querySelectorAll("details");
    for(var i=0;i<all.length;i++){finishAnim(all[i]);printSnap.push([all[i],all[i].open]);all[i].open=true;}
    var rv=document.querySelectorAll(".rv");
    for(var j=0;j<rv.length;j++) rv[j].classList.add("seen");
  }
  function restoreAfterPrint(){
    if(!printSnap) return;
    printSnap.forEach(function(p){p[0].open=p[1];});
    setTimeout(function(){printSnap=null;},120);
  }
  window.addEventListener("beforeprint",openAllForPrint);
  window.addEventListener("afterprint",restoreAfterPrint);

  /* ---------- buttons ---------- */

  document.addEventListener("click",function(e){
    var b=e.target&&e.target.closest?e.target.closest("[data-action]"):null;
    if(!b) return;
    var a=b.getAttribute("data-action");
    if(a==="cal-ics"){
      download("cmu-2026-2027-calendar.ics",buildICS(calendarEvents(settings)),"text/calendar;charset=utf-8");
      toast("Calendar file saved. Open it to add the dates.");
    }else if(a==="week-ics"){
      if(!settings.arrival) return;
      download("cmu-first-week.ics",buildICS(weekEvents(settings),""),"text/calendar;charset=utf-8");
      toast("Calendar file saved. Open it to add the tasks.");
    }else if(a==="vcf"){
      download("cmu-numbers.vcf",CONTACTS.map(vcard).join("\r\n"),"text/vcard;charset=utf-8");
      toast("Contacts file saved. Open it to add the 4 numbers.");
    }else if(a==="print"){
      openAllForPrint();
      setTimeout(function(){window.print();},60);
    }else if(a==="clear"){
      if(!window.confirm("Clear all ticks in every checklist?")) return;
      ticks={};
      save("ticks",ticks);
      render();
      toast("All ticks cleared.");
    }
  });

  /* ---------- chapter bar ---------- */

  (function(){
    var bar=document.querySelector(".guide-nav");
    if(!bar) return;
    var here=(location.pathname.split("/").pop()||"index.html").toLowerCase();
    var links=bar.querySelectorAll("a[href]");
    var current=null;
    for(var i=0;i<links.length;i++){
      var file=links[i].getAttribute("href").split("#")[0].split("?")[0].toLowerCase();
      if(file===here){links[i].setAttribute("aria-current","page");current=links[i];}
      else links[i].removeAttribute("aria-current");
    }
    var row=bar.querySelector("ol");
    if(!current||!row) return;
    function centre(){
      if(row.scrollWidth<=row.clientWidth+1) return;
      var li=current.parentNode;
      row.scrollLeft=Math.max(0,li.offsetLeft-(row.clientWidth-li.offsetWidth)/2);
    }
    centre();
    window.addEventListener("load",centre);
  })();

  /* ---------- plane on the travel page, plays once ---------- */

  (function(){
    var path=$("route-path"), plane=$("plane"), svg=$("route");
    if(!path||!plane||!svg||reduceMotion||!path.getTotalLength) return;
    var L=path.getTotalLength(), END=0.93;
    function placePlane(t){
      var p=path.getPointAtLength(L*t), q=path.getPointAtLength(Math.min(L,L*t+1));
      var ang=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
      plane.setAttribute("transform","translate("+p.x.toFixed(2)+" "+p.y.toFixed(2)+") rotate("+ang.toFixed(1)+")");
    }
    function fly(){
      var t0=null, dur=1400;
      function step(now){
        if(t0===null) t0=now;
        var k=Math.min(1,(now-t0)/dur);
        var e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
        placePlane(e*END);
        if(k<1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    placePlane(0);
    if("IntersectionObserver" in window){
      var io=new IntersectionObserver(function(entries){
        if(!entries[0].isIntersecting) return;
        io.disconnect();
        fly();
      },{threshold:0.6});
      io.observe(svg);
    }else fly();
  })();

  render();
})();
