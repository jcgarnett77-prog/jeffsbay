/* Jeffs Bay guest guide: consent-gated GA4, no new property or GTM container.
 * Events encode fixed published topic IDs so the existing eventName report can read them.
 * Never send search queries, typed messages, names, booking references, or link query strings in custom events.
 */
(function () {
  "use strict";
  // Paused: no guide analytics or preference UI until a replacement is verified.
  return;
  const ID = "G-MN3KF1SW85";
  const KEY = "jeffsbay_guide_analytics_v1";
  const INTERNAL = "jeffsbay_internal";
  const TOPICS = {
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
  const own = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
  const main = document.getElementById("guide-main");
  if (!main) return;
  let storage;
  try { storage = window.localStorage; if (storage.getItem(INTERNAL) === "1") return; } catch (_) { return; }
  let active = false, loaded = false, observer, searchTimer;
  const viewed = new Set(), pending = new Map(), opened = new Set();
  const slug = id => own(TOPICS,id) ? TOPICS[id] : "";
  const selected = () => storage.getItem(KEY) === "allow";
  const safeLocation = location.origin + location.pathname;
  let safeReferrer = "";
  try { if (document.referrer) safeReferrer = new URL(document.referrer).origin + "/"; } catch (_) {}
  function gtag(){ window.dataLayer.push(arguments); }
  function event(name) {
    if (!active || !selected() || navigator.onLine === false || storage.getItem(INTERNAL) === "1") return;
    if (!/^guide_[a-z0-9_]{1,34}$/.test(name) || name.length > 40) return;
    gtag("event",name,{send_to:ID,page_location:safeLocation});
  }
  function specific(prefix,id) { const s=slug(id); if(s) event("guide_"+prefix+"_"+s); }
  function start() {
    if (active || !selected()) return;
    if (storage.getItem(INTERNAL) === "1") return;
    window["ga-disable-"+ID] = false;
    window.dataLayer = window.dataLayer || [];
    if (!loaded) {
      gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
      gtag("js",new Date());
      gtag("config",ID,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safeLocation,page_referrer:safeReferrer,send_page_view:true});
      const script=document.createElement("script");
      script.async=true; script.src="https://www.googletagmanager.com/gtag/js?id="+ID;
      document.head.appendChild(script);
      loaded=true;
    } else gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    active=true;
    if (navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches)) event("guide_standalone_open");
    observeTopics();
  }
  function stop() {
    active=false;
    window["ga-disable-"+ID]=true;
    if (loaded) gtag("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    if(observer)observer.disconnect();
    pending.forEach(timer=>clearTimeout(timer));pending.clear();
    clearTimeout(searchTimer);
  }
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
    observer=new IntersectionObserver(entries=>{
      for(const item of entries){
        const el=item.target,id=el.dataset.jbAnalyticsTopic;
        if(!item.isIntersecting || item.intersectionRatio<0.5){
          clearTimeout(pending.get(el));pending.delete(el);continue;
        }
        if(viewed.has(id)||pending.has(el))continue;
        pending.set(el,setTimeout(()=>{
          pending.delete(el);
          if(!active||!visible(el)||viewed.has(id))return;
          viewed.add(id);specific("view",id);
        },1000));
      }
    },{threshold:[0,0.5]});
    main.querySelectorAll("section[id], article[id], li[id^='local-food-'], #directions, #arrival-issue").forEach(el=>{
      if(!slug(el.id))return;
      // Observe the heading, not a full tall section, and never claim this represents reading.
      const target=el.matches("section,article") ? (el.querySelector("h2,h3,h4")||el) : (el.querySelector("h3,h4,a")||el);
      target.dataset.jbAnalyticsTopic=el.id;
      observer.observe(target);
    });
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
    if(own(actions,el.id)){event("guide_"+actions[el.id]);return;}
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
      event(el.closest("#concierge-dialog")?"guide_concierge_whatsapp":"guide_whatsapp_click");return;
    }
    if(host==="search.google.com"&&u.pathname.includes("writereview")){event("guide_review_click");return;}
    if(host==="holidaycottages.co.uk"||host.endsWith(".holidaycottages.co.uk")){
      event(topic==="extend-stay"?"guide_extend_availability":"guide_agency_click");return;
    }
    if(u.origin===location.origin){
      if(u.pathname==="/join.html"||u.pathname==="/join/"){event("guide_club_click");return;}
      if(u.pathname==="/guide/experiences/"){event("guide_concierge_visit");return;}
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
  // Discreet, on-demand preferences at the end of the guide; no automatic prompt.
  const panel=document.createElement("aside");
  panel.id="guide-analytics-notice";
  panel.hidden=true;
  panel.setAttribute("aria-label","Guest guide analytics preferences");
  panel.style.cssText="box-sizing:border-box;max-width:880px;margin:1rem auto;padding:14px 18px;border:1px solid #d6ded9;border-radius:10px;background:#f8f7f2;color:#233b3b;font:inherit;";
  panel.innerHTML='<p style="margin:0 0 8px;font-size:.9rem">Allow optional analytics to help us improve this guide? We count topics viewed and actions taken, not your search text or messages. The guide works either way. <a href="/privacy.html" target="_blank" rel="noopener">Privacy policy</a>.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" data-choice="allow">Allow analytics</button><button type="button" data-choice="deny">No thanks</button></div>';
  panel.querySelectorAll("button").forEach(b=>b.style.cssText="font:inherit;font-size:.85rem;padding:9px 14px;cursor:pointer;border:1px solid #408d93;background:white;color:#233b3b;border-radius:5px;");
  const preferences=document.createElement("div");
  preferences.style.cssText="text-align:center;padding:8px 16px 24px;font-size:.8rem;";
  const control=document.createElement("button");
  control.type="button";control.textContent="Guest guide analytics preferences";
  control.style.cssText="font:inherit;background:none;border:0;color:#345e61;text-decoration:underline;cursor:pointer;padding:8px;";
  control.setAttribute("aria-controls",panel.id);
  control.setAttribute("aria-expanded","false");
  preferences.appendChild(control);preferences.appendChild(panel);document.body.appendChild(preferences);
  function refresh(){panel.hidden=true;control.setAttribute("aria-expanded","false");if(selected()&&storage.getItem(INTERNAL)!=="1")start();else stop();}
  panel.addEventListener("click",e=>{
    const b=e.target.closest("button[data-choice]");if(!b)return;
    storage.setItem(KEY,b.dataset.choice);refresh();
  });
  control.addEventListener("click",()=>{panel.hidden=!panel.hidden;control.setAttribute("aria-expanded",String(!panel.hidden));if(!panel.hidden){panel.scrollIntoView({block:"center"});panel.querySelector("button").focus({preventScroll:true});}});
  window.addEventListener("storage",e=>{if(e.key===KEY||e.key===INTERNAL){if(storage.getItem(INTERNAL)==="1")stop();else refresh();}});
  refresh();
}());
