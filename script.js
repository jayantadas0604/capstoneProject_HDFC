if (performance.navigation.type === performance.navigation.TYPE_RELOAD) {
    localStorage.removeItem("tn_stats_v1");
}
(() => {

  const PROB = { sms:0.90, push:0.85, email:0.94, inapp:0.92 };

  // ---- CHANNEL CONFIG ----
  const PRIMARY = {
    otp:        ["sms", "inapp"],
    debit:      ["sms", "push", "email", "inapp"],
    pwd:        ["email", "push", "inapp"],
    suspicious: ["push", "inapp"],
    fraud:      ["email", "inapp"]
  };

  const FALLBACK = {
    otp:        ["email"],
    debit:      [],
    pwd:        ["sms"],
    suspicious: ["email"],
    fraud:      []
  };

  const MIRROR_ALLOWED = {
    otp:false,
    fraud:false,
    debit:true,
    pwd:true,
    suspicious:true
  };

  const eventNames = {
    otp:"Send OTP",
    debit:"Transaction Alert",
    pwd:"Password Changed Notification",
    suspicious:"Suspicious Login Attempt",
    fraud:"Fraud Awareness Alert"
  };

  // DOM
  const logBox=document.getElementById("systemLog");
  const smsTab=document.getElementById("smsTab");
  const pushTab=document.getElementById("pushTab");
  const emailTab=document.getElementById("emailTab");
  const inappTab=document.getElementById("inappTab");
  const history=document.getElementById("history");
  const lastRun=document.getElementById("lastRun");
  const totalEventsEl=document.getElementById("totalEvents");
  const resetBtn=document.getElementById("resetBtn");
  const statsBtn=document.getElementById("statsBtn");

  let totalEvents=0;

  //  STATS STORAGE 
  const STATS_KEY = "tn_stats_v1";

  function defaultStats(){
    return {
      totalEvents:0,
      perEvent:{ otp:0, debit:0, pwd:0, suspicious:0, fraud:0 },
      channelAttempts:{ sms:0, push:0, email:0, inapp:0 },
      channelSuccess:{ sms:0, push:0, email:0, inapp:0 },
      mirrored:0,
      failures:0
    };
  }

  function loadStats(){
    try{
      const raw = localStorage.getItem(STATS_KEY);
      if(!raw) return defaultStats();
      return JSON.parse(raw);
    }catch(e){
      return defaultStats();
    }
  }

  function saveStats(s){
    localStorage.setItem(STATS_KEY, JSON.stringify(s));
  }

  let stats = loadStats();
  totalEvents = stats.totalEvents || 0;
  totalEventsEl.textContent = totalEvents;

  // PLACEHOLDERS
  function updatePlaceholders(){
    if (!smsTab.hasChildNodes()) smsTab.innerHTML=`<div class="empty-box">No messages to show.</div>`;
    if (!pushTab.hasChildNodes()) pushTab.innerHTML=`<div class="empty-box">No messages to show.</div>`;
    if (!emailTab.hasChildNodes()) emailTab.innerHTML=`<div class="empty-box">No messages to show.</div>`;
    if (!inappTab.hasChildNodes()) inappTab.innerHTML=`<div class="empty-box">No messages to show.</div>`;
    if (!history.hasChildNodes()) history.innerHTML=`<div class="empty-box">No notifications.</div>`;
  }
  updatePlaceholders();

  // LOGGING
  function log(msg, cls){
    const div=document.createElement("div");
    div.className="line "+(cls||"");
    div.textContent=`[${new Date().toLocaleTimeString()}] ${msg}`;
    logBox.prepend(div);
  }

  function addHistory(summary){
    if (history.querySelector(".empty-box")) history.innerHTML="";
    const row=document.createElement("div");
    row.className="history-row";
    row.innerHTML=`<div>${summary}</div><div class="meta">${new Date().toLocaleTimeString()}</div>`;
    history.prepend(row);
  }

  // CHANNEL EXECUTION
  function deliver(channel){
    stats.channelAttempts[channel] = (stats.channelAttempts[channel] || 0) + 1;
    saveStats(stats);

    return new Promise(res=>{
      const success = Math.random() < PROB[channel];
      const t = 200 + Math.floor(Math.random()*600);
      setTimeout(()=>res({channel, success, time:t}), t);
    });
  }

  // INBOX UI
  function addToInbox(ch, title, body){
    let tab;
    if(ch==="sms") tab=smsTab;
    if(ch==="push") tab=pushTab;
    if(ch==="email") tab=emailTab;
    if(ch==="inapp") tab=inappTab;

    if(tab.querySelector(".empty-box")) tab.innerHTML="";

    const card=document.createElement("div");
    card.className="inbox-item";
    card.innerHTML=
    `<div>
        <div class="msg-title">${title}</div>
        <div class="msg-meta">${body}</div>
        <div class="msg-meta">Delivered via: ${ch}</div>
     </div>
     <div><div class="badge">✔ Verified Sender</div></div>`;
    tab.prepend(card);
  }

  // MIRROR LOGIC
  function mirror(eventKey, title, body){
    if(!MIRROR_ALLOWED[eventKey]) return;
    if(pushTab.innerText.includes(title)) return;
    addToInbox("push", title, body + " (mirrored)");
    stats.mirrored += 1;
    saveStats(stats);
  }

  // DYNAMIC TRANSACTION GENERATOR 
  function dynamicTransaction(){
    const amounts=[149,299,499,750,1299,2499,3499,4999,8999,15999];
    const amt = amounts[Math.floor(Math.random()*amounts.length)];

    const debit=[
      `₹${amt} debited via UPI to @okaxis`,
      `₹${amt} debited via UPI to @oksbi`,
      `₹${amt} card swipe at Amazon`,
      `₹${amt} card swipe at Swiggy`,
      `₹${amt} ATM withdrawal`,
      `₹${amt} debited via NetBanking`,
      `₹${amt} auto-debit for subscription`,
      `₹${amt} payment to merchant`
    ];

    const credit=[
      `₹${amt} credited via UPI`,
      `₹${amt} salary credited`,
      `₹${amt} cashback credited`,
      `₹${amt} refund processed`,
      `₹${amt} NEFT credit received`,
      `₹${amt} IMPS credit received`,
      `₹${amt} received from @okaxis`
    ];

    const all = debit.concat(credit);
    return all[Math.floor(Math.random()*all.length)];
  }

  // MESSAGE BUILDER
  function msgText(eventKey){

    if(eventKey==="otp")
      return "Your OTP is " + (100000 + Math.floor(Math.random()*900000));

    if(eventKey==="pwd")
      return "Your password was changed.";

    if(eventKey==="suspicious")
      return "Suspicious login detected.";

    if(eventKey==="fraud")
      return "Beware of scam calls. Bank never asks for your OTP.";

    if(eventKey==="debit")
      return dynamicTransaction();

    return eventKey;
  }

  // MAIN EVENT HANDLER
  async function handle(eventKey){

    const name = eventNames[eventKey];
    log(`Event triggered: ${name}`);

    stats.totalEvents++;
    stats.perEvent[eventKey]++;
    saveStats(stats);

    totalEvents++;
    totalEventsEl.textContent = totalEvents;
    lastRun.textContent = new Date().toLocaleTimeString();

    const body = msgText(eventKey);
    const delivered = [];

    // PRIMARY in parallel
    const results = await Promise.all(PRIMARY[eventKey].map(ch => deliver(ch)));

    results.forEach(r => {
      log(`Primary ${r.channel} → ${r.success?"OK":"FAIL"} (${r.time}ms)`,
          r.success?"ok":"fail");
    });

    // record successes
    results.forEach(r=>{
      if(r.success){
        delivered.push(r.channel);
        addToInbox(r.channel, name, body);
        stats.channelSuccess[r.channel]++;
        if(r.channel==="inapp") mirror(eventKey,name,body);
      }
    });

    if(delivered.length > 0){
      addHistory(`${name} — Delivered via ${delivered.join(", ")}`);
      saveStats(stats);
      updatePlaceholders();
      return;
    }

    // fallback chain
    for(const fb of FALLBACK[eventKey]){
      const r = await deliver(fb);
      log(`Fallback ${fb} → ${r.success?"OK":"FAIL"} (${r.time}ms)`,
           r.success?"ok":"fail");

      if(r.success){
        delivered.push(fb);
        addToInbox(fb,name,body);
        stats.channelSuccess[fb]++;
        if(fb==="inapp") mirror(eventKey,name,body);

        addHistory(`${name} — Delivered via ${fb}`);
        saveStats(stats);
        updatePlaceholders();
        return;
      }
    }

    // total failure → In-App fallback
    addToInbox("inapp", name, "Delivery failed. Stored in secure inbox.");
    mirror(eventKey,name,"Delivery failed.");
    stats.failures++;
    saveStats(stats);

    addHistory(`${name} — Failed`);
    updatePlaceholders();
  }

  // EVENT BUTTONS
  document.querySelectorAll(".event-btn").forEach(btn=>{
    btn.addEventListener("click", async ()=>{
      btn.disabled=true;
      await handle(btn.dataset.event);
      btn.disabled=false;
    });
  });

  // TAB SWITCHING
  document.querySelectorAll(".tab-btn").forEach(btn=>{
    btn.addEventListener("click",()=>{
      document.querySelector(".tab-btn.active").classList.remove("active");
      btn.classList.add("active");

      document.querySelector(".tab-panel.active").classList.remove("active");
      document.getElementById(btn.dataset.tab+"Tab").classList.add("active");
    });
  });

  // RESET BUTTON
  resetBtn.addEventListener("click", ()=>{
    smsTab.innerHTML="";
    pushTab.innerHTML="";
    emailTab.innerHTML="";
    inappTab.innerHTML="";
    logBox.innerHTML="";
    history.innerHTML="";

    stats = defaultStats();
    saveStats(stats);

    totalEvents=0;
    totalEventsEl.textContent="0";
    lastRun.textContent="—";

    updatePlaceholders();
    log("System reset.","meta");
  });

  // STATISTICS PAGE BUTTON
  statsBtn.addEventListener("click", ()=>{
    window.location.href = "statistics.html";
  });

  log("Prototype ready. Click an event to simulate.","meta");

})();
