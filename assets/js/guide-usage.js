/* Aggregate guide improvement statistics. No tracking identifier, cookie, raw input or full URL is sent. */
(function(){
  "use strict";
  if(location.origin!=="https://www.jeffsbay.com")return;
  const INTERNAL="jeffsbay_internal", OPT_OUT="jeffsbay_guide_stats_optout", LEGACY="jeffsbay_guide_analytics_v1";
  const page=location.pathname.match(/^\/guide\/(arrival|house|departure|explore|experiences|make-it-your-stay)\/?$/)?.[1]?.replace("make-it-your-stay","experiences") || (location.pathname==="/guide/"?"arrival":"");
  if(!page)return;
  const main=document.getElementById("guide-main");if(!main)return;
  let storage;try{storage=window.localStorage;}catch(_){return;}
  function excluded(){try{return storage.getItem(INTERNAL)==="1"||storage.getItem(OPT_OUT)==="1"||storage.getItem(LEGACY)==="deny"||navigator.globalPrivacyControl===true||navigator.doNotTrack==="1"||window.doNotTrack==="1";}catch(_){return true;}}
  if(excluded()||navigator.onLine===false)return;
  const TOPICS = {
  "more-time":"extras_more_time","wellbeing":"extras_wellbeing","adventure":"extras_adventure","dining":"extras_dining","extras-early-arrival":"extras_early_arrival","extras-late-checkout":"extras_late_checkout",
  "guide-save-home-trigger": "guide_save_home_trigger",
  "check-in": "check_in",
  "directions": "directions",
  "packing": "packing",
  "inventory": "inventory",
  "kitchen": "kitchen",
  "linen": "linen",
  "family": "family",
  "entertainment": "entertainment",
  "cleaning": "cleaning",
  "checklist": "checklist",
  "guide-share-button": "guide_share_button",
  "arrival-issue": "arrival_issue",
  "facilities": "facilities",
  "wifi": "wifi",
  "heating": "heating",
  "ev": "ev",
  "garage": "garage",
  "coffee": "coffee",
  "airfryer": "airfryer",
  "technology": "technology",
  "laundry": "laundry",
  "hot-tub": "hot_tub",
  "recycling": "recycling",
  "guidelines": "guidelines",
  "reporting": "reporting",
  "damage": "damage",
  "guests": "guests",
  "dogs": "dogs",
  "smoking": "smoking",
  "cleanliness": "cleanliness",
  "energy-rules": "energy_rules",
  "security": "security",
  "concierge": "concierge",
  "explore": "explore",
  "shopping": "shopping",
  "transport": "transport",
  "motorists": "motorists",
  "discover-jeffs-bay": "discover_jeffs_bay",
  "the-view": "the_view",
  "artwork": "artwork",
  "extend-stay": "extend_stay",
  "checkout": "checkout",
  "guide-apple-reminders": "guide_apple_reminders",
  "feedback": "feedback",
  "experiences": "experiences",
  "experience-surf": "experience_surf",
  "experience-sauna": "experience_sauna",
  "experience-skern": "experience_skern",
  "experience-massage": "experience_massage",
  "experience-chef": "experience_chef",
  "concierge-copy": "concierge_copy",
  "westward-ho": "westward_ho",
  "coast": "coast",
  "local-coast-westward-ho-beach": "coast_westward_ho_beach",
  "local-coast-northam-burrows": "coast_northam_burrows",
  "local-coast-abbotsham-cliffs": "coast_abbotsham_cliffs",
  "beach": "beach",
  "villages": "villages",
  "local-villages-appledore": "villages_appledore",
  "local-villages-instow": "villages_instow",
  "local-villages-clovelly": "villages_clovelly",
  "local-villages-bideford": "villages_bideford",
  "days-out": "days_out",
  "local-days-out-the-big-sheep": "days_out_the_big_sheep",
  "local-days-out-the-milky-way-adventure-park": "days_out_the_milky_way_ad",
  "local-days-out-rhs-garden-rosemoor": "days_out_rhs_garden_rosem",
  "local-days-out-skern-adventure": "days_out_skern_adventure",
  "activities": "activities",
  "local-dogs-westward-ho-beach": "dogs_westward_ho_beach",
  "local-dogs-northam-burrows": "dogs_northam_burrows",
  "local-dogs-explore-a-little-further": "dogs_explore_a_little_fur",
  "food": "food",
  "local-food-on-your-doorstep": "food_on_your_doorstep",
  "local-food-pig-and-olive": "food_pig_and_olive",
  "local-food-morans": "food_morans",
  "local-food-atlantic-bay": "food_atlantic_bay",
  "local-food-waterside-dining": "food_waterside_dining",
  "local-food-the-pier-house-westward-ho": "food_the_pier_house_westw",
  "local-food-the-royal-george-appledore": "food_the_royal_george_app",
  "local-food-the-seagate-appledore": "food_the_seagate_appledor",
  "local-food-the-boathouse-instow": "food_the_boathouse_instow",
  "local-food-local-produce-and-evenings-in": "food_local_produce_and_ev",
  "local-food-f-heard-quality-meats": "food_f_heard_quality_meat",
  "local-food-johns-of-appledore": "food_johns_of_appledore",
  "more-food": "more_food",
  "local-food-the-waterfront-inn": "food_the_waterfront_inn",
  "local-food-the-guillemot": "food_the_guillemot",
  "local-food-the-crowbar": "food_the_crowbar",
  "local-food-flame-factory": "food_flame_factory",
  "local-food-belluno": "food_belluno",
  "local-food-the-thatched-inn": "food_the_thatched_inn",
  "takeaways": "takeaways",
  "local-food-sylvesters": "food_sylvesters",
  "local-food-kingsburg": "food_kingsburg",
  "local-food-taj-mahal": "food_taj_mahal"
};

  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  const slug=id=>own(TOPICS,id)?TOPICS[id]:"";
  let active=false,observer,searchTimer;
  const viewed=new Set(),pending=new Map(),opened=new Set(),sent=new Set();
  function event(name){
    if(!active||excluded()||navigator.onLine===false||sent.size>=100||sent.has(name))return;
    if(!/^guide_[a-z0-9_]{1,60}$/.test(name))return;
    sent.add(name);
    fetch("/api/guide-counts/count",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({page,event:name}),credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",keepalive:true}).catch(()=>{});
  }
  function specific(prefix,id){const s=slug(id);if(s)event("guide_"+prefix+"_"+s);}
  function stop(){active=false;if(observer)observer.disconnect();pending.forEach(t=>clearTimeout(t));pending.clear();clearTimeout(searchTimer);}
  function visible(el) {
    if(document.visibilityState!=="visible" || !el.isConnected || el.closest("[hidden]")) return false;
    const r=el.getBoundingClientRect();
    const h=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0));
    const w=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0));
    return r.height>0 && r.width>0 && h>=r.height*0.5 && w>=r.width*0.5;
  }
  function observeTopics(){
    if(!("IntersectionObserver" in window))return;
    if(observer)observer.disconnect();
    pending.forEach(timer=>clearTimeout(timer));pending.clear();
    const topicsByTarget=new Map();
    observer=new IntersectionObserver(entries=>{
      for(const item of entries){
        const el=item.target,ids=topicsByTarget.get(el)||[];
        if(!item.isIntersecting || item.intersectionRatio<0.5){
          clearTimeout(pending.get(el));pending.delete(el);continue;
        }
        if(ids.every(id=>viewed.has(id))||pending.has(el))continue;
        pending.set(el,setTimeout(()=>{
          pending.delete(el);
          if(!active||!visible(el))return;
          for(const id of ids)if(!viewed.has(id)){viewed.add(id);specific("view",id);}
        },1000));
      }
    },{threshold:[0,0.5]});
    main.querySelectorAll("[id]").forEach(el=>{
      if(!slug(el.id))return;
      // Observe the heading, not a full tall section, and never claim this represents reading.
      const target=el.matches("details") ? (el.querySelector("summary")||el) : (el.querySelector("h2,h3,h4,summary")||el);
      const ids=topicsByTarget.get(target)||[];ids.push(el.id);topicsByTarget.set(target,ids);
    });
    for(const target of topicsByTarget.keys())observer.observe(target);
  }
  document.addEventListener("visibilitychange",()=>{if(active)observeTopics();});
  document.addEventListener("toggle",e=>{
    const el=e.target;
    if(!active||el.tagName!=="DETAILS"||!el.open||!slug(el.id)||!main.contains(el)||opened.has(el.id))return;
    opened.add(el.id);specific("open",el.id);
  },true);
  document.addEventListener("change",e=>{
    if(!active||!e.target.matches(".guide-concierge-card input[type=checkbox]"))return;
    const card=e.target.closest(".guide-concierge-card");
    specific(e.target.checked?"select":"unselect",card.id);
  });
  const actions={
    "early-arrival-30":"early_arrival_30_click","early-arrival-60":"early_arrival_60_click",
    "late-checkout-30":"late_checkout_30_click","late-checkout-50":"late_checkout_50_click",
    "guide-search-trigger":"search_open","guide-save-home-trigger":"home_help","guide-save-copy-link":"home_copy",
    "guide-share-button":"share_click","guide-contact-trigger":"contact_open","concierge-enquire":"concierge_start",
    "concierge-copy":"concierge_copy"
  };
  function topicOf(el){
    for(let p=el;p&&p!==document.body;p=p.parentElement)if(slug(p.id))return p.id;
    return "";
  }
  document.addEventListener("click",e=>{
    if(!active)return;
    const el=e.target.closest&&e.target.closest("a,button");
    if(!el)return;
    if(own(actions,el.id)){
      if(el.id.startsWith("early-arrival-")&&(el.closest("[hidden]")||!(Number(el.dataset.requestDeadline)>=Date.now())))return;
      event("guide_"+actions[el.id]);
      if(el.id==="early-arrival-30"||el.id==="early-arrival-60")event("guide_early_arrival_whatsapp");
      return;
    }
    if(el.closest("#guide-apple-reminders")){event("guide_reminders_click");return;}
    if(el.tagName!=="A")return;
    let u;try{u=new URL(el.href,location.href);}catch(_){return;}
    if(el.closest("#guide-search-results")){
      let id="";try{id=decodeURIComponent(u.hash.slice(1));}catch(_){}
      specific("find",id);return;
    }
    if(el.closest(".guide-stage-nav"))return; // page_view captures destination.
    const topic=topicOf(el);
    const host=u.hostname.toLowerCase();
    if(host==="wa.me"||host==="whatsapp.com"||host.endsWith(".whatsapp.com")){
      if(el.closest("#extend-stay"))event("guide_extra_night_enquiry");
      event(el.closest("#concierge-dialog")?"guide_concierge_whatsapp":"guide_whatsapp_click");return;
    }
    if(host==="search.google.com"&&u.pathname.includes("writereview")){event("guide_review_click");return;}
    if(host==="holidaycottages.co.uk"||host.endsWith(".holidaycottages.co.uk")){
      event(topic==="extend-stay"?"guide_extend_availability":"guide_agency_click");return;
    }
    if(u.origin===location.origin){
      if(page==="experiences"&&["extras-early-arrival","extras-late-checkout"].includes(topic)){specific("link",topic);return;}
      if(["/join","/join.html","/join/"].includes(u.pathname)){event("guide_club_click");return;}
      if(u.pathname==="/guide/experiences/"||u.pathname==="/guide/make-it-your-stay/"){event("guide_concierge_visit");return;}
      if(u.pathname==="/guide/explore/"){
        const t=u.searchParams.get("topic");
        if(["food","activities","places"].includes(t))event("guide_local_"+t);
      }
      return;
    }
    if(host==="www.google.com"&&u.pathname.startsWith("/maps")){if(topic)specific("map",topic);else event("guide_map_other");return;}
    if(el.protocol==="tel:"){event("guide_phone_link");return;}
    if(topic&&["http:","https:"].includes(u.protocol))specific("link",topic);
  },true);
  const input=document.getElementById("guide-search-input");
  if(input)input.addEventListener("input",()=>{
    clearTimeout(searchTimer);
    if(!active)return;
    searchTimer=setTimeout(()=>{
      if(!active||input.value.trim().length<2)return;
      const results=document.getElementById("guide-search-results"),status=document.getElementById("guide-search-status");
      if(results&&!results.hidden&&results.querySelector("a"))event("guide_search_matched");
      else if(status&&status.textContent.startsWith("No matching topics")&&!status.textContent.includes("couldn't be loaded"))event("guide_search_no_match");
    },1000);
  });
  window.addEventListener("appinstalled",()=>event("guide_install_confirmed"));

  window.addEventListener("storage",()=>{if(excluded())stop();});
  fetch("/api/guide-counts/status",{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"})
    .then(r=>r.ok?r.json():null).then(r=>{
      if(!r?.collectionEnabled||excluded())return;
      active=true;event("guide_pageview");
      if(navigator.standalone===true||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches))event("guide_standalone_open");
      observeTopics();
    }).catch(()=>{});
}());
