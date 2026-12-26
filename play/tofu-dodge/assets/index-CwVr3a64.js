var Id=Object.defineProperty;var Ud=(i,t,e)=>t in i?Id(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e;var ht=(i,t,e)=>Ud(i,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();const hu={everyActions:12,gapMs:9e4,graceMs:12e4,appOpenAwayMs:24e4};function Nd(i,t,e=hu){return t-i.firstOpenAt<e.graceMs||i.actions<e.everyActions?!1:!i.lastAdAt||t-i.lastAdAt>=e.gapMs}function Fd(i,t,e,n=hu){return t<n.appOpenAwayMs||e-i.firstOpenAt<n.graceMs?!1:!i.lastAdAt||e-i.lastAdAt>=n.gapMs}function Od({key:i,track:t,adFree:e=()=>!1}){let n=null,s=!1;const r=d=>{n=d};function a(){try{const f=JSON.parse(localStorage.getItem(i)||"null");if(f&&typeof f.firstOpenAt=="number")return f}catch(f){}const d={actions:0,lastAdAt:0,firstOpenAt:Date.now()};return o(d),d}function o(d){try{localStorage.setItem(i,JSON.stringify(d))}catch(f){}}async function l(d="action",f=1){const g=a();g.actions+=f,o(g);const _=Date.now();if(e()||!n||s||!Nd(g,_))return;s=!0;const m=await n.interstitial().catch(()=>!1);s=!1,t("ad_interstitial",{place:d,result:m?"shown":"not_ready"}),m&&o({...a(),actions:0,lastAdAt:Date.now()})}const c=()=>e()||!!n&&!s&&n.ready();async function h(d){if(e())return t("ad_rewarded_premium",{reward:d}),!0;if(!n||s)return!1;t("ad_rewarded_request",{reward:d}),s=!0;const f=await n.show().catch(()=>!1);return s=!1,t(f?"ad_rewarded_done":"ad_rewarded_fail",{reward:d}),f&&o({...a(),lastAdAt:Date.now()}),f}function u(){let d=0;document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){d=Date.now();return}const f=Date.now(),g=d?f-d:0;d=0,!(e()||!(n!=null&&n.appOpen)||s||!Fd(a(),g,f))&&(s=!0,n.appOpen().catch(()=>!1).then(_=>{s=!1,t("ad_app_open",{result:_?"shown":"not_ready"}),_&&o({...a(),lastAdAt:Date.now()})}))})}return{setAdProvider:r,afterAction:l,rewardedReady:c,showRewarded:h,watchAppOpen:u}}const wi="com.dumbgamelab.tofudodge",Ol="com.dumbgamelab.tofudodge.premium",Er=`${wi}.starter`,Bl=`${wi}.fulltable`,Ui=[{key:"starter",id:Er,kind:"non_consumable",usd:1.99,krw:2200,beans:600,art:"it_starter",gear:{lid:3,magnet:3,tea:3}},{key:"premium",id:Ol,kind:"non_consumable",usd:2.99,krw:3900,beans:0,art:"it_noads"},{key:"fulltable",id:Bl,kind:"non_consumable",usd:5.99,krw:7700,beans:0,art:"it_all"},{key:"beans_1",id:`${wi}.beans_1`,kind:"consumable",usd:.99,krw:1100,beans:300,art:"it_bean"},{key:"beans_2",id:`${wi}.beans_2`,kind:"consumable",usd:2.99,krw:3300,beans:1e3,art:"it_beans2"},{key:"beans_3",id:`${wi}.beans_3`,kind:"consumable",usd:5.99,krw:7700,beans:2300,art:"it_beans2"},{key:"beans_4",id:`${wi}.beans_4`,kind:"consumable",usd:9.99,krw:12e3,beans:4200,art:"it_beans3"},{key:"beans_5",id:`${wi}.beans_5`,kind:"consumable",usd:24.99,krw:33e3,beans:12e3,art:"it_beans3"}],Is=i=>Ui.find(t=>t.id===i),kl="tofudodge.shop.v1",uu=()=>({owned:[],granted:[],bought:[],buying:[],freeDay:"",freeN:0,outbox:[]});function Uo(i){const t=uu();try{const e=JSON.parse(i||"null");if(!e||typeof e!="object")return t;for(const n of["owned","granted","bought","buying"])Array.isArray(e[n])&&(t[n]=e[n].filter(s=>typeof s=="string"));typeof e.freeDay=="string"&&(t.freeDay=e.freeDay),typeof e.freeN=="number"&&(t.freeN=e.freeN),Array.isArray(e.outbox)&&(t.outbox=e.outbox.filter(n=>n&&typeof n.jws=="string").slice(-20))}catch(e){}return t}function Bd(i,t){const e=(s,r)=>[...new Set([...s,...r])],n=i.freeDay>=t.freeDay?i:t;return{owned:e(i.owned,t.owned),granted:e(i.granted,t.granted).slice(-200),bought:e(i.bought,t.bought),buying:i.buying,freeDay:n.freeDay,freeN:n.freeN,outbox:i.outbox}}const le=(()=>{try{return Uo(localStorage.getItem(kl))}catch(i){return uu()}})();function Es(){le.granted=le.granted.slice(-200);try{localStorage.setItem(kl,JSON.stringify(le))}catch(i){}}const oi=i=>le.owned.includes(i),du=()=>oi(Ol),kd=30*6e4,zd=(i,t)=>{var e;return(e=globalThis.DGL)==null?void 0:e.track(i,t)},Hd=(i,t)=>i!==null&&t-i>=kd;function Vd(i){const t=`${i}.funnel.v1`,e=`${i}.lastSeen.v1`,n=`${i}.sessions.v1`;function s(o,l){var c;try{const h=JSON.parse((c=localStorage.getItem(t))!=null?c:"[]");if(h.includes(o))return!1;h.push(o),localStorage.setItem(t,JSON.stringify(h))}catch(h){}return zd(o,l),!0}function r(o=Date.now()){try{const l=Number(localStorage.getItem(e))||null;if(Hd(l,o)){const c=(Number(localStorage.getItem(n))||1)+1;localStorage.setItem(n,String(c)),s("second_session",{sessions:c})}localStorage.setItem(e,String(o))}catch(l){}}function a(){r(),document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")r();else try{localStorage.setItem(e,String(Date.now()))}catch(o){}})}return{onceEver:s,startSessionWatch:a}}function Jt(i,t){var e,n;try{(n=(e=window.DGL)==null?void 0:e.track)==null||n.call(e,i,{...t!=null?t:{}})}catch(s){}}const{onceEver:fn}=Vd("tofudodge"),{setAdProvider:Gd,afterAction:Wd,rewardedReady:lr,showRewarded:fa,watchAppOpen:$d}=Od({key:"tofudodge.ads.v1",track:Jt,adFree:du});/*! Capacitor: https://capacitorjs.com/ - MIT License */var ws;(function(i){i.Unimplemented="UNIMPLEMENTED",i.Unavailable="UNAVAILABLE"})(ws||(ws={}));class ka extends Error{constructor(t,e,n){super(t),this.message=t,this.code=e,this.data=n}}const Xd=i=>{var t,e;return i!=null&&i.androidBridge?"android":!((e=(t=i==null?void 0:i.webkit)===null||t===void 0?void 0:t.messageHandlers)===null||e===void 0)&&e.bridge?"ios":"web"},qd=i=>{const t=i.CapacitorCustomPlatform||null,e=i.Capacitor||{},n=e.Plugins=e.Plugins||{},s=()=>t!==null?t.name:Xd(i),r=()=>s()!=="web",a=u=>{const d=c.get(u);return!!(d!=null&&d.platforms.has(s())||o(u))},o=u=>{var d;return(d=e.PluginHeaders)===null||d===void 0?void 0:d.find(f=>f.name===u)},l=u=>i.console.error(u),c=new Map,h=(u,d={})=>{const f=c.get(u);if(f)return console.warn(`Capacitor plugin "${u}" already registered. Cannot register plugins twice.`),f.proxy;const g=s(),_=o(u);let m;const p=async()=>(!m&&g in d?m=typeof d[g]=="function"?m=await d[g]():m=d[g]:t!==null&&!m&&"web"in d&&(m=typeof d.web=="function"?m=await d.web():m=d.web),m),w=(P,M)=>{var y,L;if(_){const X=_==null?void 0:_.methods.find(z=>M===z.name);if(X)return X.rtype==="promise"?z=>e.nativePromise(u,M.toString(),z):(z,J)=>e.nativeCallback(u,M.toString(),z,J);if(P)return(y=P[M])===null||y===void 0?void 0:y.bind(P)}else{if(P)return(L=P[M])===null||L===void 0?void 0:L.bind(P);throw new ka(`"${u}" plugin is not implemented on ${g}`,ws.Unimplemented)}},b=P=>{let M;const y=(...L)=>{const X=p().then(z=>{const J=w(z,P);if(J){const Q=J(...L);return M=Q==null?void 0:Q.remove,Q}else throw new ka(`"${u}.${P}()" is not implemented on ${g}`,ws.Unimplemented)});return P==="addListener"&&(X.remove=async()=>M()),X};return y.toString=()=>`${P.toString()}() { [capacitor code] }`,Object.defineProperty(y,"name",{value:P,writable:!1,configurable:!1}),y},v=b("addListener"),C=b("removeListener"),D=(P,M)=>{const y=v({eventName:P},M),L=async()=>{const z=await y;C({eventName:P,callbackId:z},M)},X=new Promise(z=>y.then(()=>z({remove:L})));return X.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await L()},X},R=new Proxy({},{get(P,M){switch(M){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return _?D:v;case"removeListener":return C;default:return b(M)}}});return n[u]=R,c.set(u,{name:u,proxy:R,platforms:new Set([...Object.keys(d),..._?[g]:[]])}),R};return e.convertFileSrc||(e.convertFileSrc=u=>u),e.getPlatform=s,e.handleError=l,e.isNativePlatform=r,e.isPluginAvailable=a,e.registerPlugin=h,e.Exception=ka,e.DEBUG=!!e.DEBUG,e.isLoggingEnabled=!!e.isLoggingEnabled,e},Yd=i=>i.Capacitor=qd(i),li=Yd(typeof globalThis!="undefined"?globalThis:typeof self!="undefined"?self:typeof window!="undefined"?window:typeof global!="undefined"?global:{}),ki=li.registerPlugin;class fu{constructor(){this.listeners={},this.retainedEventArguments={},this.windowListeners={}}addListener(t,e){let n=!1;this.listeners[t]||(this.listeners[t]=[],n=!0),this.listeners[t].push(e);const r=this.windowListeners[t];r&&!r.registered&&this.addWindowListener(r),n&&this.sendRetainedArgumentsForEvent(t);const a=async()=>this.removeListener(t,e);return Promise.resolve({remove:a})}async removeAllListeners(){this.listeners={};for(const t in this.windowListeners)this.removeWindowListener(this.windowListeners[t]);this.windowListeners={}}notifyListeners(t,e,n){const s=this.listeners[t];if(!s){if(n){let r=this.retainedEventArguments[t];r||(r=[]),r.push(e),this.retainedEventArguments[t]=r}return}s.forEach(r=>r(e))}hasListeners(t){var e;return!!(!((e=this.listeners[t])===null||e===void 0)&&e.length)}registerWindowListener(t,e){this.windowListeners[e]={registered:!1,windowEventName:t,pluginEventName:e,handler:n=>{this.notifyListeners(e,n)}}}unimplemented(t="not implemented"){return new li.Exception(t,ws.Unimplemented)}unavailable(t="not available"){return new li.Exception(t,ws.Unavailable)}async removeListener(t,e){const n=this.listeners[t];if(!n)return;const s=n.indexOf(e);this.listeners[t].splice(s,1),this.listeners[t].length||this.removeWindowListener(this.windowListeners[t])}addWindowListener(t){window.addEventListener(t.windowEventName,t.handler),t.registered=!0}removeWindowListener(t){t&&(window.removeEventListener(t.windowEventName,t.handler),t.registered=!1)}sendRetainedArgumentsForEvent(t){const e=this.retainedEventArguments[t];e&&(delete this.retainedEventArguments[t],e.forEach(n=>{this.notifyListeners(t,n)}))}}const vc=i=>encodeURIComponent(i).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),xc=i=>i.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class Jd extends fu{async getCookies(){const t=document.cookie,e={};return t.split(";").forEach(n=>{if(n.length<=0)return;let[s,r]=n.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");s=xc(s).trim(),r=xc(r).trim(),e[s]=r}),e}async setCookie(t){try{const e=vc(t.key),n=vc(t.value),s=t.expires?`; expires=${t.expires.replace("expires=","")}`:"",r=(t.path||"/").replace("path=",""),a=t.url!=null&&t.url.length>0?`domain=${t.url}`:"";document.cookie=`${e}=${n||""}${s}; path=${r}; ${a};`}catch(e){return Promise.reject(e)}}async deleteCookie(t){try{document.cookie=`${t.key}=; Max-Age=0`}catch(e){return Promise.reject(e)}}async clearCookies(){try{const t=document.cookie.split(";")||[];for(const e of t)document.cookie=e.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(t){return Promise.reject(t)}}async clearAllCookies(){try{await this.clearCookies()}catch(t){return Promise.reject(t)}}}ki("CapacitorCookies",{web:()=>new Jd});const Zd=async i=>new Promise((t,e)=>{const n=new FileReader;n.onload=()=>{const s=n.result;t(s.indexOf(",")>=0?s.split(",")[1]:s)},n.onerror=s=>e(s),n.readAsDataURL(i)}),Kd=(i={})=>{const t=Object.keys(i);return Object.keys(i).map(s=>s.toLocaleLowerCase()).reduce((s,r,a)=>(s[r]=i[t[a]],s),{})},jd=(i,t=!0)=>i?Object.entries(i).reduce((n,s)=>{const[r,a]=s;let o,l;return Array.isArray(a)?(l="",a.forEach(c=>{o=t?encodeURIComponent(c):c,l+=`${r}=${o}&`}),l.slice(0,-1)):(o=t?encodeURIComponent(a):a,l=`${r}=${o}`),`${n}&${l}`},"").substr(1):null,Qd=(i,t={})=>{const e=Object.assign({method:i.method||"GET",headers:i.headers},t),s=Kd(i.headers)["content-type"]||"";if(typeof i.data=="string")e.body=i.data;else if(s.includes("application/x-www-form-urlencoded")){const r=new URLSearchParams;for(const[a,o]of Object.entries(i.data||{}))r.set(a,o);e.body=r.toString()}else if(s.includes("multipart/form-data")||i.data instanceof FormData){const r=new FormData;if(i.data instanceof FormData)i.data.forEach((o,l)=>{r.append(l,o)});else for(const o of Object.keys(i.data))r.append(o,i.data[o]);e.body=r;const a=new Headers(e.headers);a.delete("content-type"),e.headers=a}else(s.includes("application/json")||typeof i.data=="object")&&(e.body=JSON.stringify(i.data));return e};class tf extends fu{async request(t){const e=Qd(t,t.webFetchExtra),n=jd(t.params,t.shouldEncodeUrlParams),s=n?`${t.url}?${n}`:t.url,r=await fetch(s,e),a=r.headers.get("content-type")||"";let{responseType:o="text"}=r.ok?t:{};a.includes("application/json")&&(o="json");let l,c;switch(o){case"arraybuffer":case"blob":c=await r.blob(),l=await Zd(c);break;case"json":l=await r.json();break;case"document":case"text":default:l=await r.text()}const h={};return r.headers.forEach((u,d)=>{h[d]=u}),{data:l,headers:h,status:r.status,url:r.url}}async get(t){return this.request(Object.assign(Object.assign({},t),{method:"GET"}))}async post(t){return this.request(Object.assign(Object.assign({},t),{method:"POST"}))}async put(t){return this.request(Object.assign(Object.assign({},t),{method:"PUT"}))}async patch(t){return this.request(Object.assign(Object.assign({},t),{method:"PATCH"}))}async delete(t){return this.request(Object.assign(Object.assign({},t),{method:"DELETE"}))}}ki("CapacitorHttp",{web:()=>new tf});function ef(i){return i<=1?1e4:i===2?2e4:i===3?4e4:6e4}const nf=5e3,sf=18e4;function rf(i){var e,n;const t=i;return String((n=(e=t==null?void 0:t.code)!=null?e:t==null?void 0:t.message)!=null?n:"unknown").slice(0,40)}function af({plugin:i,opts:t,onChange:e,onFail:n}){let s=!1;const r={rewarded:!1,interstitial:!1},a={rewarded:0,interstitial:0},o={rewarded:null,interstitial:null},l={rewarded:null,interstitial:null};function c(f){const g=t(f);if(!i||!s||!g||r[f])return Promise.resolve();if(l[f])return l[f];o[f]&&(clearTimeout(o[f]),o[f]=null);const _=(async()=>{try{await(f==="rewarded"?i.prepareRewardVideoAd(g):i.prepareInterstitial(g)),r[f]=!0,a[f]=0}catch(m){a[f]++,a[f]<=3&&(n==null||n(f,rf(m),a[f])),o[f]=setTimeout(()=>{o[f]=null,c(f)},ef(a[f]))}finally{l[f]=null}e==null||e()})();return l[f]=_,_}async function h(f={}){i&&(await i.initialize(f),s=!0,c("rewarded"),c("interstitial"))}async function u(f=nf){if(!i)return"failed";if(!r.rewarded&&s&&f>0&&t("rewarded")){let v;await Promise.race([c("rewarded"),new Promise(C=>{v=setTimeout(C,f)})]),clearTimeout(v)}if(!r.rewarded)return"failed";r.rewarded=!1;let g=!1,_=!1,m;const p=new Promise(v=>{m=v}),w=await Promise.all([i.addListener("onRewardedVideoAdReward",()=>{g=!0}),i.addListener("onRewardedVideoAdDismissed",()=>m()),i.addListener("onRewardedVideoAdFailedToShow",()=>{_=!0,m()})]),b=setTimeout(()=>m(),sf);return i.showRewardVideoAd().then(()=>{g=!0}).catch(()=>{_=!0,m()}),await p,clearTimeout(b),w.forEach(v=>{var C;return Promise.resolve((C=v==null?void 0:v.remove)==null?void 0:C.call(v)).catch(()=>{})}),g?"watched":_?"failed":"skipped"}async function d(){r.interstitial=!1,await i.showInterstitial()}return{start:h,preload:c,rewarded:u,interstitial:d,isReady:()=>s,isLoaded:f=>r[f]}}function of({plugin:i,ios:t,units:e,useTest:n,onFail:s}){const r=d=>e[t?"ios":"android"][d]||null,a=d=>{const f=r(d);return f?{adId:f,isTesting:n,npa:!0}:null},o=af({plugin:i,opts:a,onFail:s});let l=!1;async function c(){if(l||!o.isReady())return!1;l=!0;const d=await o.rewarded();return l=!1,o.preload("rewarded"),d==="watched"}async function h(){if(!o.isLoaded("interstitial"))return!1;l=!0;try{return await o.interstitial(),!0}catch(d){return!1}finally{l=!1,o.preload("interstitial")}}async function u(d){if(!i||!a("rewarded"))return!1;d({ready:()=>o.isReady()&&o.isLoaded("rewarded")&&!l,show:()=>c(),interstitial:()=>h()});try{await o.start()}catch(f){console.warn("[ads] AdMob init 실패",f)}return!0}return{connect:u}}const lf=3,cf=365*24*3600*1e3,hf=14*24*3600*1e3,uf=["US"],df=3/7;function ff(){var i;try{const t=(i=navigator.languages)!=null&&i.length?navigator.languages:[navigator.language];for(const e of t){const n=/(?:^|[-_])([A-Za-z]{2})(?=$|[-_])/.exec(String(e).replace(/^[A-Za-z]{2,3}/,""));if(n)return n[1].toUpperCase()}}catch(t){}return""}const pu=(i,t)=>i.at.filter(e=>t-e<cf);function pf(i,t,e=0){const n=pu(i,t);return n.length>=lf?!1:n.length===0?e?t-(i.firstAt||t)>=e:!0:t-Math.max(...n)>=hf}function mf(i){var l,c;const t=(l=i.region)!=null?l:ff(),e=Math.round(((c=i.firstMs)!=null?c:0)*(uf.includes(t)?df:1));let n=!1;i.request&&(addEventListener("error",()=>{n=!0}),addEventListener("unhandledrejection",()=>{n=!0}));const s=()=>{try{const h=JSON.parse(localStorage.getItem(i.key)||"null");if((h==null?void 0:h.v)===2&&Array.isArray(h.at))return h;if((h==null?void 0:h.v)===1)return{v:2,at:Array(Math.max(0,h.asks|0)).fill(h.lastAt||Date.now())}}catch(h){}return e?{v:2,at:[],firstAt:Date.now()}:{v:2,at:[]}},r=h=>{try{localStorage.setItem(i.key,JSON.stringify(h))}catch(u){}},a=(h=Date.now())=>!!i.request&&!n&&pf(s(),h,e);async function o(h){if(!i.request)return;const u=Date.now(),d=s(),f=[...pu(d,u),u];r(d.firstAt?{v:2,at:f,firstAt:d.firstAt}:{v:2,at:f});let g=!1;try{await i.request(),g=!0}catch(_){g=!1}i.track("review_native",{trigger:h,n:f.length,result:g?"ok":"fail",...t?{region:t}:{}})}return{willAsk:a,ask:o,init(){try{localStorage.getItem(i.key)||r(s())}catch(h){}},later(h,u,d){a()&&setTimeout(()=>{u()||document.hidden||!a()||o(d)},h)}}}const gf=["play","onestore","galaxy"];function _f(){const i=globalThis.__DGL_STORE__;return gf.includes(i)?i:"play"}const vf=()=>_f()!=="play",wr=(()=>{try{return li.isNativePlatform()}catch(i){return!1}})(),mu=wr&&li.getPlatform()==="ios",xf={ios:{rewarded:"ca-app-pub-6403397417096706/1517960057",interstitial:"ca-app-pub-6403397417096706/9013306693"},android:{rewarded:"ca-app-pub-6403397417096706/5648776758",interstitial:"ca-app-pub-6403397417096706/9357930781"}},yf=!1,Mf=of({plugin:wr?ki("AdMob"):null,ios:mu,units:xf,useTest:yf}),Sf=()=>Mf.connect(i=>Gd({ready:i.ready,show:i.show,interstitial:i.interstitial}));function bf(i){if(!wr||mu)return;const t=ki("App");t.addListener("backButton",()=>{i()||t.minimizeApp()})}const yc=wr&&!vf()?ki("InAppReview"):null,gu=mf({key:"tofudodge.review.v1",request:yc&&(()=>yc.requestReview()),track:Jt,firstMs:24*3600*1e3}),Ef=()=>gu.init();function wf(i,t=()=>!1){gu.later(1500,t,i)}const zl=["lid","magnet","tea"],No={lid:40,magnet:25,tea:35},Tf=.85,wa=[{beans:40},{gear:"lid",n:1},{beans:60},{gear:"magnet",n:2},{beans:80},{gear:"tea",n:2},{beans:200}],Af=(i,t)=>i.day!==t,Ni={n:40,perDay:5},Hl=["mustache","butcher","patissier","robot"],Cf={mustache:[[0,1,0],[0,1,1],[1,3,1],[1,0,2],[0,1,2],[0,1,2,3],[1,2,1,4],[2,3,1,4],[1,2,3,4],[0,1,2,3,4,5]],butcher:[[1,6,1],[6,1,6],[1,2,6],[6,2,6],[1,6,2,6],[2,6,3,6],[6,2,6,4],[2,6,4,6],[1,6,2,6,4],[1,2,6,4,6,5]],patissier:[[1,7,1],[7,3,1],[3,7,1],[7,1,7],[3,7,2,7],[7,3,7,3],[1,7,4,7],[7,3,4,7],[3,7,2,7,4],[1,7,3,4,7,5]],robot:[[1,8,1],[8,1,8],[8,6,8,1],[8,2,8],[1,8,4],[8,4,8,6],[8,7,8,4],[7,8,4,5],[8,6,7,8,4],[6,7,8,4,8,5]]},Rf={mustache:[.9,.94,.98,.92,.94,1,.94,.91,.94,.96],butcher:[.94,.98,.92,1.04,1.06,1.06,1,1,1,1],patissier:[.98,1.04,1.06,1.1,1.12,1.12,1,1,.97,.94],robot:[1,1.1,1.06,1.12,1.02,.96,.94,.99,.97,.96]},Pf=[70,60,45,65,65,45,25,25,20,15,60,65,65,65,50,45,20,20,15,15,50,40,40,45,30,25,15,15,15,15,40,25,25,30,15,20,15,20,15,15],Lf=[80,75,65,80,80,65,40,40,35,30,75,85,80,85,75,70,35,35,30,30,70,65,60,70,45,40,25,25,25,25,70,65,45,60,25,30,35,30,25,25],Ts=Hl.flatMap((i,t)=>Cf[i].map((e,n)=>({n:t*10+n+1,chef:i,at:n+1,course:e,pace:Rf[i][n],boss:n===9,two:Pf[t*10+n],three:Lf[t*10+n]}))),us=i=>Ts[Math.max(0,Math.min(Ts.length,i)-1)],Df=(i,t,e)=>t?e*100>=i.three?3:e*100>=i.two?2:1:0,If=(i,t,e=!1)=>i.beans+Math.floor(i.cm/25)+(i.won?e?40:10:0)+t*10,Ia=["tofu","cheese","salmon","melon","choco","egg","pudding","gold"],pa={tofu:{tex:"art/tex_tofu.webp",color:16777215,rough:.4,coat:.45,glow:4866868,crumb:15985366},cheese:{tex:"art/tex_cheese.webp",color:16777215,rough:.5,coat:.25,glow:2826760,crumb:16178282},salmon:{tex:"art/tex_salmon.webp",color:16777215,rough:.3,coat:.7,glow:2755844,crumb:16747084},melon:{tex:"art/tex_melon.webp",color:16777215,rough:.28,coat:.7,glow:2491398,crumb:15745098},choco:{tex:"art/tex_choco.webp",color:14727584,rough:.32,coat:.6,glow:1312772,crumb:5909528},egg:{tex:"art/tex_egg.webp",color:16777215,rough:.45,coat:.4,glow:2826760,crumb:16174930},pudding:{tex:"art/tex_pudding.webp",color:16777215,rough:.22,coat:.9,glow:3352332,crumb:16245664},gold:{tex:"art/tex_gold.webp",color:16777215,rough:.24,coat:1,glow:3811332,crumb:16765514}},_u="tofudodge.save.v1",Mc={best:0,bestHot:0,bestCm:0,runs:0,wins:0,zoneMax:0,food:"tofu",opened:[],ads:{},daily:{day:"",best:0,tries:0},sfx:!0,music:!0,buzz:!0,seenHint:!1,stars:{},beans:0,gear:{lid:1,magnet:1,tea:1},on:[],bought:[],gift:{day:"",n:0},free:{day:"",n:0},met:["mustache"],dishes:[],far:0,dailies:{}},B=(()=>{try{return{...structuredClone(Mc),...JSON.parse(localStorage.getItem(_u)||"{}")}}catch(i){return structuredClone(Mc)}})();function we(){try{localStorage.setItem(_u,JSON.stringify(B))}catch(i){}}Ia.includes(B.food)||(B.food="tofu");const Mi=()=>{const i=Ts.find(t=>!B.stars[t.n]);return i?i.n:Ts.length},ma=()=>Object.values(B.stars).reduce((i,t)=>i+t,0),vu={tofu:()=>[1,1],cheese:()=>[Math.min(150,Math.floor(B.bestCm)),150],salmon:()=>[Math.min(1,B.wins),1],melon:()=>[Math.min(20,Math.floor(B.best*100)),20],choco:()=>[Math.min(40,Math.floor(B.best*100)),40],egg:()=>[Math.min(30,ma()),30],pudding:()=>[Math.min(60,ma()),60],gold:()=>[Math.min(100,ma()),100]},ir={tofu:0,cheese:120,salmon:200,melon:300,choco:450,egg:600,pudding:900,gold:2e3},Fo=2,ga=i=>i!=="egg"&&i!=="pudding"&&i!=="gold",cr=i=>{var t;return i==="tofu"||B.opened.includes(i)||B.bought.includes(i)||oi(Bl)||i==="gold"&&oi(Er)||ga(i)&&((t=B.ads[i])!=null?t:0)>=Fo||(([e,n])=>e>=n)(vu[i]())};function za(){const i=Ia.filter(t=>t!=="tofu"&&cr(t)&&!B.opened.includes(t));return B.opened.push(...i),i.length&&we(),i}function Uf(i){return cr(i)||!xu(ir[i])?!1:(B.bought.push(i),we(),!0)}const Sc=Ia.flatMap(i=>["","d","f"].map(t=>({id:i+(t&&`_${t}`),food:i,end:t}))),Ha=40;function Nf(i,t){const e=i+(t&&`_${t}`);return B.dishes.includes(e)?!1:(B.dishes.push(e),we(),!0)}const Ff=()=>oi(Bl)?2:1;function hr(i){B.beans+=Math.max(0,Math.floor(i)),we()}function xu(i){return B.beans<i?!1:(B.beans-=i,we(),!0)}function Of(i){if(B.on.includes(i))return B.on=B.on.filter(t=>t!==i),we(),!0;if(!B.gear[i]){if(!xu(No[i]))return!1;B.gear[i]++}return B.on.push(i),we(),!0}function Bf(){const i=B.on.filter(t=>B.gear[t]>0);for(const t of i)B.gear[t]--;return B.on=B.on.filter(t=>B.gear[t]>0&&!i.includes(t)),we(),i}const xn=(i=new Date)=>`${i.getFullYear()}-${String(i.getMonth()+1).padStart(2,"0")}-${String(i.getDate()).padStart(2,"0")}`,Oo=()=>Af(B.gift,xn());function kf(){var t;if(!Oo())return null;const i=wa[B.gift.n%wa.length];return B.gift={day:xn(),n:B.gift.n+1},i.gear&&(B.gear[i.gear]+=(t=i.n)!=null?t:1),i.beans&&(B.beans+=i.beans),we(),i}const yu=()=>B.free.day===xn()?Math.max(0,Ni.perDay-B.free.n):Ni.perDay;function zf(){B.free.day!==xn()&&(B.free={day:xn(),n:0}),B.free.n++,hr(Ni.n)}const Hf=i=>[...i].reduce((t,e)=>t*31+e.charCodeAt(0)>>>0,7)%1000003;function bc(){const i=xn();return B.daily.day!==i&&(B.daily={day:i,best:0,tries:0}),B.daily}const Va=wr?ki("Haptics"):null;function tn(i){B.buzz&&(Va==null||Va.impact({style:i.toUpperCase()}).catch(()=>{}))}const Vf={duel:"Be the chef",d_hint:"Swipe to slice",d_few:"You need at least {n} cuts",d_kills:"Tofu sliced",d_turn:"Now survive your own knives, then send them",d_try:"Dodge my knives",d_redo:"Slice again",d_send:"Send to a friend",d_ready:"You made it. Send it.",d_more:"Leave more tofu",d_in:"{n} cuts are waiting",d_mine:"The chef kept {n}%",d_back1:"Your friend kept {n}% and wants revenge",d_back0:"Your friend became soup and wants revenge",d_dodge:"Dodge",d_back:"Slice them back",d_pass:"Pass it on",d_app:"More chefs in the app",d_beat:"You beat the chef's {n}%",d_lost:"The chef kept {n}%",d_stat:"{b} of {a} became soup",d_wait:"No one has tried yet",d_new:"New knives",d_copied:"Link copied",d_dark:"Invisible cut",d_nth:"{n} cuts",d_text:"I laid {c} cuts and kept {n}% of my tofu. Your turn.",d_textp:"{c} cuts. Can you keep your tofu whole?",d_textr:"My turn to hold the knife. {c} cuts, all for you.",z6:"Cleaver slam",z7:"Fake-out",z8:"Find your slot",night:"Endless board",nightSub:"New chef every 30 seconds. Your body carries over.",book:"Cookbook",nth:"Chef {n}",pick:"Pick a seasoning",far:"{n} m",almost:"{n} cm short of your best!",newDish:"New dish: {name}",opened2:"Endless board is open",milkUp:"Body back!",need:"Next star at {n}%",week:"This week",goBest:"Best {n}",s_milk:"Soy milk",s_lid:"Pot lid",s_sauce:"Soy sauce",s_slim:"Rolling pin",s_tea:"Hot tea",s_double:"Double beans",e_milk:"Get 20% of your body back",e_lid:"Blocks one cut",e_sauce:"Close-call streaks heal you",e_slim:"Slimmer and taller",e_tea:"Chefs slow down",e_double:"Beans count twice",h_d:"End it diced",h_f:"End it past 250 cm",h_:"End it sliced",n_tofu:"Miso soup",n_tofu_d:"Mapo tofu",n_tofu_f:"Agedashi tofu",n_cheese:"Pizza",n_cheese_d:"Cheese fondue",n_cheese_f:"Basque cheesecake",n_salmon:"Sushi",n_salmon_d:"Poke bowl",n_salmon_f:"Salmon steak",n_melon:"Fruit punch",n_melon_d:"Watermelon salad",n_melon_f:"Watermelon sorbet",n_choco:"Lava cake",n_choco_d:"Chunk cookies",n_choco_f:"Chocolate fountain",n_egg:"Omurice",n_egg_d:"Egg sandwich",n_egg_f:"Chawanmushi",n_pudding:"Pudding a la mode",n_pudding_d:"Pudding parfait",n_pudding_f:"Creme brulee",n_gold:"Gold leaf soup",n_gold_d:"Gold leaf sushi",n_gold_f:"Golden sundae",became:"You are now {name}.",q1_mustache:"Good texture. Shame about the footwork.",q2_mustache:"Thirty years of knives. You had thirty seconds.",q3_mustache:"Hm. That one was close.",q1_butcher:"I use this one for bones, sweetie.",q2_butcher:"Order up!",q3_butcher:"You wiggle more than a live fish.",q1_patissier:"You looked left. Everyone looks left.",q2_patissier:"Dessert is served.",q3_patissier:"Almost elegant.",q1_robot:"INGREDIENT PROCESSED.",q2_robot:"DODGE RATE: INSUFFICIENT.",q3_robot:"ERROR. TOFU ALMOST ESCAPED.",stage:"Stage {n}",next:"Next stage",main60:"60-second run",map:"Chef tour",shop:"Shop",gift:"Daily box",giftGet:"Open today's box",giftDone:"Next box tomorrow",dayN:"Day {n}",c_mustache:"Mr. Moustache",c_butcher:"Rosa the Butcher",c_patissier:"Monsieur Eclair",c_robot:"CHOP-3000",q_mustache:"Plays it by the book",q_butcher:"Slams half the board",q_patissier:"Aims left, cuts right",q_robot:"Leaves one slot to stand in",meet:"New chef: {name}",lid:"Pot lid",magnet:"Bean magnet",tea:"Hot tea",d_lid:"Blocks one cut",d_magnet:"Pulls beans in",d_tea:"Slows the chef down",gear:"Take with you",blocked:"Blocked!",combo:"Close x{n}",short_b:"{n} beans short",double:"Double beans",earned:"+{n}",free:"Free",first2:"First x2",noAdsBody:"No pop-up ads, instant rewards",allBody:"Every ingredient, double beans for good",restore:"Restore purchases",restored:"Purchases restored",restoreNone:"Nothing to restore",buyFail:"The purchase did not go through",thanks:"Thank you!",pending:"Waiting for approval",p_starter:"Starter bento",p_premium:"No ads",p_fulltable:"The full table",f_egg:"Omelette",f_pudding:"Pudding",f_gold:"Gold tofu",g_stars:"{n} stars",end_egg:"You are now omurice.",end_pudding:"You are now dessert.",end_gold:"You are now a very expensive soup.",push1_t:"Day {d} box is ready",push1_b:"{name} is waiting at stage {n}.",push3_t:"Stage {n} is still uncut",push3_b:"You have {s} stars. {name} is sharpening the knives.",title:"Tofu Dodge",start:"Start",again:"Again",home:"Title",share:"Share",resume:"Keep going",quit:"Give up",lead:"Three metres to the chef. How much of you will make it?",hint:"Slide left and right",loading:"Prepping",daily:"Today's knives",dailySub:"Same cuts for everyone today",foods:"Ingredients",practice:"Practice",settings:"Settings",hot:"Extra spicy",mild:"Normal",left:"{n} cm to go",best:"Best {n}",none:"No record yet",z0:"Prep work",z1:"Picking up speed",z2:"Two knives",z3:"Invisible cuts",z4:"All mixed up",z5:"The chef means it",read:"He read your moves",near:"Close!",won:"You made it",wonPerfect:"Arrived without a scratch",end_tofu:"You are now miso soup.",end_cheese:"You are now pizza.",end_salmon:"You are now sushi.",end_melon:"You are now fruit punch.",end_choco:"You are now lava cake.",short:"{n} cm short of the chef",newBest:"New best",revive:"Go on with half a body",opened:"{name} is ready to play",f_tofu:"Tofu",f_cheese:"Cheese",f_salmon:"Salmon",f_melon:"Watermelon",f_choco:"Chocolate",g_cheese:"Get past 150 cm",g_salmon:"Reach the chef once",g_melon:"Arrive with 20% left",g_choco:"Arrive with 40% left",use:"Use",using:"In play",noAd:"No ad right now. Try again soon.",practiceSub:"Start from a zone you have reached",cmFrom:"From {n} cm",sfx:"Sound effects",music:"Music",buzz:"Vibration",close:"Close",feedback:"Send feedback",shareText:"I reached the chef with {n}% of my tofu left. Your turn.",shareLose:"I became {dish} {n} cm short of the chef. Your turn.",shareFar:"My tofu made it {n} m past the chefs, then became {dish}. Beat that.",noGl:"This phone cannot open the 3D kitchen."},Gf={duel:"料理人になる",d_hint:"画面をなぞって切る",d_few:"包丁は{n}本以上入れてください",d_kills:"切った豆腐",d_turn:"自分の包丁をよけたら送れます",d_try:"自分の包丁をよける",d_redo:"切り直す",d_send:"友だちに送る",d_ready:"生き残った。送ろう。",d_more:"もっと残す",d_in:"包丁{n}本が待っています",d_mine:"送った人は{n}%残した",d_back1:"{n}%残した友だちが仕返しに来た",d_back0:"みそ汁になった友だちが仕返しに来た",d_dodge:"よける",d_back:"仕返しする",d_pass:"この包丁を回す",d_app:"アプリで料理人めぐり",d_beat:"送った人の{n}%に勝った",d_lost:"送った人は{n}%",d_stat:"{a}人中{b}人が料理になった",d_wait:"まだ誰も挑んでいません",d_new:"新しく切る",d_copied:"リンクをコピーしました",d_dark:"見えない包丁",d_nth:"包丁{n}本",d_text:"包丁を{c}本入れて、自分は豆腐を{n}%残した。次はあなたの番。",d_textp:"包丁{c}本。豆腐を何%残せる？",d_textr:"仕返しの包丁{c}本。よけてみて。",z6:"大なた一撃",z7:"だまし斬り",z8:"すきまに入れ",night:"終わらないまな板",nightSub:"30秒ごとに次の料理人。体はそのまま続く。",book:"料理図鑑",nth:"{n}人目",pick:"調味料をひとつ",far:"{n}m",almost:"自己ベストまであと{n}cm！",newDish:"新しい料理「{name}」",opened2:"「終わらないまな板」解放",milkUp:"体が戻った！",need:"次の星は{n}%",week:"今週",goBest:"ベスト {n}",s_milk:"豆乳",s_lid:"なべのふた",s_sauce:"しょうゆ",s_slim:"めん棒",s_tea:"熱いお茶",s_double:"豆2倍",e_milk:"体が20%戻る",e_lid:"1回だけ防ぐ",e_sauce:"ギリギリ連続で体が戻る",e_slim:"細く背が高くなる",e_tea:"料理人が遅くなる",e_double:"豆が2倍になる",h_d:"さいの目で終わる",h_f:"250cmを超えて終わる",h_:"斬られて終わる",n_tofu:"お味噌汁",n_tofu_d:"麻婆豆腐",n_tofu_f:"揚げ出し豆腐",n_cheese:"ピザ",n_cheese_d:"チーズフォンデュ",n_cheese_f:"バスクチーズケーキ",n_salmon:"お寿司",n_salmon_d:"ポキ丼",n_salmon_f:"サーモンステーキ",n_melon:"フルーツポンチ",n_melon_d:"スイカサラダ",n_melon_f:"スイカシャーベット",n_choco:"フォンダンショコラ",n_choco_d:"チャンククッキー",n_choco_f:"チョコファウンテン",n_egg:"オムライス",n_egg_d:"厚焼き玉子サンド",n_egg_f:"茶碗蒸し",n_pudding:"プリンアラモード",n_pudding_d:"プリンパフェ",n_pudding_f:"クレームブリュレ",n_gold:"金箔のお吸い物",n_gold_d:"金箔寿司",n_gold_f:"金のサンデー",became:"{name}になりました。",q1_mustache:"舌ざわりは良い。足さばきが惜しい。",q2_mustache:"こっちは包丁三十年だ。",q3_mustache:"ふむ。今のは危なかった。",q1_butcher:"これ、骨を割るやつなんだけどね。",q2_butcher:"はい、一丁あがり！",q3_butcher:"活きのいい魚より動くじゃないか。",q1_patissier:"左を見ましたね。みんな左を見ます。",q2_patissier:"デザートの時間です。",q3_patissier:"おしい。実に優雅でした。",q1_robot:"食材、処理完了。",q2_robot:"回避率、不足。",q3_robot:"エラー。豆腐ガ逃ゲルトコロデシタ。",stage:"ステージ{n}",next:"次のステージへ",main60:"60秒勝負",map:"料理人めぐり",shop:"お店",gift:"毎日の包み",giftGet:"今日の包みを開ける",giftDone:"次の包みは明日",dayN:"{n}日目",c_mustache:"ヒゲの親方",c_butcher:"肉屋のローザ",c_patissier:"ムッシュ・エクレア",c_robot:"CHOP-3000",q_mustache:"基本に忠実",q_butcher:"まな板の半分を叩き割る",q_patissier:"狙いを途中でずらす",q_robot:"刃のすきまは一つだけ",meet:"新しい料理人「{name}」",lid:"なべのふた",magnet:"豆じしゃく",tea:"熱いお茶",d_lid:"1回だけ防ぐ",d_magnet:"豆を引き寄せる",d_tea:"刃がゆっくりに",gear:"持っていく",blocked:"防いだ！",combo:"ギリギリ×{n}",short_b:"豆があと{n}個",double:"豆を2倍もらう",earned:"+{n}",free:"無料",first2:"初回2倍",noAdsBody:"全画面広告なし・報酬もすぐ",allBody:"全食材＋豆がずっと2倍",restore:"購入を復元",restored:"購入を復元しました",restoreNone:"復元できる購入はありません",buyFail:"購入できませんでした",thanks:"ありがとうございます！",pending:"承認待ちです",p_starter:"はじめて弁当",p_premium:"広告なし",p_fulltable:"ぜんぶのせ",f_egg:"玉子焼き",f_pudding:"プリン",f_gold:"金の豆腐",g_stars:"星を{n}個集める",end_egg:"ふわとろオムライスになりました。",end_pudding:"プリンアラモードになりました。",end_gold:"とても高いお吸い物になりました。",push1_t:"{d}日目の包みが届きました",push1_b:"{name}がステージ{n}で待っています。",push3_t:"ステージ{n}はまだ無傷",push3_b:"星は{s}個。{name}が包丁を研いでいます。",title:"豆腐よけ",start:"はじめる",again:"もう一回",home:"タイトルへ",share:"シェア",resume:"つづける",quit:"あきらめる",lead:"料理人まで3メートル。何％残してたどり着ける？",hint:"左右になぞって動く",loading:"仕込み中",daily:"今日の包丁",dailySub:"今日はみんな同じ太刀筋",foods:"食材",practice:"練習",settings:"設定",hot:"激辛",mild:"ふつう",left:"あと{n}cm",best:"ベスト {n}",none:"記録なし",z0:"下ごしらえ",z1:"速くなってきた",z2:"二丁包丁",z3:"見えない刃",z4:"全部まぜ",z5:"料理人、本気",read:"動きを読まれた",near:"ギリギリ！",won:"たどり着いた",wonPerfect:"無傷でたどり着いた",end_tofu:"おいしいお味噌汁になりました。",end_cheese:"熱々のピザになりました。",end_salmon:"お寿司になりました。",end_melon:"フルーツポンチになりました。",end_choco:"フォンダンショコラになりました。",short:"料理人まであと{n}cm",newBest:"自己ベスト更新",revive:"半分の体でつづける",opened:"「{name}」が使えます",f_tofu:"豆腐",f_cheese:"チーズ",f_salmon:"サーモン",f_melon:"スイカ",f_choco:"チョコ",g_cheese:"150cmを超える",g_salmon:"一度たどり着く",g_melon:"20%残して着く",g_choco:"40%残して着く",use:"使う",using:"使用中",noAd:"今は広告がありません。少し待ってください。",practiceSub:"行ったことのある区間から始める",cmFrom:"{n}cmから",sfx:"効果音",music:"音楽",buzz:"振動",close:"閉じる",feedback:"ご意見を送る",shareText:"豆腐を{n}%残して料理人にたどり着いた。次はあなたの番。",shareLose:"料理人まであと{n}cmで{dish}になりました。次はあなたの番。",shareFar:"豆腐、{n}m進んで{dish}になりました。超えられる？",noGl:"この端末では3Dの厨房を開けません。"},Wf={duel:"셰프 되기",d_hint:"화면을 그어서 썰기",d_few:"칼이 {n}개는 있어야 해요",d_kills:"썬 두부",d_turn:"내 칼을 내가 피해야 보낼 수 있다",d_try:"내 칼 피하기",d_redo:"다시 썰기",d_send:"친구한테 보내기",d_ready:"살아남았다. 이제 보내자.",d_more:"더 남기기",d_in:"칼 {n}개가 기다린다",d_mine:"보낸 사람은 {n}% 남겼다",d_back1:"{n}% 남긴 친구가 복수하러 왔다",d_back0:"국이 된 친구가 복수하러 왔다",d_dodge:"피하기",d_back:"복수하기",d_pass:"이 칼 넘기기",d_app:"앱에서 셰프 원정하기",d_beat:"보낸 사람의 {n}%를 이겼다",d_lost:"보낸 사람은 {n}%",d_stat:"{a}명 중 {b}명이 요리가 됐다",d_wait:"아직 아무도 안 덤볐다",d_new:"새로 썰기",d_copied:"링크를 복사했어요",d_dark:"안 보이는 칼",d_nth:"칼 {n}개",d_text:"내가 칼 {c}개 깔고 두부 {n}% 남겼다. 네 차례.",d_textp:"칼 {c}개. 두부 몇 % 남길 수 있어?",d_textr:"복수의 칼 {c}개. 피해 봐.",z6:"내려찍기",z7:"속임수 칼",z8:"칸 사이로",night:"끝없는 도마",nightSub:"30초마다 새 셰프. 남은 몸은 그대로 이어진다.",book:"요리 도감",nth:"{n}번째 셰프",pick:"양념 하나 고르기",far:"{n}m",almost:"최고 기록까지 {n}cm!",newDish:"새 요리 {name}",opened2:"끝없는 도마 열림",milkUp:"몸이 돌아왔다!",need:"다음 별은 {n}%",week:"이번 주",goBest:"최고 {n}",s_milk:"두유",s_lid:"냄비 뚜껑",s_sauce:"간장",s_slim:"밀대",s_tea:"뜨거운 차",s_double:"콩 두 배",e_milk:"몸 20% 되찾기",e_lid:"칼 한 번 막기",e_sauce:"아슬아슬하게 이어가면 몸이 차오른다",e_slim:"날씬하고 길쭉해진다",e_tea:"셰프가 느려진다",e_double:"콩을 두 배로 줍는다",h_d:"깍둑썰기로 끝나기",h_f:"250cm 넘기고 끝나기",h_:"칼에 베여 끝나기",n_tofu:"된장국",n_tofu_d:"마파두부",n_tofu_f:"아게다시 두부",n_cheese:"피자",n_cheese_d:"치즈 퐁뒤",n_cheese_f:"바스크 치즈케이크",n_salmon:"연어초밥",n_salmon_d:"포케",n_salmon_f:"연어 스테이크",n_melon:"수박화채",n_melon_d:"수박 샐러드",n_melon_f:"수박 셔벗",n_choco:"초코 용암 케이크",n_choco_d:"초코칩 쿠키",n_choco_f:"초콜릿 분수",n_egg:"오므라이스",n_egg_d:"달걀 샌드위치",n_egg_f:"달걀찜",n_pudding:"푸딩 아라모드",n_pudding_d:"푸딩 파르페",n_pudding_f:"크렘 브륄레",n_gold:"금박 맑은국",n_gold_d:"금박 초밥",n_gold_f:"황금 선디",became:"오늘의 요리: {name}",q1_mustache:"결은 좋은데 발이 느리군.",q2_mustache:"칼만 삼십 년 잡았다.",q3_mustache:"흠. 방금은 위험했다.",q1_butcher:"이거 뼈 자르는 칼인데.",q2_butcher:"자, 한 근 나왔습니다!",q3_butcher:"활어보다 더 펄떡대네.",q1_patissier:"왼쪽을 보셨죠. 다들 왼쪽을 봐요.",q2_patissier:"디저트 나왔습니다.",q3_patissier:"아깝네요. 꽤 우아했어요.",q1_robot:"재료 처리 완료.",q2_robot:"회피율 부족.",q3_robot:"오류. 두부가 달아날 뻔함.",stage:"{n}단계",next:"다음 단계",main60:"60초 본편",map:"셰프 원정",shop:"상점",gift:"매일 도시락",giftGet:"오늘 도시락 열기",giftDone:"다음 도시락은 내일",dayN:"{n}일째",c_mustache:"콧수염 셰프",c_butcher:"정육점 로사",c_patissier:"무슈 에클레르",c_robot:"CHOP-3000",q_mustache:"기본에 충실한 칼",q_butcher:"도마 반쪽을 내려찍는다",q_patissier:"겨눈 곳과 다른 데를 벤다",q_robot:"칼 사이 한 칸만 남긴다",meet:"새 셰프 {name}",lid:"냄비 뚜껑",magnet:"콩 자석",tea:"뜨거운 차",d_lid:"칼 한 번 막기",d_magnet:"콩을 끌어온다",d_tea:"셰프가 느긋해진다",gear:"챙겨 가기",blocked:"막았다!",combo:"아슬아슬 x{n}",short_b:"콩이 {n}개 모자라요",double:"콩 두 배로 받기",earned:"+{n}",free:"무료",first2:"첫 구매 2배",noAdsBody:"전면 광고 없음 · 보상은 바로",allBody:"모든 재료 · 콩 영구 2배",restore:"구매 복원",restored:"구매를 복원했어요",restoreNone:"복원할 구매가 없어요",buyFail:"결제가 완료되지 않았어요",thanks:"고맙습니다!",pending:"승인을 기다리고 있어요",p_starter:"첫 도시락",p_premium:"광고 제거",p_fulltable:"한 상 가득",f_egg:"달걀말이",f_pudding:"푸딩",f_gold:"금두부",g_stars:"별 {n}개 모으기",end_egg:"오므라이스가 되었습니다.",end_pudding:"푸딩 디저트가 되었습니다.",end_gold:"아주 비싼 국이 되었습니다.",push1_t:"{d}일째 도시락이 왔어요",push1_b:"{name}의 {n}단계가 기다려요.",push3_t:"{n}단계, 아직 안 잘렸어요",push3_b:"별 {s}개 모음. 다음 상대는 {name}.",title:"두부 피하기",start:"시작",again:"한 번 더",home:"처음으로",share:"공유",resume:"이어서 하기",quit:"그만하기",lead:"셰프까지 3미터. 몇 % 남아서 도착할까?",hint:"좌우로 밀어서 피하기",loading:"재료 손질 중",daily:"오늘의 칼질",dailySub:"오늘은 모두 같은 칼질",foods:"재료",practice:"연습",settings:"설정",hot:"매운맛",mild:"보통맛",left:"{n}cm 남음",best:"최고 {n}",none:"아직 기록 없음",z0:"재료 손질",z1:"손이 빨라진다",z2:"쌍칼",z3:"안 보이는 칼",z4:"다 섞어서",z5:"셰프가 진심이다",read:"움직임을 읽혔다",near:"아슬아슬!",won:"도착!",wonPerfect:"상처 하나 없이 도착",end_tofu:"맛있는 된장국이 되었습니다.",end_cheese:"따끈한 피자가 되었습니다.",end_salmon:"연어초밥이 되었습니다.",end_melon:"수박화채가 되었습니다.",end_choco:"초코케이크가 되었습니다.",short:"셰프까지 {n}cm 남기고",newBest:"최고 기록",revive:"반쪽 몸으로 이어 하기",opened:"새 재료 {name} 열림",f_tofu:"두부",f_cheese:"치즈",f_salmon:"연어",f_melon:"수박",f_choco:"초콜릿",g_cheese:"150cm 넘기",g_salmon:"한 번 도착하기",g_melon:"20% 남기고 도착",g_choco:"40% 남기고 도착",use:"쓰기",using:"쓰는 중",noAd:"지금은 광고가 없어요. 잠시 뒤에 눌러 주세요.",practiceSub:"가 본 구간부터 시작해요",cmFrom:"{n}cm부터",sfx:"효과음",music:"음악",buzz:"진동",close:"닫기",feedback:"의견 보내기",shareText:"두부 {n}% 남기고 셰프한테 도착했다. 너도 해 봐.",shareLose:"셰프까지 {n}cm 남기고 {dish} 됨. 너도 해 봐.",shareFar:"두부로 {n}m 가고 {dish} 됨. 넘어 봐.",noGl:"이 폰에서는 3D 주방을 열 수 없어요."},Ec={en:Vf,ja:Gf,ko:Wf},wc=["en","ja","ko"];function $f(i,t){if(t&&wc.includes(t))return t;for(const e of i){const n=String(e).toLowerCase().split(/[-_]/)[0];if(wc.includes(n))return n}return"en"}const gr=(()=>{var i;try{const t=new URLSearchParams(location.search).get("lang");return $f((i=navigator.languages)!=null&&i.length?navigator.languages:[navigator.language],t)}catch(t){return"en"}})();function $(i,t){var n,s;const e=(s=(n=Ec[gr][i])!=null?n:Ec.en[i])!=null?s:String(i);return t?e.replace(/\{(\w+)\}/g,(r,a)=>{var o;return String((o=t[a])!=null?o:"")}):e}const Mu=1,Su=1.3,Tn=Mu*Su,ti=(i=Mu,t=Su)=>[[-i/2,0],[i/2,0],[i/2,t],[-i/2,t]];function xe(i){let t=0;for(let e=0;e<i.length;e++){const n=i[e],s=i[(e+1)%i.length];t+=n[0]*s[1]-s[0]*n[1]}return Math.abs(t)/2}const Ie=i=>Math.min(...i.map(t=>t[0])),Ue=i=>Math.max(...i.map(t=>t[0])),Tc=i=>Math.min(...i.map(t=>t[1])),Ac=(i,t,e=0)=>i.map(n=>[n[0]+t,n[1]+e]);function an(i,t,e,n){const s=[];for(let r=0;r<i.length;r++){const a=i[r],o=i[(r+1)%i.length],l=a[0]*t+a[1]*e-n,c=o[0]*t+o[1]*e-n;if(l>=0&&s.push(a),l*c<0){const h=l/(l-c);s.push([a[0]+(o[0]-a[0])*h,a[1]+(o[1]-a[1])*h])}}return s.filter((r,a)=>{const o=s[(a+1)%s.length];return Math.hypot(r[0]-o[0],r[1]-o[1])>1e-4})}function Xf(i,t){const e=an(i,t.nx,t.ny,t.d),n=an(i,-t.nx,-t.ny,-t.d);if(e.length<3||n.length<3)return null;const s=xe(e),r=xe(n);return Math.min(s,r)<.0013?null:s>=r?{keep:e,drop:n}:{keep:n,drop:e}}const sr=i=>{const t=(i-90)*Math.PI/180;return[Math.cos(t),Math.sin(t)]};function Ta(i,t){let e=1/0,n=-1/0;for(const s of i){const r=s[0]*t.nx+s[1]*t.ny;r<e&&(e=r),r>n&&(n=r)}return[(t.d-n)/t.nx,(t.d-e)/t.nx]}function qf(i,t,e,n,s){const r=t*n,a=e*n,o=xe(i)*s;let l=1/0,c=-1/0;for(const h of i){const u=h[0]*r+h[1]*a;l=Math.min(l,u),c=Math.max(c,u)}for(let h=0;h<16;h++){const u=(l+c)/2,d=an(i,r,a,u);d.length>2&&xe(d)>o?l=u:c=u}return n*(l+c)/2}const Aa=(i,t,e)=>{const n=i.map(([r,a])=>[Math.max(e[0],r-t),Math.min(e[1],a+t)]).filter(r=>r[0]<=r[1]).sort((r,a)=>r[0]-a[0]),s=[];for(const r of n){const a=s[s.length-1];a&&r[0]<=a[1]?a[1]=Math.max(a[1],r[1]):s.push([r[0],r[1]])}return s},Di=(i,[t,e])=>i.flatMap(([n,s])=>e<=n||t>=s?[[n,s]]:[[n,Math.min(s,t)],[Math.max(n,e),s]].filter(r=>r[1]-r[0]>1e-6));function ur(i,t){let e=null;for(const[n,s]of i){const r=Math.max(n,Math.min(s,t));(e===null||Math.abs(r-t)<Math.abs(e-t))&&(e=r)}return e}function Yf(i){const t=[...i].sort((n,s)=>n[0]-s[0]||n[1]-s[1]),e=n=>{const s=[];for(const r of n){for(;s.length>1;){const a=s[s.length-2],o=s[s.length-1];if((o[0]-a[0])*(r[1]-a[1])-(o[1]-a[1])*(r[0]-a[0])>1e-9)break;s.pop()}s.push(r)}return s.pop(),s};return[...e(t),...e([...t].reverse())]}const Vl=60,Ii=600,Jf=6,bu=Ii*Jf,Zf=300/bu,Gl=4.5,Re=2,_a=[{first:150,beat:84,tell:74,react:27,use:.5,room:.12,far:.8,count:[1],gate:0,shave:[.06,.12]},{first:62,beat:48,tell:48,react:22,use:.6,room:.1,far:1,count:[1,1,1,2],gate:1,shave:[.08,.14]},{first:84,beat:42,tell:42,react:20,use:.7,room:.08,far:1.2,count:[1,2,2],gate:.8,shave:[.12,.2]},{first:92,beat:56,tell:44,react:19,use:.72,room:.14,far:1,count:[1],gate:0,shave:[.12,.24]},{first:58,beat:31,tell:31,react:16,use:.8,room:.07,far:1.2,count:[1,1,2],gate:.6,shave:[.15,.26]},{first:70,beat:0,tell:42,react:15,use:.84,room:.08,far:1.2,count:[1],gate:0,shave:[.1,.24]},{first:96,beat:88,tell:84,react:22,use:.8,room:.1,far:1.6,count:[1],gate:0,shave:[.2,.3]},{first:84,beat:70,tell:70,react:40,use:.85,room:.08,far:1.1,count:[1,1,2],gate:.5,shave:[.14,.24]},{first:74,beat:53,tell:53,react:20,use:.8,room:.06,far:1,count:[1],gate:0,shave:[.1,.2]}],Ci=6,Eu=7,wu=8,Bo=.42,Kf=[[448,69],[520,63],[590,61]],Cc="vvvvhvvvhvvhvvvh",jf=[{at:70,gaps:[14,14,12,12,16],kind:"/////x"},{at:168,gaps:[10,10,14,11,10],kind:"///A//"},{at:258,gaps:[10,10,14,10,10,14],kind:"///x//x"},{at:366,gaps:[11,10,10,16,11,12],kind:"////x/A"},{at:470,gaps:[14,12,11,10,10],kind:"/|/|/x"},{at:578,gaps:[],kind:"*"}],Qf=[0,1,2,3,4,5];function Ga(i,t=1,e=12){const n=i.limits,s=i.waves.filter(l=>i.tick-l.at>=e);if(!s.length)return 0;const r=s.map(l=>{let c=[n];for(const h of l.blades){const[u,d]=Ta(i.poly,h);c=Di(c,[u-.05,d+.05])}return l.grid&&(c=Di(c,[l.grid[0]-Ue(i.poly)-.05,l.grid[1]-Ie(i.poly)+.05])),c});let a=r[r.length-1];for(let l=r.length-2;l>=0;l--){const c=Aa(a,Gl/Vl*(s[l+1].due-s[l].due),n),h=[];for(const u of r[l])for(const d of c){const f=Math.max(u[0],d[0]),g=Math.min(u[1],d[1]);f<=g&&h.push([f,g])}a=h.length?h:r[l]}const o=ur(a,i.x);return o===null?0:(o-i.goal)*t}const tp=[1,1],ep=1200,Ca=32,Tu=18,Wl=24,ko=8,$l=3,Au=ep-12,dr=38,Xl=[50,130],np=.65,Cu="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",Rc=(i,t)=>{let e="";for(let n=0;n<t;n++)e=Cu[i%64]+e,i=Math.floor(i/64);return e},Pc=i=>[...i].reduce((t,e)=>t*64+Cu.indexOf(e),0),zo=(i,t,e)=>Math.max(t,Math.min(e,i));function ip(i,t,e,n,s){const r=s[s.length-1],a=Math.ceil(Math.max(i+Ca,r?r.due+Tu:0)/4)*4;return s.length>=Wl||a>Au||a-i>Ca+30||n&&s.filter(o=>o.dark).length>=$l?null:{due:a,x:Math.round(zo(t,-1.9,1.9)*10)/10+0,deg:Math.round(zo(e,...Xl)/5)*5,dark:n}}function sp(i,t,e){const[n,s]=sr(i.deg),r=zo(t+i.x,-1.95,1.95);return{nx:n,ny:s,d:n*r+s*np,deg:i.deg,hand:e}}const rp=i=>`1${Rc(i.mine,2)}${i.cuts.map(t=>Rc(((t.due/4*(dr+1)+Math.round(t.x*10+dr/2))*17+(t.deg-Xl[0])/5)*2+(t.dark?1:0),4)).join("")}`;function Ho(i){if(!i||!/^1[\w-]+$/.test(i)||(i.length-3)%4)return null;const t=(i.length-3)/4,e=Pc(i.slice(1,3)),n=[];if(t<ko||t>Wl||e>1e3)return null;for(let s=0;s<t;s++){let r=Pc(i.slice(3+s*4,7+s*4));const a=r%2===1;r=Math.floor(r/2);const o=Xl[0]+r%17*5;r=Math.floor(r/17);const l=(r%(dr+1)-dr/2)/10,c=Math.floor(r/(dr+1))*4;if(c<Ca||c>Au||s&&c-n[s-1].due<Tu)return null;n.push({due:c,x:l,deg:o,dark:a})}return n.filter(s=>s.dark).length>$l?null:{cuts:n,mine:e}}const ap=.1,Wi=Gl/Vl,fi={calm:[15,20,25,30,35,40],wild:[20,25,30,35,40],dark:[15,20]};function _r(i){let t=i>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function op(i,t,e){const n=[];let s=0;const r=(a,o,l,c={},h)=>{var f;const u=(f=c.spec)!=null?f:_a[a],d=s+o;n.push({at:d-Math.round((h!=null?h:u.tell)*t),due:d,zone:a,k:l,hidden:!1,grid:!1,kind:"/",spec:u,...c})};for(let a=i;a<e.length;a++){const o=e[a],l=_a[o];if(s=a*Ii,o===5)for(const c of jf){let h=c.at;[...c.kind].forEach((u,d)=>{d&&(h+=c.gaps[d-1]),r(5,h,d,{kind:u},u==="*"?58:void 0)})}else if(o===4){let c=l.first;[...Cc].forEach((h,u)=>{u&&(c+=h==="h"?48:Cc[u-1]==="h"?36:l.beat),c<=Ii&&r(4,c,u,h==="h"?{hidden:!0,spec:{..._a[3],use:l.use}}:{})})}else{const c=o===2?364:Ii;for(let h=l.first,u=0;h<=c;h+=l.beat,u++)r(o,h,u,{hidden:o===3,grid:o===Ci});o===2&&Kf.forEach(([h,u],d)=>r(2,h,d,{grid:!0},u))}}return n.sort((a,o)=>a.at-o.at||a.due-o.due)}class Pr{constructor(t,e=0,n=1,s=Qf,r={},a){ht(this,"tick");ht(this,"x",0);ht(this,"goal",0);ht(this,"poly",ti());ht(this,"left",1);ht(this,"over",!1);ht(this,"won",!1);ht(this,"zone",-1);ht(this,"waves",[]);ht(this,"hits",0);ht(this,"faced",0);ht(this,"skipped",0);ht(this,"revived",0);ht(this,"beans",0);ht(this,"combo",0);ht(this,"bestCombo",0);ht(this,"guard",0);ht(this,"shown",[]);ht(this,"byZone",Array.from({length:_a.length},()=>({faced:0,hit:0})));ht(this,"luck");ht(this,"beanNo",0);ht(this,"plans");ht(this,"roll");ht(this,"no",0);ht(this,"v",0);ht(this,"calmUntil",0);ht(this,"shift",[0,0]);ht(this,"size",1);ht(this,"streak",0);ht(this,"lastX",0);ht(this,"script",[]);ht(this,"dealt",!1);var o;this.from=e,this.tempo=n,this.course=s,this.gear=r,this.luck=_r(t*31+11),this.guard=(o=r.guard)!=null?o:0,a&&(this.poly=a.poly,this.shift=[...a.shift],this.size=a.size,this.combo=a.combo,this.left=xe(this.poly)/Tn),this.tick=e*Ii,this.roll=_r(t*7919+3),this.plans=op(e,n,s)}get end(){return this.course.length*Ii}get length(){return this.course.length*50}get cm(){return this.tick*Zf}get limits(){return[-Re-Ie(this.poly),Re-Ue(this.poly)]}get next(){var t;return(t=this.plans[0])!=null?t:null}step(t=0){if(this.over)return[];const e=[];this.tick++;const n=this.course[Math.min(this.course.length-1,Math.floor((this.tick-1)/Ii))];n!==this.zone&&(this.zone=n,e.push({type:"zone",zone:n}));const[s,r]=this.limits,a=this.x;for(this.goal=Math.max(s,Math.min(r,this.goal+t)),this.x+=Math.max(-Wi,Math.min(Wi,this.goal-this.x)),this.x=Math.max(s,Math.min(r,this.x)),this.v=this.v*.8+(this.x-a)*.2;this.waves.length&&this.waves[0].due<=this.tick;)if(this.land(this.waves.shift(),e),this.over)return e;for(;this.plans.length&&this.plans[0].at<=this.tick;)this.draw(this.plans.shift(),e);for(;this.script.length&&this.script[0].due-Ca<=this.tick;)this.drawCut(this.script.shift(),e);return this.pickBeans(e),this.tick>=this.end&&(this.over=this.won=!0,e.push({type:"goal",left:this.left})),e}deal(t=[]){return this.plans=[],this.script=[...t],this.dealt=!0,this}add(t){this.script.push(t)}drawCut(t,e){var r;const n={id:this.no,zone:t.dark?3:1,at:this.tick,due:t.due,blades:[sp(t,this.x,this.no%2)],grid:null,hidden:t.dark,gap:this.x,last:!1,kind:"/"};this.no++;let s=[this.limits];for(const a of this.blocked(n,.05))s=Di(s,a);n.gap=(r=ur(s,this.x))!=null?r:this.x,this.waves.push(n),this.faced++,this.byZone[n.zone].faced++,e.push({type:"wave",wave:n})}refill(){this.poly=ti(),this.shift=[0,0],this.size=1,this.left=1,this.over=!1,this.x=this.goal=0}get carry(){return{poly:this.poly,shift:this.shift,size:this.size,combo:this.combo}}heal(t){const e=this.left,n=Math.min(1,e+t),s=this.poly,r=(Ie(s)+Ue(s))/2,a=ti().map(([d,f])=>[d+r,f]),o=d=>Yf(s.flatMap(f=>a.map(g=>[f[0]*(1-d)+g[0]*d,f[1]*(1-d)+g[1]*d])));if(n-e<.002)return 0;let l=0,c=1;for(let d=0;d<16;d++){const f=(l+c)/2;xe(o(f))/Tn<n?l=f:c=f}this.poly=o(c),this.shift=[this.shift[0]*(1-c)+r*c,this.shift[1]*(1-c)],this.size=this.size*(1-c)+c,this.left=Math.min(1,xe(this.poly)/Tn);const[h,u]=this.limits;return this.x=Math.max(h,Math.min(u,this.x)),this.goal=Math.max(h,Math.min(u,this.goal)),this.left-e}pickBeans(t){const e=(Ue(this.poly)-Ie(this.poly))/2+(this.gear.magnet?.75:.14);this.shown=this.shown.filter(n=>Math.abs(n.x-this.x)<=e?(n.milk?this.heal(.05):this.beans+=(n.gold?5:1)*(this.gear.double?2:1),t.push({type:"pick",bean:n}),!1):n.until>this.tick)}toss(t,e){if(this.luck()>.5)return;const[n,s]=this.limits,r=this.x>0?-1:1,a=Math.max(n,Math.min(s,this.x+r*(.8+this.luck()*1.1))),o={id:this.beanNo++,x:a,born:this.tick,until:this.tick+100,gold:this.luck()<.08+t.zone*.012};this.gear.milk&&this.left<.7&&this.luck()<.3&&(o.milk=!0,o.gold=!1),this.shown.push(o),e.push({type:"bean",bean:o})}revive(){const t=Math.sqrt(.5);this.poly=ti(t,1.3*t),this.shift=[0,0],this.size=t,this.left=xe(this.poly)/Tn,this.over=!1,this.revived++,this.waves=[],this.shown=[],this.combo=0,this.x=this.goal=0,this.calmUntil=this.tick+90,this.plans=this.plans.filter(e=>e.at>this.calmUntil)}blocked(t,e){const n=t.blades.map(s=>{const[r,a]=Ta(this.poly,s);return[r-e,a+e]});return t.grid&&n.push([t.grid[0]-Ue(this.poly)-e,t.grid[1]-Ie(this.poly)+e]),n}reach(t,e,n,s,r,a=.03){const o=this.limits;let l=[[t,t]],c=e;for(const h of n){if(h.due>r)break;l=Aa(l,Wi*s*Math.max(0,h.due-c),o),c=Math.max(c,h.due);for(const u of this.blocked(h,a))l=Di(l,u);if(!l.length)return l}return Aa(l,Wi*s*Math.max(0,r-c),o)}starts(t){const[e,n]=this.limits,s=Wi*t,r=a=>Math.max(e,Math.min(n,a));return[this.x,r(this.x-s),r(this.x+s)]}draw(t,e){var b,v;if(this.tick<this.calmUntil)return;const{spec:n,due:s}=t,r=this.waves.filter(C=>C.due<=s),a=this.waves.filter(C=>C.due>s),[o,l]=this.limits,c=this.tick+n.react,h=this.starts(n.react),u=this.roll,d=(C,D)=>h.every(R=>{const P=[...r,C,...a];let M=this.reach(R,c,P,n.use,P[P.length-1].due,.03).length>0;return M&&D>.03&&(M=this.reach(R,c,[C],n.use,s,D).length>0||r.length>0),M}),f=(b=ur(this.reach(this.x,c,r,n.use,s),this.x))!=null?b:this.x,g=Math.abs(this.streak)>=4&&u()<.6,_=Math.max(o,Math.min(l,this.x+this.v*(s-this.tick)*.7)),m=Math.max(o,Math.min(l,g?f+Math.sign(this.streak)*.45:r.length?f:u()<.72?this.x:_)),p=t.zone===5&&r.length?r[r.length-1]:null,w={id:this.no++,zone:t.zone,at:this.tick,due:s,blades:[],grid:null,hidden:t.hidden,gap:f,last:t.kind==="*",kind:t.grid?"#":t.kind};for(let C=0;C<110;C++){const D=C<30?1:C<60?.6:.3,R=t.zone===Ci?this.slam(m,C):t.zone===wu?this.slots(m,C,t.spec.room):t.grid?this.grid(m,D):p?this.stone(t,p.gap,Wi*n.use*(s-p.due)*.92):this.lay(t,m,D,C);if(!R)continue;const P={...R,due:s};if(!(!p&&!d(P,C<60?n.room:.04))){if(w.blades=R.blades,w.grid=R.grid,w.gap=R.gap,t.zone===Eu&&(w.fake=(R.gap>m?1:-1)*(.9+this.luck()*.5)),!p){let M=this.reach(this.x,c,r,n.use,s);for(const y of this.blocked(P,.03))M=Di(M,y);w.gap=(v=ur(M,R.gap))!=null?v:R.gap}this.waves.push(w),this.waves.sort((M,y)=>M.due-y.due),this.faced++,this.byZone[t.zone].faced++,g&&(this.streak=0,e.push({type:"read"})),e.push({type:"wave",wave:w});return}}this.skipped++}tilt(t,e){return 90+e*t[Math.floor(this.roll()*t.length)]}blade(t,e,n){const[s,r]=sr(t);return{nx:s,ny:r,d:e,deg:t,hand:n}}beside(t,e,n,s,r){const[a,o]=sr(s),[l,c]=Ta(this.poly,{nx:a,ny:o,d:0});return this.blade(s,(t+e*n-(e>0?l:c))*a,r)}grid(t,e){const s=this.roll()<.7*e?4:3,r=.4*s/2,a=t+(this.roll()-.5)*r*1.2,o=[a-r,a+r];return{blades:[],grid:o,gap:a>0?a-r-.7:a+r+.7}}slam(t,e){const n=Ue(this.poly)-Ie(this.poly),s=(e%4===3?-1:1)*(t>0?1:-1),r=Math.max(-Re+n*1.3+.15,Math.min(Re,s*t-.5-this.roll()*.35)),a=s>0?[r,Re+.3]:[-Re-.3,-r];return{blades:[],grid:a,gap:s>0?r-Ue(this.poly)-.12:-r-Ie(this.poly)+.12}}slots(t,e,n){const[s,r]=this.limits,a=Ue(this.poly)-Ie(this.poly),o=Math.max(.9,a+n*2+.22),l=e%2?-1:1,c=Math.max(s,Math.min(r,t+l*o*(.4+this.roll()*.22))),h=c+(Ie(this.poly)+Ue(this.poly))/2,u=[];for(let d=-3;d<=3;d++){const f=h+(d+.5)*o;Math.abs(f)<Re+.1&&u.push(this.blade(90,f,d&1))}return{blades:u,grid:null,gap:c}}stone(t,e,n){const[s,r]=this.limits,a=this.roll,o=t.k%2,l=1-o;let c=a()<.6?o?1:-1:o?-1:1;const h=Math.min(n,t.spec.far)*(.7+a()*.3);(e+c*h<s||e+c*h>r)&&(c=-c);const u=Math.max(s,Math.min(r,e+c*h)),d=-c,f=t.spec.room,g=fi.wild[Math.floor(a()*fi.wild.length)];if(t.kind==="*")return this.fan(u,d);if(t.kind==="|")return{blades:[this.beside(u,d,f,90,o)],grid:null,gap:u};if(t.kind==="/")return{blades:[this.beside(u,d,f,90+(a()<.6?d:-d)*g,o)],grid:null,gap:u};const _=t.kind==="x"?1:-1;return{blades:[this.beside(u,d,f,90+d*g*_,o),this.beside(u,c,f+.15,90+c*g*_,l)],grid:null,gap:u}}fan(t,e){return{blades:[...[this.beside(t,-1,.14,80,0),this.beside(t,1,.14,100,1)],this.beside(t,-1,.75,65,1),this.beside(t,1,.75,115,0),this.beside(t,e,1.4,90+e*35,0)],grid:null,gap:t}}lay(t,e,n,s){const{spec:r}=t,a=this.roll,[o,l]=this.limits,c=t.k%2,h=t.zone===2||t.zone>=4,u=h?1-c:c,d=(s%3===2?-1:1)*(Math.abs(e)>.75&&s<45?-Math.sign(e):a()<.5?-1:1),f=Math.max(o,Math.min(l,e+d*r.far*n*(.45+a()*.55))),g=f>e?-1:1,_=v=>this.tilt(t.hidden?fi.dark:t.zone===5?fi.wild:fi.calm,v),m=v=>{const[C,D]=sr(v),R=r.shave[0]+a()*(r.shave[1]-r.shave[0]);return this.blade(v,qf(this.poly,C,D,g,R*(t.zone>2?1.2:1))+C*e,c)},p=a()<.6?g:-g;if(t.kind==="x"||t.kind==="A"){const v=fi.wild[Math.floor(a()*fi.wild.length)],C=t.kind==="x"?1:-1;return{blades:[this.beside(f,g,r.room,90+g*v*C,c),this.beside(f,-g,r.room+.25*(2-n),90-g*v*C,u)],grid:null,gap:f}}if(t.kind==="|")return{blades:[m(90)],grid:null,gap:f};if(t.kind==="*")return this.fan(f,g);const w=[m(t.hidden&&t.k<2&&t.zone===3?90:_(p))];return(t.hidden?1:r.count[t.k%r.count.length])>1&&w.push(a()<r.gate?this.beside(f,-g,r.room+.12,_(-p),u):this.blade(_(-p),sr(90)[0]*(o+(l-o)*a()),u)),{blades:w,grid:null,gap:f}}land(t,e){const n=[];let s=Ac(this.poly,this.x),r=!1;const a=xe(s),o=[this.shift[0]+this.x,this.shift[1]];if(this.guard>0&&this.blocked(t,0).some(([h,u])=>this.x>h+1e-6&&this.x<u-1e-6)){this.guard--,this.combo=0,e.push({type:"guard"},{type:"land",wave:t,cuts:n,off:o,left:this.left,near:!1,combo:0});return}if(t.grid&&t.zone===Ci){const[h,u]=t.grid,d=u>Re,f=a*.34;let g=Ie(s),_=Ue(s),m=Math.max(g,Math.min(_,d?h:u));const p=b=>{const v=d?an(s,1,0,b):an(s,-1,0,-b);return v.length>2?v:[]};if(xe(p(m))>f)for(let b=0;b<18;b++)m=(g+_)/2,xe(p(m))>f===d?g=m:_=m;const w=p(m);w.length>2&&xe(w)>.0013&&(n.push({drop:w,blade:{nx:1,ny:0,d:m,deg:90,hand:d?0:1},share:xe(w)/Tn}),s=d?an(s,-1,0,-m):an(s,1,0,m))}else if(t.grid){const[h,u]=t.grid,d=an(an(s,1,0,h),-1,0,-u);if(d.length>2&&xe(d)>.0013){const f=an(s,-1,0,-h),g=an(s,1,0,u),_=f.length>2?xe(f):0,m=g.length>2?xe(g):0;n.push({drop:d,blade:null,share:xe(d)/Tn});const p=_>=m?f:g,w=_>=m?g:f;Math.min(_,m)>.0013&&n.push({drop:w,blade:null,share:Math.min(_,m)/Tn}),Math.max(_,m)<.02?(r=!0,this.left=0):s=p}}if(!r)for(const h of t.blades){const u=Xf(s,h);u&&(n.push({drop:u.drop,blade:h,share:xe(u.drop)/Tn}),s=u.keep)}const l=Math.sign(this.x-this.lastX);Math.abs(this.x-this.lastX)>.12&&(this.streak=Math.sign(this.streak)===l?this.streak+l:l),this.lastX=this.x;let c=!1;if(n.length){if(this.hits++,this.byZone[t.zone].hit++,!r){const h=(Ie(s)+Ue(s))/2;this.shift=[o[0]-h,o[1]-Tc(s)],this.poly=Ac(s,-h,-Tc(s)),this.goal+=h-this.x,this.x=h,this.left=xe(s)/Tn;const[u,d]=this.limits;this.goal=Math.max(u,Math.min(d,this.goal))}this.left=Math.floor(this.left*1e3+1e-6)/1e3}else c=this.blocked(t,.09).some(([h,u])=>this.x>h&&this.x<u)&&a>0;n.length?this.combo=0:c&&(this.combo++,this.bestCombo=Math.max(this.bestCombo,this.combo),this.combo>=2&&!this.dealt&&this.beans++,this.gear.sauce&&this.combo>=3&&this.heal(this.gear.sauce)),e.push({type:"land",wave:t,cuts:n,off:o,left:this.left,near:c,combo:this.combo}),!n.length&&!this.dealt&&this.toss(t,e),(r||this.left<ap)&&(this.over=!0,e.push({type:"dead",diced:r}))}}const Ru={react:27.2,shake:.01,see:1,spread:.03,blind:4.3,slip:.16,grid:.075},lp={...Ru,slip:.65};function Lc(i,t=Ru,e=1){const n=_r(i*131+7),s=()=>Math.sqrt(-2*Math.log(n()+1e-9))*Math.cos(6.2832*n()),r=Math.exp(s()*t.spread),a=new Map;return o=>{const l=o.waves.filter(f=>{let g=a.get(f.id);return g||(g={late:Math.max(6,((t.react+(f.hidden?t.blind:0))*r+s()*3)*e,f.fake?(f.due-f.at)*Bo+13*e:0),off:s()*t.shake*r*(f.hidden?1.6:1),miss:n()<(f.grid?t.grid:t.slip)*r},a.set(f.id,g)),!g.miss&&o.tick-f.at>=g.late}).slice(0,t.see);if(!l.length)return 0;const c=o.limits,h=l.map(f=>{let g=[c];for(const _ of f.blades){const[m,p]=Ta(o.poly,_);g=Di(g,[m-.04,p+.04])}return f.grid&&(g=Di(g,[f.grid[0]-Ue(o.poly)-.04,f.grid[1]-Ie(o.poly)+.04])),g});let u=h[h.length-1];for(let f=h.length-2;f>=0;f--){const g=Aa(u,Gl/Vl*(l[f+1].due-l[f].due),c),_=[];for(const m of h[f])for(const p of g){const w=Math.max(m[0],p[0]),b=Math.min(m[1],p[1]);w<=b&&_.push([w,b])}u=_.length?_:h[f]}const d=ur(u,o.x);return d===null?0:(d+a.get(l[0].id).off-o.goal)*.5}}function cp(){var t,e;const i=globalThis.Capacitor;return(t=i==null?void 0:i.isNativePlatform)!=null&&t.call(i)&&((e=i.Plugins)!=null&&e.Share)?i.Plugins:null}const hp=i=>{var t,e;return(i==null?void 0:i.name)==="AbortError"||/cancel/i.test(String((e=(t=i==null?void 0:i.message)!=null?t:i)!=null?e:""))};async function up(i){const t=new Uint8Array(await i.arrayBuffer());let e="";for(let n=0;n<t.length;n+=32768)e+=String.fromCharCode(...t.subarray(n,n+32768));return btoa(e)}async function Pu(i){const t=cp();if(!(t!=null&&t.Share))return null;const e={};i.text&&(e.text=i.text),i.title&&(e.title=i.title,e.dialogTitle=i.title);let n;if(i.png&&t.Filesystem)try{const s=await t.Filesystem.writeFile({path:i.fileName||"share.png",data:await up(i.png),directory:"CACHE"});s!=null&&s.uri&&(n=[s.uri])}catch(s){}if(!n&&!i.text)return null;try{return await t.Share.share(n?{...e,files:n}:e),"shared"}catch(s){return hp(s)?"cancel":null}}const dp="https://dumbgamelab.com/play/tofu-dodge/",fp="https://ugc.dumbgamelab.com/tofu",Lu="tofudodge.duel.v1",pp=5,ql=li.isNativePlatform(),mp=!ql,ii=(()=>{try{const i=JSON.parse(localStorage.getItem(Lu)||"null");if(i!=null&&i.me&&Array.isArray(i.sent))return i}catch(i){}return{me:Array.from(crypto.getRandomValues(new Uint8Array(12)),i=>i.toString(16).padStart(2,"0")).join(""),sent:[]}})(),Du=()=>{try{localStorage.setItem(Lu,JSON.stringify(ii))}catch(i){}};Du();function gp(){const i=new URLSearchParams(location.search),t=i.get("k"),e=Ho(t),n=i.get("r");return!t||!e?null:{deck:e,k:t,back:n!==null&&/^\d{1,3}$/.test(n)&&Number(n)<=100?Number(n):null}}const Wa=()=>ii.sent;async function Dc(i,t,e=0){const n=rp(i),s=`${dp}?k=${n}${t==="back"?`&r=${e}`:""}&utm_source=duel&utm_medium=${ql?"app":"web"}`,r=$(t==="mine"?"d_text":t==="pass"?"d_textp":"d_textr",{c:i.cuts.length,n:(i.mine/10).toFixed(1)}),a=()=>{t==="pass"||ii.sent.some(l=>l.k===n)||(ii.sent=[{k:n,at:Date.now()},...ii.sent].slice(0,pp),Du())},o=await Pu({text:`${r} ${s}`,title:$("title")});if(o)return o==="shared"&&a(),o;if(navigator.share)try{return await navigator.share({text:r,url:s}),a(),"shared"}catch(l){if((l==null?void 0:l.name)==="AbortError")return"cancel"}try{await navigator.clipboard.writeText(`${r} ${s}`)}catch(l){return"cancel"}return a(),"copied"}async function Iu(i){try{const t=new AbortController,e=setTimeout(()=>t.abort(),6e3),n=await fetch(fp,{method:"POST",body:JSON.stringify({player:ii.me,...i}),signal:t.signal,headers:{"content-type":"text/plain"}});return clearTimeout(e),n.ok?await n.json():null}catch(t){return null}}const _p=(i,t)=>{Iu({act:"end",k:i,won:t})};async function vp(){var t;const i=ii.sent.length?await Iu({act:"stat",k:ii.sent.map(e=>e.k)}):null;return new Map(((t=i==null?void 0:i.rows)!=null?t:[]).map(e=>[e.k,e]))}const Ic=()=>ql||/iPhone|iPad|iPod/.test(navigator.userAgent)?null:"https://play.google.com/store/apps/details?id=com.dumbgamelab.tofudodge&referrer=utm_source%3Dduel%26utm_medium%3Dweb",cn=(()=>{try{return li.isNativePlatform()?ki("LocalNotifications"):null}catch(i){return null}})(),Uc="tofudodge.pushAsked",xp=[{id:7201},{id:7202}],Nc=(i,t)=>{const e=new Date(i);return e.setDate(e.getDate()+t),e.setHours(19,0,0,0),e};function yp(i){const t=Mi(),e=$(`c_${us(t).chef}`),n=B.gift.n+1;return[{id:7201,kind:"gift",at:Nc(i,1),title:$("push1_t",{d:n}),body:$("push1_b",{n:t,name:e})},{id:7202,kind:"stage",at:Nc(i,3),title:$("push3_t",{n:t}),body:$("push3_b",{s:ma(),name:e})}]}async function Mp(){if(cn)try{if(localStorage.getItem(Uc))return;localStorage.setItem(Uc,"1");const i=(await cn.checkPermissions()).display==="granted",t=i?"granted":(await cn.requestPermissions()).display;Jt("push_permission",{result:t,asked:i?0:1})}catch(i){}}const Vo=async()=>{try{await(cn==null?void 0:cn.cancel({notifications:xp}))}catch(i){}};async function Sp(){try{if(!cn||!B.runs||(await cn.checkPermissions()).display!=="granted")return;await Vo(),await cn.schedule({notifications:yp(Date.now()).map(i=>({id:i.id,title:i.title,body:i.body,extra:{kind:i.kind},schedule:{at:i.at}}))})}catch(i){}}function bp(){cn&&(Promise.resolve(cn.addListener("localNotificationActionPerformed",i=>{var t,e,n;return Jt("push_open",{kind:(n=(e=(t=i==null?void 0:i.notification)==null?void 0:t.extra)==null?void 0:e.kind)!=null?n:""})})).catch(()=>{}),document.addEventListener("visibilitychange",()=>{document.hidden?Sp():Vo()}),Vo())}const Ep=.2,wp=["milk","lid","sauce","slim","tea","double"],Tp={mustache:[[0,1,2],[1,2,4],[2,4,5]],butcher:[[1,6,2],[6,2,6],[6,4,6]],patissier:[[7,3,7],[3,7,4],[7,4,7]],robot:[[8,1,8],[8,4,8],[8,6,5]]};function Fc(i,t=0){const e=Hl[i%4],n=Math.min(2,Math.floor(i/4));return{n:i,chef:e,course:Tp[e][n],pace:Math.min(1.18,1.02+i*.016)*.94**t}}function Ap(i,t,e){const n=wp.filter(r=>(r!=="milk"||t<.85)&&!((r==="sauce"||r==="double")&&e.includes(r))&&!(r==="slim"&&e.filter(a=>a===r).length>=2)),s=[];for(const r of["slim","sauce","double"])n.length<3&&!n.includes(r)&&n.push(r);for(t<.45&&s.push("milk");s.length<3;){const r=n[Math.floor(i()*n.length)];s.includes(r)||s.push(r)}return s}function Cp(i,t){var e;return{...t,milk:!0,guard:((e=t.guard)!=null?e:0)+(i==="lid"?1:0),sauce:i==="sauce"?.012:t.sauce,double:i==="double"||t.double}}function Rp(i){const e=Math.max(...i.poly.map(r=>r[1])),n=Math.min(1/.88,1.5/e),s=(Ie(i.poly)+Ue(i.poly))/2;return{...i,shift:[(i.shift[0]-s)*.88,i.shift[1]*n],size:i.size,poly:i.poly.map(r=>[(r[0]-s)*.88,r[1]*n])}}const Pp=!1,Lp="https://dgl-iap-validator.iap-validator.workers.dev/ledger",Uu=()=>{var i;return(i=globalThis.Capacitor)!=null?i:null},Nu=()=>{var t,e;const i=Uu();return(t=i==null?void 0:i.isNativePlatform)!=null&&t.call(i)?((e=i.getPlatform)==null?void 0:e.call(i))==="ios"?"ios":"android":"web"};let Lr;function hi(){var e,n;if(Lr!==void 0)return Lr;const i=Nu(),t=i==="ios"||i==="android"&&Pp?(n=(e=Uu())==null?void 0:e.Plugins)==null?void 0:n.DglStore:void 0;return Lr=t!=null&&t.product&&t.purchase&&t.latest&&t.sync?t:null,Lr}const zi=()=>!!hi(),Fu=()=>zi()||Nu()==="web",ei=new Map;function Yl(i){const t=ei.get(i);if(t)return t;const e=Is(i);return e?zi()?"…":gr==="ko"?`₩${e.krw.toLocaleString("en-US")}`:`$${e.usd.toFixed(2)}`:""}const $a=new Map;async function Go(i,t){let e;try{const n=await Promise.race([i.product({id:t}),new Promise(s=>{e=setTimeout(()=>s(null),5e3)})]);return(n==null?void 0:n.id)===t&&n.displayPrice?n.displayPrice:null}catch(n){return null}finally{clearTimeout(e)}}async function Dp(i){const t=hi();t&&await Promise.all(Ui.map(async({id:e})=>{if(ei.has(e))return;let n=$a.get(e);n||(n=(async()=>{var r;const s=(r=await Go(t,e))!=null?r:await Go(t,e);s&&!ei.has(e)&&ei.set(e,s)})().finally(()=>$a.delete(e)),$a.set(e,n)),await n,ei.has(e)&&i()}))}const Ou=i=>ei.has(i);function Ip(i,t){t&&(le.outbox.push({event:i,jws:t}),le.outbox=le.outbox.slice(-20),Es(),Bu())}let Xa=!1;async function Bu(){if(!(Xa||!le.outbox.length||typeof fetch!="function")){Xa=!0;try{for(;le.outbox.length;){const i=le.outbox[0],t=await fetch(Lp,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(i)}).catch(()=>null);if(!t||t.status>=500)break;le.outbox.shift(),Es()}}finally{Xa=!1}}}function Oc(i){return typeof i=="object"&&i&&"message"in i?String(i.message):String(i)}async function Up(i){const t=hi(),e=Is(i);if(!t||!e)return{status:"unavailable"};try{const n=e.kind==="consumable"?{id:i,consumable:!0}:{id:i};let s;try{s=await t.purchase(n)}catch(r){if(Oc(r)!=="상품이 없다")throw r;const a=ei.get(i),o=await Go(t,i);if(!o)return{status:"failed",why:"no_product"};if(ei.set(i,o),a!==o)return{status:"failed",why:"price_changed"};s=await t.purchase(n)}return(s==null?void 0:s.status)==="purchased"&&s.tx?(Ip("purchase",s.tx.jws),{status:"purchased",tx:s.tx}):(s==null?void 0:s.status)==="cancelled"?{status:"cancelled"}:(s==null?void 0:s.status)==="pending"?{status:"pending"}:{status:"failed",why:"store"}}catch(n){const s=Oc(n);return{status:"failed",why:s==="상품이 없다"?"no_product":s==="서명 검증 실패"?"verification":/network|offline|internet/i.test(s)?"network":s.startsWith("구매 실패")?"purchase":"store"}}}async function Bc(i){const t=hi();if(t!=null&&t.finish)try{await t.finish({id:i.id,token:i.originalId,productId:i.productId})}catch(e){}}async function Np(){const i=hi();if(!(i!=null&&i.unfinished))return[];const t=Ui.filter(e=>e.kind==="consumable").map(e=>e.id);try{const e=await i.unfinished({ids:t});return Array.isArray(e==null?void 0:e.txs)?e.txs.filter(n=>n&&typeof n.id=="string"&&t.includes(n.productId)):[]}catch(e){return[]}}async function Fp(i){var e,n;const t=hi();if(!t)return null;try{return(n=(e=await t.latest({id:i}))==null?void 0:e.tx)!=null?n:null}catch(s){return null}}async function Op(){const i=hi();if(!i)return!1;try{return await i.sync(),!0}catch(t){return!1}}function Bp(i){const t=hi();if(t!=null&&t.addListener)try{Promise.resolve(t.addListener.call(t,"transaction",i)).catch(()=>{})}catch(e){}}const Ri=i=>`<img src="art/${i}.webp" alt="" draggable="false">`;let yn=()=>{},Nn="",ni="";async function Jl(i,t){var s,r;const e=Is(i.productId);if(!e||i.revokedAt)return!1;if(le.granted.includes(i.id))return e.kind==="consumable"&&await Bc(i),!1;const n=e.beans*(e.kind==="consumable"&&!le.bought.includes(e.id)?2:1);e.kind==="consumable"?le.bought.includes(e.id)||le.bought.push(e.id):(oi(e.id)||le.owned.push(e.id),le.buying=le.buying.filter(a=>a!==e.id)),le.granted.push(i.id);for(const a of zl)B.gear[a]+=(r=(s=e.gear)==null?void 0:s[a])!=null?r:0;return Es(),n?(hr(n),Jt("gem_earn",{src:e.key,n})):we(),e.kind==="consumable"&&await Bc(i),Jt("iap_purchase",{product:e.key,place:t}),!0}const kp=(i,t)=>le.buying.includes(i.id)&&!le.granted.includes(t.id);async function Wo(i){let t=0;for(const e of Ui.filter(n=>n.kind==="non_consumable")){const n=await Fp(e.id);if(n){if(!n.revokedAt&&kp(e,n)){await Jl(n,i)&&t++;continue}n.revokedAt?le.owned=le.owned.filter(s=>s!==e.id):(oi(e.id)||le.owned.push(e.id),t++),le.granted.includes(n.id)||le.granted.push(n.id)}}return Es(),t}const kc=async()=>{for(const i of await Np())await Jl(i,"late")};function zp(i){yn=i,Bu(),zi()&&((async()=>(await Wo("late"),await kc(),yn()))(),Bp(t=>void(async()=>{const e=Is(t.productId);e&&(e.kind==="consumable"?await kc():await Wo("late"),yn())})()),Dp(yn))}async function Hp(){Jt("iap_restore",{}),await Op(),ni=$(await Wo("restore")?"restored":"restoreNone"),yn()}const Vp=zi,Gp=()=>Fu()&&!oi(Er)&&Object.keys(B.stars).length+B.wins>0,zc=new Set;function ku(i,t){zc.has(i+t)||(zc.add(i+t),Jt("iap_view",{product:i,place:t}))}const Wp=i=>{const t=Is(Ui.find(e=>e.kind==="consumable").id);return Math.round((i.beans/i.usd/(t.beans/t.usd)-1)*100)};function $p(i){const t=Nn||zi()&&!Ou(i.id)?"disabled":"",e=i.id===Er?`<span class="has"><i>${Ri("it_bean")}${i.beans}</i>${zl.map(n=>`<i>${Ri(`it_${n}`)}${i.gear[n]}</i>`).join("")}<i>${Ri("food_gold")}</i></span>`:`<small>${$(i.id===Ol?"noAdsBody":"allBody")}</small>`;return`<button class="offer ${i.key}" data-buy="${i.id}" ${t}>${Ri(i.art)}<span class="tx"><b>${$(`p_${i.key}`)}</b>${e}</span><em>${Yl(i.id)}</em></button>`}function Xp(i){const t=Fu(),e=Ui.filter(a=>a.kind==="non_consumable"&&!oi(a.id)),n=Ui.filter(a=>a.kind==="consumable"),s=yu();if(t)for(const a of[...e,...n])ku(a.key,i);const r=`<button class="pack" data-free ${Nn||!s||!lr()?"disabled":""}><i>${s}/${Ni.perDay}</i>${Ri("it_bean")}<b>${Ni.n}</b><em>${du()?"":Ri("ic_ad")}${$("free")}</em></button>`;return`${t&&e.length?`<div class="offers">${e.map($p).join("")}</div>`:""}<div class="packs">${r}${t?n.map(a=>{const o=!le.bought.includes(a.id),l=Wp(a);return`<button class="pack" data-buy="${a.id}" ${Nn||zi()&&!Ou(a.id)?"disabled":""}>${o?`<i>${$("first2")}</i>`:l>0?`<i>+${l}%</i>`:""}${Ri(a.art)}<b>${(a.beans*(o?2:1)).toLocaleString("en-US")}</b><em>${Yl(a.id)}</em></button>`}).join(""):""}</div>
  <p class="tip" aria-live="polite">${ni}</p>${Vp()?`<button class="btn sub" data-restore>${$("restore")}</button>`:""}`}const qp=()=>{ni=""};async function Yp(i,t){var s;const e=Is(i);if(!e||Nn)return;if(Jt("iap_start",{product:e.key,place:t}),!zi()){Jt("iap_fail",{product:e.key,why:"unavailable"}),ni=$("buyFail"),yn();return}Nn=i,e.kind==="non_consumable"&&!le.buying.includes(i)&&(le.buying.push(i),Es()),yn();const n=await Up(i);Nn="",n.status==="purchased"?(await Jl(n.tx,t),ni=$("thanks")):n.status==="pending"?ni=$("pending"):(n.status==="cancelled"&&(le.buying=le.buying.filter(r=>r!==i),Es()),Jt("iap_fail",{product:e.key,why:n.status==="cancelled"?"cancel":(s=n.why)!=null?s:"store"}),ni=n.status==="cancelled"?"":$("buyFail")),yn()}async function Jp(){if(Nn||!yu()||!lr())return;Nn="free",yn();const i=await fa("beans");Nn="",i&&(zf(),Jt("gem_earn",{src:"ad",n:Ni.n}),ni=`+${Ni.n}`),yn()}const Zp=li.getPlatform()==="ios"?"https://apps.apple.com/app/id6851792597":"https://play.google.com/store/apps/details?id=com.dumbgamelab.tofudodge",Hc=i=>new Promise(t=>{const e=new Image;e.onload=()=>t(e),e.onerror=()=>t(null),e.src=i});async function Kp(i,t){const e=document.createElement("canvas");e.width=900,e.height=1200;const n=e.getContext("2d");if(!n)return null;const s=await Hc(i.won?"art/chef_bonk.webp":`art/dish_${t.dish}.webp`),r=i.won?await Hc("art/kitchen.webp"):null;n.fillStyle="#0d0b09",n.fillRect(0,0,900,1200),r&&n.drawImage(r,310,0,768,1024,0,0,900,1200),s&&n.drawImage(s,0,i.won?200:0,900,i.won?1e3:900*s.height/s.width);const a=n.createLinearGradient(0,700,0,1200);return a.addColorStop(0,"rgba(0,0,0,0)"),a.addColorStop(1,"rgba(0,0,0,.9)"),n.fillStyle=a,n.fillRect(0,600,900,600),n.fillStyle="#fff6e4",n.textAlign="center",n.font="170px 'ONE Mobile POP', sans-serif",n.fillText(i.won?`${(Math.floor(i.left*1e3)/10).toFixed(1)}%`:t.far?`${(t.far/100).toFixed(2)}m`:`${Math.floor(i.cm)}cm`,450,1040),n.font="52px 'ONE Mobile POP', sans-serif",n.fillText($("title"),450,1130),new Promise(o=>e.toBlob(o,"image/png"))}async function jp(i,t){var s;const e=`${i.won?$("shareText",{n:(Math.floor(i.left*1e3)/10).toFixed(1)}):t.far?$("shareFar",{n:(t.far/100).toFixed(2),dish:t.name}):$("shareLose",{n:Math.ceil(i.length-i.cm),dish:t.name})} ${Zp}`,n=await Kp(i,t).catch(()=>null);if(!await Pu({png:n,fileName:"tofu.png",text:e,title:$("title")}))try{navigator.share?await navigator.share({text:e}):await((s=navigator.clipboard)==null?void 0:s.writeText(e))}catch(r){}}function Qp(){let i=!1;return async t=>{if(!i){i=!0;try{await t()}finally{i=!1}}}}async function tm(i,t){try{const e=await fetch(t);return e.status>=400?null:await i.decodeAudioData(await e.arrayBuffer())}catch(e){return null}}async function em(i,t,e,n){const s=typeof n=="function"?n:(r,a)=>{n.set(r,a)};await Promise.all(t.map(async r=>{const a=await tm(i,e(r));a&&s(r,a)}))}const nm=()=>typeof window=="undefined"?void 0:window.DGL_AUDIO,im=(i=!1)=>{const t=nm();return t&&typeof t.muted=="function"?t.muted(i):i},sm=["sfx_cut_1","sfx_cut_2","sfx_cut_3","sfx_hit_1","sfx_hit_2","sfx_hit_3","sfx_draw","sfx_near_1","sfx_near_2","sfx_dice","sfx_soup","sfx_bonk","sfx_zone","sfx_win","sfx_tap"],rm={sfx_cut_1:.5,sfx_cut_2:.5,sfx_cut_3:.5,sfx_hit_1:1.1,sfx_hit_2:1.1,sfx_hit_3:1.1,sfx_draw:.6,sfx_near_1:.7,sfx_near_2:.7,sfx_dice:1,sfx_soup:1,sfx_bonk:1.2,sfx_zone:.75,sfx_win:.9,sfx_tap:1};let $n=null,xs=null,qa=0;const zu=new Map,Vc=new Map,Hu=()=>im(!1);function $o(){if($n)return $n;try{$n=new AudioContext,xs=$n.createGain(),xs.gain.value=.85,xs.connect($n.destination),em($n,sm,i=>`audio/${i}.mp3`,zu)}catch(i){$n=null}return $n}function am(){$o();const i=()=>{const t=$o();t&&t.state!=="running"&&t.state!=="closed"&&!document.hidden&&t.resume().catch(()=>{}),Ra()};window.addEventListener("pointerdown",i,{passive:!0}),document.addEventListener("visibilitychange",Ra)}function pn(i,t=1,e=1,n=0){var c;const s=$o(),r=zu.get(i);if(!s||!xs||!r||Hu()||!B.sfx||qa>9)return;const a=performance.now();if(a-((c=Vc.get(i))!=null?c:-1e9)<25)return;Vc.set(i,a);const o=s.createBufferSource(),l=s.createGain();if(o.buffer=r,o.playbackRate.value=e,l.gain.value=rm[i]*t,n&&s.createStereoPanner){const h=s.createStereoPanner();h.pan.value=Math.max(-1,Math.min(1,n)),o.connect(l).connect(h).connect(xs)}else o.connect(l).connect(xs);qa++,o.onended=()=>{qa--},o.start()}const Gc=(i,t,e)=>[i,t,e][Math.floor(Math.random()*3)],Dr=()=>.95+Math.random()*.1,_e={cut:(i,t)=>{pn(Gc("sfx_cut_1","sfx_cut_2","sfx_cut_3"),Math.min(1.3,.85+t*.12),Dr(),i*.5)},hit:(i,t)=>pn(Gc("sfx_hit_1","sfx_hit_2","sfx_hit_3"),.8+Math.min(.5,i*2),Dr(),t*.5),draw:()=>pn("sfx_draw",1,Dr()),near:(i,t=0)=>pn(Math.random()<.5?"sfx_near_1":"sfx_near_2",1,t>1?Math.min(1.7,1+t*.045):Dr(),i),dice:()=>pn("sfx_dice"),soup:()=>pn("sfx_soup"),bonk:()=>pn("sfx_bonk"),zone:()=>pn("sfx_zone"),win:()=>pn("sfx_win"),tap:()=>pn("sfx_tap")},om={title:"audio/bgm_title.mp3",run:"audio/bgm_run.mp3"};let ds=null,Ee=null,Xo=null;function Ra(){if(!(ds&&B.music&&!Hu()&&!document.hidden)){Ee==null||Ee.pause();return}Xo!==ds&&(Ee==null||Ee.pause(),Ee=new Audio(om[ds]),Ee.loop=!0,Ee.volume=ds==="run"?.42:.34,Xo=ds),Ee==null||Ee.play().catch(()=>{})}function mn(i,t=!1){if(ds=i,t&&Xo===i&&Ee){const e=6.857142857142857,n=Math.max(1,Math.floor(((Ee.duration||0)-8)/e));Ee.currentTime=Math.floor(Math.random()*n)*e}Ra()}const lm=Ra;function Ws(i){Ee&&(Ee.preservesPitch=!0,Ee.playbackRate=i)}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Zl="170",cm=0,Wc=1,hm=2,Kl=1,Vu=2,Dn=3,ci=0,Ve=1,on=2,si=0,ys=1,Pa=2,$c=3,Xc=4,um=5,Ti=100,dm=101,fm=102,pm=103,mm=104,gm=200,_m=201,vm=202,xm=203,qo=204,Yo=205,ym=206,Mm=207,Sm=208,bm=209,Em=210,wm=211,Tm=212,Am=213,Cm=214,Jo=0,Zo=1,Ko=2,As=3,jo=4,Qo=5,tl=6,el=7,Gu=0,Rm=1,Pm=2,ri=0,Lm=1,Dm=2,Im=3,Wu=4,Um=5,Nm=6,Fm=7,$u=300,Cs=301,Rs=302,nl=303,il=304,Ua=306,vr=1e3,Pi=1001,sl=1002,Ye=1003,Om=1004,Ir=1005,Mn=1006,Ya=1007,Li=1008,Bn=1009,Xu=1010,qu=1011,xr=1012,jl=1013,Fi=1014,Sn=1015,Tr=1016,Ql=1017,tc=1018,Ps=1020,Yu=35902,Ju=1021,Zu=1022,ln=1023,Ku=1024,ju=1025,Ms=1026,Ls=1027,ec=1028,nc=1029,Qu=1030,ic=1031,sc=1033,va=33776,xa=33777,ya=33778,Ma=33779,rl=35840,al=35841,ol=35842,ll=35843,cl=36196,hl=37492,ul=37496,dl=37808,fl=37809,pl=37810,ml=37811,gl=37812,_l=37813,vl=37814,xl=37815,yl=37816,Ml=37817,Sl=37818,bl=37819,El=37820,wl=37821,Sa=36492,Tl=36494,Al=36495,td=36283,Cl=36284,Rl=36285,Pl=36286,Bm=3200,km=3201,ed=0,zm=1,Qn="",Xe="srgb",Us="srgb-linear",Na="linear",de="srgb",$i=7680,qc=519,Hm=512,Vm=513,Gm=514,nd=515,Wm=516,$m=517,Xm=518,qm=519,Ll=35044,Yc="300 es",Un=2e3,La=2001;class Ns{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}}const Le=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ja=Math.PI/180,Dl=180/Math.PI;function Fn(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Le[i&255]+Le[i>>8&255]+Le[i>>16&255]+Le[i>>24&255]+"-"+Le[t&255]+Le[t>>8&255]+"-"+Le[t>>16&15|64]+Le[t>>24&255]+"-"+Le[e&63|128]+Le[e>>8&255]+"-"+Le[e>>16&255]+Le[e>>24&255]+Le[n&255]+Le[n>>8&255]+Le[n>>16&255]+Le[n>>24&255]).toLowerCase()}function Pe(i,t,e){return Math.max(t,Math.min(e,i))}function Ym(i,t){return(i%t+t)%t}function Za(i,t,e){return(1-e)*i+e*t}function vn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function fe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class pt{constructor(t=0,e=0){pt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Pe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Zt{constructor(t,e,n,s,r,a,o,l,c){Zt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],_=s[0],m=s[3],p=s[6],w=s[1],b=s[4],v=s[7],C=s[2],D=s[5],R=s[8];return r[0]=a*_+o*w+l*C,r[3]=a*m+o*b+l*D,r[6]=a*p+o*v+l*R,r[1]=c*_+h*w+u*C,r[4]=c*m+h*b+u*D,r[7]=c*p+h*v+u*R,r[2]=d*_+f*w+g*C,r[5]=d*m+f*b+g*D,r[8]=d*p+f*v+g*R,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=e*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=u*_,t[1]=(s*c-h*n)*_,t[2]=(o*n-s*a)*_,t[3]=d*_,t[4]=(h*e-s*l)*_,t[5]=(s*r-o*e)*_,t[6]=f*_,t[7]=(n*l-c*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Ka.makeScale(t,e)),this}rotate(t){return this.premultiply(Ka.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ka.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ka=new Zt;function id(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function yr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Jm(){const i=yr("canvas");return i.style.display="block",i}const Jc={};function rr(i){i in Jc||(Jc[i]=!0,console.warn(i))}function Zm(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Km(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function jm(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const re={enabled:!0,workingColorSpace:Us,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===de&&(i.r=On(i.r),i.g=On(i.g),i.b=On(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===de&&(i.r=Ss(i.r),i.g=Ss(i.g),i.b=Ss(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Qn?Na:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function On(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ss(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const Zc=[.64,.33,.3,.6,.15,.06],Kc=[.2126,.7152,.0722],jc=[.3127,.329],Qc=new Zt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),th=new Zt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);re.define({[Us]:{primaries:Zc,whitePoint:jc,transfer:Na,toXYZ:Qc,fromXYZ:th,luminanceCoefficients:Kc,workingColorSpaceConfig:{unpackColorSpace:Xe},outputColorSpaceConfig:{drawingBufferColorSpace:Xe}},[Xe]:{primaries:Zc,whitePoint:jc,transfer:de,toXYZ:Qc,fromXYZ:th,luminanceCoefficients:Kc,outputColorSpaceConfig:{drawingBufferColorSpace:Xe}}});let Xi;class Qm{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement=="undefined")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Xi===void 0&&(Xi=yr("canvas")),Xi.width=t.width,Xi.height=t.height;const n=Xi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Xi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement!="undefined"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&t instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&t instanceof ImageBitmap){const e=yr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=On(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(On(e[n]/255)*255):e[n]=On(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let tg=0;class sd{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:tg++}),this.uuid=Fn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(ja(s[a].image)):r.push(ja(s[a]))}else r=ja(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function ja(i){return typeof HTMLImageElement!="undefined"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&i instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&i instanceof ImageBitmap?Qm.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let eg=0;class Ne extends Ns{constructor(t=Ne.DEFAULT_IMAGE,e=Ne.DEFAULT_MAPPING,n=Pi,s=Pi,r=Mn,a=Li,o=ln,l=Bn,c=Ne.DEFAULT_ANISOTROPY,h=Qn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:eg++}),this.uuid=Fn(),this.name="",this.source=new sd(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new pt(0,0),this.repeat=new pt(1,1),this.center=new pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Zt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==$u)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case vr:t.x=t.x-Math.floor(t.x);break;case Pi:t.x=t.x<0?0:1;break;case sl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case vr:t.y=t.y-Math.floor(t.y);break;case Pi:t.y=t.y<0?0:1;break;case sl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ne.DEFAULT_IMAGE=null;Ne.DEFAULT_MAPPING=$u;Ne.DEFAULT_ANISOTROPY=1;class pe{constructor(t=0,e=0,n=0,s=1){pe.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(c+1)/2,v=(f+1)/2,C=(p+1)/2,D=(h+d)/4,R=(u+_)/4,P=(g+m)/4;return b>v&&b>C?b<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(b),s=D/n,r=R/n):v>C?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=D/s,r=P/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=R/r,s=P/r),this.set(n,s,r,e),this}let w=Math.sqrt((m-g)*(m-g)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(w)<.001&&(w=1),this.x=(m-g)/w,this.y=(u-_)/w,this.z=(d-h)/w,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class ng extends Ns{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new pe(0,0,t,e),this.scissorTest=!1,this.viewport=new pe(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Ne(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new sd(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Oi extends ng{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class rd extends Ne{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ye,this.minFilter=Ye,this.wrapR=Pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class ig extends Ne{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ye,this.minFilter=Ye,this.wrapR=Pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Fs{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3];const d=r[a+0],f=r[a+1],g=r[a+2],_=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=_;return}if(u!==_||l!==d||c!==f||h!==g){let m=1-o;const p=l*d+c*f+h*g+u*_,w=p>=0?1:-1,b=1-p*p;if(b>Number.EPSILON){const C=Math.sqrt(b),D=Math.atan2(C,p*w);m=Math.sin(m*D)/C,o=Math.sin(o*D)/C}const v=o*w;if(l=l*m+d*v,c=c*m+f*v,h=h*m+g*v,u=u*m+_*v,m===1-o){const C=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=C,c*=C,h*=C,u*=C}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-o*f,t[e+2]=c*g+h*f+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Pe(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{constructor(t=0,e=0,n=0){I.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(eh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(eh.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Qa.copy(this).projectOnVector(t),this.sub(Qa)}reflect(t){return this.sub(Qa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Pe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Qa=new I,eh=new Fs;class Hi{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(en.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(en.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=en.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,en):en.fromBufferAttribute(r,a),en.applyMatrix4(t.matrixWorld),this.expandByPoint(en);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ur.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ur.copy(n.boundingBox)),Ur.applyMatrix4(t.matrixWorld),this.union(Ur)}const s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,en),en.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter($s),Nr.subVectors(this.max,$s),qi.subVectors(t.a,$s),Yi.subVectors(t.b,$s),Ji.subVectors(t.c,$s),Xn.subVectors(Yi,qi),qn.subVectors(Ji,Yi),pi.subVectors(qi,Ji);let e=[0,-Xn.z,Xn.y,0,-qn.z,qn.y,0,-pi.z,pi.y,Xn.z,0,-Xn.x,qn.z,0,-qn.x,pi.z,0,-pi.x,-Xn.y,Xn.x,0,-qn.y,qn.x,0,-pi.y,pi.x,0];return!to(e,qi,Yi,Ji,Nr)||(e=[1,0,0,0,1,0,0,0,1],!to(e,qi,Yi,Ji,Nr))?!1:(Fr.crossVectors(Xn,qn),e=[Fr.x,Fr.y,Fr.z],to(e,qi,Yi,Ji,Nr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,en).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(en).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(An[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),An[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),An[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),An[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),An[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),An[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),An[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),An[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(An),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const An=[new I,new I,new I,new I,new I,new I,new I,new I],en=new I,Ur=new Hi,qi=new I,Yi=new I,Ji=new I,Xn=new I,qn=new I,pi=new I,$s=new I,Nr=new I,Fr=new I,mi=new I;function to(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){mi.fromArray(i,r);const o=s.x*Math.abs(mi.x)+s.y*Math.abs(mi.y)+s.z*Math.abs(mi.z),l=t.dot(mi),c=e.dot(mi),h=n.dot(mi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const sg=new Hi,Xs=new I,eo=new I;class Ar{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):sg.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Xs.subVectors(t,this.center);const e=Xs.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Xs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(eo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Xs.copy(t.center).add(eo)),this.expandByPoint(Xs.copy(t.center).sub(eo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Cn=new I,no=new I,Or=new I,Yn=new I,io=new I,Br=new I,so=new I;class rg{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Cn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Cn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Cn.copy(this.origin).addScaledVector(this.direction,e),Cn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){no.copy(t).add(e).multiplyScalar(.5),Or.copy(e).sub(t).normalize(),Yn.copy(this.origin).sub(no);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Or),o=Yn.dot(this.direction),l=-Yn.dot(Or),c=Yn.lengthSq(),h=Math.abs(1-a*a);let u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){const _=1/h;u*=_,d*=_,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(no).addScaledVector(Or,d),f}intersectSphere(t,e){Cn.subVectors(t.center,this.origin);const n=Cn.dot(this.direction),s=Cn.dot(Cn)-n*n,r=t.radius*t.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Cn)!==null}intersectTriangle(t,e,n,s,r){io.subVectors(e,t),Br.subVectors(n,t),so.crossVectors(io,Br);let a=this.direction.dot(so),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Yn.subVectors(this.origin,t);const l=o*this.direction.dot(Br.crossVectors(Yn,Br));if(l<0)return null;const c=o*this.direction.dot(io.cross(Yn));if(c<0||l+c>a)return null;const h=-o*Yn.dot(so);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class he{constructor(t,e,n,s,r,a,o,l,c,h,u,d,f,g,_,m){he.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,_,m)}set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,_,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new he().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/Zi.setFromMatrixColumn(t,0).length(),r=1/Zi.setFromMatrixColumn(t,1).length(),a=1/Zi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=a*h,f=a*u,g=o*h,_=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-_*c,e[9]=-o*l,e[2]=_-d*c,e[6]=g+f*c,e[10]=a*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,g=c*h,_=c*u;e[0]=d+_*o,e[4]=g*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=_+d*o,e[10]=a*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,g=c*h,_=c*u;e[0]=d-_*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=_-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const d=a*h,f=a*u,g=o*h,_=o*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+_,e[1]=l*u,e[5]=_*c+d,e[9]=f*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const d=a*l,f=a*c,g=o*l,_=o*c;e[0]=l*h,e[4]=_-d*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-_*u}else if(t.order==="XZY"){const d=a*l,f=a*c,g=o*l,_=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+_,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ag,t,og)}lookAt(t,e,n){const s=this.elements;return We.subVectors(t,e),We.lengthSq()===0&&(We.z=1),We.normalize(),Jn.crossVectors(n,We),Jn.lengthSq()===0&&(Math.abs(n.z)===1?We.x+=1e-4:We.z+=1e-4,We.normalize(),Jn.crossVectors(n,We)),Jn.normalize(),kr.crossVectors(We,Jn),s[0]=Jn.x,s[4]=kr.x,s[8]=We.x,s[1]=Jn.y,s[5]=kr.y,s[9]=We.y,s[2]=Jn.z,s[6]=kr.z,s[10]=We.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],_=n[6],m=n[10],p=n[14],w=n[3],b=n[7],v=n[11],C=n[15],D=s[0],R=s[4],P=s[8],M=s[12],y=s[1],L=s[5],X=s[9],z=s[13],J=s[2],Q=s[6],Z=s[10],tt=s[14],W=s[3],gt=s[7],Mt=s[11],Et=s[15];return r[0]=a*D+o*y+l*J+c*W,r[4]=a*R+o*L+l*Q+c*gt,r[8]=a*P+o*X+l*Z+c*Mt,r[12]=a*M+o*z+l*tt+c*Et,r[1]=h*D+u*y+d*J+f*W,r[5]=h*R+u*L+d*Q+f*gt,r[9]=h*P+u*X+d*Z+f*Mt,r[13]=h*M+u*z+d*tt+f*Et,r[2]=g*D+_*y+m*J+p*W,r[6]=g*R+_*L+m*Q+p*gt,r[10]=g*P+_*X+m*Z+p*Mt,r[14]=g*M+_*z+m*tt+p*Et,r[3]=w*D+b*y+v*J+C*W,r[7]=w*R+b*L+v*Q+C*gt,r[11]=w*P+b*X+v*Z+C*Mt,r[15]=w*M+b*z+v*tt+C*Et,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+r*l*u-s*c*u-r*o*d+n*c*d+s*o*f-n*l*f)+_*(+e*l*f-e*c*d+r*a*d-s*a*f+s*c*h-r*l*h)+m*(+e*c*u-e*o*f-r*a*u+n*a*f+r*o*h-n*c*h)+p*(-s*o*h-e*l*u+e*o*d+s*a*u-n*a*d+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],_=t[13],m=t[14],p=t[15],w=u*m*c-_*d*c+_*l*f-o*m*f-u*l*p+o*d*p,b=g*d*c-h*m*c-g*l*f+a*m*f+h*l*p-a*d*p,v=h*_*c-g*u*c+g*o*f-a*_*f-h*o*p+a*u*p,C=g*u*l-h*_*l-g*o*d+a*_*d+h*o*m-a*u*m,D=e*w+n*b+s*v+r*C;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const R=1/D;return t[0]=w*R,t[1]=(_*d*r-u*m*r-_*s*f+n*m*f+u*s*p-n*d*p)*R,t[2]=(o*m*r-_*l*r+_*s*c-n*m*c-o*s*p+n*l*p)*R,t[3]=(u*l*r-o*d*r-u*s*c+n*d*c+o*s*f-n*l*f)*R,t[4]=b*R,t[5]=(h*m*r-g*d*r+g*s*f-e*m*f-h*s*p+e*d*p)*R,t[6]=(g*l*r-a*m*r-g*s*c+e*m*c+a*s*p-e*l*p)*R,t[7]=(a*d*r-h*l*r+h*s*c-e*d*c-a*s*f+e*l*f)*R,t[8]=v*R,t[9]=(g*u*r-h*_*r-g*n*f+e*_*f+h*n*p-e*u*p)*R,t[10]=(a*_*r-g*o*r+g*n*c-e*_*c-a*n*p+e*o*p)*R,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*f-e*o*f)*R,t[12]=C*R,t[13]=(h*_*s-g*u*s+g*n*d-e*_*d-h*n*m+e*u*m)*R,t[14]=(g*o*s-a*_*s-g*n*l+e*_*l+a*n*m-e*o*m)*R,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*d+e*o*d)*R,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,_=a*h,m=a*u,p=o*u,w=l*c,b=l*h,v=l*u,C=n.x,D=n.y,R=n.z;return s[0]=(1-(_+p))*C,s[1]=(f+v)*C,s[2]=(g-b)*C,s[3]=0,s[4]=(f-v)*D,s[5]=(1-(d+p))*D,s[6]=(m+w)*D,s[7]=0,s[8]=(g+b)*R,s[9]=(m-w)*R,s[10]=(1-(d+_))*R,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=Zi.set(s[0],s[1],s[2]).length();const a=Zi.set(s[4],s[5],s[6]).length(),o=Zi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],nn.copy(this);const c=1/r,h=1/a,u=1/o;return nn.elements[0]*=c,nn.elements[1]*=c,nn.elements[2]*=c,nn.elements[4]*=h,nn.elements[5]*=h,nn.elements[6]*=h,nn.elements[8]*=u,nn.elements[9]*=u,nn.elements[10]*=u,e.setFromRotationMatrix(nn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Un){const l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s);let f,g;if(o===Un)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===La)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Un){const l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),d=(e+t)*c,f=(n+s)*h;let g,_;if(o===Un)g=(a+r)*u,_=-2*u;else if(o===La)g=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Zi=new I,nn=new he,ag=new I(0,0,0),og=new I(1,1,1),Jn=new I,kr=new I,We=new I,nh=new he,ih=new Fs;class bn{constructor(t=0,e=0,n=0,s=bn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Pe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Pe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Pe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Pe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Pe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Pe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return nh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(nh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ih.setFromEuler(this),this.setFromQuaternion(ih,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}bn.DEFAULT_ORDER="XYZ";class ad{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let lg=0;const sh=new I,Ki=new Fs,Rn=new he,zr=new I,qs=new I,cg=new I,hg=new Fs,rh=new I(1,0,0),ah=new I(0,1,0),oh=new I(0,0,1),lh={type:"added"},ug={type:"removed"},ji={type:"childadded",child:null},ro={type:"childremoved",child:null};class Te extends Ns{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lg++}),this.uuid=Fn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Te.DEFAULT_UP.clone();const t=new I,e=new bn,n=new Fs,s=new I(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new he},normalMatrix:{value:new Zt}}),this.matrix=new he,this.matrixWorld=new he,this.matrixAutoUpdate=Te.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Te.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ad,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ki.setFromAxisAngle(t,e),this.quaternion.multiply(Ki),this}rotateOnWorldAxis(t,e){return Ki.setFromAxisAngle(t,e),this.quaternion.premultiply(Ki),this}rotateX(t){return this.rotateOnAxis(rh,t)}rotateY(t){return this.rotateOnAxis(ah,t)}rotateZ(t){return this.rotateOnAxis(oh,t)}translateOnAxis(t,e){return sh.copy(t).applyQuaternion(this.quaternion),this.position.add(sh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(rh,t)}translateY(t){return this.translateOnAxis(ah,t)}translateZ(t){return this.translateOnAxis(oh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Rn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?zr.copy(t):zr.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),qs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Rn.lookAt(qs,zr,this.up):Rn.lookAt(zr,qs,this.up),this.quaternion.setFromRotationMatrix(Rn),s&&(Rn.extractRotation(s.matrixWorld),Ki.setFromRotationMatrix(Rn),this.quaternion.premultiply(Ki.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(lh),ji.child=t,this.dispatchEvent(ji),ji.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(ug),ro.child=t,this.dispatchEvent(ro),ro.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Rn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Rn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Rn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(lh),ji.child=t,this.dispatchEvent(ji),ji.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qs,t,cg),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qs,hg,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}Te.DEFAULT_UP=new I(0,1,0);Te.DEFAULT_MATRIX_AUTO_UPDATE=!0;Te.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const sn=new I,Pn=new I,ao=new I,Ln=new I,Qi=new I,ts=new I,ch=new I,oo=new I,lo=new I,co=new I,ho=new pe,uo=new pe,fo=new pe;class je{constructor(t=new I,e=new I,n=new I){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),sn.subVectors(t,e),s.cross(sn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){sn.subVectors(s,e),Pn.subVectors(n,e),ao.subVectors(t,e);const a=sn.dot(sn),o=sn.dot(Pn),l=sn.dot(ao),c=Pn.dot(Pn),h=Pn.dot(ao),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Ln)===null?!1:Ln.x>=0&&Ln.y>=0&&Ln.x+Ln.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,Ln)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ln.x),l.addScaledVector(a,Ln.y),l.addScaledVector(o,Ln.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return ho.setScalar(0),uo.setScalar(0),fo.setScalar(0),ho.fromBufferAttribute(t,e),uo.fromBufferAttribute(t,n),fo.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(ho,r.x),a.addScaledVector(uo,r.y),a.addScaledVector(fo,r.z),a}static isFrontFacing(t,e,n,s){return sn.subVectors(n,e),Pn.subVectors(t,e),sn.cross(Pn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return sn.subVectors(this.c,this.b),Pn.subVectors(this.a,this.b),sn.cross(Pn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return je.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return je.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return je.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return je.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return je.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let a,o;Qi.subVectors(s,n),ts.subVectors(r,n),oo.subVectors(t,n);const l=Qi.dot(oo),c=ts.dot(oo);if(l<=0&&c<=0)return e.copy(n);lo.subVectors(t,s);const h=Qi.dot(lo),u=ts.dot(lo);if(h>=0&&u<=h)return e.copy(s);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Qi,a);co.subVectors(t,r);const f=Qi.dot(co),g=ts.dot(co);if(g>=0&&f<=g)return e.copy(r);const _=f*c-l*g;if(_<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(ts,o);const m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return ch.subVectors(r,s),o=(u-h)/(u-h+(f-g)),e.copy(s).addScaledVector(ch,o);const p=1/(m+_+d);return a=_*p,o=d*p,e.copy(n).addScaledVector(Qi,a).addScaledVector(ts,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const od={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zn={h:0,s:0,l:0},Hr={h:0,s:0,l:0};function po(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Kt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Xe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,re.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=re.workingColorSpace){return this.r=t,this.g=e,this.b=n,re.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=re.workingColorSpace){if(t=Ym(t,1),e=Pe(e,0,1),n=Pe(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=po(a,r,t+1/3),this.g=po(a,r,t),this.b=po(a,r,t-1/3)}return re.toWorkingColorSpace(this,s),this}setStyle(t,e=Xe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Xe){const n=od[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=On(t.r),this.g=On(t.g),this.b=On(t.b),this}copyLinearToSRGB(t){return this.r=Ss(t.r),this.g=Ss(t.g),this.b=Ss(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Xe){return re.fromWorkingColorSpace(De.copy(this),t),Math.round(Pe(De.r*255,0,255))*65536+Math.round(Pe(De.g*255,0,255))*256+Math.round(Pe(De.b*255,0,255))}getHexString(t=Xe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=re.workingColorSpace){re.fromWorkingColorSpace(De.copy(this),e);const n=De.r,s=De.g,r=De.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=re.workingColorSpace){return re.fromWorkingColorSpace(De.copy(this),e),t.r=De.r,t.g=De.g,t.b=De.b,t}getStyle(t=Xe){re.fromWorkingColorSpace(De.copy(this),t);const e=De.r,n=De.g,s=De.b;return t!==Xe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Zn),this.setHSL(Zn.h+t,Zn.s+e,Zn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Zn),t.getHSL(Hr);const n=Za(Zn.h,Hr.h,e),s=Za(Zn.s,Hr.s,e),r=Za(Zn.l,Hr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const De=new Kt;Kt.NAMES=od;let dg=0;class Os extends Ns{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:dg++}),this.uuid=Fn(),this.name="",this.blending=ys,this.side=ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=qo,this.blendDst=Yo,this.blendEquation=Ti,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Kt(0,0,0),this.blendAlpha=0,this.depthFunc=As,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=qc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=$i,this.stencilZFail=$i,this.stencilZPass=$i,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ys&&(n.blending=this.blending),this.side!==ci&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==qo&&(n.blendSrc=this.blendSrc),this.blendDst!==Yo&&(n.blendDst=this.blendDst),this.blendEquation!==Ti&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==As&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==qc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==$i&&(n.stencilFail=this.stencilFail),this.stencilZFail!==$i&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==$i&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class ps extends Os{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bn,this.combine=Gu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ve=new I,Vr=new pt;class Qe{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ll,this.updateRanges=[],this.gpuType=Sn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Vr.fromBufferAttribute(this,e),Vr.applyMatrix3(t),this.setXY(e,Vr.x,Vr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix3(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix4(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.applyNormalMatrix(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.transformDirection(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=vn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=fe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=vn(e,this.array)),e}setX(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=vn(e,this.array)),e}setY(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=vn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=vn(e,this.array)),e}setW(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array),r=fe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ll&&(t.usage=this.usage),t}}class ld extends Qe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class cd extends Qe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ze extends Qe{constructor(t,e,n){super(new Float32Array(t),e,n)}}let fg=0;const Ke=new he,mo=new Te,es=new I,$e=new Hi,Ys=new Hi,be=new I;class hn extends Ns{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fg++}),this.uuid=Fn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(id(t)?cd:ld)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Zt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ke.makeRotationFromQuaternion(t),this.applyMatrix4(Ke),this}rotateX(t){return Ke.makeRotationX(t),this.applyMatrix4(Ke),this}rotateY(t){return Ke.makeRotationY(t),this.applyMatrix4(Ke),this}rotateZ(t){return Ke.makeRotationZ(t),this.applyMatrix4(Ke),this}translate(t,e,n){return Ke.makeTranslation(t,e,n),this.applyMatrix4(Ke),this}scale(t,e,n){return Ke.makeScale(t,e,n),this.applyMatrix4(Ke),this}lookAt(t){return mo.lookAt(t),mo.updateMatrix(),this.applyMatrix4(mo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(es).negate(),this.translate(es.x,es.y,es.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ze(n,3))}else{for(let n=0,s=e.count;n<s;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Hi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];$e.setFromBufferAttribute(r),this.morphTargetsRelative?(be.addVectors(this.boundingBox.min,$e.min),this.boundingBox.expandByPoint(be),be.addVectors(this.boundingBox.max,$e.max),this.boundingBox.expandByPoint(be)):(this.boundingBox.expandByPoint($e.min),this.boundingBox.expandByPoint($e.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ar);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){const n=this.boundingSphere.center;if($e.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];Ys.setFromBufferAttribute(o),this.morphTargetsRelative?(be.addVectors($e.min,Ys.min),$e.expandByPoint(be),be.addVectors($e.max,Ys.max),$e.expandByPoint(be)):($e.expandByPoint(Ys.min),$e.expandByPoint(Ys.max))}$e.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)be.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(be));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)be.fromBufferAttribute(o,c),l&&(es.fromBufferAttribute(t,c),be.add(es)),s=Math.max(s,n.distanceToSquared(be))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Qe(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<n.count;P++)o[P]=new I,l[P]=new I;const c=new I,h=new I,u=new I,d=new pt,f=new pt,g=new pt,_=new I,m=new I;function p(P,M,y){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,M),u.fromBufferAttribute(n,y),d.fromBufferAttribute(r,P),f.fromBufferAttribute(r,M),g.fromBufferAttribute(r,y),h.sub(c),u.sub(c),f.sub(d),g.sub(d);const L=1/(f.x*g.y-g.x*f.y);isFinite(L)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(L),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(L),o[P].add(_),o[M].add(_),o[y].add(_),l[P].add(m),l[M].add(m),l[y].add(m))}let w=this.groups;w.length===0&&(w=[{start:0,count:t.count}]);for(let P=0,M=w.length;P<M;++P){const y=w[P],L=y.start,X=y.count;for(let z=L,J=L+X;z<J;z+=3)p(t.getX(z+0),t.getX(z+1),t.getX(z+2))}const b=new I,v=new I,C=new I,D=new I;function R(P){C.fromBufferAttribute(s,P),D.copy(C);const M=o[P];b.copy(M),b.sub(C.multiplyScalar(C.dot(M))).normalize(),v.crossVectors(D,M);const L=v.dot(l[P])<0?-1:1;a.setXYZW(P,b.x,b.y,b.z,L)}for(let P=0,M=w.length;P<M;++P){const y=w[P],L=y.start,X=y.count;for(let z=L,J=L+X;z<J;z+=3)R(t.getX(z+0)),R(t.getX(z+1)),R(t.getX(z+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Qe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new I,r=new I,a=new I,o=new I,l=new I,c=new I,h=new I,u=new I;if(t)for(let d=0,f=t.count;d<f;d+=3){const g=t.getX(d+0),_=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)be.fromBufferAttribute(t,e),be.normalize(),t.setXYZ(e,be.x,be.y,be.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,g=0;for(let _=0,m=l.length;_<m;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new Qe(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new hn,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const hh=new he,gi=new rg,Gr=new Ar,uh=new I,Wr=new I,$r=new I,Xr=new I,go=new I,qr=new I,dh=new I,Yr=new I;class oe extends Te{constructor(t=new hn,e=new ps){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const o=this.morphTargetInfluences;if(r&&o){qr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(go.fromBufferAttribute(u,t),a?qr.addScaledVector(go,h):qr.addScaledVector(go.sub(e),h))}e.add(qr)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Gr.copy(n.boundingSphere),Gr.applyMatrix4(r),gi.copy(t.ray).recast(t.near),!(Gr.containsPoint(gi.origin)===!1&&(gi.intersectSphere(Gr,uh)===null||gi.origin.distanceToSquared(uh)>(t.far-t.near)**2))&&(hh.copy(r).invert(),gi.copy(t.ray).applyMatrix4(hh),!(n.boundingBox!==null&&gi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,gi)))}_computeIntersections(t,e,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=a[m.materialIndex],w=Math.max(m.start,f.start),b=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let v=w,C=b;v<C;v+=3){const D=o.getX(v),R=o.getX(v+1),P=o.getX(v+2);s=Jr(this,p,t,n,c,h,u,D,R,P),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const w=o.getX(m),b=o.getX(m+1),v=o.getX(m+2);s=Jr(this,a,t,n,c,h,u,w,b,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=a[m.materialIndex],w=Math.max(m.start,f.start),b=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let v=w,C=b;v<C;v+=3){const D=v,R=v+1,P=v+2;s=Jr(this,p,t,n,c,h,u,D,R,P),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const w=m,b=m+1,v=m+2;s=Jr(this,a,t,n,c,h,u,w,b,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function pg(i,t,e,n,s,r,a,o){let l;if(t.side===Ve?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===ci,o),l===null)return null;Yr.copy(o),Yr.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(Yr);return c<e.near||c>e.far?null:{distance:c,point:Yr.clone(),object:i}}function Jr(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Wr),i.getVertexPosition(l,$r),i.getVertexPosition(c,Xr);const h=pg(i,t,e,n,Wr,$r,Xr,dh);if(h){const u=new I;je.getBarycoord(dh,Wr,$r,Xr,u),s&&(h.uv=je.getInterpolatedAttribute(s,o,l,c,u,new pt)),r&&(h.uv1=je.getInterpolatedAttribute(r,o,l,c,u,new pt)),a&&(h.normal=je.getInterpolatedAttribute(a,o,l,c,u,new I),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new I,materialIndex:0};je.getNormal(Wr,$r,Xr,d.normal),h.face=d,h.barycoord=u}return h}class Bs extends hn{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,s,a,2),g("x","z","y",1,-1,t,n,-e,s,a,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ze(c,3)),this.setAttribute("normal",new ze(h,3)),this.setAttribute("uv",new ze(u,2));function g(_,m,p,w,b,v,C,D,R,P,M){const y=v/R,L=C/P,X=v/2,z=C/2,J=D/2,Q=R+1,Z=P+1;let tt=0,W=0;const gt=new I;for(let Mt=0;Mt<Z;Mt++){const Et=Mt*L-z;for(let $t=0;$t<Q;$t++){const ee=$t*y-X;gt[_]=ee*w,gt[m]=Et*b,gt[p]=J,c.push(gt.x,gt.y,gt.z),gt[_]=0,gt[m]=0,gt[p]=D>0?1:-1,h.push(gt.x,gt.y,gt.z),u.push($t/R),u.push(1-Mt/P),tt+=1}}for(let Mt=0;Mt<P;Mt++)for(let Et=0;Et<R;Et++){const $t=d+Et+Q*Mt,ee=d+Et+Q*(Mt+1),Y=d+(Et+1)+Q*(Mt+1),rt=d+(Et+1)+Q*Mt;l.push($t,ee,rt),l.push(ee,Y,rt),W+=6}o.addGroup(f,W,M),f+=W,d+=tt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Bs(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Ds(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function ke(i){const t={};for(let e=0;e<i.length;e++){const n=Ds(i[e]);for(const s in n)t[s]=n[s]}return t}function mg(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function hd(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:re.workingColorSpace}const gg={clone:Ds,merge:ke};var _g=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class En extends Os{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_g,this.fragmentShader=vg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ds(t.uniforms),this.uniformsGroups=mg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class ud extends Te{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new he,this.projectionMatrix=new he,this.projectionMatrixInverse=new he,this.coordinateSystem=Un}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Kn=new I,fh=new pt,ph=new pt;class qe extends ud{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Dl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Ja*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Dl*2*Math.atan(Math.tan(Ja*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Kn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Kn.x,Kn.y).multiplyScalar(-t/Kn.z),Kn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Kn.x,Kn.y).multiplyScalar(-t/Kn.z)}getViewSize(t,e){return this.getViewBounds(t,fh,ph),e.subVectors(ph,fh)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Ja*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ns=-90,is=1;class xg extends Te{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new qe(ns,is,t,e);s.layers=this.layers,this.add(s);const r=new qe(ns,is,t,e);r.layers=this.layers,this.add(r);const a=new qe(ns,is,t,e);a.layers=this.layers,this.add(a);const o=new qe(ns,is,t,e);o.layers=this.layers,this.add(o);const l=new qe(ns,is,t,e);l.layers=this.layers,this.add(l);const c=new qe(ns,is,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===Un)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===La)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class dd extends Ne{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Cs,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class yg extends Oi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new dd(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Mn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Bs(5,5,5),r=new En({name:"CubemapFromEquirect",uniforms:Ds(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ve,blending:si});r.uniforms.tEquirect.value=e;const a=new oe(s,r),o=e.minFilter;return e.minFilter===Li&&(e.minFilter=Mn),new xg(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}}const _o=new I,Mg=new I,Sg=new Zt;class Si{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=_o.subVectors(n,e).cross(Mg.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(_o),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Sg.getNormalMatrix(t),s=this.coplanarPoint(_o).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const _i=new Ar,Zr=new I;class rc{constructor(t=new Si,e=new Si,n=new Si,s=new Si,r=new Si,a=new Si){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Un){const n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],_=s[10],m=s[11],p=s[12],w=s[13],b=s[14],v=s[15];if(n[0].setComponents(l-r,d-c,m-f,v-p).normalize(),n[1].setComponents(l+r,d+c,m+f,v+p).normalize(),n[2].setComponents(l+a,d+h,m+g,v+w).normalize(),n[3].setComponents(l-a,d-h,m-g,v-w).normalize(),n[4].setComponents(l-o,d-u,m-_,v-b).normalize(),e===Un)n[5].setComponents(l+o,d+u,m+_,v+b).normalize();else if(e===La)n[5].setComponents(o,u,_,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),_i.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),_i.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(_i)}intersectsSprite(t){return _i.center.set(0,0,0),_i.radius=.7071067811865476,_i.applyMatrix4(t.matrixWorld),this.intersectsSphere(_i)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Zr.x=s.normal.x>0?t.max.x:t.min.x,Zr.y=s.normal.y>0?t.max.y:t.min.y,Zr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Zr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function fd(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function bg(i){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){const g=u[d],_=u[f];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++d,u[d]=_)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){const _=u[f];i.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}class Ce extends hn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,d=e/l,f=[],g=[],_=[],m=[];for(let p=0;p<h;p++){const w=p*d-a;for(let b=0;b<c;b++){const v=b*u-r;g.push(v,-w,0),_.push(0,0,1),m.push(b/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let w=0;w<o;w++){const b=w+c*p,v=w+c*(p+1),C=w+1+c*(p+1),D=w+1+c*p;f.push(b,v,D),f.push(v,C,D)}this.setIndex(f),this.setAttribute("position",new ze(g,3)),this.setAttribute("normal",new ze(_,3)),this.setAttribute("uv",new ze(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ce(t.width,t.height,t.widthSegments,t.heightSegments)}}var Eg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,wg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Tg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ag=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Cg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Rg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Pg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Lg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Dg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Ig=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ug=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ng=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Og=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,kg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,zg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Vg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Gg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Wg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$g=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Xg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,qg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Yg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Jg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Zg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Kg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,jg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Qg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,t_="gl_FragColor = linearToOutputTexel( gl_FragColor );",e_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,n_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,i_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,s_=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,r_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,a_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,o_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,l_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,c_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,h_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,u_=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,d_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,f_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,p_=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,m_=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,g_=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,__=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,v_=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,x_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,y_=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,M_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,S_=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,b_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,E_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,w_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,T_=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,A_=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,C_=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,R_=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,P_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,L_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,D_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,I_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,U_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,N_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,F_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,O_=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,B_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,k_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,z_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,H_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,V_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,G_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,W_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,X_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,q_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Y_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,J_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Z_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,K_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,j_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Q_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,t0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,e0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,n0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,i0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,s0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,r0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,a0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,o0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,l0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,c0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,h0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,u0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,d0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,f0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,p0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,m0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,g0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,_0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,v0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,x0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,y0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,M0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,S0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const b0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,E0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,w0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,T0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,A0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,C0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,R0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,P0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,L0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,D0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,I0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,U0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,N0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,F0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,O0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,B0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,k0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,z0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,H0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,V0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,G0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,W0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,X0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,q0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Y0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,J0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Z0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,K0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,j0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Q0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,tv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ev=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,nv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qt={alphahash_fragment:Eg,alphahash_pars_fragment:wg,alphamap_fragment:Tg,alphamap_pars_fragment:Ag,alphatest_fragment:Cg,alphatest_pars_fragment:Rg,aomap_fragment:Pg,aomap_pars_fragment:Lg,batching_pars_vertex:Dg,batching_vertex:Ig,begin_vertex:Ug,beginnormal_vertex:Ng,bsdfs:Fg,iridescence_fragment:Og,bumpmap_pars_fragment:Bg,clipping_planes_fragment:kg,clipping_planes_pars_fragment:zg,clipping_planes_pars_vertex:Hg,clipping_planes_vertex:Vg,color_fragment:Gg,color_pars_fragment:Wg,color_pars_vertex:$g,color_vertex:Xg,common:qg,cube_uv_reflection_fragment:Yg,defaultnormal_vertex:Jg,displacementmap_pars_vertex:Zg,displacementmap_vertex:Kg,emissivemap_fragment:jg,emissivemap_pars_fragment:Qg,colorspace_fragment:t_,colorspace_pars_fragment:e_,envmap_fragment:n_,envmap_common_pars_fragment:i_,envmap_pars_fragment:s_,envmap_pars_vertex:r_,envmap_physical_pars_fragment:g_,envmap_vertex:a_,fog_vertex:o_,fog_pars_vertex:l_,fog_fragment:c_,fog_pars_fragment:h_,gradientmap_pars_fragment:u_,lightmap_pars_fragment:d_,lights_lambert_fragment:f_,lights_lambert_pars_fragment:p_,lights_pars_begin:m_,lights_toon_fragment:__,lights_toon_pars_fragment:v_,lights_phong_fragment:x_,lights_phong_pars_fragment:y_,lights_physical_fragment:M_,lights_physical_pars_fragment:S_,lights_fragment_begin:b_,lights_fragment_maps:E_,lights_fragment_end:w_,logdepthbuf_fragment:T_,logdepthbuf_pars_fragment:A_,logdepthbuf_pars_vertex:C_,logdepthbuf_vertex:R_,map_fragment:P_,map_pars_fragment:L_,map_particle_fragment:D_,map_particle_pars_fragment:I_,metalnessmap_fragment:U_,metalnessmap_pars_fragment:N_,morphinstance_vertex:F_,morphcolor_vertex:O_,morphnormal_vertex:B_,morphtarget_pars_vertex:k_,morphtarget_vertex:z_,normal_fragment_begin:H_,normal_fragment_maps:V_,normal_pars_fragment:G_,normal_pars_vertex:W_,normal_vertex:$_,normalmap_pars_fragment:X_,clearcoat_normal_fragment_begin:q_,clearcoat_normal_fragment_maps:Y_,clearcoat_pars_fragment:J_,iridescence_pars_fragment:Z_,opaque_fragment:K_,packing:j_,premultiplied_alpha_fragment:Q_,project_vertex:t0,dithering_fragment:e0,dithering_pars_fragment:n0,roughnessmap_fragment:i0,roughnessmap_pars_fragment:s0,shadowmap_pars_fragment:r0,shadowmap_pars_vertex:a0,shadowmap_vertex:o0,shadowmask_pars_fragment:l0,skinbase_vertex:c0,skinning_pars_vertex:h0,skinning_vertex:u0,skinnormal_vertex:d0,specularmap_fragment:f0,specularmap_pars_fragment:p0,tonemapping_fragment:m0,tonemapping_pars_fragment:g0,transmission_fragment:_0,transmission_pars_fragment:v0,uv_pars_fragment:x0,uv_pars_vertex:y0,uv_vertex:M0,worldpos_vertex:S0,background_vert:b0,background_frag:E0,backgroundCube_vert:w0,backgroundCube_frag:T0,cube_vert:A0,cube_frag:C0,depth_vert:R0,depth_frag:P0,distanceRGBA_vert:L0,distanceRGBA_frag:D0,equirect_vert:I0,equirect_frag:U0,linedashed_vert:N0,linedashed_frag:F0,meshbasic_vert:O0,meshbasic_frag:B0,meshlambert_vert:k0,meshlambert_frag:z0,meshmatcap_vert:H0,meshmatcap_frag:V0,meshnormal_vert:G0,meshnormal_frag:W0,meshphong_vert:$0,meshphong_frag:X0,meshphysical_vert:q0,meshphysical_frag:Y0,meshtoon_vert:J0,meshtoon_frag:Z0,points_vert:K0,points_frag:j0,shadow_vert:Q0,shadow_frag:tv,sprite_vert:ev,sprite_frag:nv},yt={common:{diffuse:{value:new Kt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Zt}},envmap:{envMap:{value:null},envMapRotation:{value:new Zt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Zt},normalScale:{value:new pt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Kt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Kt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0},uvTransform:{value:new Zt}},sprite:{diffuse:{value:new Kt(16777215)},opacity:{value:1},center:{value:new pt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}}},_n={basic:{uniforms:ke([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.fog]),vertexShader:Qt.meshbasic_vert,fragmentShader:Qt.meshbasic_frag},lambert:{uniforms:ke([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new Kt(0)}}]),vertexShader:Qt.meshlambert_vert,fragmentShader:Qt.meshlambert_frag},phong:{uniforms:ke([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new Kt(0)},specular:{value:new Kt(1118481)},shininess:{value:30}}]),vertexShader:Qt.meshphong_vert,fragmentShader:Qt.meshphong_frag},standard:{uniforms:ke([yt.common,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.roughnessmap,yt.metalnessmap,yt.fog,yt.lights,{emissive:{value:new Kt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag},toon:{uniforms:ke([yt.common,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.gradientmap,yt.fog,yt.lights,{emissive:{value:new Kt(0)}}]),vertexShader:Qt.meshtoon_vert,fragmentShader:Qt.meshtoon_frag},matcap:{uniforms:ke([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,{matcap:{value:null}}]),vertexShader:Qt.meshmatcap_vert,fragmentShader:Qt.meshmatcap_frag},points:{uniforms:ke([yt.points,yt.fog]),vertexShader:Qt.points_vert,fragmentShader:Qt.points_frag},dashed:{uniforms:ke([yt.common,yt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qt.linedashed_vert,fragmentShader:Qt.linedashed_frag},depth:{uniforms:ke([yt.common,yt.displacementmap]),vertexShader:Qt.depth_vert,fragmentShader:Qt.depth_frag},normal:{uniforms:ke([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,{opacity:{value:1}}]),vertexShader:Qt.meshnormal_vert,fragmentShader:Qt.meshnormal_frag},sprite:{uniforms:ke([yt.sprite,yt.fog]),vertexShader:Qt.sprite_vert,fragmentShader:Qt.sprite_frag},background:{uniforms:{uvTransform:{value:new Zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qt.background_vert,fragmentShader:Qt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Zt}},vertexShader:Qt.backgroundCube_vert,fragmentShader:Qt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qt.cube_vert,fragmentShader:Qt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qt.equirect_vert,fragmentShader:Qt.equirect_frag},distanceRGBA:{uniforms:ke([yt.common,yt.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qt.distanceRGBA_vert,fragmentShader:Qt.distanceRGBA_frag},shadow:{uniforms:ke([yt.lights,yt.fog,{color:{value:new Kt(0)},opacity:{value:1}}]),vertexShader:Qt.shadow_vert,fragmentShader:Qt.shadow_frag}};_n.physical={uniforms:ke([_n.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Zt},clearcoatNormalScale:{value:new pt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Zt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Zt},sheen:{value:0},sheenColor:{value:new Kt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Zt},transmissionSamplerSize:{value:new pt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Zt},attenuationDistance:{value:0},attenuationColor:{value:new Kt(0)},specularColor:{value:new Kt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Zt},anisotropyVector:{value:new pt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Zt}}]),vertexShader:Qt.meshphysical_vert,fragmentShader:Qt.meshphysical_frag};const Kr={r:0,b:0,g:0},vi=new bn,iv=new he;function sv(i,t,e,n,s,r,a){const o=new Kt(0);let l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(w){let b=w.isScene===!0?w.background:null;return b&&b.isTexture&&(b=(w.backgroundBlurriness>0?e:t).get(b)),b}function _(w){let b=!1;const v=g(w);v===null?p(o,l):v&&v.isColor&&(p(v,1),b=!0);const C=i.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,a):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||b)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(w,b){const v=g(b);v&&(v.isCubeTexture||v.mapping===Ua)?(h===void 0&&(h=new oe(new Bs(1,1,1),new En({name:"BackgroundCubeMaterial",uniforms:Ds(_n.backgroundCube.uniforms),vertexShader:_n.backgroundCube.vertexShader,fragmentShader:_n.backgroundCube.fragmentShader,side:Ve,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(C,D,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),vi.copy(b.backgroundRotation),vi.x*=-1,vi.y*=-1,vi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(vi.y*=-1,vi.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(iv.makeRotationFromEuler(vi)),h.material.toneMapped=re.getTransfer(v.colorSpace)!==de,(u!==v||d!==v.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=v,d=v.version,f=i.toneMapping),h.layers.enableAll(),w.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new oe(new Ce(2,2),new En({name:"BackgroundMaterial",uniforms:Ds(_n.background.uniforms),vertexShader:_n.background.vertexShader,fragmentShader:_n.background.fragmentShader,side:ci,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=re.getTransfer(v.colorSpace)!==de,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||d!==v.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=v,d=v.version,f=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null))}function p(w,b){w.getRGB(Kr,hd(i)),n.buffers.color.setClear(Kr.r,Kr.g,Kr.b,b,a)}return{getClearColor:function(){return o},setClearColor:function(w,b=1){o.set(w),l=b,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(w){l=w,p(o,l)},render:_,addToRenderList:m}}function rv(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,a=!1;function o(y,L,X,z,J){let Q=!1;const Z=u(z,X,L);r!==Z&&(r=Z,c(r.object)),Q=f(y,z,X,J),Q&&g(y,z,X,J),J!==null&&t.update(J,i.ELEMENT_ARRAY_BUFFER),(Q||a)&&(a=!1,v(y,L,X,z),J!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(J).buffer))}function l(){return i.createVertexArray()}function c(y){return i.bindVertexArray(y)}function h(y){return i.deleteVertexArray(y)}function u(y,L,X){const z=X.wireframe===!0;let J=n[y.id];J===void 0&&(J={},n[y.id]=J);let Q=J[L.id];Q===void 0&&(Q={},J[L.id]=Q);let Z=Q[z];return Z===void 0&&(Z=d(l()),Q[z]=Z),Z}function d(y){const L=[],X=[],z=[];for(let J=0;J<e;J++)L[J]=0,X[J]=0,z[J]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:X,attributeDivisors:z,object:y,attributes:{},index:null}}function f(y,L,X,z){const J=r.attributes,Q=L.attributes;let Z=0;const tt=X.getAttributes();for(const W in tt)if(tt[W].location>=0){const Mt=J[W];let Et=Q[W];if(Et===void 0&&(W==="instanceMatrix"&&y.instanceMatrix&&(Et=y.instanceMatrix),W==="instanceColor"&&y.instanceColor&&(Et=y.instanceColor)),Mt===void 0||Mt.attribute!==Et||Et&&Mt.data!==Et.data)return!0;Z++}return r.attributesNum!==Z||r.index!==z}function g(y,L,X,z){const J={},Q=L.attributes;let Z=0;const tt=X.getAttributes();for(const W in tt)if(tt[W].location>=0){let Mt=Q[W];Mt===void 0&&(W==="instanceMatrix"&&y.instanceMatrix&&(Mt=y.instanceMatrix),W==="instanceColor"&&y.instanceColor&&(Mt=y.instanceColor));const Et={};Et.attribute=Mt,Mt&&Mt.data&&(Et.data=Mt.data),J[W]=Et,Z++}r.attributes=J,r.attributesNum=Z,r.index=z}function _(){const y=r.newAttributes;for(let L=0,X=y.length;L<X;L++)y[L]=0}function m(y){p(y,0)}function p(y,L){const X=r.newAttributes,z=r.enabledAttributes,J=r.attributeDivisors;X[y]=1,z[y]===0&&(i.enableVertexAttribArray(y),z[y]=1),J[y]!==L&&(i.vertexAttribDivisor(y,L),J[y]=L)}function w(){const y=r.newAttributes,L=r.enabledAttributes;for(let X=0,z=L.length;X<z;X++)L[X]!==y[X]&&(i.disableVertexAttribArray(X),L[X]=0)}function b(y,L,X,z,J,Q,Z){Z===!0?i.vertexAttribIPointer(y,L,X,J,Q):i.vertexAttribPointer(y,L,X,z,J,Q)}function v(y,L,X,z){_();const J=z.attributes,Q=X.getAttributes(),Z=L.defaultAttributeValues;for(const tt in Q){const W=Q[tt];if(W.location>=0){let gt=J[tt];if(gt===void 0&&(tt==="instanceMatrix"&&y.instanceMatrix&&(gt=y.instanceMatrix),tt==="instanceColor"&&y.instanceColor&&(gt=y.instanceColor)),gt!==void 0){const Mt=gt.normalized,Et=gt.itemSize,$t=t.get(gt);if($t===void 0)continue;const ee=$t.buffer,Y=$t.type,rt=$t.bytesPerElement,Pt=Y===i.INT||Y===i.UNSIGNED_INT||gt.gpuType===jl;if(gt.isInterleavedBufferAttribute){const ut=gt.data,Ft=ut.stride,zt=gt.offset;if(ut.isInstancedInterleavedBuffer){for(let Bt=0;Bt<W.locationSize;Bt++)p(W.location+Bt,ut.meshPerAttribute);y.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let Bt=0;Bt<W.locationSize;Bt++)m(W.location+Bt);i.bindBuffer(i.ARRAY_BUFFER,ee);for(let Bt=0;Bt<W.locationSize;Bt++)b(W.location+Bt,Et/W.locationSize,Y,Mt,Ft*rt,(zt+Et/W.locationSize*Bt)*rt,Pt)}else{if(gt.isInstancedBufferAttribute){for(let ut=0;ut<W.locationSize;ut++)p(W.location+ut,gt.meshPerAttribute);y.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=gt.meshPerAttribute*gt.count)}else for(let ut=0;ut<W.locationSize;ut++)m(W.location+ut);i.bindBuffer(i.ARRAY_BUFFER,ee);for(let ut=0;ut<W.locationSize;ut++)b(W.location+ut,Et/W.locationSize,Y,Mt,Et*rt,Et/W.locationSize*ut*rt,Pt)}}else if(Z!==void 0){const Mt=Z[tt];if(Mt!==void 0)switch(Mt.length){case 2:i.vertexAttrib2fv(W.location,Mt);break;case 3:i.vertexAttrib3fv(W.location,Mt);break;case 4:i.vertexAttrib4fv(W.location,Mt);break;default:i.vertexAttrib1fv(W.location,Mt)}}}}w()}function C(){P();for(const y in n){const L=n[y];for(const X in L){const z=L[X];for(const J in z)h(z[J].object),delete z[J];delete L[X]}delete n[y]}}function D(y){if(n[y.id]===void 0)return;const L=n[y.id];for(const X in L){const z=L[X];for(const J in z)h(z[J].object),delete z[J];delete L[X]}delete n[y.id]}function R(y){for(const L in n){const X=n[L];if(X[y.id]===void 0)continue;const z=X[y.id];for(const J in z)h(z[J].object),delete z[J];delete X[y.id]}}function P(){M(),a=!0,r!==s&&(r=s,c(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:M,dispose:C,releaseStatesOfGeometry:D,releaseStatesOfProgram:R,initAttributes:_,enableAttribute:m,disableUnusedAttributes:w}}function av(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)a(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_]*d[_];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function ov(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const R=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(R){return!(R!==ln&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){const P=R===Tr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==Bn&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Sn&&!P)}function l(R){if(R==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),w=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),b=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=g>0,D=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:w,maxVaryings:b,maxFragmentUniforms:v,vertexTextures:C,maxSamples:D}}function lv(i){const t=this;let e=null,n=0,s=!1,r=!1;const a=new Si,o=new Zt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{const w=r?0:n,b=w*4;let v=p.clippingState||null;l.value=v,v=h(g,d,b,f);for(let C=0;C!==b;++C)v[C]=e[C];p.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=w}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){const _=u!==null?u.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const p=f+_*4,w=d.matrixWorldInverse;o.getNormalMatrix(w),(m===null||m.length<p)&&(m=new Float32Array(p));for(let b=0,v=f;b!==_;++b,v+=4)a.copy(u[b]).applyMatrix4(w,o),a.normal.toArray(m,v),m[v+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function cv(i){let t=new WeakMap;function e(a,o){return o===nl?a.mapping=Cs:o===il&&(a.mapping=Rs),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===nl||o===il)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new yg(l.height);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class pd extends ud{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const ms=4,mh=[.125,.215,.35,.446,.526,.582],Ai=20,vo=new pd,gh=new Kt;let xo=null,yo=0,Mo=0,So=!1;const bi=(1+Math.sqrt(5))/2,ss=1/bi,_h=[new I(-bi,ss,0),new I(bi,ss,0),new I(-ss,0,bi),new I(ss,0,bi),new I(0,bi,-ss),new I(0,bi,ss),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)];class vh{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){xo=this._renderer.getRenderTarget(),yo=this._renderer.getActiveCubeFace(),Mo=this._renderer.getActiveMipmapLevel(),So=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Mh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=yh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(xo,yo,Mo),this._renderer.xr.enabled=So,t.scissorTest=!1,jr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Cs||t.mapping===Rs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),xo=this._renderer.getRenderTarget(),yo=this._renderer.getActiveCubeFace(),Mo=this._renderer.getActiveMipmapLevel(),So=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Mn,minFilter:Mn,generateMipmaps:!1,type:Tr,format:ln,colorSpace:Us,depthBuffer:!1},s=xh(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=xh(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=hv(r)),this._blurMaterial=uv(r,t,e)}return s}_compileMaterial(t){const e=new oe(this._lodPlanes[0],t);this._renderer.compile(e,vo)}_sceneToCubeUV(t,e,n,s){const o=new qe(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(gh),h.toneMapping=ri,h.autoClear=!1;const f=new ps({name:"PMREM.Background",side:Ve,depthWrite:!1,depthTest:!1}),g=new oe(new Bs,f);let _=!1;const m=t.background;m?m.isColor&&(f.color.copy(m),t.background=null,_=!0):(f.color.copy(gh),_=!0);for(let p=0;p<6;p++){const w=p%3;w===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):w===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));const b=this._cubeSize;jr(s,w*b,p>2?b:0,b,b),h.setRenderTarget(s),_&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Cs||t.mapping===Rs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Mh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=yh());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new oe(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;jr(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,vo)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=_h[(s-r-1)%_h.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new oe(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Ai-1),_=r/g,m=isFinite(r)?1+Math.floor(h*_):Ai;m>Ai&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ai}`);const p=[];let w=0;for(let R=0;R<Ai;++R){const P=R/_,M=Math.exp(-P*P/2);p.push(M),R===0?w+=M:R<m&&(w+=2*M)}for(let R=0;R<p.length;R++)p[R]=p[R]/w;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:b}=this;d.dTheta.value=g,d.mipInt.value=b-n;const v=this._sizeLods[s],C=3*v*(s>b-ms?s-b+ms:0),D=4*(this._cubeSize-v);jr(e,C,D,3*v,2*v),l.setRenderTarget(e),l.render(u,vo)}}function hv(i){const t=[],e=[],n=[];let s=i;const r=i-ms+1+mh.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);e.push(o);let l=1/o;a>i-ms?l=mh[a-i+ms-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,_=3,m=2,p=1,w=new Float32Array(_*g*f),b=new Float32Array(m*g*f),v=new Float32Array(p*g*f);for(let D=0;D<f;D++){const R=D%3*2/3-1,P=D>2?0:-1,M=[R,P,0,R+2/3,P,0,R+2/3,P+1,0,R,P,0,R+2/3,P+1,0,R,P+1,0];w.set(M,_*g*D),b.set(d,m*g*D);const y=[D,D,D,D,D,D];v.set(y,p*g*D)}const C=new hn;C.setAttribute("position",new Qe(w,_)),C.setAttribute("uv",new Qe(b,m)),C.setAttribute("faceIndex",new Qe(v,p)),t.push(C),s>ms&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function xh(i,t,e){const n=new Oi(i,t,e);return n.texture.mapping=Ua,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function jr(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function uv(i,t,e){const n=new Float32Array(Ai),s=new I(0,1,0);return new En({name:"SphericalGaussianBlur",defines:{n:Ai,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:ac(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:si,depthTest:!1,depthWrite:!1})}function yh(){return new En({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ac(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:si,depthTest:!1,depthWrite:!1})}function Mh(){return new En({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ac(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:si,depthTest:!1,depthWrite:!1})}function ac(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function dv(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===nl||l===il,h=l===Cs||l===Rs;if(c||h){let u=t.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new vh(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&s(f)?(e===null&&(e=new vh(i)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function fv(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&rr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function pv(i,t,e,n){const s={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const g in d.attributes)t.remove(d.attributes[g]);for(const g in d.morphAttributes){const _=d.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)t.remove(_[m])}d.removeEventListener("dispose",a),delete s[d.id];const f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const g in d)t.update(d[g],i.ARRAY_BUFFER);const f=u.morphAttributes;for(const g in f){const _=f[g];for(let m=0,p=_.length;m<p;m++)t.update(_[m],i.ARRAY_BUFFER)}}function c(u){const d=[],f=u.index,g=u.attributes.position;let _=0;if(f!==null){const w=f.array;_=f.version;for(let b=0,v=w.length;b<v;b+=3){const C=w[b+0],D=w[b+1],R=w[b+2];d.push(C,D,D,R,R,C)}}else if(g!==void 0){const w=g.array;_=g.version;for(let b=0,v=w.length/3-1;b<v;b+=3){const C=b+0,D=b+1,R=b+2;d.push(C,D,D,R,R,C)}}else return;const m=new(id(d)?cd:ld)(d,1);m.version=_;const p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function mv(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*a),e.update(f,n,1)}function c(d,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,d*a,g),e.update(f,n,g))}function h(d,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function u(d,f,g,_){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)c(d[p]/a,f[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,_,0,g);let p=0;for(let w=0;w<g;w++)p+=f[w]*_[w];e.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function gv(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function _v(i,t,e){const n=new WeakMap,s=new pe;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let y=function(){P.dispose(),n.delete(o),o.removeEventListener("dispose",y)};var f=y;d!==void 0&&d.texture.dispose();const g=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],w=o.morphAttributes.normal||[],b=o.morphAttributes.color||[];let v=0;g===!0&&(v=1),_===!0&&(v=2),m===!0&&(v=3);let C=o.attributes.position.count*v,D=1;C>t.maxTextureSize&&(D=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const R=new Float32Array(C*D*4*u),P=new rd(R,C,D,u);P.type=Sn,P.needsUpdate=!0;const M=v*4;for(let L=0;L<u;L++){const X=p[L],z=w[L],J=b[L],Q=C*D*4*L;for(let Z=0;Z<X.count;Z++){const tt=Z*M;g===!0&&(s.fromBufferAttribute(X,Z),R[Q+tt+0]=s.x,R[Q+tt+1]=s.y,R[Q+tt+2]=s.z,R[Q+tt+3]=0),_===!0&&(s.fromBufferAttribute(z,Z),R[Q+tt+4]=s.x,R[Q+tt+5]=s.y,R[Q+tt+6]=s.z,R[Q+tt+7]=0),m===!0&&(s.fromBufferAttribute(J,Z),R[Q+tt+8]=s.x,R[Q+tt+9]=s.y,R[Q+tt+10]=s.z,R[Q+tt+11]=J.itemSize===4?s.w:1)}}d={count:u,texture:P,size:new pt(C,D)},n.set(o,d),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const _=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function vv(i,t,e,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}class md extends Ne{constructor(t,e,n,s,r,a,o,l,c,h=Ms){if(h!==Ms&&h!==Ls)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ms&&(n=Fi),n===void 0&&h===Ls&&(n=Ps),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Ye,this.minFilter=l!==void 0?l:Ye,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const gd=new Ne,Sh=new md(1,1),_d=new rd,vd=new ig,xd=new dd,bh=[],Eh=[],wh=new Float32Array(16),Th=new Float32Array(9),Ah=new Float32Array(4);function ks(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=bh[s];if(r===void 0&&(r=new Float32Array(s),bh[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function ye(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Me(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Fa(i,t){let e=Eh[t];e===void 0&&(e=new Int32Array(t),Eh[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function xv(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function yv(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ye(e,t))return;i.uniform2fv(this.addr,t),Me(e,t)}}function Mv(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ye(e,t))return;i.uniform3fv(this.addr,t),Me(e,t)}}function Sv(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ye(e,t))return;i.uniform4fv(this.addr,t),Me(e,t)}}function bv(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ye(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Me(e,t)}else{if(ye(e,n))return;Ah.set(n),i.uniformMatrix2fv(this.addr,!1,Ah),Me(e,n)}}function Ev(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ye(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Me(e,t)}else{if(ye(e,n))return;Th.set(n),i.uniformMatrix3fv(this.addr,!1,Th),Me(e,n)}}function wv(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ye(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Me(e,t)}else{if(ye(e,n))return;wh.set(n),i.uniformMatrix4fv(this.addr,!1,wh),Me(e,n)}}function Tv(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Av(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ye(e,t))return;i.uniform2iv(this.addr,t),Me(e,t)}}function Cv(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ye(e,t))return;i.uniform3iv(this.addr,t),Me(e,t)}}function Rv(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ye(e,t))return;i.uniform4iv(this.addr,t),Me(e,t)}}function Pv(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Lv(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ye(e,t))return;i.uniform2uiv(this.addr,t),Me(e,t)}}function Dv(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ye(e,t))return;i.uniform3uiv(this.addr,t),Me(e,t)}}function Iv(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ye(e,t))return;i.uniform4uiv(this.addr,t),Me(e,t)}}function Uv(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Sh.compareFunction=nd,r=Sh):r=gd,e.setTexture2D(t||r,s)}function Nv(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||vd,s)}function Fv(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||xd,s)}function Ov(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||_d,s)}function Bv(i){switch(i){case 5126:return xv;case 35664:return yv;case 35665:return Mv;case 35666:return Sv;case 35674:return bv;case 35675:return Ev;case 35676:return wv;case 5124:case 35670:return Tv;case 35667:case 35671:return Av;case 35668:case 35672:return Cv;case 35669:case 35673:return Rv;case 5125:return Pv;case 36294:return Lv;case 36295:return Dv;case 36296:return Iv;case 35678:case 36198:case 36298:case 36306:case 35682:return Uv;case 35679:case 36299:case 36307:return Nv;case 35680:case 36300:case 36308:case 36293:return Fv;case 36289:case 36303:case 36311:case 36292:return Ov}}function kv(i,t){i.uniform1fv(this.addr,t)}function zv(i,t){const e=ks(t,this.size,2);i.uniform2fv(this.addr,e)}function Hv(i,t){const e=ks(t,this.size,3);i.uniform3fv(this.addr,e)}function Vv(i,t){const e=ks(t,this.size,4);i.uniform4fv(this.addr,e)}function Gv(i,t){const e=ks(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Wv(i,t){const e=ks(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function $v(i,t){const e=ks(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Xv(i,t){i.uniform1iv(this.addr,t)}function qv(i,t){i.uniform2iv(this.addr,t)}function Yv(i,t){i.uniform3iv(this.addr,t)}function Jv(i,t){i.uniform4iv(this.addr,t)}function Zv(i,t){i.uniform1uiv(this.addr,t)}function Kv(i,t){i.uniform2uiv(this.addr,t)}function jv(i,t){i.uniform3uiv(this.addr,t)}function Qv(i,t){i.uniform4uiv(this.addr,t)}function tx(i,t,e){const n=this.cache,s=t.length,r=Fa(e,s);ye(n,r)||(i.uniform1iv(this.addr,r),Me(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||gd,r[a])}function ex(i,t,e){const n=this.cache,s=t.length,r=Fa(e,s);ye(n,r)||(i.uniform1iv(this.addr,r),Me(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||vd,r[a])}function nx(i,t,e){const n=this.cache,s=t.length,r=Fa(e,s);ye(n,r)||(i.uniform1iv(this.addr,r),Me(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||xd,r[a])}function ix(i,t,e){const n=this.cache,s=t.length,r=Fa(e,s);ye(n,r)||(i.uniform1iv(this.addr,r),Me(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||_d,r[a])}function sx(i){switch(i){case 5126:return kv;case 35664:return zv;case 35665:return Hv;case 35666:return Vv;case 35674:return Gv;case 35675:return Wv;case 35676:return $v;case 5124:case 35670:return Xv;case 35667:case 35671:return qv;case 35668:case 35672:return Yv;case 35669:case 35673:return Jv;case 5125:return Zv;case 36294:return Kv;case 36295:return jv;case 36296:return Qv;case 35678:case 36198:case 36298:case 36306:case 35682:return tx;case 35679:case 36299:case 36307:return ex;case 35680:case 36300:case 36308:case 36293:return nx;case 36289:case 36303:case 36311:case 36292:return ix}}class rx{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Bv(e.type)}}class ax{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=sx(e.type)}}class ox{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(t,e[o.id],n)}}}const bo=/(\w+)(\])?(\[|\.)?/g;function Ch(i,t){i.seq.push(t),i.map[t.id]=t}function lx(i,t,e){const n=i.name,s=n.length;for(bo.lastIndex=0;;){const r=bo.exec(n),a=bo.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Ch(e,c===void 0?new rx(o,i,t):new ax(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new ox(o),Ch(e,u)),e=u}}}class ba{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);lx(r,a,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const a=t[s];a.id in e&&n.push(a)}return n}}function Rh(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const cx=37297;let hx=0;function ux(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const Ph=new Zt;function dx(i){re._getMatrix(Ph,re.workingColorSpace,i);const t=`mat3( ${Ph.elements.map(e=>e.toFixed(4))} )`;switch(re.getTransfer(i)){case Na:return[t,"LinearTransferOETF"];case de:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Lh(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+ux(i.getShaderSource(t),a)}else return s}function fx(i,t){const e=dx(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function px(i,t){let e;switch(t){case Lm:e="Linear";break;case Dm:e="Reinhard";break;case Im:e="Cineon";break;case Wu:e="ACESFilmic";break;case Nm:e="AgX";break;case Fm:e="Neutral";break;case Um:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Qr=new I;function mx(){re.getLuminanceCoefficients(Qr);const i=Qr.x.toFixed(4),t=Qr.y.toFixed(4),e=Qr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function gx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ar).join(`
`)}function _x(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function vx(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function ar(i){return i!==""}function Dh(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Ih(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const xx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Il(i){return i.replace(xx,Mx)}const yx=new Map;function Mx(i,t){let e=Qt[t];if(e===void 0){const n=yx.get(t);if(n!==void 0)e=Qt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Il(e)}const Sx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Uh(i){return i.replace(Sx,bx)}function bx(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Nh(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Ex(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Kl?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Vu?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Dn&&(t="SHADOWMAP_TYPE_VSM"),t}function wx(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Cs:case Rs:t="ENVMAP_TYPE_CUBE";break;case Ua:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Tx(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Rs:t="ENVMAP_MODE_REFRACTION";break}return t}function Ax(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Gu:t="ENVMAP_BLENDING_MULTIPLY";break;case Rm:t="ENVMAP_BLENDING_MIX";break;case Pm:t="ENVMAP_BLENDING_ADD";break}return t}function Cx(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function Rx(i,t,e,n){const s=i.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Ex(e),c=wx(e),h=Tx(e),u=Ax(e),d=Cx(e),f=gx(e),g=_x(r),_=s.createProgram();let m,p,w=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ar).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ar).join(`
`),p.length>0&&(p+=`
`)):(m=[Nh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ar).join(`
`),p=[Nh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ri?"#define TONE_MAPPING":"",e.toneMapping!==ri?Qt.tonemapping_pars_fragment:"",e.toneMapping!==ri?px("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Qt.colorspace_pars_fragment,fx("linearToOutputTexel",e.outputColorSpace),mx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ar).join(`
`)),a=Il(a),a=Dh(a,e),a=Ih(a,e),o=Il(o),o=Dh(o,e),o=Ih(o,e),a=Uh(a),o=Uh(o),e.isRawShaderMaterial!==!0&&(w=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Yc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Yc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const b=w+m+a,v=w+p+o,C=Rh(s,s.VERTEX_SHADER,b),D=Rh(s,s.FRAGMENT_SHADER,v);s.attachShader(_,C),s.attachShader(_,D),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function R(L){if(i.debug.checkShaderErrors){const X=s.getProgramInfoLog(_).trim(),z=s.getShaderInfoLog(C).trim(),J=s.getShaderInfoLog(D).trim();let Q=!0,Z=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(Q=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,C,D);else{const tt=Lh(s,C,"vertex"),W=Lh(s,D,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+X+`
`+tt+`
`+W)}else X!==""?console.warn("THREE.WebGLProgram: Program Info Log:",X):(z===""||J==="")&&(Z=!1);Z&&(L.diagnostics={runnable:Q,programLog:X,vertexShader:{log:z,prefix:m},fragmentShader:{log:J,prefix:p}})}s.deleteShader(C),s.deleteShader(D),P=new ba(s,_),M=vx(s,_)}let P;this.getUniforms=function(){return P===void 0&&R(this),P};let M;this.getAttributes=function(){return M===void 0&&R(this),M};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(_,cx)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=hx++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=C,this.fragmentShader=D,this}let Px=0;class Lx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Dx(t),e.set(t,n)),n}}class Dx{constructor(t){this.id=Px++,this.code=t,this.usedTimes=0}}function Ix(i,t,e,n,s,r,a){const o=new ad,l=new Lx,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,y,L,X,z){const J=X.fog,Q=z.geometry,Z=M.isMeshStandardMaterial?X.environment:null,tt=(M.isMeshStandardMaterial?e:t).get(M.envMap||Z),W=tt&&tt.mapping===Ua?tt.image.height:null,gt=g[M.type];M.precision!==null&&(f=s.getMaxPrecision(M.precision),f!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));const Mt=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,Et=Mt!==void 0?Mt.length:0;let $t=0;Q.morphAttributes.position!==void 0&&($t=1),Q.morphAttributes.normal!==void 0&&($t=2),Q.morphAttributes.color!==void 0&&($t=3);let ee,Y,rt,Pt;if(gt){const te=_n[gt];ee=te.vertexShader,Y=te.fragmentShader}else ee=M.vertexShader,Y=M.fragmentShader,l.update(M),rt=l.getVertexShaderID(M),Pt=l.getFragmentShaderID(M);const ut=i.getRenderTarget(),Ft=i.state.buffers.depth.getReversed(),zt=z.isInstancedMesh===!0,Bt=z.isBatchedMesh===!0,jt=!!M.map,et=!!M.matcap,dt=!!tt,A=!!M.aoMap,It=!!M.lightMap,at=!!M.bumpMap,Tt=!!M.normalMap,ft=!!M.displacementMap,Ot=!!M.emissiveMap,At=!!M.metalnessMap,T=!!M.roughnessMap,x=M.anisotropy>0,k=M.clearcoat>0,K=M.dispersion>0,st=M.iridescence>0,j=M.sheen>0,xt=M.transmission>0,vt=x&&!!M.anisotropyMap,Ct=k&&!!M.clearcoatMap,ne=k&&!!M.clearcoatNormalMap,ct=k&&!!M.clearcoatRoughnessMap,Lt=st&&!!M.iridescenceMap,kt=st&&!!M.iridescenceThicknessMap,Ht=j&&!!M.sheenColorMap,Rt=j&&!!M.sheenRoughnessMap,Vt=!!M.specularMap,Xt=!!M.specularColorMap,ce=!!M.specularIntensityMap,U=xt&&!!M.transmissionMap,_t=xt&&!!M.thicknessMap,q=!!M.gradientMap,nt=!!M.alphaMap,wt=M.alphaTest>0,St=!!M.alphaHash,Wt=!!M.extensions;let ae=ri;M.toneMapped&&(ut===null||ut.isXRRenderTarget===!0)&&(ae=i.toneMapping);const me={shaderID:gt,shaderType:M.type,shaderName:M.name,vertexShader:ee,fragmentShader:Y,defines:M.defines,customVertexShaderID:rt,customFragmentShaderID:Pt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:Bt,batchingColor:Bt&&z._colorsTexture!==null,instancing:zt,instancingColor:zt&&z.instanceColor!==null,instancingMorph:zt&&z.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ut===null?i.outputColorSpace:ut.isXRRenderTarget===!0?ut.texture.colorSpace:Us,alphaToCoverage:!!M.alphaToCoverage,map:jt,matcap:et,envMap:dt,envMapMode:dt&&tt.mapping,envMapCubeUVHeight:W,aoMap:A,lightMap:It,bumpMap:at,normalMap:Tt,displacementMap:d&&ft,emissiveMap:Ot,normalMapObjectSpace:Tt&&M.normalMapType===zm,normalMapTangentSpace:Tt&&M.normalMapType===ed,metalnessMap:At,roughnessMap:T,anisotropy:x,anisotropyMap:vt,clearcoat:k,clearcoatMap:Ct,clearcoatNormalMap:ne,clearcoatRoughnessMap:ct,dispersion:K,iridescence:st,iridescenceMap:Lt,iridescenceThicknessMap:kt,sheen:j,sheenColorMap:Ht,sheenRoughnessMap:Rt,specularMap:Vt,specularColorMap:Xt,specularIntensityMap:ce,transmission:xt,transmissionMap:U,thicknessMap:_t,gradientMap:q,opaque:M.transparent===!1&&M.blending===ys&&M.alphaToCoverage===!1,alphaMap:nt,alphaTest:wt,alphaHash:St,combine:M.combine,mapUv:jt&&_(M.map.channel),aoMapUv:A&&_(M.aoMap.channel),lightMapUv:It&&_(M.lightMap.channel),bumpMapUv:at&&_(M.bumpMap.channel),normalMapUv:Tt&&_(M.normalMap.channel),displacementMapUv:ft&&_(M.displacementMap.channel),emissiveMapUv:Ot&&_(M.emissiveMap.channel),metalnessMapUv:At&&_(M.metalnessMap.channel),roughnessMapUv:T&&_(M.roughnessMap.channel),anisotropyMapUv:vt&&_(M.anisotropyMap.channel),clearcoatMapUv:Ct&&_(M.clearcoatMap.channel),clearcoatNormalMapUv:ne&&_(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ct&&_(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Lt&&_(M.iridescenceMap.channel),iridescenceThicknessMapUv:kt&&_(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ht&&_(M.sheenColorMap.channel),sheenRoughnessMapUv:Rt&&_(M.sheenRoughnessMap.channel),specularMapUv:Vt&&_(M.specularMap.channel),specularColorMapUv:Xt&&_(M.specularColorMap.channel),specularIntensityMapUv:ce&&_(M.specularIntensityMap.channel),transmissionMapUv:U&&_(M.transmissionMap.channel),thicknessMapUv:_t&&_(M.thicknessMap.channel),alphaMapUv:nt&&_(M.alphaMap.channel),vertexTangents:!!Q.attributes.tangent&&(Tt||x),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!Q.attributes.uv&&(jt||nt),fog:!!J,useFog:M.fog===!0,fogExp2:!!J&&J.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Ft,skinning:z.isSkinnedMesh===!0,morphTargets:Q.morphAttributes.position!==void 0,morphNormals:Q.morphAttributes.normal!==void 0,morphColors:Q.morphAttributes.color!==void 0,morphTargetsCount:Et,morphTextureStride:$t,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:ae,decodeVideoTexture:jt&&M.map.isVideoTexture===!0&&re.getTransfer(M.map.colorSpace)===de,decodeVideoTextureEmissive:Ot&&M.emissiveMap.isVideoTexture===!0&&re.getTransfer(M.emissiveMap.colorSpace)===de,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===on,flipSided:M.side===Ve,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Wt&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Wt&&M.extensions.multiDraw===!0||Bt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return me.vertexUv1s=c.has(1),me.vertexUv2s=c.has(2),me.vertexUv3s=c.has(3),c.clear(),me}function p(M){const y=[];if(M.shaderID?y.push(M.shaderID):(y.push(M.customVertexShaderID),y.push(M.customFragmentShaderID)),M.defines!==void 0)for(const L in M.defines)y.push(L),y.push(M.defines[L]);return M.isRawShaderMaterial===!1&&(w(y,M),b(y,M),y.push(i.outputColorSpace)),y.push(M.customProgramCacheKey),y.join()}function w(M,y){M.push(y.precision),M.push(y.outputColorSpace),M.push(y.envMapMode),M.push(y.envMapCubeUVHeight),M.push(y.mapUv),M.push(y.alphaMapUv),M.push(y.lightMapUv),M.push(y.aoMapUv),M.push(y.bumpMapUv),M.push(y.normalMapUv),M.push(y.displacementMapUv),M.push(y.emissiveMapUv),M.push(y.metalnessMapUv),M.push(y.roughnessMapUv),M.push(y.anisotropyMapUv),M.push(y.clearcoatMapUv),M.push(y.clearcoatNormalMapUv),M.push(y.clearcoatRoughnessMapUv),M.push(y.iridescenceMapUv),M.push(y.iridescenceThicknessMapUv),M.push(y.sheenColorMapUv),M.push(y.sheenRoughnessMapUv),M.push(y.specularMapUv),M.push(y.specularColorMapUv),M.push(y.specularIntensityMapUv),M.push(y.transmissionMapUv),M.push(y.thicknessMapUv),M.push(y.combine),M.push(y.fogExp2),M.push(y.sizeAttenuation),M.push(y.morphTargetsCount),M.push(y.morphAttributeCount),M.push(y.numDirLights),M.push(y.numPointLights),M.push(y.numSpotLights),M.push(y.numSpotLightMaps),M.push(y.numHemiLights),M.push(y.numRectAreaLights),M.push(y.numDirLightShadows),M.push(y.numPointLightShadows),M.push(y.numSpotLightShadows),M.push(y.numSpotLightShadowsWithMaps),M.push(y.numLightProbes),M.push(y.shadowMapType),M.push(y.toneMapping),M.push(y.numClippingPlanes),M.push(y.numClipIntersection),M.push(y.depthPacking)}function b(M,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),M.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),M.push(o.mask)}function v(M){const y=g[M.type];let L;if(y){const X=_n[y];L=gg.clone(X.uniforms)}else L=M.uniforms;return L}function C(M,y){let L;for(let X=0,z=h.length;X<z;X++){const J=h[X];if(J.cacheKey===y){L=J,++L.usedTimes;break}}return L===void 0&&(L=new Rx(i,y,M,r),h.push(L)),L}function D(M){if(--M.usedTimes===0){const y=h.indexOf(M);h[y]=h[h.length-1],h.pop(),M.destroy()}}function R(M){l.remove(M)}function P(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:C,releaseProgram:D,releaseShaderCache:R,programs:h,dispose:P}}function Ux(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Nx(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Fh(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Oh(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,d,f,g,_,m){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:_,group:m},i[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=_,p.group=m),t++,p}function o(u,d,f,g,_,m){const p=a(u,d,f,g,_,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):e.push(p)}function l(u,d,f,g,_,m){const p=a(u,d,f,g,_,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):e.unshift(p)}function c(u,d){e.length>1&&e.sort(u||Nx),n.length>1&&n.sort(d||Fh),s.length>1&&s.sort(d||Fh)}function h(){for(let u=t,d=i.length;u<d;u++){const f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function Fx(){let i=new WeakMap;function t(n,s){const r=i.get(n);let a;return r===void 0?(a=new Oh,i.set(n,[a])):s>=r.length?(a=new Oh,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Ox(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new I,color:new Kt};break;case"SpotLight":e={position:new I,direction:new I,color:new Kt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new Kt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new Kt,groundColor:new Kt};break;case"RectAreaLight":e={color:new Kt,position:new I,halfWidth:new I,halfHeight:new I};break}return i[t.id]=e,e}}}function Bx(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let kx=0;function zx(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Hx(i){const t=new Ox,e=Bx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new I);const s=new I,r=new he,a=new he;function o(c){let h=0,u=0,d=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let f=0,g=0,_=0,m=0,p=0,w=0,b=0,v=0,C=0,D=0,R=0;c.sort(zx);for(let M=0,y=c.length;M<y;M++){const L=c[M],X=L.color,z=L.intensity,J=L.distance,Q=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)h+=X.r*z,u+=X.g*z,d+=X.b*z;else if(L.isLightProbe){for(let Z=0;Z<9;Z++)n.probe[Z].addScaledVector(L.sh.coefficients[Z],z);R++}else if(L.isDirectionalLight){const Z=t.get(L);if(Z.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const tt=L.shadow,W=e.get(L);W.shadowIntensity=tt.intensity,W.shadowBias=tt.bias,W.shadowNormalBias=tt.normalBias,W.shadowRadius=tt.radius,W.shadowMapSize=tt.mapSize,n.directionalShadow[f]=W,n.directionalShadowMap[f]=Q,n.directionalShadowMatrix[f]=L.shadow.matrix,w++}n.directional[f]=Z,f++}else if(L.isSpotLight){const Z=t.get(L);Z.position.setFromMatrixPosition(L.matrixWorld),Z.color.copy(X).multiplyScalar(z),Z.distance=J,Z.coneCos=Math.cos(L.angle),Z.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),Z.decay=L.decay,n.spot[_]=Z;const tt=L.shadow;if(L.map&&(n.spotLightMap[C]=L.map,C++,tt.updateMatrices(L),L.castShadow&&D++),n.spotLightMatrix[_]=tt.matrix,L.castShadow){const W=e.get(L);W.shadowIntensity=tt.intensity,W.shadowBias=tt.bias,W.shadowNormalBias=tt.normalBias,W.shadowRadius=tt.radius,W.shadowMapSize=tt.mapSize,n.spotShadow[_]=W,n.spotShadowMap[_]=Q,v++}_++}else if(L.isRectAreaLight){const Z=t.get(L);Z.color.copy(X).multiplyScalar(z),Z.halfWidth.set(L.width*.5,0,0),Z.halfHeight.set(0,L.height*.5,0),n.rectArea[m]=Z,m++}else if(L.isPointLight){const Z=t.get(L);if(Z.color.copy(L.color).multiplyScalar(L.intensity),Z.distance=L.distance,Z.decay=L.decay,L.castShadow){const tt=L.shadow,W=e.get(L);W.shadowIntensity=tt.intensity,W.shadowBias=tt.bias,W.shadowNormalBias=tt.normalBias,W.shadowRadius=tt.radius,W.shadowMapSize=tt.mapSize,W.shadowCameraNear=tt.camera.near,W.shadowCameraFar=tt.camera.far,n.pointShadow[g]=W,n.pointShadowMap[g]=Q,n.pointShadowMatrix[g]=L.shadow.matrix,b++}n.point[g]=Z,g++}else if(L.isHemisphereLight){const Z=t.get(L);Z.skyColor.copy(L.color).multiplyScalar(z),Z.groundColor.copy(L.groundColor).multiplyScalar(z),n.hemi[p]=Z,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=yt.LTC_FLOAT_1,n.rectAreaLTC2=yt.LTC_FLOAT_2):(n.rectAreaLTC1=yt.LTC_HALF_1,n.rectAreaLTC2=yt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const P=n.hash;(P.directionalLength!==f||P.pointLength!==g||P.spotLength!==_||P.rectAreaLength!==m||P.hemiLength!==p||P.numDirectionalShadows!==w||P.numPointShadows!==b||P.numSpotShadows!==v||P.numSpotMaps!==C||P.numLightProbes!==R)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.pointShadow.length=b,n.pointShadowMap.length=b,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=w,n.pointShadowMatrix.length=b,n.spotLightMatrix.length=v+C-D,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=D,n.numLightProbes=R,P.directionalLength=f,P.pointLength=g,P.spotLength=_,P.rectAreaLength=m,P.hemiLength=p,P.numDirectionalShadows=w,P.numPointShadows=b,P.numSpotShadows=v,P.numSpotMaps=C,P.numLightProbes=R,n.version=kx++)}function l(c,h){let u=0,d=0,f=0,g=0,_=0;const m=h.matrixWorldInverse;for(let p=0,w=c.length;p<w;p++){const b=c[p];if(b.isDirectionalLight){const v=n.directional[u];v.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),u++}else if(b.isSpotLight){const v=n.spot[f];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),f++}else if(b.isRectAreaLight){const v=n.rectArea[g];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(m),a.identity(),r.copy(b.matrixWorld),r.premultiply(m),a.extractRotation(r),v.halfWidth.set(b.width*.5,0,0),v.halfHeight.set(0,b.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),g++}else if(b.isPointLight){const v=n.point[d];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(m),d++}else if(b.isHemisphereLight){const v=n.hemi[_];v.direction.setFromMatrixPosition(b.matrixWorld),v.direction.transformDirection(m),_++}}}return{setup:o,setupView:l,state:n}}function Bh(i){const t=new Hx(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Vx(i){let t=new WeakMap;function e(s,r=0){const a=t.get(s);let o;return a===void 0?(o=new Bh(i),t.set(s,[o])):r>=a.length?(o=new Bh(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}class Gx extends Os{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Bm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Wx extends Os{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const $x=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Xx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function qx(i,t,e){let n=new rc;const s=new pt,r=new pt,a=new pe,o=new Gx({depthPacking:km}),l=new Wx,c={},h=e.maxTextureSize,u={[ci]:Ve,[Ve]:ci,[on]:on},d=new En({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new pt},radius:{value:4}},vertexShader:$x,fragmentShader:Xx}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new hn;g.setAttribute("position",new Qe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new oe(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Kl;let p=this.type;this.render=function(D,R,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||D.length===0)return;const M=i.getRenderTarget(),y=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),X=i.state;X.setBlending(si),X.buffers.color.setClear(1,1,1,1),X.buffers.depth.setTest(!0),X.setScissorTest(!1);const z=p!==Dn&&this.type===Dn,J=p===Dn&&this.type!==Dn;for(let Q=0,Z=D.length;Q<Z;Q++){const tt=D[Q],W=tt.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",tt,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;s.copy(W.mapSize);const gt=W.getFrameExtents();if(s.multiply(gt),r.copy(W.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/gt.x),s.x=r.x*gt.x,W.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/gt.y),s.y=r.y*gt.y,W.mapSize.y=r.y)),W.map===null||z===!0||J===!0){const Et=this.type!==Dn?{minFilter:Ye,magFilter:Ye}:{};W.map!==null&&W.map.dispose(),W.map=new Oi(s.x,s.y,Et),W.map.texture.name=tt.name+".shadowMap",W.camera.updateProjectionMatrix()}i.setRenderTarget(W.map),i.clear();const Mt=W.getViewportCount();for(let Et=0;Et<Mt;Et++){const $t=W.getViewport(Et);a.set(r.x*$t.x,r.y*$t.y,r.x*$t.z,r.y*$t.w),X.viewport(a),W.updateMatrices(tt,Et),n=W.getFrustum(),v(R,P,W.camera,tt,this.type)}W.isPointLightShadow!==!0&&this.type===Dn&&w(W,P),W.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(M,y,L)};function w(D,R){const P=t.update(_);d.defines.VSM_SAMPLES!==D.blurSamples&&(d.defines.VSM_SAMPLES=D.blurSamples,f.defines.VSM_SAMPLES=D.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),D.mapPass===null&&(D.mapPass=new Oi(s.x,s.y)),d.uniforms.shadow_pass.value=D.map.texture,d.uniforms.resolution.value=D.mapSize,d.uniforms.radius.value=D.radius,i.setRenderTarget(D.mapPass),i.clear(),i.renderBufferDirect(R,null,P,d,_,null),f.uniforms.shadow_pass.value=D.mapPass.texture,f.uniforms.resolution.value=D.mapSize,f.uniforms.radius.value=D.radius,i.setRenderTarget(D.map),i.clear(),i.renderBufferDirect(R,null,P,f,_,null)}function b(D,R,P,M){let y=null;const L=P.isPointLight===!0?D.customDistanceMaterial:D.customDepthMaterial;if(L!==void 0)y=L;else if(y=P.isPointLight===!0?l:o,i.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){const X=y.uuid,z=R.uuid;let J=c[X];J===void 0&&(J={},c[X]=J);let Q=J[z];Q===void 0&&(Q=y.clone(),J[z]=Q,R.addEventListener("dispose",C)),y=Q}if(y.visible=R.visible,y.wireframe=R.wireframe,M===Dn?y.side=R.shadowSide!==null?R.shadowSide:R.side:y.side=R.shadowSide!==null?R.shadowSide:u[R.side],y.alphaMap=R.alphaMap,y.alphaTest=R.alphaTest,y.map=R.map,y.clipShadows=R.clipShadows,y.clippingPlanes=R.clippingPlanes,y.clipIntersection=R.clipIntersection,y.displacementMap=R.displacementMap,y.displacementScale=R.displacementScale,y.displacementBias=R.displacementBias,y.wireframeLinewidth=R.wireframeLinewidth,y.linewidth=R.linewidth,P.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const X=i.properties.get(y);X.light=P}return y}function v(D,R,P,M,y){if(D.visible===!1)return;if(D.layers.test(R.layers)&&(D.isMesh||D.isLine||D.isPoints)&&(D.castShadow||D.receiveShadow&&y===Dn)&&(!D.frustumCulled||n.intersectsObject(D))){D.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,D.matrixWorld);const z=t.update(D),J=D.material;if(Array.isArray(J)){const Q=z.groups;for(let Z=0,tt=Q.length;Z<tt;Z++){const W=Q[Z],gt=J[W.materialIndex];if(gt&&gt.visible){const Mt=b(D,gt,M,y);D.onBeforeShadow(i,D,R,P,z,Mt,W),i.renderBufferDirect(P,null,z,Mt,D,W),D.onAfterShadow(i,D,R,P,z,Mt,W)}}}else if(J.visible){const Q=b(D,J,M,y);D.onBeforeShadow(i,D,R,P,z,Q,null),i.renderBufferDirect(P,null,z,Q,D,null),D.onAfterShadow(i,D,R,P,z,Q,null)}}const X=D.children;for(let z=0,J=X.length;z<J;z++)v(X[z],R,P,M,y)}function C(D){D.target.removeEventListener("dispose",C);for(const P in c){const M=c[P],y=D.target.uuid;y in M&&(M[y].dispose(),delete M[y])}}}const Yx={[Jo]:Zo,[Ko]:tl,[jo]:el,[As]:Qo,[Zo]:Jo,[tl]:Ko,[el]:jo,[Qo]:As};function Jx(i,t){function e(){let U=!1;const _t=new pe;let q=null;const nt=new pe(0,0,0,0);return{setMask:function(wt){q!==wt&&!U&&(i.colorMask(wt,wt,wt,wt),q=wt)},setLocked:function(wt){U=wt},setClear:function(wt,St,Wt,ae,me){me===!0&&(wt*=ae,St*=ae,Wt*=ae),_t.set(wt,St,Wt,ae),nt.equals(_t)===!1&&(i.clearColor(wt,St,Wt,ae),nt.copy(_t))},reset:function(){U=!1,q=null,nt.set(-1,0,0,0)}}}function n(){let U=!1,_t=!1,q=null,nt=null,wt=null;return{setReversed:function(St){if(_t!==St){const Wt=t.get("EXT_clip_control");_t?Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.ZERO_TO_ONE_EXT):Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.NEGATIVE_ONE_TO_ONE_EXT);const ae=wt;wt=null,this.setClear(ae)}_t=St},getReversed:function(){return _t},setTest:function(St){St?ut(i.DEPTH_TEST):Ft(i.DEPTH_TEST)},setMask:function(St){q!==St&&!U&&(i.depthMask(St),q=St)},setFunc:function(St){if(_t&&(St=Yx[St]),nt!==St){switch(St){case Jo:i.depthFunc(i.NEVER);break;case Zo:i.depthFunc(i.ALWAYS);break;case Ko:i.depthFunc(i.LESS);break;case As:i.depthFunc(i.LEQUAL);break;case jo:i.depthFunc(i.EQUAL);break;case Qo:i.depthFunc(i.GEQUAL);break;case tl:i.depthFunc(i.GREATER);break;case el:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}nt=St}},setLocked:function(St){U=St},setClear:function(St){wt!==St&&(_t&&(St=1-St),i.clearDepth(St),wt=St)},reset:function(){U=!1,q=null,nt=null,wt=null,_t=!1}}}function s(){let U=!1,_t=null,q=null,nt=null,wt=null,St=null,Wt=null,ae=null,me=null;return{setTest:function(te){U||(te?ut(i.STENCIL_TEST):Ft(i.STENCIL_TEST))},setMask:function(te){_t!==te&&!U&&(i.stencilMask(te),_t=te)},setFunc:function(te,Fe,Ge){(q!==te||nt!==Fe||wt!==Ge)&&(i.stencilFunc(te,Fe,Ge),q=te,nt=Fe,wt=Ge)},setOp:function(te,Fe,Ge){(St!==te||Wt!==Fe||ae!==Ge)&&(i.stencilOp(te,Fe,Ge),St=te,Wt=Fe,ae=Ge)},setLocked:function(te){U=te},setClear:function(te){me!==te&&(i.clearStencil(te),me=te)},reset:function(){U=!1,_t=null,q=null,nt=null,wt=null,St=null,Wt=null,ae=null,me=null}}}const r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,w=null,b=null,v=null,C=null,D=null,R=new Kt(0,0,0),P=0,M=!1,y=null,L=null,X=null,z=null,J=null;const Q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let Z=!1,tt=0;const W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(tt=parseFloat(/^WebGL (\d)/.exec(W)[1]),Z=tt>=1):W.indexOf("OpenGL ES")!==-1&&(tt=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),Z=tt>=2);let gt=null,Mt={};const Et=i.getParameter(i.SCISSOR_BOX),$t=i.getParameter(i.VIEWPORT),ee=new pe().fromArray(Et),Y=new pe().fromArray($t);function rt(U,_t,q,nt){const wt=new Uint8Array(4),St=i.createTexture();i.bindTexture(U,St),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Wt=0;Wt<q;Wt++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(_t,0,i.RGBA,1,1,nt,0,i.RGBA,i.UNSIGNED_BYTE,wt):i.texImage2D(_t+Wt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,wt);return St}const Pt={};Pt[i.TEXTURE_2D]=rt(i.TEXTURE_2D,i.TEXTURE_2D,1),Pt[i.TEXTURE_CUBE_MAP]=rt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Pt[i.TEXTURE_2D_ARRAY]=rt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Pt[i.TEXTURE_3D]=rt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ut(i.DEPTH_TEST),a.setFunc(As),at(!1),Tt(Wc),ut(i.CULL_FACE),A(si);function ut(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function Ft(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function zt(U,_t){return u[U]!==_t?(i.bindFramebuffer(U,_t),u[U]=_t,U===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=_t),U===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=_t),!0):!1}function Bt(U,_t){let q=f,nt=!1;if(U){q=d.get(_t),q===void 0&&(q=[],d.set(_t,q));const wt=U.textures;if(q.length!==wt.length||q[0]!==i.COLOR_ATTACHMENT0){for(let St=0,Wt=wt.length;St<Wt;St++)q[St]=i.COLOR_ATTACHMENT0+St;q.length=wt.length,nt=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,nt=!0);nt&&i.drawBuffers(q)}function jt(U){return g!==U?(i.useProgram(U),g=U,!0):!1}const et={[Ti]:i.FUNC_ADD,[dm]:i.FUNC_SUBTRACT,[fm]:i.FUNC_REVERSE_SUBTRACT};et[pm]=i.MIN,et[mm]=i.MAX;const dt={[gm]:i.ZERO,[_m]:i.ONE,[vm]:i.SRC_COLOR,[qo]:i.SRC_ALPHA,[Em]:i.SRC_ALPHA_SATURATE,[Sm]:i.DST_COLOR,[ym]:i.DST_ALPHA,[xm]:i.ONE_MINUS_SRC_COLOR,[Yo]:i.ONE_MINUS_SRC_ALPHA,[bm]:i.ONE_MINUS_DST_COLOR,[Mm]:i.ONE_MINUS_DST_ALPHA,[wm]:i.CONSTANT_COLOR,[Tm]:i.ONE_MINUS_CONSTANT_COLOR,[Am]:i.CONSTANT_ALPHA,[Cm]:i.ONE_MINUS_CONSTANT_ALPHA};function A(U,_t,q,nt,wt,St,Wt,ae,me,te){if(U===si){_===!0&&(Ft(i.BLEND),_=!1);return}if(_===!1&&(ut(i.BLEND),_=!0),U!==um){if(U!==m||te!==M){if((p!==Ti||v!==Ti)&&(i.blendEquation(i.FUNC_ADD),p=Ti,v=Ti),te)switch(U){case ys:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Pa:i.blendFunc(i.ONE,i.ONE);break;case $c:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Xc:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case ys:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Pa:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case $c:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Xc:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}w=null,b=null,C=null,D=null,R.set(0,0,0),P=0,m=U,M=te}return}wt=wt||_t,St=St||q,Wt=Wt||nt,(_t!==p||wt!==v)&&(i.blendEquationSeparate(et[_t],et[wt]),p=_t,v=wt),(q!==w||nt!==b||St!==C||Wt!==D)&&(i.blendFuncSeparate(dt[q],dt[nt],dt[St],dt[Wt]),w=q,b=nt,C=St,D=Wt),(ae.equals(R)===!1||me!==P)&&(i.blendColor(ae.r,ae.g,ae.b,me),R.copy(ae),P=me),m=U,M=!1}function It(U,_t){U.side===on?Ft(i.CULL_FACE):ut(i.CULL_FACE);let q=U.side===Ve;_t&&(q=!q),at(q),U.blending===ys&&U.transparent===!1?A(si):A(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),r.setMask(U.colorWrite);const nt=U.stencilWrite;o.setTest(nt),nt&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Ot(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?ut(i.SAMPLE_ALPHA_TO_COVERAGE):Ft(i.SAMPLE_ALPHA_TO_COVERAGE)}function at(U){y!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),y=U)}function Tt(U){U!==cm?(ut(i.CULL_FACE),U!==L&&(U===Wc?i.cullFace(i.BACK):U===hm?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ft(i.CULL_FACE),L=U}function ft(U){U!==X&&(Z&&i.lineWidth(U),X=U)}function Ot(U,_t,q){U?(ut(i.POLYGON_OFFSET_FILL),(z!==_t||J!==q)&&(i.polygonOffset(_t,q),z=_t,J=q)):Ft(i.POLYGON_OFFSET_FILL)}function At(U){U?ut(i.SCISSOR_TEST):Ft(i.SCISSOR_TEST)}function T(U){U===void 0&&(U=i.TEXTURE0+Q-1),gt!==U&&(i.activeTexture(U),gt=U)}function x(U,_t,q){q===void 0&&(gt===null?q=i.TEXTURE0+Q-1:q=gt);let nt=Mt[q];nt===void 0&&(nt={type:void 0,texture:void 0},Mt[q]=nt),(nt.type!==U||nt.texture!==_t)&&(gt!==q&&(i.activeTexture(q),gt=q),i.bindTexture(U,_t||Pt[U]),nt.type=U,nt.texture=_t)}function k(){const U=Mt[gt];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function K(){try{i.compressedTexImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function st(){try{i.compressedTexImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function j(){try{i.texSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function xt(){try{i.texSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function vt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ct(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ne(){try{i.texStorage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ct(){try{i.texStorage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Lt(){try{i.texImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function kt(){try{i.texImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ht(U){ee.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),ee.copy(U))}function Rt(U){Y.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),Y.copy(U))}function Vt(U,_t){let q=c.get(_t);q===void 0&&(q=new WeakMap,c.set(_t,q));let nt=q.get(U);nt===void 0&&(nt=i.getUniformBlockIndex(_t,U.name),q.set(U,nt))}function Xt(U,_t){const nt=c.get(_t).get(U);l.get(_t)!==nt&&(i.uniformBlockBinding(_t,nt,U.__bindingPointIndex),l.set(_t,nt))}function ce(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},gt=null,Mt={},u={},d=new WeakMap,f=[],g=null,_=!1,m=null,p=null,w=null,b=null,v=null,C=null,D=null,R=new Kt(0,0,0),P=0,M=!1,y=null,L=null,X=null,z=null,J=null,ee.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ut,disable:Ft,bindFramebuffer:zt,drawBuffers:Bt,useProgram:jt,setBlending:A,setMaterial:It,setFlipSided:at,setCullFace:Tt,setLineWidth:ft,setPolygonOffset:Ot,setScissorTest:At,activeTexture:T,bindTexture:x,unbindTexture:k,compressedTexImage2D:K,compressedTexImage3D:st,texImage2D:Lt,texImage3D:kt,updateUBOMapping:Vt,uniformBlockBinding:Xt,texStorage2D:ne,texStorage3D:ct,texSubImage2D:j,texSubImage3D:xt,compressedTexSubImage2D:vt,compressedTexSubImage3D:Ct,scissor:Ht,viewport:Rt,reset:ce}}function kh(i,t,e,n){const s=Zx(n);switch(e){case Ju:return i*t;case Ku:return i*t;case ju:return i*t*2;case ec:return i*t/s.components*s.byteLength;case nc:return i*t/s.components*s.byteLength;case Qu:return i*t*2/s.components*s.byteLength;case ic:return i*t*2/s.components*s.byteLength;case Zu:return i*t*3/s.components*s.byteLength;case ln:return i*t*4/s.components*s.byteLength;case sc:return i*t*4/s.components*s.byteLength;case va:case xa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ya:case Ma:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case al:case ll:return Math.max(i,16)*Math.max(t,8)/4;case rl:case ol:return Math.max(i,8)*Math.max(t,8)/2;case cl:case hl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ul:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case dl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case fl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case pl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ml:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case gl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case _l:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case vl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case xl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case yl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ml:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Sl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case bl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case El:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case wl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Sa:case Tl:case Al:return Math.ceil(i/4)*Math.ceil(t/4)*16;case td:case Cl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Rl:case Pl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Zx(i){switch(i){case Bn:case Xu:return{byteLength:1,components:1};case xr:case qu:case Tr:return{byteLength:2,components:1};case Ql:case tc:return{byteLength:2,components:4};case Fi:case jl:case Sn:return{byteLength:4,components:1};case Yu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Kx(i,t,e,n,s,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new pt,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(T){}function g(T,x){return f?new OffscreenCanvas(T,x):yr("canvas")}function _(T,x,k){let K=1;const st=At(T);if((st.width>k||st.height>k)&&(K=k/Math.max(st.width,st.height)),K<1)if(typeof HTMLImageElement!="undefined"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&T instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&T instanceof ImageBitmap||typeof VideoFrame!="undefined"&&T instanceof VideoFrame){const j=Math.floor(K*st.width),xt=Math.floor(K*st.height);u===void 0&&(u=g(j,xt));const vt=x?g(j,xt):u;return vt.width=j,vt.height=xt,vt.getContext("2d").drawImage(T,0,0,j,xt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+j+"x"+xt+")."),vt}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),T;return T}function m(T){return T.generateMipmaps}function p(T){i.generateMipmap(T)}function w(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(T,x,k,K,st=!1){if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let j=x;if(x===i.RED&&(k===i.FLOAT&&(j=i.R32F),k===i.HALF_FLOAT&&(j=i.R16F),k===i.UNSIGNED_BYTE&&(j=i.R8)),x===i.RED_INTEGER&&(k===i.UNSIGNED_BYTE&&(j=i.R8UI),k===i.UNSIGNED_SHORT&&(j=i.R16UI),k===i.UNSIGNED_INT&&(j=i.R32UI),k===i.BYTE&&(j=i.R8I),k===i.SHORT&&(j=i.R16I),k===i.INT&&(j=i.R32I)),x===i.RG&&(k===i.FLOAT&&(j=i.RG32F),k===i.HALF_FLOAT&&(j=i.RG16F),k===i.UNSIGNED_BYTE&&(j=i.RG8)),x===i.RG_INTEGER&&(k===i.UNSIGNED_BYTE&&(j=i.RG8UI),k===i.UNSIGNED_SHORT&&(j=i.RG16UI),k===i.UNSIGNED_INT&&(j=i.RG32UI),k===i.BYTE&&(j=i.RG8I),k===i.SHORT&&(j=i.RG16I),k===i.INT&&(j=i.RG32I)),x===i.RGB_INTEGER&&(k===i.UNSIGNED_BYTE&&(j=i.RGB8UI),k===i.UNSIGNED_SHORT&&(j=i.RGB16UI),k===i.UNSIGNED_INT&&(j=i.RGB32UI),k===i.BYTE&&(j=i.RGB8I),k===i.SHORT&&(j=i.RGB16I),k===i.INT&&(j=i.RGB32I)),x===i.RGBA_INTEGER&&(k===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),k===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),k===i.UNSIGNED_INT&&(j=i.RGBA32UI),k===i.BYTE&&(j=i.RGBA8I),k===i.SHORT&&(j=i.RGBA16I),k===i.INT&&(j=i.RGBA32I)),x===i.RGB&&k===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),x===i.RGBA){const xt=st?Na:re.getTransfer(K);k===i.FLOAT&&(j=i.RGBA32F),k===i.HALF_FLOAT&&(j=i.RGBA16F),k===i.UNSIGNED_BYTE&&(j=xt===de?i.SRGB8_ALPHA8:i.RGBA8),k===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),k===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function v(T,x){let k;return T?x===null||x===Fi||x===Ps?k=i.DEPTH24_STENCIL8:x===Sn?k=i.DEPTH32F_STENCIL8:x===xr&&(k=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Fi||x===Ps?k=i.DEPTH_COMPONENT24:x===Sn?k=i.DEPTH_COMPONENT32F:x===xr&&(k=i.DEPTH_COMPONENT16),k}function C(T,x){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==Ye&&T.minFilter!==Mn?Math.log2(Math.max(x.width,x.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?x.mipmaps.length:1}function D(T){const x=T.target;x.removeEventListener("dispose",D),P(x),x.isVideoTexture&&h.delete(x)}function R(T){const x=T.target;x.removeEventListener("dispose",R),y(x)}function P(T){const x=n.get(T);if(x.__webglInit===void 0)return;const k=T.source,K=d.get(k);if(K){const st=K[x.__cacheKey];st.usedTimes--,st.usedTimes===0&&M(T),Object.keys(K).length===0&&d.delete(k)}n.remove(T)}function M(T){const x=n.get(T);i.deleteTexture(x.__webglTexture);const k=T.source,K=d.get(k);delete K[x.__cacheKey],a.memory.textures--}function y(T){const x=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(x.__webglFramebuffer[K]))for(let st=0;st<x.__webglFramebuffer[K].length;st++)i.deleteFramebuffer(x.__webglFramebuffer[K][st]);else i.deleteFramebuffer(x.__webglFramebuffer[K]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[K])}else{if(Array.isArray(x.__webglFramebuffer))for(let K=0;K<x.__webglFramebuffer.length;K++)i.deleteFramebuffer(x.__webglFramebuffer[K]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let K=0;K<x.__webglColorRenderbuffer.length;K++)x.__webglColorRenderbuffer[K]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[K]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}const k=T.textures;for(let K=0,st=k.length;K<st;K++){const j=n.get(k[K]);j.__webglTexture&&(i.deleteTexture(j.__webglTexture),a.memory.textures--),n.remove(k[K])}n.remove(T)}let L=0;function X(){L=0}function z(){const T=L;return T>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+s.maxTextures),L+=1,T}function J(T){const x=[];return x.push(T.wrapS),x.push(T.wrapT),x.push(T.wrapR||0),x.push(T.magFilter),x.push(T.minFilter),x.push(T.anisotropy),x.push(T.internalFormat),x.push(T.format),x.push(T.type),x.push(T.generateMipmaps),x.push(T.premultiplyAlpha),x.push(T.flipY),x.push(T.unpackAlignment),x.push(T.colorSpace),x.join()}function Q(T,x){const k=n.get(T);if(T.isVideoTexture&&ft(T),T.isRenderTargetTexture===!1&&T.version>0&&k.__version!==T.version){const K=T.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(k,T,x);return}}e.bindTexture(i.TEXTURE_2D,k.__webglTexture,i.TEXTURE0+x)}function Z(T,x){const k=n.get(T);if(T.version>0&&k.__version!==T.version){Y(k,T,x);return}e.bindTexture(i.TEXTURE_2D_ARRAY,k.__webglTexture,i.TEXTURE0+x)}function tt(T,x){const k=n.get(T);if(T.version>0&&k.__version!==T.version){Y(k,T,x);return}e.bindTexture(i.TEXTURE_3D,k.__webglTexture,i.TEXTURE0+x)}function W(T,x){const k=n.get(T);if(T.version>0&&k.__version!==T.version){rt(k,T,x);return}e.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+x)}const gt={[vr]:i.REPEAT,[Pi]:i.CLAMP_TO_EDGE,[sl]:i.MIRRORED_REPEAT},Mt={[Ye]:i.NEAREST,[Om]:i.NEAREST_MIPMAP_NEAREST,[Ir]:i.NEAREST_MIPMAP_LINEAR,[Mn]:i.LINEAR,[Ya]:i.LINEAR_MIPMAP_NEAREST,[Li]:i.LINEAR_MIPMAP_LINEAR},Et={[Hm]:i.NEVER,[qm]:i.ALWAYS,[Vm]:i.LESS,[nd]:i.LEQUAL,[Gm]:i.EQUAL,[Xm]:i.GEQUAL,[Wm]:i.GREATER,[$m]:i.NOTEQUAL};function $t(T,x){if(x.type===Sn&&t.has("OES_texture_float_linear")===!1&&(x.magFilter===Mn||x.magFilter===Ya||x.magFilter===Ir||x.magFilter===Li||x.minFilter===Mn||x.minFilter===Ya||x.minFilter===Ir||x.minFilter===Li)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(T,i.TEXTURE_WRAP_S,gt[x.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,gt[x.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,gt[x.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,Mt[x.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,Mt[x.minFilter]),x.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,Et[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Ye||x.minFilter!==Ir&&x.minFilter!==Li||x.type===Sn&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){const k=t.get("EXT_texture_filter_anisotropic");i.texParameterf(T,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function ee(T,x){let k=!1;T.__webglInit===void 0&&(T.__webglInit=!0,x.addEventListener("dispose",D));const K=x.source;let st=d.get(K);st===void 0&&(st={},d.set(K,st));const j=J(x);if(j!==T.__cacheKey){st[j]===void 0&&(st[j]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,k=!0),st[j].usedTimes++;const xt=st[T.__cacheKey];xt!==void 0&&(st[T.__cacheKey].usedTimes--,xt.usedTimes===0&&M(x)),T.__cacheKey=j,T.__webglTexture=st[j].texture}return k}function Y(T,x,k){let K=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(K=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(K=i.TEXTURE_3D);const st=ee(T,x),j=x.source;e.bindTexture(K,T.__webglTexture,i.TEXTURE0+k);const xt=n.get(j);if(j.version!==xt.__version||st===!0){e.activeTexture(i.TEXTURE0+k);const vt=re.getPrimaries(re.workingColorSpace),Ct=x.colorSpace===Qn?null:re.getPrimaries(x.colorSpace),ne=x.colorSpace===Qn||vt===Ct?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ne);let ct=_(x.image,!1,s.maxTextureSize);ct=Ot(x,ct);const Lt=r.convert(x.format,x.colorSpace),kt=r.convert(x.type);let Ht=b(x.internalFormat,Lt,kt,x.colorSpace,x.isVideoTexture);$t(K,x);let Rt;const Vt=x.mipmaps,Xt=x.isVideoTexture!==!0,ce=xt.__version===void 0||st===!0,U=j.dataReady,_t=C(x,ct);if(x.isDepthTexture)Ht=v(x.format===Ls,x.type),ce&&(Xt?e.texStorage2D(i.TEXTURE_2D,1,Ht,ct.width,ct.height):e.texImage2D(i.TEXTURE_2D,0,Ht,ct.width,ct.height,0,Lt,kt,null));else if(x.isDataTexture)if(Vt.length>0){Xt&&ce&&e.texStorage2D(i.TEXTURE_2D,_t,Ht,Vt[0].width,Vt[0].height);for(let q=0,nt=Vt.length;q<nt;q++)Rt=Vt[q],Xt?U&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,Rt.width,Rt.height,Lt,kt,Rt.data):e.texImage2D(i.TEXTURE_2D,q,Ht,Rt.width,Rt.height,0,Lt,kt,Rt.data);x.generateMipmaps=!1}else Xt?(ce&&e.texStorage2D(i.TEXTURE_2D,_t,Ht,ct.width,ct.height),U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ct.width,ct.height,Lt,kt,ct.data)):e.texImage2D(i.TEXTURE_2D,0,Ht,ct.width,ct.height,0,Lt,kt,ct.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){Xt&&ce&&e.texStorage3D(i.TEXTURE_2D_ARRAY,_t,Ht,Vt[0].width,Vt[0].height,ct.depth);for(let q=0,nt=Vt.length;q<nt;q++)if(Rt=Vt[q],x.format!==ln)if(Lt!==null)if(Xt){if(U)if(x.layerUpdates.size>0){const wt=kh(Rt.width,Rt.height,x.format,x.type);for(const St of x.layerUpdates){const Wt=Rt.data.subarray(St*wt/Rt.data.BYTES_PER_ELEMENT,(St+1)*wt/Rt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,St,Rt.width,Rt.height,1,Lt,Wt)}x.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,Rt.width,Rt.height,ct.depth,Lt,Rt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,Ht,Rt.width,Rt.height,ct.depth,0,Rt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?U&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,Rt.width,Rt.height,ct.depth,Lt,kt,Rt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,Ht,Rt.width,Rt.height,ct.depth,0,Lt,kt,Rt.data)}else{Xt&&ce&&e.texStorage2D(i.TEXTURE_2D,_t,Ht,Vt[0].width,Vt[0].height);for(let q=0,nt=Vt.length;q<nt;q++)Rt=Vt[q],x.format!==ln?Lt!==null?Xt?U&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,Rt.width,Rt.height,Lt,Rt.data):e.compressedTexImage2D(i.TEXTURE_2D,q,Ht,Rt.width,Rt.height,0,Rt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?U&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,Rt.width,Rt.height,Lt,kt,Rt.data):e.texImage2D(i.TEXTURE_2D,q,Ht,Rt.width,Rt.height,0,Lt,kt,Rt.data)}else if(x.isDataArrayTexture)if(Xt){if(ce&&e.texStorage3D(i.TEXTURE_2D_ARRAY,_t,Ht,ct.width,ct.height,ct.depth),U)if(x.layerUpdates.size>0){const q=kh(ct.width,ct.height,x.format,x.type);for(const nt of x.layerUpdates){const wt=ct.data.subarray(nt*q/ct.data.BYTES_PER_ELEMENT,(nt+1)*q/ct.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,nt,ct.width,ct.height,1,Lt,kt,wt)}x.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ct.width,ct.height,ct.depth,Lt,kt,ct.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ht,ct.width,ct.height,ct.depth,0,Lt,kt,ct.data);else if(x.isData3DTexture)Xt?(ce&&e.texStorage3D(i.TEXTURE_3D,_t,Ht,ct.width,ct.height,ct.depth),U&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ct.width,ct.height,ct.depth,Lt,kt,ct.data)):e.texImage3D(i.TEXTURE_3D,0,Ht,ct.width,ct.height,ct.depth,0,Lt,kt,ct.data);else if(x.isFramebufferTexture){if(ce)if(Xt)e.texStorage2D(i.TEXTURE_2D,_t,Ht,ct.width,ct.height);else{let q=ct.width,nt=ct.height;for(let wt=0;wt<_t;wt++)e.texImage2D(i.TEXTURE_2D,wt,Ht,q,nt,0,Lt,kt,null),q>>=1,nt>>=1}}else if(Vt.length>0){if(Xt&&ce){const q=At(Vt[0]);e.texStorage2D(i.TEXTURE_2D,_t,Ht,q.width,q.height)}for(let q=0,nt=Vt.length;q<nt;q++)Rt=Vt[q],Xt?U&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,Lt,kt,Rt):e.texImage2D(i.TEXTURE_2D,q,Ht,Lt,kt,Rt);x.generateMipmaps=!1}else if(Xt){if(ce){const q=At(ct);e.texStorage2D(i.TEXTURE_2D,_t,Ht,q.width,q.height)}U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Lt,kt,ct)}else e.texImage2D(i.TEXTURE_2D,0,Ht,Lt,kt,ct);m(x)&&p(K),xt.__version=j.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function rt(T,x,k){if(x.image.length!==6)return;const K=ee(T,x),st=x.source;e.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+k);const j=n.get(st);if(st.version!==j.__version||K===!0){e.activeTexture(i.TEXTURE0+k);const xt=re.getPrimaries(re.workingColorSpace),vt=x.colorSpace===Qn?null:re.getPrimaries(x.colorSpace),Ct=x.colorSpace===Qn||xt===vt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ct);const ne=x.isCompressedTexture||x.image[0].isCompressedTexture,ct=x.image[0]&&x.image[0].isDataTexture,Lt=[];for(let nt=0;nt<6;nt++)!ne&&!ct?Lt[nt]=_(x.image[nt],!0,s.maxCubemapSize):Lt[nt]=ct?x.image[nt].image:x.image[nt],Lt[nt]=Ot(x,Lt[nt]);const kt=Lt[0],Ht=r.convert(x.format,x.colorSpace),Rt=r.convert(x.type),Vt=b(x.internalFormat,Ht,Rt,x.colorSpace),Xt=x.isVideoTexture!==!0,ce=j.__version===void 0||K===!0,U=st.dataReady;let _t=C(x,kt);$t(i.TEXTURE_CUBE_MAP,x);let q;if(ne){Xt&&ce&&e.texStorage2D(i.TEXTURE_CUBE_MAP,_t,Vt,kt.width,kt.height);for(let nt=0;nt<6;nt++){q=Lt[nt].mipmaps;for(let wt=0;wt<q.length;wt++){const St=q[wt];x.format!==ln?Ht!==null?Xt?U&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,wt,0,0,St.width,St.height,Ht,St.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,wt,Vt,St.width,St.height,0,St.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,wt,0,0,St.width,St.height,Ht,Rt,St.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,wt,Vt,St.width,St.height,0,Ht,Rt,St.data)}}}else{if(q=x.mipmaps,Xt&&ce){q.length>0&&_t++;const nt=At(Lt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,_t,Vt,nt.width,nt.height)}for(let nt=0;nt<6;nt++)if(ct){Xt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,Lt[nt].width,Lt[nt].height,Ht,Rt,Lt[nt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Vt,Lt[nt].width,Lt[nt].height,0,Ht,Rt,Lt[nt].data);for(let wt=0;wt<q.length;wt++){const Wt=q[wt].image[nt].image;Xt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,wt+1,0,0,Wt.width,Wt.height,Ht,Rt,Wt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,wt+1,Vt,Wt.width,Wt.height,0,Ht,Rt,Wt.data)}}else{Xt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,Ht,Rt,Lt[nt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Vt,Ht,Rt,Lt[nt]);for(let wt=0;wt<q.length;wt++){const St=q[wt];Xt?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,wt+1,0,0,Ht,Rt,St.image[nt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,wt+1,Vt,Ht,Rt,St.image[nt])}}}m(x)&&p(i.TEXTURE_CUBE_MAP),j.__version=st.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function Pt(T,x,k,K,st,j){const xt=r.convert(k.format,k.colorSpace),vt=r.convert(k.type),Ct=b(k.internalFormat,xt,vt,k.colorSpace),ne=n.get(x),ct=n.get(k);if(ct.__renderTarget=x,!ne.__hasExternalTextures){const Lt=Math.max(1,x.width>>j),kt=Math.max(1,x.height>>j);st===i.TEXTURE_3D||st===i.TEXTURE_2D_ARRAY?e.texImage3D(st,j,Ct,Lt,kt,x.depth,0,xt,vt,null):e.texImage2D(st,j,Ct,Lt,kt,0,xt,vt,null)}e.bindFramebuffer(i.FRAMEBUFFER,T),Tt(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,K,st,ct.__webglTexture,0,at(x)):(st===i.TEXTURE_2D||st>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,K,st,ct.__webglTexture,j),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ut(T,x,k){if(i.bindRenderbuffer(i.RENDERBUFFER,T),x.depthBuffer){const K=x.depthTexture,st=K&&K.isDepthTexture?K.type:null,j=v(x.stencilBuffer,st),xt=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,vt=at(x);Tt(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,vt,j,x.width,x.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,vt,j,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,j,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,xt,i.RENDERBUFFER,T)}else{const K=x.textures;for(let st=0;st<K.length;st++){const j=K[st],xt=r.convert(j.format,j.colorSpace),vt=r.convert(j.type),Ct=b(j.internalFormat,xt,vt,j.colorSpace),ne=at(x);k&&Tt(x)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,ne,Ct,x.width,x.height):Tt(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ne,Ct,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,Ct,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ft(T,x){if(x&&x.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,T),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=n.get(x.depthTexture);K.__renderTarget=x,(!K.__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),Q(x.depthTexture,0);const st=K.__webglTexture,j=at(x);if(x.depthTexture.format===Ms)Tt(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,st,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,st,0);else if(x.depthTexture.format===Ls)Tt(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,st,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,st,0);else throw new Error("Unknown depthTexture format")}function zt(T){const x=n.get(T),k=T.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==T.depthTexture){const K=T.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),K){const st=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,K.removeEventListener("dispose",st)};K.addEventListener("dispose",st),x.__depthDisposeCallback=st}x.__boundDepthTexture=K}if(T.depthTexture&&!x.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");Ft(x.__webglFramebuffer,T)}else if(k){x.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[K]),x.__webglDepthbuffer[K]===void 0)x.__webglDepthbuffer[K]=i.createRenderbuffer(),ut(x.__webglDepthbuffer[K],T,!1);else{const st=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,j=x.__webglDepthbuffer[K];i.bindRenderbuffer(i.RENDERBUFFER,j),i.framebufferRenderbuffer(i.FRAMEBUFFER,st,i.RENDERBUFFER,j)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),ut(x.__webglDepthbuffer,T,!1);else{const K=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,st=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,st),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,st)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Bt(T,x,k){const K=n.get(T);x!==void 0&&Pt(K.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),k!==void 0&&zt(T)}function jt(T){const x=T.texture,k=n.get(T),K=n.get(x);T.addEventListener("dispose",R);const st=T.textures,j=T.isWebGLCubeRenderTarget===!0,xt=st.length>1;if(xt||(K.__webglTexture===void 0&&(K.__webglTexture=i.createTexture()),K.__version=x.version,a.memory.textures++),j){k.__webglFramebuffer=[];for(let vt=0;vt<6;vt++)if(x.mipmaps&&x.mipmaps.length>0){k.__webglFramebuffer[vt]=[];for(let Ct=0;Ct<x.mipmaps.length;Ct++)k.__webglFramebuffer[vt][Ct]=i.createFramebuffer()}else k.__webglFramebuffer[vt]=i.createFramebuffer()}else{if(x.mipmaps&&x.mipmaps.length>0){k.__webglFramebuffer=[];for(let vt=0;vt<x.mipmaps.length;vt++)k.__webglFramebuffer[vt]=i.createFramebuffer()}else k.__webglFramebuffer=i.createFramebuffer();if(xt)for(let vt=0,Ct=st.length;vt<Ct;vt++){const ne=n.get(st[vt]);ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture(),a.memory.textures++)}if(T.samples>0&&Tt(T)===!1){k.__webglMultisampledFramebuffer=i.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let vt=0;vt<st.length;vt++){const Ct=st[vt];k.__webglColorRenderbuffer[vt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,k.__webglColorRenderbuffer[vt]);const ne=r.convert(Ct.format,Ct.colorSpace),ct=r.convert(Ct.type),Lt=b(Ct.internalFormat,ne,ct,Ct.colorSpace,T.isXRRenderTarget===!0),kt=at(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,kt,Lt,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.RENDERBUFFER,k.__webglColorRenderbuffer[vt])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(k.__webglDepthRenderbuffer=i.createRenderbuffer(),ut(k.__webglDepthRenderbuffer,T,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(j){e.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture),$t(i.TEXTURE_CUBE_MAP,x);for(let vt=0;vt<6;vt++)if(x.mipmaps&&x.mipmaps.length>0)for(let Ct=0;Ct<x.mipmaps.length;Ct++)Pt(k.__webglFramebuffer[vt][Ct],T,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,Ct);else Pt(k.__webglFramebuffer[vt],T,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0);m(x)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(xt){for(let vt=0,Ct=st.length;vt<Ct;vt++){const ne=st[vt],ct=n.get(ne);e.bindTexture(i.TEXTURE_2D,ct.__webglTexture),$t(i.TEXTURE_2D,ne),Pt(k.__webglFramebuffer,T,ne,i.COLOR_ATTACHMENT0+vt,i.TEXTURE_2D,0),m(ne)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let vt=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(vt=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(vt,K.__webglTexture),$t(vt,x),x.mipmaps&&x.mipmaps.length>0)for(let Ct=0;Ct<x.mipmaps.length;Ct++)Pt(k.__webglFramebuffer[Ct],T,x,i.COLOR_ATTACHMENT0,vt,Ct);else Pt(k.__webglFramebuffer,T,x,i.COLOR_ATTACHMENT0,vt,0);m(x)&&p(vt),e.unbindTexture()}T.depthBuffer&&zt(T)}function et(T){const x=T.textures;for(let k=0,K=x.length;k<K;k++){const st=x[k];if(m(st)){const j=w(T),xt=n.get(st).__webglTexture;e.bindTexture(j,xt),p(j),e.unbindTexture()}}}const dt=[],A=[];function It(T){if(T.samples>0){if(Tt(T)===!1){const x=T.textures,k=T.width,K=T.height;let st=i.COLOR_BUFFER_BIT;const j=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=n.get(T),vt=x.length>1;if(vt)for(let Ct=0;Ct<x.length;Ct++)e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let Ct=0;Ct<x.length;Ct++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(st|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(st|=i.STENCIL_BUFFER_BIT)),vt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,xt.__webglColorRenderbuffer[Ct]);const ne=n.get(x[Ct]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ne,0)}i.blitFramebuffer(0,0,k,K,0,0,k,K,st,i.NEAREST),l===!0&&(dt.length=0,A.length=0,dt.push(i.COLOR_ATTACHMENT0+Ct),T.depthBuffer&&T.resolveDepthBuffer===!1&&(dt.push(j),A.push(j),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,A)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,dt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),vt)for(let Ct=0;Ct<x.length;Ct++){e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.RENDERBUFFER,xt.__webglColorRenderbuffer[Ct]);const ne=n.get(x[Ct]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ct,i.TEXTURE_2D,ne,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const x=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function at(T){return Math.min(s.maxSamples,T.samples)}function Tt(T){const x=n.get(T);return T.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function ft(T){const x=a.render.frame;h.get(T)!==x&&(h.set(T,x),T.update())}function Ot(T,x){const k=T.colorSpace,K=T.format,st=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||k!==Us&&k!==Qn&&(re.getTransfer(k)===de?(K!==ln||st!==Bn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),x}function At(T){return typeof HTMLImageElement!="undefined"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame!="undefined"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=z,this.resetTextureUnits=X,this.setTexture2D=Q,this.setTexture2DArray=Z,this.setTexture3D=tt,this.setTextureCube=W,this.rebindTextures=Bt,this.setupRenderTarget=jt,this.updateRenderTargetMipmap=et,this.updateMultisampleRenderTarget=It,this.setupDepthRenderbuffer=zt,this.setupFrameBufferTexture=Pt,this.useMultisampledRTT=Tt}function jx(i,t){function e(n,s=Qn){let r;const a=re.getTransfer(s);if(n===Bn)return i.UNSIGNED_BYTE;if(n===Ql)return i.UNSIGNED_SHORT_4_4_4_4;if(n===tc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Yu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Xu)return i.BYTE;if(n===qu)return i.SHORT;if(n===xr)return i.UNSIGNED_SHORT;if(n===jl)return i.INT;if(n===Fi)return i.UNSIGNED_INT;if(n===Sn)return i.FLOAT;if(n===Tr)return i.HALF_FLOAT;if(n===Ju)return i.ALPHA;if(n===Zu)return i.RGB;if(n===ln)return i.RGBA;if(n===Ku)return i.LUMINANCE;if(n===ju)return i.LUMINANCE_ALPHA;if(n===Ms)return i.DEPTH_COMPONENT;if(n===Ls)return i.DEPTH_STENCIL;if(n===ec)return i.RED;if(n===nc)return i.RED_INTEGER;if(n===Qu)return i.RG;if(n===ic)return i.RG_INTEGER;if(n===sc)return i.RGBA_INTEGER;if(n===va||n===xa||n===ya||n===Ma)if(a===de)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===va)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===va)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===xa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ma)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===rl||n===al||n===ol||n===ll)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===rl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===al)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ol)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ll)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===cl||n===hl||n===ul)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===cl||n===hl)return a===de?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ul)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===dl||n===fl||n===pl||n===ml||n===gl||n===_l||n===vl||n===xl||n===yl||n===Ml||n===Sl||n===bl||n===El||n===wl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===dl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===fl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===pl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ml)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===gl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===_l)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===vl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===xl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===yl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ml)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Sl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===bl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===El)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===wl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Sa||n===Tl||n===Al)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Sa)return a===de?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Tl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Al)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===td||n===Cl||n===Rl||n===Pl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Sa)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Cl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Rl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Pl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ps?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}class Qx extends qe{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class gs extends Te{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ty={type:"move"};class Eo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new gs,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new gs,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new gs,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,n),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ty)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new gs;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const ey=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ny=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class iy{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new Ne,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new En({vertexShader:ey,fragmentShader:ny,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new oe(new Ce(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class sy extends Ns{constructor(t,e){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null;const _=new iy,m=e.getContextAttributes();let p=null,w=null;const b=[],v=[],C=new pt;let D=null;const R=new qe;R.viewport=new pe;const P=new qe;P.viewport=new pe;const M=[R,P],y=new Qx;let L=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let rt=b[Y];return rt===void 0&&(rt=new Eo,b[Y]=rt),rt.getTargetRaySpace()},this.getControllerGrip=function(Y){let rt=b[Y];return rt===void 0&&(rt=new Eo,b[Y]=rt),rt.getGripSpace()},this.getHand=function(Y){let rt=b[Y];return rt===void 0&&(rt=new Eo,b[Y]=rt),rt.getHandSpace()};function z(Y){const rt=v.indexOf(Y.inputSource);if(rt===-1)return;const Pt=b[rt];Pt!==void 0&&(Pt.update(Y.inputSource,Y.frame,c||a),Pt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function J(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",J),s.removeEventListener("inputsourceschange",Q);for(let Y=0;Y<b.length;Y++){const rt=v[Y];rt!==null&&(v[Y]=null,b[Y].disconnect(rt))}L=null,X=null,_.reset(),t.setRenderTarget(p),f=null,d=null,u=null,s=null,w=null,ee.stop(),n.isPresenting=!1,t.setPixelRatio(D),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",J),s.addEventListener("inputsourceschange",Q),m.xrCompatible!==!0&&await e.makeXRCompatible(),D=t.getPixelRatio(),t.getSize(C),s.renderState.layers===void 0){const rt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,rt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),w=new Oi(f.framebufferWidth,f.framebufferHeight,{format:ln,type:Bn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let rt=null,Pt=null,ut=null;m.depth&&(ut=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,rt=m.stencil?Ls:Ms,Pt=m.stencil?Ps:Fi);const Ft={colorFormat:e.RGBA8,depthFormat:ut,scaleFactor:r};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(Ft),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),w=new Oi(d.textureWidth,d.textureHeight,{format:ln,type:Bn,depthTexture:new md(d.textureWidth,d.textureHeight,Pt,void 0,void 0,void 0,void 0,void 0,void 0,rt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ee.setContext(s),ee.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function Q(Y){for(let rt=0;rt<Y.removed.length;rt++){const Pt=Y.removed[rt],ut=v.indexOf(Pt);ut>=0&&(v[ut]=null,b[ut].disconnect(Pt))}for(let rt=0;rt<Y.added.length;rt++){const Pt=Y.added[rt];let ut=v.indexOf(Pt);if(ut===-1){for(let zt=0;zt<b.length;zt++)if(zt>=v.length){v.push(Pt),ut=zt;break}else if(v[zt]===null){v[zt]=Pt,ut=zt;break}if(ut===-1)break}const Ft=b[ut];Ft&&Ft.connect(Pt)}}const Z=new I,tt=new I;function W(Y,rt,Pt){Z.setFromMatrixPosition(rt.matrixWorld),tt.setFromMatrixPosition(Pt.matrixWorld);const ut=Z.distanceTo(tt),Ft=rt.projectionMatrix.elements,zt=Pt.projectionMatrix.elements,Bt=Ft[14]/(Ft[10]-1),jt=Ft[14]/(Ft[10]+1),et=(Ft[9]+1)/Ft[5],dt=(Ft[9]-1)/Ft[5],A=(Ft[8]-1)/Ft[0],It=(zt[8]+1)/zt[0],at=Bt*A,Tt=Bt*It,ft=ut/(-A+It),Ot=ft*-A;if(rt.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Ot),Y.translateZ(ft),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),Ft[10]===-1)Y.projectionMatrix.copy(rt.projectionMatrix),Y.projectionMatrixInverse.copy(rt.projectionMatrixInverse);else{const At=Bt+ft,T=jt+ft,x=at-Ot,k=Tt+(ut-Ot),K=et*jt/T*At,st=dt*jt/T*At;Y.projectionMatrix.makePerspective(x,k,K,st,At,T),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function gt(Y,rt){rt===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(rt.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let rt=Y.near,Pt=Y.far;_.texture!==null&&(_.depthNear>0&&(rt=_.depthNear),_.depthFar>0&&(Pt=_.depthFar)),y.near=P.near=R.near=rt,y.far=P.far=R.far=Pt,(L!==y.near||X!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),L=y.near,X=y.far),R.layers.mask=Y.layers.mask|2,P.layers.mask=Y.layers.mask|4,y.layers.mask=R.layers.mask|P.layers.mask;const ut=Y.parent,Ft=y.cameras;gt(y,ut);for(let zt=0;zt<Ft.length;zt++)gt(Ft[zt],ut);Ft.length===2?W(y,R,P):y.projectionMatrix.copy(R.projectionMatrix),Mt(Y,y,ut)};function Mt(Y,rt,Pt){Pt===null?Y.matrix.copy(rt.matrixWorld):(Y.matrix.copy(Pt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(rt.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(rt.projectionMatrix),Y.projectionMatrixInverse.copy(rt.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Dl*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(y)};let Et=null;function $t(Y,rt){if(h=rt.getViewerPose(c||a),g=rt,h!==null){const Pt=h.views;f!==null&&(t.setRenderTargetFramebuffer(w,f.framebuffer),t.setRenderTarget(w));let ut=!1;Pt.length!==y.cameras.length&&(y.cameras.length=0,ut=!0);for(let zt=0;zt<Pt.length;zt++){const Bt=Pt[zt];let jt=null;if(f!==null)jt=f.getViewport(Bt);else{const dt=u.getViewSubImage(d,Bt);jt=dt.viewport,zt===0&&(t.setRenderTargetTextures(w,dt.colorTexture,d.ignoreDepthValues?void 0:dt.depthStencilTexture),t.setRenderTarget(w))}let et=M[zt];et===void 0&&(et=new qe,et.layers.enable(zt),et.viewport=new pe,M[zt]=et),et.matrix.fromArray(Bt.transform.matrix),et.matrix.decompose(et.position,et.quaternion,et.scale),et.projectionMatrix.fromArray(Bt.projectionMatrix),et.projectionMatrixInverse.copy(et.projectionMatrix).invert(),et.viewport.set(jt.x,jt.y,jt.width,jt.height),zt===0&&(y.matrix.copy(et.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),ut===!0&&y.cameras.push(et)}const Ft=s.enabledFeatures;if(Ft&&Ft.includes("depth-sensing")){const zt=u.getDepthInformation(Pt[0]);zt&&zt.isValid&&zt.texture&&_.init(t,zt,s.renderState)}}for(let Pt=0;Pt<b.length;Pt++){const ut=v[Pt],Ft=b[Pt];ut!==null&&Ft!==void 0&&Ft.update(ut,rt,c||a)}Et&&Et(Y,rt),rt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:rt}),g=null}const ee=new fd;ee.setAnimationLoop($t),this.setAnimationLoop=function(Y){Et=Y},this.dispose=function(){}}}const xi=new bn,ry=new he;function ay(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,hd(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,w,b,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,w,b):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ve&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ve&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const w=t.get(p),b=w.envMap,v=w.envMapRotation;b&&(m.envMap.value=b,xi.copy(v),xi.x*=-1,xi.y*=-1,xi.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(xi.y*=-1,xi.z*=-1),m.envMapRotation.value.setFromMatrix4(ry.makeRotationFromEuler(xi)),m.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,w,b){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*w,m.scale.value=b*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,w){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ve&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=w.texture,m.transmissionSamplerSize.value.set(w.width,w.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const w=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(w.matrixWorld),m.nearDistance.value=w.shadow.camera.near,m.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function oy(i,t,e,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(w,b){const v=b.program;n.uniformBlockBinding(w,v)}function c(w,b){let v=s[w.id];v===void 0&&(g(w),v=h(w),s[w.id]=v,w.addEventListener("dispose",m));const C=b.program;n.updateUBOMapping(w,C);const D=t.render.frame;r[w.id]!==D&&(d(w),r[w.id]=D)}function h(w){const b=u();w.__bindingPointIndex=b;const v=i.createBuffer(),C=w.__size,D=w.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,C,D),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,b,v),v}function u(){for(let w=0;w<o;w++)if(a.indexOf(w)===-1)return a.push(w),w;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(w){const b=s[w.id],v=w.uniforms,C=w.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let D=0,R=v.length;D<R;D++){const P=Array.isArray(v[D])?v[D]:[v[D]];for(let M=0,y=P.length;M<y;M++){const L=P[M];if(f(L,D,M,C)===!0){const X=L.__offset,z=Array.isArray(L.value)?L.value:[L.value];let J=0;for(let Q=0;Q<z.length;Q++){const Z=z[Q],tt=_(Z);typeof Z=="number"||typeof Z=="boolean"?(L.__data[0]=Z,i.bufferSubData(i.UNIFORM_BUFFER,X+J,L.__data)):Z.isMatrix3?(L.__data[0]=Z.elements[0],L.__data[1]=Z.elements[1],L.__data[2]=Z.elements[2],L.__data[3]=0,L.__data[4]=Z.elements[3],L.__data[5]=Z.elements[4],L.__data[6]=Z.elements[5],L.__data[7]=0,L.__data[8]=Z.elements[6],L.__data[9]=Z.elements[7],L.__data[10]=Z.elements[8],L.__data[11]=0):(Z.toArray(L.__data,J),J+=tt.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,X,L.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(w,b,v,C){const D=w.value,R=b+"_"+v;if(C[R]===void 0)return typeof D=="number"||typeof D=="boolean"?C[R]=D:C[R]=D.clone(),!0;{const P=C[R];if(typeof D=="number"||typeof D=="boolean"){if(P!==D)return C[R]=D,!0}else if(P.equals(D)===!1)return P.copy(D),!0}return!1}function g(w){const b=w.uniforms;let v=0;const C=16;for(let R=0,P=b.length;R<P;R++){const M=Array.isArray(b[R])?b[R]:[b[R]];for(let y=0,L=M.length;y<L;y++){const X=M[y],z=Array.isArray(X.value)?X.value:[X.value];for(let J=0,Q=z.length;J<Q;J++){const Z=z[J],tt=_(Z),W=v%C,gt=W%tt.boundary,Mt=W+gt;v+=gt,Mt!==0&&C-Mt<tt.storage&&(v+=C-Mt),X.__data=new Float32Array(tt.storage/Float32Array.BYTES_PER_ELEMENT),X.__offset=v,v+=tt.storage}}}const D=v%C;return D>0&&(v+=C-D),w.__size=v,w.__cache={},this}function _(w){const b={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(b.boundary=4,b.storage=4):w.isVector2?(b.boundary=8,b.storage=8):w.isVector3||w.isColor?(b.boundary=16,b.storage=12):w.isVector4?(b.boundary=16,b.storage=16):w.isMatrix3?(b.boundary=48,b.storage=48):w.isMatrix4?(b.boundary=64,b.storage=64):w.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",w),b}function m(w){const b=w.target;b.removeEventListener("dispose",m);const v=a.indexOf(b.__bindingPointIndex);a.splice(v,1),i.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function p(){for(const w in s)i.deleteBuffer(s[w]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}class ly{constructor(t={}){const{canvas:e=Jm(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext!="undefined"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,p=null;const w=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Xe,this.toneMapping=ri,this.toneMappingExposure=1;const v=this;let C=!1,D=0,R=0,P=null,M=-1,y=null;const L=new pe,X=new pe;let z=null;const J=new Kt(0);let Q=0,Z=e.width,tt=e.height,W=1,gt=null,Mt=null;const Et=new pe(0,0,Z,tt),$t=new pe(0,0,Z,tt);let ee=!1;const Y=new rc;let rt=!1,Pt=!1;const ut=new he,Ft=new he,zt=new I,Bt=new pe,jt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let et=!1;function dt(){return P===null?W:1}let A=n;function It(S,F){return e.getContext(S,F)}try{const S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Zl}`),e.addEventListener("webglcontextlost",nt,!1),e.addEventListener("webglcontextrestored",wt,!1),e.addEventListener("webglcontextcreationerror",St,!1),A===null){const F="webgl2";if(A=It(F,S),A===null)throw It(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let at,Tt,ft,Ot,At,T,x,k,K,st,j,xt,vt,Ct,ne,ct,Lt,kt,Ht,Rt,Vt,Xt,ce,U;function _t(){at=new fv(A),at.init(),Xt=new jx(A,at),Tt=new ov(A,at,t,Xt),ft=new Jx(A,at),Tt.reverseDepthBuffer&&d&&ft.buffers.depth.setReversed(!0),Ot=new gv(A),At=new Ux,T=new Kx(A,at,ft,At,Tt,Xt,Ot),x=new cv(v),k=new dv(v),K=new bg(A),ce=new rv(A,K),st=new pv(A,K,Ot,ce),j=new vv(A,st,K,Ot),Ht=new _v(A,Tt,T),ct=new lv(At),xt=new Ix(v,x,k,at,Tt,ce,ct),vt=new ay(v,At),Ct=new Fx,ne=new Vx(at),kt=new sv(v,x,k,ft,j,f,l),Lt=new qx(v,j,Tt),U=new oy(A,Ot,Tt,ft),Rt=new av(A,at,Ot),Vt=new mv(A,at,Ot),Ot.programs=xt.programs,v.capabilities=Tt,v.extensions=at,v.properties=At,v.renderLists=Ct,v.shadowMap=Lt,v.state=ft,v.info=Ot}_t();const q=new sy(v,A);this.xr=q,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){const S=at.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=at.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(S){S!==void 0&&(W=S,this.setSize(Z,tt,!1))},this.getSize=function(S){return S.set(Z,tt)},this.setSize=function(S,F,G=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}Z=S,tt=F,e.width=Math.floor(S*W),e.height=Math.floor(F*W),G===!0&&(e.style.width=S+"px",e.style.height=F+"px"),this.setViewport(0,0,S,F)},this.getDrawingBufferSize=function(S){return S.set(Z*W,tt*W).floor()},this.setDrawingBufferSize=function(S,F,G){Z=S,tt=F,W=G,e.width=Math.floor(S*G),e.height=Math.floor(F*G),this.setViewport(0,0,S,F)},this.getCurrentViewport=function(S){return S.copy(L)},this.getViewport=function(S){return S.copy(Et)},this.setViewport=function(S,F,G,V){S.isVector4?Et.set(S.x,S.y,S.z,S.w):Et.set(S,F,G,V),ft.viewport(L.copy(Et).multiplyScalar(W).round())},this.getScissor=function(S){return S.copy($t)},this.setScissor=function(S,F,G,V){S.isVector4?$t.set(S.x,S.y,S.z,S.w):$t.set(S,F,G,V),ft.scissor(X.copy($t).multiplyScalar(W).round())},this.getScissorTest=function(){return ee},this.setScissorTest=function(S){ft.setScissorTest(ee=S)},this.setOpaqueSort=function(S){gt=S},this.setTransparentSort=function(S){Mt=S},this.getClearColor=function(S){return S.copy(kt.getClearColor())},this.setClearColor=function(){kt.setClearColor.apply(kt,arguments)},this.getClearAlpha=function(){return kt.getClearAlpha()},this.setClearAlpha=function(){kt.setClearAlpha.apply(kt,arguments)},this.clear=function(S=!0,F=!0,G=!0){let V=0;if(S){let N=!1;if(P!==null){const lt=P.texture.format;N=lt===sc||lt===ic||lt===nc}if(N){const lt=P.texture.type,bt=lt===Bn||lt===Fi||lt===xr||lt===Ps||lt===Ql||lt===tc,Ut=kt.getClearColor(),Dt=kt.getClearAlpha(),Gt=Ut.r,qt=Ut.g,Nt=Ut.b;bt?(g[0]=Gt,g[1]=qt,g[2]=Nt,g[3]=Dt,A.clearBufferuiv(A.COLOR,0,g)):(_[0]=Gt,_[1]=qt,_[2]=Nt,_[3]=Dt,A.clearBufferiv(A.COLOR,0,_))}else V|=A.COLOR_BUFFER_BIT}F&&(V|=A.DEPTH_BUFFER_BIT),G&&(V|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),A.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",nt,!1),e.removeEventListener("webglcontextrestored",wt,!1),e.removeEventListener("webglcontextcreationerror",St,!1),Ct.dispose(),ne.dispose(),At.dispose(),x.dispose(),k.dispose(),j.dispose(),ce.dispose(),U.dispose(),xt.dispose(),q.dispose(),q.removeEventListener("sessionstart",kn),q.removeEventListener("sessionend",zn),Je.stop()};function nt(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function wt(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const S=Ot.autoReset,F=Lt.enabled,G=Lt.autoUpdate,V=Lt.needsUpdate,N=Lt.type;_t(),Ot.autoReset=S,Lt.enabled=F,Lt.autoUpdate=G,Lt.needsUpdate=V,Lt.type=N}function St(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Wt(S){const F=S.target;F.removeEventListener("dispose",Wt),ae(F)}function ae(S){me(S),At.remove(S)}function me(S){const F=At.get(S).programs;F!==void 0&&(F.forEach(function(G){xt.releaseProgram(G)}),S.isShaderMaterial&&xt.releaseShaderCache(S))}this.renderBufferDirect=function(S,F,G,V,N,lt){F===null&&(F=jt);const bt=N.isMesh&&N.matrixWorld.determinant()<0,Ut=Rr(S,F,G,V,N);ft.setMaterial(V,bt);let Dt=G.index,Gt=1;if(V.wireframe===!0){if(Dt=st.getWireframeAttribute(G),Dt===void 0)return;Gt=2}const qt=G.drawRange,Nt=G.attributes.position;let E=qt.start*Gt,O=(qt.start+qt.count)*Gt;lt!==null&&(E=Math.max(E,lt.start*Gt),O=Math.min(O,(lt.start+lt.count)*Gt)),Dt!==null?(E=Math.max(E,0),O=Math.min(O,Dt.count)):Nt!=null&&(E=Math.max(E,0),O=Math.min(O,Nt.count));const H=O-E;if(H<0||H===1/0)return;ce.setup(N,V,Ut,G,Dt);let mt,ot=Rt;if(Dt!==null&&(mt=K.get(Dt),ot=Vt,ot.setIndex(mt)),N.isMesh)V.wireframe===!0?(ft.setLineWidth(V.wireframeLinewidth*dt()),ot.setMode(A.LINES)):ot.setMode(A.TRIANGLES);else if(N.isLine){let it=V.linewidth;it===void 0&&(it=1),ft.setLineWidth(it*dt()),N.isLineSegments?ot.setMode(A.LINES):N.isLineLoop?ot.setMode(A.LINE_LOOP):ot.setMode(A.LINE_STRIP)}else N.isPoints?ot.setMode(A.POINTS):N.isSprite&&ot.setMode(A.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)ot.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(at.get("WEBGL_multi_draw"))ot.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const it=N._multiDrawStarts,se=N._multiDrawCounts,Yt=N._multiDrawCount,ie=Dt?K.get(Dt).bytesPerElement:1,Se=At.get(V).currentProgram.getUniforms();for(let Ae=0;Ae<Yt;Ae++)Se.setValue(A,"_gl_DrawID",Ae),ot.render(it[Ae]/ie,se[Ae])}else if(N.isInstancedMesh)ot.renderInstances(E,H,N.count);else if(G.isInstancedBufferGeometry){const it=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,se=Math.min(G.instanceCount,it);ot.renderInstances(E,H,se)}else ot.render(E,H)};function te(S,F,G){S.transparent===!0&&S.side===on&&S.forceSinglePass===!1?(S.side=Ve,S.needsUpdate=!0,di(S,F,G),S.side=ci,S.needsUpdate=!0,di(S,F,G),S.side=on):di(S,F,G)}this.compile=function(S,F,G=null){G===null&&(G=S),p=ne.get(G),p.init(F),b.push(p),G.traverseVisible(function(N){N.isLight&&N.layers.test(F.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),S!==G&&S.traverseVisible(function(N){N.isLight&&N.layers.test(F.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();const V=new Set;return S.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const lt=N.material;if(lt)if(Array.isArray(lt))for(let bt=0;bt<lt.length;bt++){const Ut=lt[bt];te(Ut,G,N),V.add(Ut)}else te(lt,G,N),V.add(lt)}),b.pop(),p=null,V},this.compileAsync=function(S,F,G=null){const V=this.compile(S,F,G);return new Promise(N=>{function lt(){if(V.forEach(function(bt){At.get(bt).currentProgram.isReady()&&V.delete(bt)}),V.size===0){N(S);return}setTimeout(lt,10)}at.get("KHR_parallel_shader_compile")!==null?lt():setTimeout(lt,10)})};let Fe=null;function Ge(S){Fe&&Fe(S)}function kn(){Je.stop()}function zn(){Je.start()}const Je=new fd;Je.setAnimationLoop(Ge),typeof self!="undefined"&&Je.setContext(self),this.setAnimationLoop=function(S){Fe=S,q.setAnimationLoop(S),S===null?Je.stop():Je.start()},q.addEventListener("sessionstart",kn),q.addEventListener("sessionend",zn),this.render=function(S,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(F),F=q.getCamera()),S.isScene===!0&&S.onBeforeRender(v,S,F,P),p=ne.get(S,b.length),p.init(F),b.push(p),Ft.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Y.setFromProjectionMatrix(Ft),Pt=this.localClippingEnabled,rt=ct.init(this.clippingPlanes,Pt),m=Ct.get(S,w.length),m.init(),w.push(m),q.enabled===!0&&q.isPresenting===!0){const lt=v.xr.getDepthSensingMesh();lt!==null&&ui(lt,F,-1/0,v.sortObjects)}ui(S,F,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(gt,Mt),et=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,et&&kt.addToRenderList(m,S),this.info.render.frame++,rt===!0&&ct.beginShadows();const G=p.state.shadowsArray;Lt.render(G,S,F),rt===!0&&ct.endShadows(),this.info.autoReset===!0&&this.info.reset();const V=m.opaque,N=m.transmissive;if(p.setupLights(),F.isArrayCamera){const lt=F.cameras;if(N.length>0)for(let bt=0,Ut=lt.length;bt<Ut;bt++){const Dt=lt[bt];un(V,N,S,Dt)}et&&kt.render(S);for(let bt=0,Ut=lt.length;bt<Ut;bt++){const Dt=lt[bt];zs(m,S,Dt,Dt.viewport)}}else N.length>0&&un(V,N,S,F),et&&kt.render(S),zs(m,S,F);P!==null&&(T.updateMultisampleRenderTarget(P),T.updateRenderTargetMipmap(P)),S.isScene===!0&&S.onAfterRender(v,S,F),ce.resetDefaultState(),M=-1,y=null,b.pop(),b.length>0?(p=b[b.length-1],rt===!0&&ct.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,w.pop(),w.length>0?m=w[w.length-1]:m=null};function ui(S,F,G,V){if(S.visible===!1)return;if(S.layers.test(F.layers)){if(S.isGroup)G=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(F);else if(S.isLight)p.pushLight(S),S.castShadow&&p.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||Y.intersectsSprite(S)){V&&Bt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(Ft);const bt=j.update(S),Ut=S.material;Ut.visible&&m.push(S,bt,Ut,G,Bt.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||Y.intersectsObject(S))){const bt=j.update(S),Ut=S.material;if(V&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Bt.copy(S.boundingSphere.center)):(bt.boundingSphere===null&&bt.computeBoundingSphere(),Bt.copy(bt.boundingSphere.center)),Bt.applyMatrix4(S.matrixWorld).applyMatrix4(Ft)),Array.isArray(Ut)){const Dt=bt.groups;for(let Gt=0,qt=Dt.length;Gt<qt;Gt++){const Nt=Dt[Gt],E=Ut[Nt.materialIndex];E&&E.visible&&m.push(S,bt,E,G,Bt.z,Nt)}}else Ut.visible&&m.push(S,bt,Ut,G,Bt.z,null)}}const lt=S.children;for(let bt=0,Ut=lt.length;bt<Ut;bt++)ui(lt[bt],F,G,V)}function zs(S,F,G,V){const N=S.opaque,lt=S.transmissive,bt=S.transparent;p.setupLightsView(G),rt===!0&&ct.setGlobalState(v.clippingPlanes,G),V&&ft.viewport(L.copy(V)),N.length>0&&Hn(N,F,G),lt.length>0&&Hn(lt,F,G),bt.length>0&&Hn(bt,F,G),ft.buffers.depth.setTest(!0),ft.buffers.depth.setMask(!0),ft.buffers.color.setMask(!0),ft.setPolygonOffset(!1)}function un(S,F,G,V){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[V.id]===void 0&&(p.state.transmissionRenderTarget[V.id]=new Oi(1,1,{generateMipmaps:!0,type:at.has("EXT_color_buffer_half_float")||at.has("EXT_color_buffer_float")?Tr:Bn,minFilter:Li,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:re.workingColorSpace}));const lt=p.state.transmissionRenderTarget[V.id],bt=V.viewport||L;lt.setSize(bt.z,bt.w);const Ut=v.getRenderTarget();v.setRenderTarget(lt),v.getClearColor(J),Q=v.getClearAlpha(),Q<1&&v.setClearColor(16777215,.5),v.clear(),et&&kt.render(G);const Dt=v.toneMapping;v.toneMapping=ri;const Gt=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),p.setupLightsView(V),rt===!0&&ct.setGlobalState(v.clippingPlanes,V),Hn(S,G,V),T.updateMultisampleRenderTarget(lt),T.updateRenderTargetMipmap(lt),at.has("WEBGL_multisampled_render_to_texture")===!1){let qt=!1;for(let Nt=0,E=F.length;Nt<E;Nt++){const O=F[Nt],H=O.object,mt=O.geometry,ot=O.material,it=O.group;if(ot.side===on&&H.layers.test(V.layers)){const se=ot.side;ot.side=Ve,ot.needsUpdate=!0,Hs(H,G,V,mt,ot,it),ot.side=se,ot.needsUpdate=!0,qt=!0}}qt===!0&&(T.updateMultisampleRenderTarget(lt),T.updateRenderTargetMipmap(lt))}v.setRenderTarget(Ut),v.setClearColor(J,Q),Gt!==void 0&&(V.viewport=Gt),v.toneMapping=Dt}function Hn(S,F,G){const V=F.isScene===!0?F.overrideMaterial:null;for(let N=0,lt=S.length;N<lt;N++){const bt=S[N],Ut=bt.object,Dt=bt.geometry,Gt=V===null?bt.material:V,qt=bt.group;Ut.layers.test(G.layers)&&Hs(Ut,F,G,Dt,Gt,qt)}}function Hs(S,F,G,V,N,lt){S.onBeforeRender(v,F,G,V,N,lt),S.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),N.onBeforeRender(v,F,G,V,S,lt),N.transparent===!0&&N.side===on&&N.forceSinglePass===!1?(N.side=Ve,N.needsUpdate=!0,v.renderBufferDirect(G,F,V,N,S,lt),N.side=ci,N.needsUpdate=!0,v.renderBufferDirect(G,F,V,N,S,lt),N.side=on):v.renderBufferDirect(G,F,V,N,S,lt),S.onAfterRender(v,F,G,V,N,lt)}function di(S,F,G){F.isScene!==!0&&(F=jt);const V=At.get(S),N=p.state.lights,lt=p.state.shadowsArray,bt=N.state.version,Ut=xt.getParameters(S,N.state,lt,F,G),Dt=xt.getProgramCacheKey(Ut);let Gt=V.programs;V.environment=S.isMeshStandardMaterial?F.environment:null,V.fog=F.fog,V.envMap=(S.isMeshStandardMaterial?k:x).get(S.envMap||V.environment),V.envMapRotation=V.environment!==null&&S.envMap===null?F.environmentRotation:S.envMapRotation,Gt===void 0&&(S.addEventListener("dispose",Wt),Gt=new Map,V.programs=Gt);let qt=Gt.get(Dt);if(qt!==void 0){if(V.currentProgram===qt&&V.lightsStateVersion===bt)return Cr(S,Ut),qt}else Ut.uniforms=xt.getUniforms(S),S.onBeforeCompile(Ut,v),qt=xt.acquireProgram(Ut,Dt),Gt.set(Dt,qt),V.uniforms=Ut.uniforms;const Nt=V.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Nt.clippingPlanes=ct.uniform),Cr(S,Ut),V.needsLights=Gi(S),V.lightsStateVersion=bt,V.needsLights&&(Nt.ambientLightColor.value=N.state.ambient,Nt.lightProbe.value=N.state.probe,Nt.directionalLights.value=N.state.directional,Nt.directionalLightShadows.value=N.state.directionalShadow,Nt.spotLights.value=N.state.spot,Nt.spotLightShadows.value=N.state.spotShadow,Nt.rectAreaLights.value=N.state.rectArea,Nt.ltc_1.value=N.state.rectAreaLTC1,Nt.ltc_2.value=N.state.rectAreaLTC2,Nt.pointLights.value=N.state.point,Nt.pointLightShadows.value=N.state.pointShadow,Nt.hemisphereLights.value=N.state.hemi,Nt.directionalShadowMap.value=N.state.directionalShadowMap,Nt.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Nt.spotShadowMap.value=N.state.spotShadowMap,Nt.spotLightMatrix.value=N.state.spotLightMatrix,Nt.spotLightMap.value=N.state.spotLightMap,Nt.pointShadowMap.value=N.state.pointShadowMap,Nt.pointShadowMatrix.value=N.state.pointShadowMatrix),V.currentProgram=qt,V.uniformsList=null,qt}function Vs(S){if(S.uniformsList===null){const F=S.currentProgram.getUniforms();S.uniformsList=ba.seqWithValue(F.seq,S.uniforms)}return S.uniformsList}function Cr(S,F){const G=At.get(S);G.outputColorSpace=F.outputColorSpace,G.batching=F.batching,G.batchingColor=F.batchingColor,G.instancing=F.instancing,G.instancingColor=F.instancingColor,G.instancingMorph=F.instancingMorph,G.skinning=F.skinning,G.morphTargets=F.morphTargets,G.morphNormals=F.morphNormals,G.morphColors=F.morphColors,G.morphTargetsCount=F.morphTargetsCount,G.numClippingPlanes=F.numClippingPlanes,G.numIntersection=F.numClipIntersection,G.vertexAlphas=F.vertexAlphas,G.vertexTangents=F.vertexTangents,G.toneMapping=F.toneMapping}function Rr(S,F,G,V,N){F.isScene!==!0&&(F=jt),T.resetTextureUnits();const lt=F.fog,bt=V.isMeshStandardMaterial?F.environment:null,Ut=P===null?v.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:Us,Dt=(V.isMeshStandardMaterial?k:x).get(V.envMap||bt),Gt=V.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,qt=!!G.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Nt=!!G.morphAttributes.position,E=!!G.morphAttributes.normal,O=!!G.morphAttributes.color;let H=ri;V.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(H=v.toneMapping);const mt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,ot=mt!==void 0?mt.length:0,it=At.get(V),se=p.state.lights;if(rt===!0&&(Pt===!0||S!==y)){const Ze=S===y&&V.id===M;ct.setState(V,S,Ze)}let Yt=!1;V.version===it.__version?(it.needsLights&&it.lightsStateVersion!==se.state.version||it.outputColorSpace!==Ut||N.isBatchedMesh&&it.batching===!1||!N.isBatchedMesh&&it.batching===!0||N.isBatchedMesh&&it.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&it.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&it.instancing===!1||!N.isInstancedMesh&&it.instancing===!0||N.isSkinnedMesh&&it.skinning===!1||!N.isSkinnedMesh&&it.skinning===!0||N.isInstancedMesh&&it.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&it.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&it.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&it.instancingMorph===!1&&N.morphTexture!==null||it.envMap!==Dt||V.fog===!0&&it.fog!==lt||it.numClippingPlanes!==void 0&&(it.numClippingPlanes!==ct.numPlanes||it.numIntersection!==ct.numIntersection)||it.vertexAlphas!==Gt||it.vertexTangents!==qt||it.morphTargets!==Nt||it.morphNormals!==E||it.morphColors!==O||it.toneMapping!==H||it.morphTargetsCount!==ot)&&(Yt=!0):(Yt=!0,it.__version=V.version);let ie=it.currentProgram;Yt===!0&&(ie=di(V,F,N));let Se=!1,Ae=!1,Vn=!1;const ue=ie.getUniforms(),dn=it.uniforms;if(ft.useProgram(ie.program)&&(Se=!0,Ae=!0,Vn=!0),V.id!==M&&(M=V.id,Ae=!0),Se||y!==S){ft.buffers.depth.getReversed()?(ut.copy(S.projectionMatrix),Km(ut),jm(ut),ue.setValue(A,"projectionMatrix",ut)):ue.setValue(A,"projectionMatrix",S.projectionMatrix),ue.setValue(A,"viewMatrix",S.matrixWorldInverse);const Gn=ue.map.cameraPosition;Gn!==void 0&&Gn.setValue(A,zt.setFromMatrixPosition(S.matrixWorld)),Tt.logarithmicDepthBuffer&&ue.setValue(A,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&ue.setValue(A,"isOrthographic",S.isOrthographicCamera===!0),y!==S&&(y=S,Ae=!0,Vn=!0)}if(N.isSkinnedMesh){ue.setOptional(A,N,"bindMatrix"),ue.setOptional(A,N,"bindMatrixInverse");const Ze=N.skeleton;Ze&&(Ze.boneTexture===null&&Ze.computeBoneTexture(),ue.setValue(A,"boneTexture",Ze.boneTexture,T))}N.isBatchedMesh&&(ue.setOptional(A,N,"batchingTexture"),ue.setValue(A,"batchingTexture",N._matricesTexture,T),ue.setOptional(A,N,"batchingIdTexture"),ue.setValue(A,"batchingIdTexture",N._indirectTexture,T),ue.setOptional(A,N,"batchingColorTexture"),N._colorsTexture!==null&&ue.setValue(A,"batchingColorTexture",N._colorsTexture,T));const Gs=G.morphAttributes;if((Gs.position!==void 0||Gs.normal!==void 0||Gs.color!==void 0)&&Ht.update(N,G,ie),(Ae||it.receiveShadow!==N.receiveShadow)&&(it.receiveShadow=N.receiveShadow,ue.setValue(A,"receiveShadow",N.receiveShadow)),V.isMeshGouraudMaterial&&V.envMap!==null&&(dn.envMap.value=Dt,dn.flipEnvMap.value=Dt.isCubeTexture&&Dt.isRenderTargetTexture===!1?-1:1),V.isMeshStandardMaterial&&V.envMap===null&&F.environment!==null&&(dn.envMapIntensity.value=F.environmentIntensity),Ae&&(ue.setValue(A,"toneMappingExposure",v.toneMappingExposure),it.needsLights&&Vi(dn,Vn),lt&&V.fog===!0&&vt.refreshFogUniforms(dn,lt),vt.refreshMaterialUniforms(dn,V,W,tt,p.state.transmissionRenderTarget[S.id]),ba.upload(A,Vs(it),dn,T)),V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(ba.upload(A,Vs(it),dn,T),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&ue.setValue(A,"center",N.center),ue.setValue(A,"modelViewMatrix",N.modelViewMatrix),ue.setValue(A,"normalMatrix",N.normalMatrix),ue.setValue(A,"modelMatrix",N.matrixWorld),V.isShaderMaterial||V.isRawShaderMaterial){const Ze=V.uniformsGroups;for(let Gn=0,Wn=Ze.length;Gn<Wn;Gn++){const _c=Ze[Gn];U.update(_c,ie),U.bind(_c,ie)}}return ie}function Vi(S,F){S.ambientLightColor.needsUpdate=F,S.lightProbe.needsUpdate=F,S.directionalLights.needsUpdate=F,S.directionalLightShadows.needsUpdate=F,S.pointLights.needsUpdate=F,S.pointLightShadows.needsUpdate=F,S.spotLights.needsUpdate=F,S.spotLightShadows.needsUpdate=F,S.rectAreaLights.needsUpdate=F,S.hemisphereLights.needsUpdate=F}function Gi(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return D},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(S,F,G){At.get(S.texture).__webglTexture=F,At.get(S.depthTexture).__webglTexture=G;const V=At.get(S);V.__hasExternalTextures=!0,V.__autoAllocateDepthBuffer=G===void 0,V.__autoAllocateDepthBuffer||at.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),V.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(S,F){const G=At.get(S);G.__webglFramebuffer=F,G.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(S,F=0,G=0){P=S,D=F,R=G;let V=!0,N=null,lt=!1,bt=!1;if(S){const Dt=At.get(S);if(Dt.__useDefaultFramebuffer!==void 0)ft.bindFramebuffer(A.FRAMEBUFFER,null),V=!1;else if(Dt.__webglFramebuffer===void 0)T.setupRenderTarget(S);else if(Dt.__hasExternalTextures)T.rebindTextures(S,At.get(S.texture).__webglTexture,At.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){const Nt=S.depthTexture;if(Dt.__boundDepthTexture!==Nt){if(Nt!==null&&At.has(Nt)&&(S.width!==Nt.image.width||S.height!==Nt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(S)}}const Gt=S.texture;(Gt.isData3DTexture||Gt.isDataArrayTexture||Gt.isCompressedArrayTexture)&&(bt=!0);const qt=At.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(qt[F])?N=qt[F][G]:N=qt[F],lt=!0):S.samples>0&&T.useMultisampledRTT(S)===!1?N=At.get(S).__webglMultisampledFramebuffer:Array.isArray(qt)?N=qt[G]:N=qt,L.copy(S.viewport),X.copy(S.scissor),z=S.scissorTest}else L.copy(Et).multiplyScalar(W).floor(),X.copy($t).multiplyScalar(W).floor(),z=ee;if(ft.bindFramebuffer(A.FRAMEBUFFER,N)&&V&&ft.drawBuffers(S,N),ft.viewport(L),ft.scissor(X),ft.setScissorTest(z),lt){const Dt=At.get(S.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+F,Dt.__webglTexture,G)}else if(bt){const Dt=At.get(S.texture),Gt=F||0;A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,Dt.__webglTexture,G||0,Gt)}M=-1},this.readRenderTargetPixels=function(S,F,G,V,N,lt,bt){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=At.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&bt!==void 0&&(Ut=Ut[bt]),Ut){ft.bindFramebuffer(A.FRAMEBUFFER,Ut);try{const Dt=S.texture,Gt=Dt.format,qt=Dt.type;if(!Tt.textureFormatReadable(Gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Tt.textureTypeReadable(qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=S.width-V&&G>=0&&G<=S.height-N&&A.readPixels(F,G,V,N,Xt.convert(Gt),Xt.convert(qt),lt)}finally{const Dt=P!==null?At.get(P).__webglFramebuffer:null;ft.bindFramebuffer(A.FRAMEBUFFER,Dt)}}},this.readRenderTargetPixelsAsync=async function(S,F,G,V,N,lt,bt){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ut=At.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&bt!==void 0&&(Ut=Ut[bt]),Ut){const Dt=S.texture,Gt=Dt.format,qt=Dt.type;if(!Tt.textureFormatReadable(Gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Tt.textureTypeReadable(qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=S.width-V&&G>=0&&G<=S.height-N){ft.bindFramebuffer(A.FRAMEBUFFER,Ut);const Nt=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,Nt),A.bufferData(A.PIXEL_PACK_BUFFER,lt.byteLength,A.STREAM_READ),A.readPixels(F,G,V,N,Xt.convert(Gt),Xt.convert(qt),0);const E=P!==null?At.get(P).__webglFramebuffer:null;ft.bindFramebuffer(A.FRAMEBUFFER,E);const O=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await Zm(A,O,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,Nt),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,lt),A.deleteBuffer(Nt),A.deleteSync(O),lt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(S,F=null,G=0){S.isTexture!==!0&&(rr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,S=arguments[1]);const V=Math.pow(2,-G),N=Math.floor(S.image.width*V),lt=Math.floor(S.image.height*V),bt=F!==null?F.x:0,Ut=F!==null?F.y:0;T.setTexture2D(S,0),A.copyTexSubImage2D(A.TEXTURE_2D,G,0,0,bt,Ut,N,lt),ft.unbindTexture()},this.copyTextureToTexture=function(S,F,G=null,V=null,N=0){S.isTexture!==!0&&(rr("WebGLRenderer: copyTextureToTexture function signature has changed."),V=arguments[0]||null,S=arguments[1],F=arguments[2],N=arguments[3]||0,G=null);let lt,bt,Ut,Dt,Gt,qt,Nt,E,O;const H=S.isCompressedTexture?S.mipmaps[N]:S.image;G!==null?(lt=G.max.x-G.min.x,bt=G.max.y-G.min.y,Ut=G.isBox3?G.max.z-G.min.z:1,Dt=G.min.x,Gt=G.min.y,qt=G.isBox3?G.min.z:0):(lt=H.width,bt=H.height,Ut=H.depth||1,Dt=0,Gt=0,qt=0),V!==null?(Nt=V.x,E=V.y,O=V.z):(Nt=0,E=0,O=0);const mt=Xt.convert(F.format),ot=Xt.convert(F.type);let it;F.isData3DTexture?(T.setTexture3D(F,0),it=A.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(T.setTexture2DArray(F,0),it=A.TEXTURE_2D_ARRAY):(T.setTexture2D(F,0),it=A.TEXTURE_2D),A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,F.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,F.unpackAlignment);const se=A.getParameter(A.UNPACK_ROW_LENGTH),Yt=A.getParameter(A.UNPACK_IMAGE_HEIGHT),ie=A.getParameter(A.UNPACK_SKIP_PIXELS),Se=A.getParameter(A.UNPACK_SKIP_ROWS),Ae=A.getParameter(A.UNPACK_SKIP_IMAGES);A.pixelStorei(A.UNPACK_ROW_LENGTH,H.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,H.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,Dt),A.pixelStorei(A.UNPACK_SKIP_ROWS,Gt),A.pixelStorei(A.UNPACK_SKIP_IMAGES,qt);const Vn=S.isDataArrayTexture||S.isData3DTexture,ue=F.isDataArrayTexture||F.isData3DTexture;if(S.isRenderTargetTexture||S.isDepthTexture){const dn=At.get(S),Gs=At.get(F),Ze=At.get(dn.__renderTarget),Gn=At.get(Gs.__renderTarget);ft.bindFramebuffer(A.READ_FRAMEBUFFER,Ze.__webglFramebuffer),ft.bindFramebuffer(A.DRAW_FRAMEBUFFER,Gn.__webglFramebuffer);for(let Wn=0;Wn<Ut;Wn++)Vn&&A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,At.get(S).__webglTexture,N,qt+Wn),S.isDepthTexture?(ue&&A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,At.get(F).__webglTexture,N,O+Wn),A.blitFramebuffer(Dt,Gt,lt,bt,Nt,E,lt,bt,A.DEPTH_BUFFER_BIT,A.NEAREST)):ue?A.copyTexSubImage3D(it,N,Nt,E,O+Wn,Dt,Gt,lt,bt):A.copyTexSubImage2D(it,N,Nt,E,O+Wn,Dt,Gt,lt,bt);ft.bindFramebuffer(A.READ_FRAMEBUFFER,null),ft.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else ue?S.isDataTexture||S.isData3DTexture?A.texSubImage3D(it,N,Nt,E,O,lt,bt,Ut,mt,ot,H.data):F.isCompressedArrayTexture?A.compressedTexSubImage3D(it,N,Nt,E,O,lt,bt,Ut,mt,H.data):A.texSubImage3D(it,N,Nt,E,O,lt,bt,Ut,mt,ot,H):S.isDataTexture?A.texSubImage2D(A.TEXTURE_2D,N,Nt,E,lt,bt,mt,ot,H.data):S.isCompressedTexture?A.compressedTexSubImage2D(A.TEXTURE_2D,N,Nt,E,H.width,H.height,mt,H.data):A.texSubImage2D(A.TEXTURE_2D,N,Nt,E,lt,bt,mt,ot,H);A.pixelStorei(A.UNPACK_ROW_LENGTH,se),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,Yt),A.pixelStorei(A.UNPACK_SKIP_PIXELS,ie),A.pixelStorei(A.UNPACK_SKIP_ROWS,Se),A.pixelStorei(A.UNPACK_SKIP_IMAGES,Ae),N===0&&F.generateMipmaps&&A.generateMipmap(it),ft.unbindTexture()},this.copyTextureToTexture3D=function(S,F,G=null,V=null,N=0){return S.isTexture!==!0&&(rr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,V=arguments[1]||null,S=arguments[2],F=arguments[3],N=arguments[4]||0),rr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(S,F,G,V,N)},this.initRenderTarget=function(S){At.get(S).__webglFramebuffer===void 0&&T.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?T.setTextureCube(S,0):S.isData3DTexture?T.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?T.setTexture2DArray(S,0):T.setTexture2D(S,0),ft.unbindTexture()},this.resetState=function(){D=0,R=0,P=null,ft.reset(),ce.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Un}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=re._getDrawingBufferColorSpace(t),e.unpackColorSpace=re._getUnpackColorSpace()}}class oc{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Kt(t),this.near=e,this.far=n}clone(){return new oc(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class cy extends Te{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new bn,this.environmentIntensity=1,this.environmentRotation=new bn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class hy{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ll,this.updateRanges=[],this.version=0,this.uuid=Fn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Fn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Fn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Oe=new I;class Da{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Oe.fromBufferAttribute(this,e),Oe.applyMatrix4(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Oe.fromBufferAttribute(this,e),Oe.applyNormalMatrix(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Oe.fromBufferAttribute(this,e),Oe.transformDirection(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=vn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=fe(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=vn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=vn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=vn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=vn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array),r=fe(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Qe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Da(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class or extends Os{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new Kt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let rs;const Js=new I,as=new I,os=new I,ls=new pt,Zs=new pt,yd=new he,ta=new I,Ks=new I,ea=new I,zh=new pt,wo=new pt,Hh=new pt;class na extends Te{constructor(t=new or){if(super(),this.isSprite=!0,this.type="Sprite",rs===void 0){rs=new hn;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new hy(e,5);rs.setIndex([0,1,2,0,2,3]),rs.setAttribute("position",new Da(n,3,0,!1)),rs.setAttribute("uv",new Da(n,2,3,!1))}this.geometry=rs,this.material=t,this.center=new pt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),as.setFromMatrixScale(this.matrixWorld),yd.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),os.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&as.multiplyScalar(-os.z);const n=this.material.rotation;let s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));const a=this.center;ia(ta.set(-.5,-.5,0),os,a,as,s,r),ia(Ks.set(.5,-.5,0),os,a,as,s,r),ia(ea.set(.5,.5,0),os,a,as,s,r),zh.set(0,0),wo.set(1,0),Hh.set(1,1);let o=t.ray.intersectTriangle(ta,Ks,ea,!1,Js);if(o===null&&(ia(Ks.set(-.5,.5,0),os,a,as,s,r),wo.set(0,1),o=t.ray.intersectTriangle(ta,ea,Ks,!1,Js),o===null))return;const l=t.ray.origin.distanceTo(Js);l<t.near||l>t.far||e.push({distance:l,point:Js.clone(),uv:je.getInterpolation(Js,ta,Ks,ea,zh,wo,Hh,new pt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function ia(i,t,e,n,s,r){ls.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Zs.x=r*ls.x-s*ls.y,Zs.y=s*ls.x+r*ls.y):Zs.copy(ls),i.copy(t),i.x+=Zs.x,i.y+=Zs.y,i.applyMatrix4(yd)}class uy extends Ne{constructor(t=null,e=1,n=1,s,r,a,o,l,c=Ye,h=Ye,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Vh extends Qe{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const cs=new he,Gh=new he,sa=[],Wh=new Hi,dy=new he,js=new oe,Qs=new Ar;class fy extends oe{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Vh(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,dy)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Hi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,cs),Wh.copy(t.boundingBox).applyMatrix4(cs),this.boundingBox.union(Wh)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ar),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,cs),Qs.copy(t.boundingSphere).applyMatrix4(cs),this.boundingSphere.union(Qs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(js.geometry=this.geometry,js.material=this.material,js.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Qs.copy(this.boundingSphere),Qs.applyMatrix4(n),t.ray.intersectsSphere(Qs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,cs),Gh.multiplyMatrices(n,cs),js.matrixWorld=Gh,js.raycast(t,sa);for(let a=0,o=sa.length;a<o;a++){const l=sa[a];l.instanceId=r,l.object=this,e.push(l)}sa.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Vh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new uy(new Float32Array(s*this.count),s,this.count,ec,Sn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class wn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);const h=n[s],d=n[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new pt:new I);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new I,s=[],r=[],a=[],o=new I,l=new he;for(let f=0;f<=t;f++){const g=f/t;s[f]=this.getTangentAt(g,new I)}r[0]=new I,a[0]=new I;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(Pe(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(Pe(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class lc extends wn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new pt){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class py extends lc{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function cc(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return i+t*r+e*a+n*o}}}const ra=new I,To=new cc,Ao=new cc,Co=new cc;class my extends wn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new I){const n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(ra.subVectors(s[0],s[1]).add(s[0]),c=ra);const u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(ra.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=ra),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),To.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,_,m),Ao.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,_,m),Co.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,_,m)}else this.curveType==="catmullrom"&&(To.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Ao.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Co.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(To.calc(l),Ao.calc(l),Co.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new I().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function $h(i,t,e,n,s){const r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function gy(i,t){const e=1-i;return e*e*t}function _y(i,t){return 2*(1-i)*i*t}function vy(i,t){return i*i*t}function fr(i,t,e,n){return gy(i,t)+_y(i,e)+vy(i,n)}function xy(i,t){const e=1-i;return e*e*e*t}function yy(i,t){const e=1-i;return 3*e*e*i*t}function My(i,t){return 3*(1-i)*i*i*t}function Sy(i,t){return i*i*i*t}function pr(i,t,e,n,s){return xy(i,t)+yy(i,e)+My(i,n)+Sy(i,s)}class Md extends wn{constructor(t=new pt,e=new pt,n=new pt,s=new pt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new pt){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(pr(t,s.x,r.x,a.x,o.x),pr(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class by extends wn{constructor(t=new I,e=new I,n=new I,s=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new I){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(pr(t,s.x,r.x,a.x,o.x),pr(t,s.y,r.y,a.y,o.y),pr(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Sd extends wn{constructor(t=new pt,e=new pt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new pt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new pt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ey extends wn{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class bd extends wn{constructor(t=new pt,e=new pt,n=new pt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new pt){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(fr(t,s.x,r.x,a.x),fr(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class wy extends wn{constructor(t=new I,e=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new I){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(fr(t,s.x,r.x,a.x),fr(t,s.y,r.y,a.y),fr(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ed extends wn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new pt){const n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set($h(o,l.x,c.x,h.x,u.x),$h(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new pt().fromArray(s))}return this}}var Ul=Object.freeze({__proto__:null,ArcCurve:py,CatmullRomCurve3:my,CubicBezierCurve:Md,CubicBezierCurve3:by,EllipseCurve:lc,LineCurve:Sd,LineCurve3:Ey,QuadraticBezierCurve:bd,QuadraticBezierCurve3:wy,SplineCurve:Ed});class Ty extends wn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ul[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new Ul[s.type]().fromJSON(s))}return this}}class Xh extends Ty{constructor(t){super(),this.type="Path",this.currentPoint=new pt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Sd(this.currentPoint.clone(),new pt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new bd(this.currentPoint.clone(),new pt(t,e),new pt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){const o=new Md(this.currentPoint.clone(),new pt(t,e),new pt(n,s),new pt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Ed(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){const c=new lc(t,e,n,s,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class hc extends hn{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new ze(r,3)),this.setAttribute("normal",new ze(r.slice(),3)),this.setAttribute("uv",new ze(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(w){const b=new I,v=new I,C=new I;for(let D=0;D<e.length;D+=3)f(e[D+0],b),f(e[D+1],v),f(e[D+2],C),l(b,v,C,w)}function l(w,b,v,C){const D=C+1,R=[];for(let P=0;P<=D;P++){R[P]=[];const M=w.clone().lerp(v,P/D),y=b.clone().lerp(v,P/D),L=D-P;for(let X=0;X<=L;X++)X===0&&P===D?R[P][X]=M:R[P][X]=M.clone().lerp(y,X/L)}for(let P=0;P<D;P++)for(let M=0;M<2*(D-P)-1;M++){const y=Math.floor(M/2);M%2===0?(d(R[P][y+1]),d(R[P+1][y]),d(R[P][y])):(d(R[P][y+1]),d(R[P+1][y+1]),d(R[P+1][y]))}}function c(w){const b=new I;for(let v=0;v<r.length;v+=3)b.x=r[v+0],b.y=r[v+1],b.z=r[v+2],b.normalize().multiplyScalar(w),r[v+0]=b.x,r[v+1]=b.y,r[v+2]=b.z}function h(){const w=new I;for(let b=0;b<r.length;b+=3){w.x=r[b+0],w.y=r[b+1],w.z=r[b+2];const v=m(w)/2/Math.PI+.5,C=p(w)/Math.PI+.5;a.push(v,1-C)}g(),u()}function u(){for(let w=0;w<a.length;w+=6){const b=a[w+0],v=a[w+2],C=a[w+4],D=Math.max(b,v,C),R=Math.min(b,v,C);D>.9&&R<.1&&(b<.2&&(a[w+0]+=1),v<.2&&(a[w+2]+=1),C<.2&&(a[w+4]+=1))}}function d(w){r.push(w.x,w.y,w.z)}function f(w,b){const v=w*3;b.x=t[v+0],b.y=t[v+1],b.z=t[v+2]}function g(){const w=new I,b=new I,v=new I,C=new I,D=new pt,R=new pt,P=new pt;for(let M=0,y=0;M<r.length;M+=9,y+=6){w.set(r[M+0],r[M+1],r[M+2]),b.set(r[M+3],r[M+4],r[M+5]),v.set(r[M+6],r[M+7],r[M+8]),D.set(a[y+0],a[y+1]),R.set(a[y+2],a[y+3]),P.set(a[y+4],a[y+5]),C.copy(w).add(b).add(v).divideScalar(3);const L=m(C);_(D,y+0,w,L),_(R,y+2,b,L),_(P,y+4,v,L)}}function _(w,b,v,C){C<0&&w.x===1&&(a[b]=w.x-1),v.x===0&&v.z===0&&(a[b]=C/2/Math.PI+.5)}function m(w){return Math.atan2(w.z,-w.x)}function p(w){return Math.atan2(-w.y,Math.sqrt(w.x*w.x+w.z*w.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hc(t.vertices,t.indices,t.radius,t.details)}}class Oa extends Xh{constructor(t){super(t),this.uuid=Fn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new Xh().fromJSON(s))}return this}}const Ay={triangulate:function(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let r=wd(i,0,s,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c,h,u,d,f;if(n&&(r=Dy(i,t,r,e)),i.length>80*e){o=c=i[0],l=h=i[1];for(let g=e;g<s;g+=e)u=i[g],d=i[g+1],u<o&&(o=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);f=Math.max(c-o,h-l),f=f!==0?32767/f:0}return Mr(r,a,e,o,l,f,0),a}};function wd(i,t,e,n,s){let r,a;if(s===Gy(i,t,e,n)>0)for(r=t;r<e;r+=n)a=qh(r,i[r],i[r+1],a);else for(r=e-n;r>=t;r-=n)a=qh(r,i[r],i[r+1],a);return a&&Ba(a,a.next)&&(br(a),a=a.next),a}function Bi(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Ba(e,e.next)||ge(e.prev,e,e.next)===0)){if(br(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Mr(i,t,e,n,s,r,a){if(!i)return;!a&&r&&Oy(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?Ry(i,n,s,r):Cy(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),br(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Py(Bi(i),t,e),Mr(i,t,e,n,s,r,2)):a===2&&Ly(i,t,e,n,s,r):Mr(Bi(i),t,e,n,s,r,1);break}}}function Cy(i){const t=i.prev,e=i,n=i.next;if(ge(t,e,n)>=0)return!1;const s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=s<r?s<a?s:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,d=s>r?s>a?s:a:r>a?r:a,f=o>l?o>c?o:c:l>c?l:c;let g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&_s(s,o,r,l,a,c,g.x,g.y)&&ge(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Ry(i,t,e,n){const s=i.prev,r=i,a=i.next;if(ge(s,r,a)>=0)return!1;const o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,f=o<l?o<c?o:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,_=o>l?o>c?o:c:l>c?l:c,m=h>u?h>d?h:d:u>d?u:d,p=Nl(f,g,t,e,n),w=Nl(_,m,t,e,n);let b=i.prevZ,v=i.nextZ;for(;b&&b.z>=p&&v&&v.z<=w;){if(b.x>=f&&b.x<=_&&b.y>=g&&b.y<=m&&b!==s&&b!==a&&_s(o,h,l,u,c,d,b.x,b.y)&&ge(b.prev,b,b.next)>=0||(b=b.prevZ,v.x>=f&&v.x<=_&&v.y>=g&&v.y<=m&&v!==s&&v!==a&&_s(o,h,l,u,c,d,v.x,v.y)&&ge(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;b&&b.z>=p;){if(b.x>=f&&b.x<=_&&b.y>=g&&b.y<=m&&b!==s&&b!==a&&_s(o,h,l,u,c,d,b.x,b.y)&&ge(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;v&&v.z<=w;){if(v.x>=f&&v.x<=_&&v.y>=g&&v.y<=m&&v!==s&&v!==a&&_s(o,h,l,u,c,d,v.x,v.y)&&ge(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Py(i,t,e){let n=i;do{const s=n.prev,r=n.next.next;!Ba(s,r)&&Td(s,n,n.next,r)&&Sr(s,r)&&Sr(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),br(n),br(n.next),n=i=r),n=n.next}while(n!==i);return Bi(n)}function Ly(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&zy(a,o)){let l=Ad(a,o);a=Bi(a,a.next),l=Bi(l,l.next),Mr(a,t,e,n,s,r,0),Mr(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function Dy(i,t,e,n){const s=[];let r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=wd(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(ky(c));for(s.sort(Iy),r=0;r<s.length;r++)e=Uy(s[r],e);return e}function Iy(i,t){return i.x-t.x}function Uy(i,t){const e=Ny(i,t);if(!e)return t;const n=Ad(e,i);return Bi(n,n.next),Bi(e,e.next)}function Ny(i,t){let e=t,n=-1/0,s;const r=i.x,a=i.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){const d=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=r&&d>n&&(n=d,s=e.x<e.next.x?e:e.next,d===r))return s}e=e.next}while(e!==t);if(!s)return null;const o=s,l=s.x,c=s.y;let h=1/0,u;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&_s(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(u=Math.abs(a-e.y)/(r-e.x),Sr(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&Fy(s,e)))&&(s=e,h=u)),e=e.next;while(e!==o);return s}function Fy(i,t){return ge(i.prev,i,t.prev)<0&&ge(t.next,i,i.next)<0}function Oy(i,t,e,n){let s=i;do s.z===0&&(s.z=Nl(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,By(s)}function By(i){let t,e,n,s,r,a,o,l,c=1;do{for(e=i,i=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(a>1);return i}function Nl(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function ky(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function _s(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function zy(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Hy(i,t)&&(Sr(i,t)&&Sr(t,i)&&Vy(i,t)&&(ge(i.prev,i,t.prev)||ge(i,t.prev,t))||Ba(i,t)&&ge(i.prev,i,i.next)>0&&ge(t.prev,t,t.next)>0)}function ge(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Ba(i,t){return i.x===t.x&&i.y===t.y}function Td(i,t,e,n){const s=oa(ge(i,t,e)),r=oa(ge(i,t,n)),a=oa(ge(e,n,i)),o=oa(ge(e,n,t));return!!(s!==r&&a!==o||s===0&&aa(i,e,t)||r===0&&aa(i,n,t)||a===0&&aa(e,i,n)||o===0&&aa(e,t,n))}function aa(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function oa(i){return i>0?1:i<0?-1:0}function Hy(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Td(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Sr(i,t){return ge(i.prev,i,i.next)<0?ge(i,t,i.next)>=0&&ge(i,i.prev,t)>=0:ge(i,t,i.prev)<0||ge(i,i.next,t)<0}function Vy(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Ad(i,t){const e=new Fl(i.i,i.x,i.y),n=new Fl(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function qh(i,t,e,n){const s=new Fl(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function br(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Fl(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Gy(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}class ai{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return ai.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];Yh(t),Jh(n,t);let a=t.length;e.forEach(Yh);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,Jh(n,e[l]);const o=Ay.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function Yh(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Jh(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class uc extends hn{constructor(t=new Oa([new pt(.5,.5),new pt(-.5,.5),new pt(-.5,-.5),new pt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],r=[];for(let o=0,l=t.length;o<l;o++){const c=t[o];a(c)}this.setAttribute("position",new ze(s,3)),this.setAttribute("uv",new ze(r,2)),this.computeVertexNormals();function a(o){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,w=e.UVGenerator!==void 0?e.UVGenerator:Wy;let b,v=!1,C,D,R,P;p&&(b=p.getSpacedPoints(h),v=!0,d=!1,C=p.computeFrenetFrames(h,!1),D=new I,R=new I,P=new I),d||(m=0,f=0,g=0,_=0);const M=o.extractPoints(c);let y=M.shape;const L=M.holes;if(!ai.isClockWise(y)){y=y.reverse();for(let et=0,dt=L.length;et<dt;et++){const A=L[et];ai.isClockWise(A)&&(L[et]=A.reverse())}}const z=ai.triangulateShape(y,L),J=y;for(let et=0,dt=L.length;et<dt;et++){const A=L[et];y=y.concat(A)}function Q(et,dt,A){return dt||console.error("THREE.ExtrudeGeometry: vec does not exist"),et.clone().addScaledVector(dt,A)}const Z=y.length,tt=z.length;function W(et,dt,A){let It,at,Tt;const ft=et.x-dt.x,Ot=et.y-dt.y,At=A.x-et.x,T=A.y-et.y,x=ft*ft+Ot*Ot,k=ft*T-Ot*At;if(Math.abs(k)>Number.EPSILON){const K=Math.sqrt(x),st=Math.sqrt(At*At+T*T),j=dt.x-Ot/K,xt=dt.y+ft/K,vt=A.x-T/st,Ct=A.y+At/st,ne=((vt-j)*T-(Ct-xt)*At)/(ft*T-Ot*At);It=j+ft*ne-et.x,at=xt+Ot*ne-et.y;const ct=It*It+at*at;if(ct<=2)return new pt(It,at);Tt=Math.sqrt(ct/2)}else{let K=!1;ft>Number.EPSILON?At>Number.EPSILON&&(K=!0):ft<-Number.EPSILON?At<-Number.EPSILON&&(K=!0):Math.sign(Ot)===Math.sign(T)&&(K=!0),K?(It=-Ot,at=ft,Tt=Math.sqrt(x)):(It=ft,at=Ot,Tt=Math.sqrt(x/2))}return new pt(It/Tt,at/Tt)}const gt=[];for(let et=0,dt=J.length,A=dt-1,It=et+1;et<dt;et++,A++,It++)A===dt&&(A=0),It===dt&&(It=0),gt[et]=W(J[et],J[A],J[It]);const Mt=[];let Et,$t=gt.concat();for(let et=0,dt=L.length;et<dt;et++){const A=L[et];Et=[];for(let It=0,at=A.length,Tt=at-1,ft=It+1;It<at;It++,Tt++,ft++)Tt===at&&(Tt=0),ft===at&&(ft=0),Et[It]=W(A[It],A[Tt],A[ft]);Mt.push(Et),$t=$t.concat(Et)}for(let et=0;et<m;et++){const dt=et/m,A=f*Math.cos(dt*Math.PI/2),It=g*Math.sin(dt*Math.PI/2)+_;for(let at=0,Tt=J.length;at<Tt;at++){const ft=Q(J[at],gt[at],It);ut(ft.x,ft.y,-A)}for(let at=0,Tt=L.length;at<Tt;at++){const ft=L[at];Et=Mt[at];for(let Ot=0,At=ft.length;Ot<At;Ot++){const T=Q(ft[Ot],Et[Ot],It);ut(T.x,T.y,-A)}}}const ee=g+_;for(let et=0;et<Z;et++){const dt=d?Q(y[et],$t[et],ee):y[et];v?(R.copy(C.normals[0]).multiplyScalar(dt.x),D.copy(C.binormals[0]).multiplyScalar(dt.y),P.copy(b[0]).add(R).add(D),ut(P.x,P.y,P.z)):ut(dt.x,dt.y,0)}for(let et=1;et<=h;et++)for(let dt=0;dt<Z;dt++){const A=d?Q(y[dt],$t[dt],ee):y[dt];v?(R.copy(C.normals[et]).multiplyScalar(A.x),D.copy(C.binormals[et]).multiplyScalar(A.y),P.copy(b[et]).add(R).add(D),ut(P.x,P.y,P.z)):ut(A.x,A.y,u/h*et)}for(let et=m-1;et>=0;et--){const dt=et/m,A=f*Math.cos(dt*Math.PI/2),It=g*Math.sin(dt*Math.PI/2)+_;for(let at=0,Tt=J.length;at<Tt;at++){const ft=Q(J[at],gt[at],It);ut(ft.x,ft.y,u+A)}for(let at=0,Tt=L.length;at<Tt;at++){const ft=L[at];Et=Mt[at];for(let Ot=0,At=ft.length;Ot<At;Ot++){const T=Q(ft[Ot],Et[Ot],It);v?ut(T.x,T.y+b[h-1].y,b[h-1].x+A):ut(T.x,T.y,u+A)}}}Y(),rt();function Y(){const et=s.length/3;if(d){let dt=0,A=Z*dt;for(let It=0;It<tt;It++){const at=z[It];Ft(at[2]+A,at[1]+A,at[0]+A)}dt=h+m*2,A=Z*dt;for(let It=0;It<tt;It++){const at=z[It];Ft(at[0]+A,at[1]+A,at[2]+A)}}else{for(let dt=0;dt<tt;dt++){const A=z[dt];Ft(A[2],A[1],A[0])}for(let dt=0;dt<tt;dt++){const A=z[dt];Ft(A[0]+Z*h,A[1]+Z*h,A[2]+Z*h)}}n.addGroup(et,s.length/3-et,0)}function rt(){const et=s.length/3;let dt=0;Pt(J,dt),dt+=J.length;for(let A=0,It=L.length;A<It;A++){const at=L[A];Pt(at,dt),dt+=at.length}n.addGroup(et,s.length/3-et,1)}function Pt(et,dt){let A=et.length;for(;--A>=0;){const It=A;let at=A-1;at<0&&(at=et.length-1);for(let Tt=0,ft=h+m*2;Tt<ft;Tt++){const Ot=Z*Tt,At=Z*(Tt+1),T=dt+It+Ot,x=dt+at+Ot,k=dt+at+At,K=dt+It+At;zt(T,x,k,K)}}}function ut(et,dt,A){l.push(et),l.push(dt),l.push(A)}function Ft(et,dt,A){Bt(et),Bt(dt),Bt(A);const It=s.length/3,at=w.generateTopUV(n,s,It-3,It-2,It-1);jt(at[0]),jt(at[1]),jt(at[2])}function zt(et,dt,A,It){Bt(et),Bt(dt),Bt(It),Bt(dt),Bt(A),Bt(It);const at=s.length/3,Tt=w.generateSideWallUV(n,s,at-6,at-3,at-2,at-1);jt(Tt[0]),jt(Tt[1]),jt(Tt[3]),jt(Tt[1]),jt(Tt[2]),jt(Tt[3])}function Bt(et){s.push(l[et*3+0]),s.push(l[et*3+1]),s.push(l[et*3+2])}function jt(et){r.push(et.x),r.push(et.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return $y(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,a=t.shapes.length;r<a;r++){const o=e[t.shapes[r]];n.push(o)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Ul[s.type]().fromJSON(s)),new uc(n,t.options)}}const Wy={generateTopUV:function(i,t,e,n,s){const r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new pt(r,a),new pt(o,l),new pt(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){const a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[s*3],f=t[s*3+1],g=t[s*3+2],_=t[r*3],m=t[r*3+1],p=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new pt(a,1-l),new pt(c,1-u),new pt(d,1-g),new pt(_,1-p)]:[new pt(o,1-l),new pt(h,1-u),new pt(f,1-g),new pt(m,1-p)]}};function $y(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class dc extends hc{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new dc(t.radius,t.detail)}}class fc extends hn{constructor(t=new Oa([new pt(0,.5),new pt(-.5,-.5),new pt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],s=[],r=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new ze(s,3)),this.setAttribute("normal",new ze(r,3)),this.setAttribute("uv",new ze(a,2));function c(h){const u=s.length/3,d=h.extractPoints(e);let f=d.shape;const g=d.holes;ai.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,p=g.length;m<p;m++){const w=g[m];ai.isClockWise(w)===!0&&(g[m]=w.reverse())}const _=ai.triangulateShape(f,g);for(let m=0,p=g.length;m<p;m++){const w=g[m];f=f.concat(w)}for(let m=0,p=f.length;m<p;m++){const w=f[m];s.push(w.x,w.y,0),r.push(0,0,1),a.push(w.x,w.y)}for(let m=0,p=_.length;m<p;m++){const w=_[m],b=w[0]+u,v=w[1]+u,C=w[2]+u;n.push(b,v,C),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Xy(e,t)}static fromJSON(t,e){const n=[];for(let s=0,r=t.shapes.length;s<r;s++){const a=e[t.shapes[s]];n.push(a)}return new fc(n,t.curveSegments)}}function Xy(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){const s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}class Ea extends Os{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Kt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ed,this.normalScale=new pt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class qy extends Ea{static get type(){return"MeshPhysicalMaterial"}constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new pt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Pe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Kt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Kt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Kt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}const Zh={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class Yy{constructor(t,e,n){const s=this;let r=!1,a=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){const u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){const f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null}}}const Jy=new Yy;class pc{constructor(t){this.manager=t!==void 0?t:Jy,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){const n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}}pc.DEFAULT_MATERIAL_NAME="__DEFAULT";class Zy extends pc{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const r=this,a=Zh.get(t);if(a!==void 0)return r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0),a;const o=yr("img");function l(){h(),Zh.add(t,this),e&&e(this),r.manager.itemEnd(t)}function c(u){h(),s&&s(u),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(t),o.src=t,o}}class Ky extends pc{constructor(t){super(t)}load(t,e,n,s){const r=new Ne,a=new Zy(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}}class mc extends Te{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Kt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class jy extends mc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Te.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Kt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Ro=new he,Kh=new I,jh=new I;class Cd{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new pt(512,512),this.map=null,this.mapPass=null,this.matrix=new he,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new rc,this._frameExtents=new pt(1,1),this._viewportCount=1,this._viewports=[new pe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Kh.setFromMatrixPosition(t.matrixWorld),e.position.copy(Kh),jh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(jh),e.updateMatrixWorld(),Ro.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ro),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ro)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Qh=new he,tr=new I,Po=new I;class Qy extends Cd{constructor(){super(new qe(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new pt(4,2),this._viewportCount=6,this._viewports=[new pe(2,1,1,1),new pe(0,1,1,1),new pe(3,1,1,1),new pe(1,1,1,1),new pe(3,0,1,1),new pe(1,0,1,1)],this._cubeDirections=[new I(1,0,0),new I(-1,0,0),new I(0,0,1),new I(0,0,-1),new I(0,1,0),new I(0,-1,0)],this._cubeUps=[new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,0,1),new I(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),tr.setFromMatrixPosition(t.matrixWorld),n.position.copy(tr),Po.copy(n.position),Po.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Po),n.updateMatrixWorld(),s.makeTranslation(-tr.x,-tr.y,-tr.z),Qh.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Qh)}}class tu extends mc{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Qy}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class tM extends Cd{constructor(){super(new pd(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class eM extends mc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Te.DEFAULT_UP),this.updateMatrix(),this.target=new Te,this.shadow=new tM}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Zl}}));typeof window!="undefined"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Zl);function nM(i){var t;if(lM())iM("GL 가볍게 켬 — 이 기기 지난 GPU 사고");else try{return i(!1)}catch(e){}try{return i(!0)}catch(e){const n=window.DGL;try{(t=n==null?void 0:n.track)==null||t.call(n,"webgl_unavailable")}catch(s){}return null}}const iM=i=>{var t,e;try{(e=(t=window.__DGL_CRASH)==null?void 0:t.crumb)==null||e.call(t,i)}catch(n){}},sM="dgl_gl_reloads",rM="dgl_gl_trouble",aM=7*864e5,oM=()=>{try{return typeof localStorage=="undefined"?null:localStorage}catch(i){return null}};function lM(i=Date.now()){var t;if(cM(10*6e4,i))return!0;try{return(JSON.parse(((t=oM())==null?void 0:t.getItem(rM))||"[]")||[]).some(e=>i-e<aM)}catch(e){return!1}}function cM(i=10*6e4,t=Date.now()){try{return JSON.parse(sessionStorage.getItem(sM)||"[]").some(e=>t-e<i)}catch(e){return!1}}const Ei=1.05,er=.035;function nr(i,t=Ei){const e=i.reduce((a,o)=>a+o[0],0)/i.length,n=i.reduce((a,o)=>a+o[1],0)/i.length,s=i.map(([a,o])=>{const l=a-e,c=o-n,h=Math.hypot(l,c)||1,u=Math.max(.2,(h-er)/h);return new pt(e+l*u,n+c*u)}),r=new uc(new Oa(s),{depth:t-er*2,bevelEnabled:!0,bevelThickness:er,bevelSize:er,bevelSegments:3,steps:1});return r.translate(0,0,-t/2+er),r}const la={x:-.43,y:.36,s:.86};function Lo(i,t,e){const n=new fc(new Oa(i.map(([a,o])=>new pt(a,o)))),s=n.attributes.position,r=n.attributes.uv;for(let a=0;a<s.count;a++)r.setXY(a,((s.getX(a)-t[0])/e-la.x)/la.s,((s.getY(a)-t[1])/e-la.y)/la.s);return n}function eu(i,t){const e=pa[i],n=new qy({color:e.color,roughness:e.rough,clearcoat:e.coat,clearcoatRoughness:.25,emissive:e.glow});if(e.tex){const s=t(e.tex).clone();s.wrapS=s.wrapT=vr,s.repeat.set(.75,.75),s.needsUpdate=!0,n.map=s}return n}const fs=30,rn=-fs-3.2,hs=10,Do=-1.5,nu=["ready","raise_r","cut_r","raise_l","cut_l","two","cross","hide","bonk","smile"],iu=["calm","panic","happy","hurt"],hM=[["sake",-3.5,-3,2.9],["bowls",3.5,-4.5,1.5],["soy",3.3,-8.5,1.9],["daikon",-3.3,-9.5,3],["jar",3.7,-13,1.9],["pot",-3.8,-14.5,1.3],["jar",-5.1,-6,1.9],["sake",5,-7,2.9],["bowls",-5,-12,1.5],["pot",5.2,-11,1.3],["bowls",5,-16,1.5],["sake",-5,-17,2.9],["jar",5.2,-20.5,1.9],["soy",-5.1,-22,1.9],["sake",4.9,-25.5,2.9],["pot",-5.2,-25,1.3],["sake",3.3,-18,2.9],["bowls",-3.6,-19.5,1.5],["soy",-3.2,-23.5,1.9],["jar",-3.8,-27,1.9],["daikon",3.4,-23,3],["bowls",3.6,-28,1.5]],ca=(i,t)=>`art/${i==="mustache"?"chef":i}_${t}.webp`,uM={mustache:16763018,butcher:16743002,patissier:16759e3,robot:9425151},ha=(i,t,e,n)=>t+(i-t)*Math.exp(-e*n),ua=i=>{const t=Math.max(0,Math.min(1,i));return t*t*(3-2*t)},dM="uniform float k; uniform vec3 tint; varying vec2 vu; void main(){ float e = smoothstep(0.,.04,vu.x)*smoothstep(1.,.96,vu.x); gl_FragColor = vec4(tint * k * (0.55 + 0.45 * e), 1.); }",su="varying vec2 vu; void main(){ vu = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",fM=`uniform float k; uniform vec3 tint; uniform float core; varying vec2 vu;
void main(){ float x = abs(vu.x - .5) * 2.; float a = exp(-x*x*22.) * .55 + smoothstep(core, core*.35, x) * 1.2; a *= smoothstep(0.,.06,vu.y) * smoothstep(1.,.94,vu.y);
 vec3 c = mix(tint, vec3(1.), smoothstep(core*1.4, 0., x)); gl_FragColor = vec4(c * a * k, 1.); }`;class pM{constructor(t){ht(this,"ok");ht(this,"gl");ht(this,"scene",new cy);ht(this,"cam",new qe(60,1,.1,90));ht(this,"tl",new Ky);ht(this,"tex",new Map);ht(this,"body");ht(this,"bodyPoly",null);ht(this,"mat");ht(this,"food","tofu");ht(this,"who","mustache");ht(this,"lamp");ht(this,"lid");ht(this,"pin");ht(this,"beans",[]);ht(this,"chef");ht(this,"pose","ready");ht(this,"poseFor",0);ht(this,"chefKick",0);ht(this,"chefLean",0);ht(this,"face");ht(this,"faces",{});ht(this,"mood","calm");ht(this,"moodFor",0);ht(this,"pieces",[]);ht(this,"beams",[]);ht(this,"flashes",[]);ht(this,"drops");ht(this,"dropData",[]);ht(this,"dropAt",0);ht(this,"key");ht(this,"spot");ht(this,"shake",0);ht(this,"squash",0);ht(this,"squashV",0);ht(this,"wasX",0);ht(this,"roll",0);ht(this,"t",0);ht(this,"glint");ht(this,"glintT",1);ht(this,"slow",0);ht(this,"frames",0);ht(this,"ratio",1);ht(this,"endT",-1);ht(this,"endWon",!1);ht(this,"leapFrom",new I);ht(this,"bonked",!1);ht(this,"eye",new I(0,4.2,7));ht(this,"aim",new I(0,1.8,-14));ht(this,"snap",!0);ht(this,"m4",new he);ht(this,"q",new Fs);ht(this,"low",!1);ht(this,"calm",!1);ht(this,"onBonk",()=>{});ht(this,"load",t=>{let e=this.tex.get(t);return e||(e=this.tl.load(t),e.colorSpace=Xe,e.anisotropy=4,this.tex.set(t,e)),e});ht(this,"warmed",!1);ht(this,"end",bu);ht(this,"slowSum",0);this.canvas=t;const e=nM(n=>new ly({canvas:t,antialias:!n,preserveDrawingBuffer:/[?&]still=1/.test(location.search),powerPreference:n?"default":"high-performance"}));this.ok=!!e,e&&(this.gl=e,e.shadowMap.enabled=!0,e.shadowMap.type=Vu,e.toneMapping=Wu,e.toneMappingExposure=1.05,this.ratio=Math.min(window.devicePixelRatio||1,2),this.build(),this.resize(),window.addEventListener("resize",()=>this.resize()))}async ready(t=this.food,e=this.who){const n=pa[t].tex,s=[...n?[n]:[],"art/kitchen.webp","art/wood.webp",...iu.map(r=>`art/face_${r}.webp`),...nu.map(r=>ca(e,r)),"art/it_bean.webp","art/it_lid.webp","art/it_milk.webp","art/it_flag.webp"];await Promise.all(s.map(r=>new Promise(a=>{const o=this.load(r),l=performance.now(),c=()=>o.image&&o.image.complete!==!1||performance.now()-l>8e3?a():setTimeout(c,40);c()})));for(const r of s)this.gl.initTexture(this.load(r));await this.warm()}async warm(){if(this.warmed)return;this.warmed=!0;const t=new gs,e=new Ce(.01,.01),n=new oe(nr(ti()),this.mat),s=new na(new or({map:this.load("art/it_bean.webp"),transparent:!0,depthWrite:!1})),r=[this.glow(16777215,.1),this.flat(16777215)];for(const l of r)t.add(new oe(e,l));n.castShadow=!0,n.scale.setScalar(.01),s.scale.setScalar(.01),t.add(n,s),t.position.set(0,1,-2);const a=[this.lid,this.pin,this.glint].map(l=>[l,l.visible]);for(const[l]of a)l.visible=!0;this.scene.add(t);const o=this.drops.count;this.drops.count=1,this.cam.position.set(0,4,7),this.cam.lookAt(0,1,-10),await Promise.race([this.gl.compileAsync(this.scene,this.cam).catch(()=>{}),new Promise(l=>setTimeout(l,6e3))]),this.gl.render(this.scene,this.cam),this.drops.count=o;for(const[l,c]of a)l.visible=c;this.scene.remove(t),e.dispose(),n.geometry.dispose()}build(){const t=this.scene;t.background=new Kt(854793),t.fog=new oc(854793,30,74);const e=new oe(new Ce(54,36),new ps({map:this.load("art/kitchen.webp"),fog:!1,color:new Kt(2.3,2.15,2)}));e.position.set(0,9.4,rn-12),t.add(e);const n=this.load("art/wood.webp");n.wrapS=n.wrapT=vr;const s=n.clone();s.repeat.set(1,6),s.rotation=0,s.needsUpdate=!0;const r=new oe(new Bs(Re*2+.7,.5,fs+13),new Ea({map:s,roughness:.36,color:12160876}));r.position.set(0,-.25,-fs/2+5),r.receiveShadow=!0,t.add(r);const a=n.clone();a.repeat.set(7,12),a.needsUpdate=!0;const o=new oe(new Ce(46,23-rn-.9),new Ea({map:a,color:8217424,roughness:.3,metalness:.15}));o.rotation.x=-Math.PI/2,o.position.set(0,-.5,(23+rn+.9)/2),o.receiveShadow=!0,t.add(o);for(const[h,u,d,f]of hM){const g=new oe(new Ce(1,1),new ps({map:this.load(`art/prop_${h}.webp`),transparent:!0,alphaTest:.35,color:12891816}));g.position.set(u,-.5+f/2,d);const _={sake:.28,bowls:.88,soy:.51,daikon:.23,pot:1.47,jar:.82}[h];g.scale.set(f*_,f,1),t.add(g)}this.chef=new oe(new Ce(hs*.9,hs),new ps({map:this.load("art/chef_ready.webp"),transparent:!0,alphaTest:.05,fog:!1})),this.chef.position.set(0,Do+hs/2,rn),t.add(this.chef),this.mat=eu("tofu",this.load),this.body=new oe(nr(ti()),this.mat),this.body.castShadow=this.body.receiveShadow=!0,t.add(this.body);for(const h of iu)this.faces[h]=new ps({map:this.load(`art/face_${h}.webp`),transparent:!0,depthWrite:!1,toneMapped:!1});this.face=new oe(Lo(ti(),[0,0],1),this.faces.calm),this.face.position.z=Ei/2+.012,this.body.add(this.face),t.add(new jy(16773340,4864556,1.25));const l=this.key=new eM(16772310,2.3);l.castShadow=!0,l.shadow.mapSize.set(1024,1024),l.shadow.radius=5,l.shadow.bias=-6e-4,l.shadow.normalBias=.03,Object.assign(l.shadow.camera,{left:-5,right:5,top:7,bottom:-7,near:1,far:30}),t.add(l,l.target),this.spot=new tu(16773856,34,14,1.6),t.add(this.spot);const c=this.lamp=new tu(16763018,60,18,1.6);c.position.set(0,7,rn+4),t.add(c),this.drops=new fy(new dc(1,1),new Ea({color:pa.tofu.crumb,roughness:.4}),140),this.drops.frustumCulled=!1,this.drops.castShadow=!1,t.add(this.drops),this.dropData=Array.from({length:140},()=>({p:new I(0,-9,0),v:new I,s:0,on:!1})),this.lid=new na(new or({map:this.load("art/it_lid.webp"),transparent:!0,depthWrite:!1})),this.lid.scale.setScalar(.95),this.lid.visible=!1,t.add(this.lid),this.pin=new na(new or({map:this.load("art/it_flag.webp"),transparent:!0,depthWrite:!1})),this.pin.scale.setScalar(1.15),this.pin.visible=!1,t.add(this.pin),this.glint=new oe(new Ce(.5,5),this.glow(16777215,.16)),this.glint.position.z=rn+.3,this.glint.visible=!1,t.add(this.glint)}flat(t){return new En({uniforms:{k:{value:0},tint:{value:new Kt(t)}},vertexShader:su,fragmentShader:dM,transparent:!0,blending:Pa,depthWrite:!1,side:on,fog:!1})}glow(t,e){return new En({uniforms:{k:{value:0},tint:{value:new Kt(t)},core:{value:e}},vertexShader:su,fragmentShader:fM,transparent:!0,blending:Pa,depthWrite:!1,side:on,fog:!1})}resize(){if(!this.ok)return;const t=this.canvas.clientWidth||innerWidth,e=this.canvas.clientHeight||innerHeight,n=t/e;this.gl.setPixelRatio(this.ratio),this.gl.setSize(t,e,!1),this.cam.aspect=n,this.cam.fov=Math.min(74,Math.max(38,2*Math.atan(Math.tan(41*Math.PI/360)/Math.min(n,1))*180/Math.PI)),this.cam.updateProjectionMatrix()}wear(t){t!==this.food&&(this.food=t,this.mat.dispose(),this.mat=eu(t,this.load),this.body.material=this.mat,this.drops.material.color.set(pa[t].crumb))}flag(t){this.pin.visible=t!==null&&t>20&&t<299,t!==null&&this.pin.position.set(-Re-.05,.55,-(t/300)*fs)}spot2d(){const t=this.body.position.clone();return t.y+=1.5,t.project(this.cam),[(t.x+1)/2,(1-t.y)/2]}slash(t,e,n){const s=this.body.position.z,r=([d,f])=>{const g=new I(d*2-1,1-f*2,.5).unproject(this.cam).sub(this.cam.position);return g.multiplyScalar((s-this.cam.position.z)/g.z).add(this.cam.position)},a=r(t),o=r(e),l=o.x-a.x,c=o.y-a.y;let h=Math.hypot(l,c)<.35?90:Math.atan2(c,l)*180/Math.PI;h=Math.max(50,Math.min(130,(h%180+180)%180));const u=Math.max(0,Math.min(1.6,(a.y+o.y)/2));return{x:(a.x+o.x)/2+(.65-u)*Math.cos(h*Math.PI/180)/Math.sin(h*Math.PI/180)-n,deg:h}}refill(){this.endT=-1,this.bodyPoly=null,this.body.visible=!0,this.squashV=-4,this.wasX=0,this.say("ready",0),this.feel("calm",.4)}meet(t){var e;if(t!==this.who){for(const n of nu){const s=ca(this.who,n);(e=this.tex.get(s))==null||e.dispose(),this.tex.delete(s)}this.who=t,this.lamp.color.set(uM[t]),this.chef.material.map=this.load(ca(t,this.pose)),this.chef.material.needsUpdate=!0}}addBean(t){const e=new na(new or({map:this.load(t.milk?"art/it_milk.webp":"art/it_bean.webp"),transparent:!0,depthWrite:!1,color:t.gold||t.milk?16777215:15983296}));this.scene.add(e),this.beans.push({b:t,m:e,got:-1})}dropBean(t){const{m:e}=this.beans[t];this.scene.remove(e),e.material.dispose(),this.beans.splice(t,1)}stepBeans(t,e,n,s){for(let r=this.beans.length-1;r>=0;r--){const a=this.beans[r],o=(e-a.b.born)/12,l=a.b.milk?.72:a.b.gold?.62:.42;if(a.got>=0){a.got+=t/.2;const d=Math.min(1,a.got);a.m.position.set(a.b.x+(n-a.b.x)*d,.45+Math.sin(d*Math.PI)*.7+d*.4,s+.5),a.m.scale.setScalar(l*(1+.35*Math.sin(d*Math.PI))*(1-d*d)),d>=1&&this.dropBean(r);continue}const c=a.b.until-e;if(c<=0){this.dropBean(r);continue}const h=Math.min(1,o),u=h<1?1+Math.sin(h*Math.PI)*.45:1;a.m.position.set(a.b.x,.32+Math.sin(h*Math.PI)*.7+Math.sin(this.t*5+a.b.id)*.05,s+.35),a.m.scale.setScalar(l*h*u),a.m.material.opacity=c<28?.35+.65*Math.abs(Math.sin(c*.35)):1}}reset(){for(;this.beans.length;)this.dropBean(0);for(const t of this.pieces)this.toss(t.m);this.pieces=[];for(const t of this.beams)this.dropBeam(t);this.beams=[],this.endT=-1,this.bonked=!1,this.bodyPoly=null,this.body.visible=!0,this.snap=!0,this.shake=0,this.wasX=0,this.say("ready",0),this.dropData.forEach(t=>{t.on=!1})}feel(t,e){this.mood=t,this.moodFor=e,this.face.material=this.faces[t]}say(t,e=.3){this.pose!==t&&(this.pose=t,this.chef.material.map=this.load(ca(this.who,t)),this.chef.material.needsUpdate=!0,this.chefKick=1),this.poseFor=e}at(t){return-(Math.min(this.end,t)/this.end)*fs}event(t,e){if(t.type==="wave")this.addBeam(t.wave);else if(t.type==="bean")this.addBean(t.bean);else if(t.type==="pick"){const n=this.beans.find(s=>s.b===t.bean);n&&(n.got=0),this.feel("happy",.35)}else t.type==="guard"?(this.bump(.5),this.squashV=-2.2,this.slow=this.calm?0:.09,this.feel("hurt",.3)):t.type==="land"?this.landed(t,e):t.type==="dead"?(this.endT=0,this.endWon=!1,this.dice(e),this.say("smile",99),this.bump(.9)):t.type==="goal"&&(this.endT=0,this.endWon=!0,this.leapFrom.copy(this.body.position))}addBeam(t){var c,h;const e=new gs,n=[],s=[],r=t.zone===5,a=r?16734780:t.zone===Ci?16747068:t.zone===Eu?16748496:t.zone===wu?6480127:12575999;if(t.grid){const[u,d]=t.grid,f=Math.min(d,Re+.35)-Math.max(u,-Re-.35),g=this.flat(t.zone===Ci?11023376:8004630),_=new oe(new Ce(f,1),g);_.rotation.x=-Math.PI/2,_.position.set((Math.min(d,Re+.35)+Math.max(u,-Re-.35))/2,.008,0),this.scene.add(_),s.push(g),g.mesh=_}const o=(u,d,f,g,_,m)=>{const p=this.glow(a,.13),w=new oe(new Ce(_,g),p);w.position.set(u*f-d*m,d*f+u*m,0),w.rotation.z=Math.atan2(d,u),e.add(w),n.push(p)};if(t.grid&&t.zone===Ci){const[u,d]=t.grid,f=this.flat(5906440),g=new oe(new Ce(d-u,3.6),f);g.position.set((u+d)/2,1.8,0),e.add(g),n.push(f),o(1,0,d>Re?u:d,3.8,.5,1.9)}else if(t.grid){const[u,d]=t.grid,f=Math.round((d-u)/.4),g=2;for(let _=0;_<=f;_++)o(1,0,u+(d-u)*_/f,g,.16,g/2);for(let _=0;_<=5;_++){const m=this.glow(12575999,.13),p=new oe(new Ce(.16,d-u),m);p.rotation.z=Math.PI/2,p.position.set((u+d)/2,_*g/5,0),e.add(p),n.push(m)}}else for(const u of t.blades)o(u.nx,u.ny,u.d,13,.62,3.6);if(!t.hidden)for(const u of t.grid?t.grid:t.blades.map(d=>d.d/d.nx)){if(Math.abs(u)>Re+.35)continue;const d=this.glow(t.zone>4?a:10474239,.1),f=new oe(new Ce(.2,1),d);f.rotation.x=-Math.PI/2,f.position.set(u,.012,0),f.userData.floor=!0,this.scene.add(f),s.push(d),d.mesh=f}this.scene.add(e),this.beams.push({wave:t,g:e,mats:n,floor:s});const l=(h=(c=t.blades[0])==null?void 0:c.hand)!=null?h:0;if(this.say(t.grid||t.last||t.blades.length>1?"two":l?"raise_l":"raise_r",9),t.hidden){const u=t.blades[0];this.glintT=0,this.glint.visible=!0,this.glint.rotation.z=Math.atan2(u.ny,u.nx),this.glint.position.set(u.nx*u.d*1.6-u.ny*3.2,3.2,rn+.3)}}dropBeam(t){this.scene.remove(t.g),t.g.children.forEach(e=>e.geometry.dispose()),t.mats.forEach(e=>e.dispose());for(const e of t.floor){const n=e.mesh;this.scene.remove(n),n.geometry.dispose(),e.dispose()}}landed(t,e){var o,l;const n=this.beams.findIndex(c=>c.wave===t.wave);n>=0&&(this.dropBeam(this.beams[n]),this.beams.splice(n,1));const s=t.wave,r=this.at(e.tick),a=(l=(o=s.blades[0])==null?void 0:o.hand)!=null?l:0;this.say(s.grid||s.blades.length>1?"cross":a?"cut_l":"cut_r",.26);for(const c of s.blades)this.flash(c,r,s.zone===5);if(s.grid)for(let c=0;c<4;c++)this.flash({nx:1,ny:0,d:s.grid[0]+(s.grid[1]-s.grid[0])*c/3,deg:90,hand:0},r,!1);this.bump(s.zone===Ci?.75:t.cuts.length?.45:.1),t.cuts.length?this.feel("hurt",.55):t.near&&this.feel("happy",.5);for(const c of t.cuts){if(!c.blade){this.cube(c.drop,r,t.off,e.size);continue}const h=c.drop.reduce((d,f)=>d+f[0],0)/c.drop.length,u=Math.sign(h-(Ie(e.poly)+Ue(e.poly))/2-e.x)||1;this.piece(c.drop,r,new I(u*(1.6+Math.random()),1.6+Math.random(),1.2+Math.random()*.8),new I(1+Math.random()*2,Math.random()*2,-u*(2+Math.random()*3)),t.off,e.size),this.spray(h,.6,r,10+Math.round(c.share*40))}t.cuts.length&&(this.squashV=-3.2,this.slow=this.calm?0:.07)}toss(t){this.scene.remove(t),t.geometry.dispose();for(const e of t.children)e.geometry.dispose()}flash(t,e,n){const s=this.glow(n?16742997:15135999,.22),r=new oe(new Ce(1.1,15),s);if(r.position.set(t.nx*t.d-t.ny*3.6,t.ny*t.d+t.nx*3.6,e),r.rotation.z=Math.atan2(t.ny,t.nx),this.scene.add(r),this.flashes.push({m:r,mat:s,t:0,life:.24,k:2.6}),!this.calm)for(let a=1;a<6;a++){const o=this.glow(n?16742997:12573941,.02),l=new oe(new Ce(1.5,15),o);l.position.copy(r.position),l.position.z+=.05*a,l.rotation.z=r.rotation.z+(t.hand?-1:1)*a*.035,this.scene.add(l),this.flashes.push({m:l,mat:o,t:-a*.012,life:.2,k:.75/a})}}piece(t,e,n,s,r,a){const o=t.reduce((h,u)=>h+u[0],0)/t.length,l=t.reduce((h,u)=>h+u[1],0)/t.length,c=new oe(nr(t.map(h=>[h[0]-o,h[1]-l])),this.mat);for(c.castShadow=!0,c.position.set(o,l,e),this.mask(c,t,[o,l],r,a,Ei/2),this.scene.add(c),this.pieces.push({m:c,v:n,w:s,life:0,h:Math.min(Ue(t)-Ie(t),.5)/2,rest:!1});this.pieces.length>46;)this.toss(this.pieces.shift().m)}mask(t,e,n,s,r,a){const o=new oe(Lo(e.map(l=>[l[0]-n[0],l[1]-n[1]]),[s[0]-n[0],s[1]-n[1]],r),this.faces.hurt);o.position.z=a+.012,t.add(o)}cube(t,e,n,s){const r=Ie(t),a=Ue(t),o=t.map(g=>g[1]),l=Math.min(...o),c=Math.max(...o),h=Math.max(1,Math.round((a-r)/.32)),u=Math.max(1,Math.round((c-l)/.34)),d=(a-r)/h,f=(c-l)/u;for(let g=0;g<h;g++)for(let _=0;_<u;_++)for(let m=0;m<2;m++){const p=r+d*(g+.5),w=l+f*(_+.5),b=new oe(nr([[-d/2,-f/2],[d/2,-f/2],[d/2,f/2],[-d/2,f/2]],Ei/2),this.mat);b.castShadow=!0,b.position.set(p,w,e+(m-.5)*Ei*.5),m&&this.mask(b,[[p-d/2,w-f/2],[p+d/2,w-f/2],[p+d/2,w+f/2],[p-d/2,w+f/2]],[p,w],n,s,Ei/4),this.scene.add(b),this.pieces.push({m:b,v:new I((p-(r+a)/2)*2.4+Math.random()-.5,1+w*1.4+Math.random(),(m-.3)*2+Math.random()),w:new I(Math.random()*6-3,Math.random()*6-3,Math.random()*6-3),life:0,h:Math.min(d,f)/2,rest:!1})}this.spray((r+a)/2,.7,e,24)}dice(t){t.poly.length&&(this.cube(t.poly.map(e=>[e[0]+t.x,e[1]]),this.at(t.tick),[t.shift[0]+t.x,t.shift[1]],t.size),this.body.visible=!1)}spray(t,e,n,s){for(let r=0;r<s;r++){const a=this.dropData[this.dropAt++%this.dropData.length];a.on=!0,a.s=.012+Math.random()**2*.045,a.p.set(t,e+Math.random()*.5,n+(Math.random()-.5)*Ei),a.v.set((Math.random()-.5)*5,1+Math.random()*3,(Math.random()-.3)*3)}}bump(t){this.calm||(this.shake=Math.max(this.shake,t))}get rate(){return this.slow>0?.15:1}frame(t,e,n){if(!this.ok)return;e&&(this.end=e.end),this.t+=t,this.slow=Math.max(0,this.slow-t),this.shake=ha(this.shake,0,6.5,t);const s=e?e.tick+(e.over?0:n):0,r=e?this.at(s):0,a=e?e.x:Math.sin(this.t*.9)*.55,o=e?e.poly:mM;if(this.bodyPoly!==o&&this.body.visible&&(this.bodyPoly=o,this.body.geometry.dispose(),this.body.geometry=nr(o),this.face.geometry.dispose(),this.face.geometry=Lo(o,e?e.shift:[0,0],e?e.size:1)),this.moodFor-=t,this.endT>=0&&this.endWon)this.mood!=="happy"&&this.feel("happy",9);else if(this.moodFor<=0){const h=e==null?void 0:e.waves[0],u=h&&h.due-s<24?"panic":"calm";u!==this.mood&&this.feel(u,.12)}const l=t>0?Math.max(-6,Math.min(6,(a-this.wasX)/t)):0;this.wasX=a,this.squashV+=(-this.squash*190-this.squashV*11)*t,this.squash+=this.squashV*t,this.roll=ha(this.roll,-l*.035,14,t);const c=Math.abs(Math.sin(this.t*5.5))*.045;if(this.endT<0&&(this.body.position.set(a,c,r),this.body.rotation.set(0,l*-.03,this.roll),this.body.scale.set(1-this.squash*.5,1+this.squash,1-this.squash*.3)),this.endT>=0&&(this.endT+=t,this.endWon&&this.leap()),this.stepBeams(s,r),this.stepBits(t),this.stepBeans(t,s,a,r),this.lid.visible=!!e&&e.guard>0&&!e.over,this.lid.visible&&this.lid.position.set(a+Math.sin(this.t*2.6)*.72,.85+Math.sin(this.t*3.1)*.08,r+Math.cos(this.t*2.6)*.72),this.stepChef(t),this.lights(r),this.camera(t,a,r,e),this.glint.visible){this.glintT+=t;const h=this.glintT/.34;this.glint.material.uniforms.k.value=h<1?Math.sin(h*Math.PI)*1.1:0,h>=1&&(this.glint.visible=!1)}this.gl.render(this.scene,this.cam),this.pace(t)}leap(){const t=this.endT,e=ua(t/.62),n=new I(0,Do+hs*.7,rn+.7),s=this.body;if(t<.62){s.position.lerpVectors(this.leapFrom,n,e),s.position.y+=Math.sin(e*Math.PI)*1.6,s.rotation.set(-e*1.2,0,e*.7);return}this.bonked||(this.bonked=!0,this.say("bonk",99),this.bump(1.1),this.slow=this.calm?0:.16,this.spray(0,n.y,n.z,40),this.onBonk());const r=Math.min(1,(t-.62)/.75);s.position.set(.55,this.chef.position.y+hs*(.2+r*.105)+Math.sin(r*Math.PI)*2.4,n.z+r*.1),s.rotation.set(-1.2*(1-r),r*Math.PI*2,.7*(1-r))}stepBeams(t,e){var n,s;for(const r of this.beams){const a=Math.max(0,Math.min(1,(t-r.wave.at)/(r.wave.due-r.wave.at))),o=rn+1+(e-rn-1)*(.12+.88*a**1.5),l=ua((a-.6)/.4);r.g.position.z=o;const c=r.wave.fake?r.wave.fake*(1-ua((a-Bo*.55)/(Bo*.45))):0;r.g.position.x=c;const h=.55+.45*Math.min(1,a*5),u=r.wave.hidden?a<.22?.2*(1-a/.22):a>.86?.25:0:h*(.85+l*.9);for(const d of r.mats)d.uniforms.k.value=u;for(const d of r.floor){const f=d.mesh,g=Math.max(.5,e+1.6-o);(s=(n=f.userData).x)!=null||(n.x=f.position.x),f.position.x=f.userData.x+c,f.scale.y=g,f.position.z=e+1.6-g/2,d.uniforms.k.value=.16+l*.5}}}stepBits(t){for(let n=this.flashes.length-1;n>=0;n--){const s=this.flashes[n];s.t+=t;const r=1-s.t/s.life;s.mat.uniforms.k.value=Math.max(0,Math.min(1,r))*s.k,s.m.scale.x=.3+r*.9,r<=0&&(this.scene.remove(s.m),s.m.geometry.dispose(),s.mat.dispose(),this.flashes.splice(n,1))}for(const n of this.pieces){if(n.rest)continue;n.life+=t,n.v.y-=15*t,n.m.position.addScaledVector(n.v,t),n.m.rotation.x+=n.w.x*t,n.m.rotation.y+=n.w.y*t,n.m.rotation.z+=n.w.z*t;const s=Math.abs(n.m.position.x)<Re+.35?0:-.5;n.m.position.y<s+n.h&&n.m.position.y>s-.5&&(n.m.position.y=s+n.h,n.v.y=n.v.y<-1.4?-n.v.y*.26:0,n.v.x*=.6,n.v.z*=.6,n.w.multiplyScalar(.45),!n.v.y&&n.v.lengthSq()<.02&&(n.rest=!0))}let e=0;for(const n of this.dropData)n.on&&(n.v.y-=15*t,n.p.addScaledVector(n.v,t),n.p.y<.01&&n.v.y<0&&(n.p.y=.01,n.v.set(0,0,0),n.s*=.985,n.s<.006&&(n.on=!1)),this.m4.compose(n.p,this.q,new I(n.s,n.s,n.s)),this.drops.setMatrixAt(e++,this.m4));this.drops.count=e,e&&(this.drops.instanceMatrix.needsUpdate=!0)}stepChef(t){var s,r,a;if(this.poseFor<50&&(this.poseFor-=t,this.poseFor<=0&&this.pose!=="ready")){const o=(s=this.beams[this.beams.length-1])==null?void 0:s.wave;if(o){const l=(a=(r=o.blades[0])==null?void 0:r.hand)!=null?a:0;this.say(o.grid||o.blades.length>1?"two":l?"raise_l":"raise_r",9)}else this.say("ready",0)}this.chefKick=ha(this.chefKick,0,13,t),this.chefLean=ha(this.chefLean,this.pose==="cut_r"?.06:this.pose==="cut_l"?-.06:0,16,t);const e=this.chef,n=Math.sin(this.t*1.7)*.012;e.scale.set(1+this.chefKick*.045,1+n+this.chefKick*.045,1),e.rotation.z=this.chefLean,e.position.set(this.chefLean*6,Do+hs/2+(this.pose==="bonk"?-Math.min(1.2,Math.max(0,this.endT-1.4)*2):0),rn+this.chefKick*.5)}lights(t){this.key.position.set(2.2,11,t+3.4),this.key.target.position.set(0,0,t-1),this.spot.position.set(-1.6,2.6,t+4.2)}camera(t,e,n,s){const r=new I,a=new I,o=-n/fs;if(!s)r.set(Math.sin(this.t*.2)*.35,3.3,7.4),a.set(0,this.low?-4.2:-.6,-16);else if(this.endT>=0&&this.endWon){const u=ua((this.endT-.1)/.9);r.set(0,4+u*1.2,n+7-u*.6),a.set(0,2.4+u*1.6,n-12+u*8)}else r.set(e*.28,4.3-o*.4,n+7),a.set(e*.14,1.5+o*1.1,n-12+o*4);const l=this.snap?1:1-Math.exp(-t*(s&&this.endT<0?14:3.2)),c=this.snap||s&&this.endT<0?1:l;this.snap=!1,this.eye.set(this.eye.x+(r.x-this.eye.x)*l,this.eye.y+(r.y-this.eye.y)*l,this.eye.z+(r.z-this.eye.z)*c),this.aim.set(this.aim.x+(a.x-this.aim.x)*l,this.aim.y+(a.y-this.aim.y)*l,this.aim.z+(a.z-this.aim.z)*c);const h=this.shake*.2;this.cam.position.set(this.eye.x+Math.sin(this.t*61)*h,this.eye.y+Math.sin(this.t*53+1)*h,this.eye.z),this.cam.lookAt(this.aim),this.cam.rotateZ(Math.sin(this.t*43)*h*.08)}pace(t){if(this.frames++,this.slowSum+=t,this.frames<90)return;const e=this.slowSum/this.frames;this.frames=0,this.slowSum=0,e>.024&&this.ratio>1&&(this.ratio=Math.max(1,this.ratio-.35),this.ratio<=1.3&&(this.gl.shadowMap.type=Kl),this.resize())}}const mM=ti(),He=window.DGL_PAUSE,gM=["chef","proof","dare"],_M=.82,da=1/60,yi=i=>`<img class="ic" src="art/ic_${i}.webp" alt="" draggable="false">`,Be=i=>`<img class="it" src="art/it_${i}.webp" alt="" draggable="false">`,ru=i=>`<span class="stars">${[1,2,3].map(t=>`<img class="${t<=i?"got":""}" src="art/it_star.webp" alt="" draggable="false">`).join("")}</span>`,Io=i=>`art/head_${i}.webp`,gn=i=>(Math.floor(i*1e3+1e-6)/10).toFixed(1);async function vM(i){i.innerHTML=`
  <canvas id="stage" aria-label="${$("title")}"></canvas>
  <div class="ui" data-view="load">
    <div class="load" data-qa="load"><img class="logo" src="art/logo_${gr}.webp" alt="${$("title")}"><p>${$("loading")}</p></div>
    <header class="hud" data-qa="hud"><div class="hudrow"><p class="big" data-left><b>100.0</b><span>%</span></p><button class="round" data-act="pause" aria-label="${$("settings")}">${yi("gear")}</button></div><div class="road"><i data-road></i></div><p class="picked">${Be("bean")}<b data-picked>0</b></p><p class="cm" data-cm></p><p class="say" data-say></p><div class="knives" data-knives hidden><button class="btn dark" data-act="dark" ><span>${$("d_dark")}</span><b data-darks></b></button></div></header>
    <p class="hint" data-hint><img src="art/hand.webp" alt="" draggable="false"><span data-hintt>${$("hint")}</span></p>
    <main class="title" data-qa="title">
      <div class="corner"><button class="chip" data-act="shop">${Be("bean")}<b data-beans></b></button><span class="gap"></span><button class="round gift" data-act="book" aria-label="${$("book")}">${Be("book")}</button><button class="round gift" data-act="gift" aria-label="${$("gift")}">${Be("gift")}<i class="dot" data-giftdot hidden></i></button><button class="round" data-act="settings" aria-label="${$("settings")}">${yi("gear")}</button></div>
      <div class="side" data-starter></div><img class="logo" src="art/logo_${gr}.webp" alt="${$("title")}">
      <div class="dock"><p class="lead" data-lead>${$("lead")}</p>
        <button class="tour" data-act="map" data-tour></button>
        <div class="gears" data-gears></div>
        <button class="btn main" data-act="start"></button>
        <button class="btn sub duel" data-act="duel"><img src="${Io("mustache")}" alt="" draggable="false"><span>${$("duel")}</span></button>
        <div class="row"><button class="btn sub" data-act="main60">${$("main60")}</button><button class="btn sub night" data-act="night">${Be("night")}<span>${$("night")}</span></button><button class="btn sub" data-act="foods">${$("foods")}</button></div></div>
    </main>
    <section class="spice" data-qa="spice"><div class="dock"><p class="what" data-leg></p><h2>${$("pick")}</h2><div class="spices" data-spices></div></div></section>
    <p class="ouch" data-ouch></p>
    <section class="result" data-qa="result"><div class="plate"></div><div class="res"><p class="quote" data-quote></p><p class="what" data-what></p><p class="huge" data-huge></p><div data-stars></div><p class="note" data-note></p><p class="pay" data-pay></p></div>
      <div class="dock"><div class="gears" data-gears></div><button class="btn ad" data-act="double">${yi("ad")}<span>${$("double")}</span></button><button class="btn ad" data-act="revive">${yi("ad")}<span>${$("revive")}</span></button><button class="btn main" data-act="again">${$("again")}</button><div class="row"><button class="btn sub" data-act="share">${$("share")}</button><button class="btn sub" data-act="home">${$("home")}</button></div></div><div class="dock duels" data-duels></div>
    </section>
  </div>
  <div class="sheetwrap" data-sheet hidden><div class="sheet" role="dialog" aria-modal="true"></div></div>`;const t=E=>i.querySelector(E),e=t(".ui"),n=t("[data-sheet]"),s=t(".sheet"),r=t("#stage"),a=new pM(r);if(!a.ok){t(".load p").textContent=$("noGl");return}const o=new URLSearchParams(location.search);let l="load",c=null,h="normal",u=!1,d=0,f=0,g=!1,_=0,m=!1,p=0,w=0,b=0,v=!1,C=null,D=0,R=!1,P=!1,M=0,y=[],L={},X,z=1,J=_r(1),Q=0,Z=!1,tt=gp(),W=[],gt=!1,Mt=0,Et=0,$t=0,ee=null,Y=null;const rt=E=>{l=E,e.dataset.view=E},Pt=(E,O=1500,H=!1)=>{const mt=t("[data-say]");mt.textContent=$(E),mt.classList.toggle("hot",H),mt.classList.remove("pop"),mt.offsetWidth,mt.classList.add("pop"),p=performance.now()+O};let ut="";const Ft=(E,O=900)=>{const H=t("[data-say]");H.textContent=E,H.classList.remove("pop","hot"),H.offsetWidth,H.classList.add("pop"),p=performance.now()+O},zt=()=>{p=0,t("[data-say]").classList.remove("pop")},Bt=()=>B.runs>0||Object.keys(B.stars).length>0,jt=()=>{const E=Bt()&&(l==="title"||l==="result"&&h==="stage"&&!(c!=null&&c.won));i.querySelectorAll("[data-gears]").forEach(O=>{O.innerHTML=E?zl.map(H=>`<button class="gear ${B.on.includes(H)?"on":""}" data-gear="${H}" aria-label="${$(H)} ${$(`d_${H}`)}">${Be(H)}<small>${$(`d_${H}`)}</small><em>${B.gear[H]?`x${B.gear[H]}`:`${Be("bean")}${No[H]}`}</em></button>`).join(""):""})},et=()=>{const E=us(Mi()),O=Bt();t("[data-beans]").textContent=B.beans.toLocaleString("en-US"),t("[data-giftdot]").hidden=!Oo(),t(".title").classList.toggle("fresh",!O),a.low=O,t('.title [data-act="start"]').textContent=O?$("stage",{n:E.n}):$("start"),t("[data-lead]").hidden=O,t('[data-act="night"]').hidden=!B.wins;const H=t("[data-tour]");H.hidden=!O,H.innerHTML=`<img src="${Io(E.chef)}" alt="" draggable="false"><span><b>${$(`c_${E.chef}`)}</b><small>${$(`q_${E.chef}`)}</small><i class="bar"><i style="transform:scaleX(${(E.at-1)/10})"></i></i></span><em>${E.at}/10</em>`,t("[data-starter]").innerHTML=dt(),jt()};function dt(){return Gp()?(ku("starter","entry"),`<button class="deal" data-act="shop" data-place="entry" aria-label="${$("p_starter")}"><img src="art/it_starter.webp" alt="" draggable="false"><em>${Yl(Er)}</em></button>`):""}function A(){c=null,g=!1,Ws(1),a.reset(),a.flag(null),a.wear(B.food),rt("title"),et(),mn("title");const E=us(Mi()).chef;a.ready(B.food,E).then(()=>{l==="title"&&a.meet(E)})}function It(E,O=0,H){var se,Yt;h=E;const mt=E==="daily"?Hf(xn()):Number(o.get("seed"))||1+Math.floor(Math.random()*999983);C=E==="stage"?us(H!=null?H:Mi()):null,D=0,R=!1,a.meet((se=C==null?void 0:C.chef)!=null?se:"mustache");const ot=C?Bf():[],it={guard:ot.includes("lid")?1:0,magnet:ot.includes("magnet")};for(const ie of ot)Jt("gear_use",{gear:ie,stage:C.n});z=C?C.pace*(ot.includes("tea")?Tf:1):1,c=C?new Pr(mt,0,1,C.course,{...it,milk:!0}):new Pr(mt,O,u&&E==="normal"?_M:1),E==="normal"&&u&&(h="hot"),t("[data-picked]").textContent="0",d=f=0,g=!1,m=!1,v=!1,_=0,a.reset(),a.wear(B.food),rt("run"),e.classList.remove("late"),Y=new Image,Y.src=`art/dish_${B.food}.webp`,E==="daily"&&(bc().tries++,we()),a.flag(E==="normal"&&!u&&!O&&!B.best&&B.runs?B.bestCm:null),t("[data-hintt]").textContent=$("hint"),t("[data-hint]").classList.toggle("on",!B.seenHint||B.runs<2),mn("run",!0),_t(!0),st(),C&&!B.met.includes(C.chef)&&(B.met.push(C.chef),we(),ut=$("meet",{name:$(`c_${C.chef}`)}),Jt("chef_meet",{chef:C.chef})),Jt("run_start",{stage:(Yt=C==null?void 0:C.n)!=null?Yt:0,mode:h,from:O*50,food:B.food,n:B.runs+1}),fn("first_run")}async function at(){P||(M=0,y=[],L={milk:!0},X=void 0,Q=0,D=0,R=!1,v=!1,J=_r(1+Math.floor(Math.random()*999983)),await Tt(),Jt("run_start",{stage:0,mode:"endless",food:B.food,n:B.runs+1}),fn("endless_first"))}async function Tt(){const E=Fc(M,y.filter(H=>H==="tea").length);P=!0,await a.ready(B.food,E.chef),P=!1;const O=c;h="endless",C=null,z=E.pace,c=new Pr(1+Math.floor(J()*999983),0,1,E.course,L,X),M&&O&&(c.beans=O.beans,c.hits=O.hits,c.bestCombo=O.bestCombo),d=f=0,g=!1,m=!1,_=0,a.reset(),a.flag(null),a.meet(E.chef),a.wear(B.food),rt("run"),e.classList.remove("late"),Y=null,ut=!M&&!B.far?$("nightSub"):`${$("nth",{n:M+1})} · ${$(`c_${E.chef}`)}`,mn("run",!M),st(),Ws(1+Math.min(.12,M*.015)),_t(!0),Rt()}const ft=()=>{var E;return Q+((E=c==null?void 0:c.cm)!=null?E:0)},Ot=E=>(Math.floor(E)/100).toFixed(2);function At(){const E=c;Q+=E.length;const O=Ap(J,E.left,y);rt("spice"),t("[data-leg]").textContent=`${Ot(Q)}m · ${gn(E.left)}%`,t("[data-spices]").innerHTML=O.map(H=>`<button class="card" data-spice="${H}">${Be(H==="double"?"beans2":H)}<b>${$(`s_${H}`)}</b><small>${$(`e_${H}`)}</small></button>`).join("")}function T(E){l!=="spice"||P||!c||(y.push(E),Jt("spice",{spice:E,leg:M}),E==="milk"&&c.heal(Ep),L=Cp(E,{...L,guard:c.guard}),X=E==="slim"?Rp(c.carry):c.carry,M++,_e.win(),tn("light"),Tt())}const x=()=>gM.includes(h);async function k(E){if(P)return;P=!0,await a.ready(B.food,"mustache"),P=!1,a.meet("mustache"),h=E,C=null,z=1,E==="chef"&&(W=[],Mt=0);const O=1+Math.floor(Math.random()*999983);c=new Pr(O,0,1,tp).deal(E==="chef"?[]:E==="proof"?W:tt.deck.cuts),K=Lc(O,lp),d=f=0,g=!1,m=v=gt=!1,_=Et=0,a.reset(),a.flag(null),a.wear(B.food),rt("run"),e.classList.remove("late"),Y=null,ut="",zt(),Ws(1),t("[data-hintt]").textContent=$(E==="chef"?"d_hint":"hint"),t("[data-hint]").classList.toggle("on",E==="chef"||!B.seenHint||B.runs<2),mn("run",!0),_t(!0),st(),Jt("duel_start",{as:E,cuts:E==="dare"?tt.deck.cuts.length:W.length})}let K=()=>0;const st=()=>{const E=t("[data-knives]"),O=$l-W.filter(mt=>mt.dark).length;E.hidden=h!=="chef",e.dataset.as=x()?h:"",t("[data-darks]").textContent=`x${O}`;const H=E.querySelector("button");H.classList.toggle("on",gt),H.disabled=!O};function j(E,O){if(!c||c.over||Et)return;const H=a.slash(E,O,c.x),mt=ip(c.tick,H.x,H.deg,gt,W);mt&&(W.push(mt),c.add(mt),gt=!1,_e.draw(),tn("light"),t("[data-hint]").classList.remove("on"),st(),_t(!0))}const xt=(E,O,H="sub")=>`<button class="btn ${H}" data-act="${E}">${$(O)}</button>`;function vt(E,O,H,mt,ot,it=!1){rt("result"),e.dataset.won=E?"1":"0",e.dataset.duel="1",t(".plate").style.backgroundImage=E||!Y?"":`url(${Y.src})`,t("[data-quote]").textContent="",t("[data-what]").textContent=O,t("[data-huge]").innerHTML=H;const se=t("[data-note]");se.textContent=mt,se.classList.toggle("gold",it),t("[data-stars]").innerHTML=t("[data-pay]").innerHTML="",t("[data-duels]").innerHTML=ot,jt()}function Ct(){const E=tt;h="dare",c=null,a.reset(),a.flag(null),a.wear(B.food),mn("title"),vt(!0,E.back===null?$("d_in",{n:E.deck.cuts.length}):E.back?$("d_back1",{n:E.back}):$("d_back0"),`${gn(E.deck.mine/1e3)}<span>%</span>`,$("d_mine",{n:gn(E.deck.mine/1e3)}),xt("ddodge","d_dodge","main")),Jt("duel_land",{cuts:E.deck.cuts.length,back:E.back===null?0:1})}function ne(){const E=c,O=`${gn(E.left)}<span>%</span>`,H=`${Math.floor(E.cm)}<span>cm</span>`,mt=()=>$("became",{name:$(`n_${B.food}${Vt&&`_${Vt}`}`)}),ot=(...it)=>`<div class="row">${it.join("")}</div>`;if(B.seenHint=!0,we(),h==="chef"){const it=W.length>=ko;vt(!0,$("d_kills"),String(Mt),it?$("d_turn"):$("d_few",{n:ko}),(it?xt("dtry","d_try","main"):xt("dredo","d_redo","main"))+ot(...it?[xt("dredo","d_redo")]:[],xt("home","home")))}else if(h==="proof")E.won?($t=Math.floor(E.left*1e3+1e-6),vt(!0,$("d_ready"),O,$("d_nth",{n:W.length}),xt("dsend","d_send","main")+ot(xt("dtry","d_more"),xt("dredo","d_redo"),xt("home","home")))):vt(!1,mt(),H,$("d_turn"),xt("dtry","again","main")+ot(xt("dredo","d_redo"),xt("home","home")));else{const it=tt.deck.mine,se=E.won&&Math.floor(E.left*1e3)>it;_p(tt.k,E.won),ee=E.won?Math.max(1,Math.floor(E.left*100)):0,vt(E.won,E.won?$("won"):mt(),E.won?O:H,$(se?"d_beat":"d_lost",{n:gn(it/1e3)}),xt("dback","d_back","main")+ot(xt("ddodge","again"),xt("dpass","d_pass"))+(Ic()?xt("dapp","d_app","ad"):xt("home","home")),se)}E.won||(_e.soup(),a.reset()),Jt("duel_end",{as:h,won:E.won?1:0,left:Math.round(E.left*100),cuts:h==="dare"?tt.deck.cuts.length:W.length,kills:Mt,back:ee===null?0:1})}async function ct(E){if(P)return;P=!0;const O=E==="pass"?tt.deck:{cuts:W,mine:$t},H=await Dc(O,E,ee!=null?ee:0).finally(()=>{P=!1});if(Jt("duel_send",{kind:E,how:H,cuts:O.cuts.length}),H==="copied"&&l==="result"){const mt=t("[data-note]");mt.textContent=$("d_copied"),mt.classList.add("gold")}}function Lt(){const E=O=>{ae(`${te("duel")}<div class="lines">${Wa().map(({k:H})=>{const mt=Ho(H),ot=O==null?void 0:O.get(H);return mt?`<button class="line" data-do="resend" data-k="${H}"><span>${$("d_nth",{n:mt.cuts.length})}<small>${O?ot?$("d_stat",{a:ot.n,b:ot.soup}):$("d_wait"):""}</small></span><em>${yi("share")}</em></button>`:""}).join("")}</div><button class="btn main" data-do="chef">${$("d_new")}</button>`,un),zn="duel"};E(),vp().then(O=>{zn==="duel"&&!n.hidden&&E(O)}),Jt("duel_open",{sent:Wa().length})}function kt(E,O=!1){const H=t("[data-ouch]"),[mt,ot]=a.spot2d();H.textContent=`${O?"+":"-"}${Math.max(1,Math.round(E*100))}%`,H.style.transform=`translate(${Math.round(mt*r.clientWidth-40)}px, ${Math.round(ot*r.clientHeight-20)}px)`,H.className=`ouch pop ${O?"heal":E>.15?"big1":""}`,H.replaceWith(H.cloneNode(!0))}function Ht(E){if(c&&(a.event(E,c),!(x()&&E.type==="zone"))){if(h==="chef"&&E.type==="dead"){Mt++,Et=performance.now()+750,_e.dice(),tn("heavy"),Ft(`${$("d_kills")} x${Mt}`,1e3);return}if(E.type==="pick"){_e.near(c.x/2),tn("light"),E.bean.milk?(Ft($("milkUp"),700),_t(!0)):Rt();return}if(E.type==="guard"){_e.bonk(),tn("heavy"),Ft($("blocked"));return}if(E.type==="zone"){ut?(Ft(ut,2200),ut=""):E.zone||c.from?(Pt(`z${E.zone}`,1900,E.zone===5),_e.zone()):Pt("z0",1600);const O=c.course.length-1===Math.floor((c.tick-1)/600);e.classList.toggle("late",E.zone===5),h!=="endless"&&Ws(O?1.07:1),h!=="practice"&&(!C&&h!=="endless"&&Jt("zone_reach",{zone:E.zone,mode:h}),!C&&h!=="endless"&&E.zone>B.zoneMax&&(B.zoneMax=E.zone,we()))}else if(E.type==="wave")E.wave.hidden&&_e.draw();else if(E.type==="read")Pt("read",1100,!0);else if(E.type==="land"){const O=c.x/2;if(_e.cut(O,E.wave.blades.length),E.cuts.length){const H=E.cuts.reduce((mt,ot)=>mt+ot.share,0);E.wave.grid?_e.dice():_e.hit(H,O),tn(H>.15?"heavy":"medium"),_t(!0,!0),c.over||kt(H)}else if(E.near&&h!=="chef"){_e.near(O,E.combo),tn("light");const H=performance.now();H-b>2600&&H>p&&(b=H,E.combo>1?Ft($("combo",{n:E.combo}),700):Pt("near",600)),Rt()}}else E.type==="dead"?(Vt=E.diced?"d":h!=="endless"&&c.cm>=250||h==="endless"&&ft()>=250?"f":"",Y=new Image,Y.src=`art/dish_${B.food}${Vt&&`_${Vt}`}.webp`,Ws(1),_=performance.now()+1250,rt("end"),zt(),mn(null),_e.dice(),tn("heavy")):E.type==="goal"&&(_=performance.now()+(h==="endless"?1700:2500),rt("end"),zt(),mn(null),tn("light"))}}a.onBonk=()=>{_e.bonk(),tn("heavy"),setTimeout(()=>_e.win(),420)};const Rt=()=>{const E=t("[data-picked]");E.textContent=String(c.beans);const O=E.parentElement;O.classList.remove("hit"),O.offsetWidth,O.classList.add("hit")};let Vt="",Xt=null,ce="",U=-1;function _t(E=!1,O=!1){if(!c)return;const H=gn(c.left),mt=Math.ceil(c.length-c.cm);if(E||H!==ce){ce=H;const ot=t("[data-left] b");ot.textContent=H;const it=t("[data-left]");it.classList.toggle("low",c.left<.35),O&&(it.classList.remove("hit"),it.offsetWidth,it.classList.add("hit"))}(E||mt!==U)&&(U=mt,t("[data-cm]").textContent=h==="chef"?`${W.length}/${Wl}`:h==="endless"?`${Ot(ft())}m${B.far?` · ${$("goBest",{n:`${Ot(B.far)}m`})}`:""}`:$("left",{n:mt}),t("[data-road]").style.transform=`scaleX(${c.cm/c.length})`)}function q(){var mt,ot;const E=c;let O=!1,H=0;if(h!=="practice"){v||(B.runs++,v=!0),B.seenHint=!0;let it=0;if(C){H=Df(C,E.won,E.left);const ie=(mt=B.stars[C.n])!=null?mt:0;H>ie&&(it=H-ie,B.stars[C.n]=H,O=ie>0),E.won&&B.wins++}else if(h==="endless"){const ie=ft();ie>B.far&&(O=B.far>0,B.far=Math.floor(ie))}else{if(E.cm>B.bestCm&&(B.bestCm=E.cm,O=!E.won&&B.runs>1),E.won){B.wins++;const ie=h==="hot"?"bestHot":"best";E.left>B[ie]&&(B[ie]=E.left,O=!0)}if(h==="daily"){const ie=bc(),Se=E.won?E.left:E.cm/1e5;Se>ie.best&&(ie.best=Se),E.won&&(B.dailies[xn()]=Math.max((ot=B.dailies[xn()])!=null?ot:0,Math.round(E.left*1e3)/10))}}const se=If(h==="endless"?{beans:E.beans,won:!1,cm:ft()}:E,it,C==null?void 0:C.boss)*Ff(),Yt=Math.max(0,se-D);D=Math.max(D,se),hr(Yt),Yt&&Jt("gem_earn",{src:h,n:Yt})}return{fresh:O,stars:H,opened:h==="practice"?[]:za()}}function nt(){var Vn,ue;if(x()){ne();return}if(delete e.dataset.duel,h==="endless"&&c.won){At();return}const E=h==="endless"?B.far:B.bestCm,O=c,{fresh:H,opened:mt,stars:ot}=q();rt("result");const it=O.won;e.dataset.won=it?"1":"0",t(".plate").style.backgroundImage=it||!Y?"":`url(${Y.src})`,t("[data-what]").textContent=it?$(O.left>=1?"wonPerfect":"won"):$("became",{name:$(`n_${B.food}${Vt&&`_${Vt}`}`)});const se=(Vn=C==null?void 0:C.chef)!=null?Vn:h==="endless"?Fc(M).chef:"mustache";t("[data-quote]").textContent=it?"":`${$(`c_${se}`)} “${$(`q${O.cm>O.length-40?3:1+B.runs%2}_${se}`)}”`,t("[data-huge]").innerHTML=it?`${gn(O.left)}<span>%</span>`:h==="endless"?`${Ot(ft())}<span>m</span>`:`${Math.floor(O.cm)}<span>cm</span>`,t("[data-note]").textContent=mt.length?$("opened",{name:$(`f_${mt[0]}`)}):H?$("newBest"):it?$("best",{n:`${gn(h==="hot"?B.bestHot:B.best)}%`}):$("short",{n:Math.ceil(O.length-O.cm)}),t("[data-stars]").innerHTML=C&&it?ru(ot):"";const Yt=t("[data-pay]");Yt.innerHTML=D?`${Be("bean")}<b>${$("earned",{n:D})}</b>`:"",t('[data-act="again"]').textContent=$(it&&C?"next":it&&h!=="practice"&&B.wins===1?"map":"again"),t('[data-act="double"]').hidden=!it||D<10||!lr(),jt();let ie=H||!!mt.length;const Se=t("[data-note]"),Ae=h==="endless"?ft():O.cm;C&&it&&ot<3&&!mt.length&&(Se.textContent=$("need",{n:ot===2?C.three:C.two})),!it&&!mt.length&&!H&&!C&&E>Ae&&E-Ae<=40&&(Se.textContent=$("almost",{n:Math.ceil(E-Ae)}),ie=!0),!it&&h!=="practice"&&Nf(B.food,Vt)&&(Se.textContent=`${$("newDish",{name:$(`n_${B.food}${Vt&&`_${Vt}`}`)})} +${Ha}`,hr(Ha),Jt("gem_earn",{src:"dish",n:Ha}),Jt("dish_new",{dish:B.food+Vt,n:B.dishes.length}),ie=!0),it&&B.wins===1&&(Se.textContent=$("opened2"),ie=!0),Se.classList.toggle("gold",ie),t('[data-act="revive"]').hidden=it||m||h==="practice"||h==="endless"||!lr(),it||(_e.soup(),a.reset()),Jt("run_end",{far:Math.floor(h==="endless"?ft():0),leg:M,stage:(ue=C==null?void 0:C.n)!=null?ue:0,stars:ot,beans:D,mode:h,won:it?1:0,left:Math.round(O.left*100),cm:Math.floor(O.cm),hits:O.hits,revived:m?1:0,food:B.food}),fn("first_run_end"),it&&fn("first_win"),B.runs===3&&fn("run_3"),B.runs===10&&fn("run_10"),B.runs===20&&fn("run_20"),it&&C&&(fn("stage_first"),C.n===5&&fn("stage_5"),C.boss&&fn({mustache:"boss_mustache",butcher:"boss_butcher",patissier:"boss_patissier",robot:"boss_robot"}[C.chef])),it&&(H||C!=null&&C.boss||ot===3)&&wf("win_best",()=>l!=="result")}const wt=Qp(),St=E=>wt(async()=>{l==="result"&&(h!=="practice"&&await Wd("run",x()?2:C?Math.ceil(C.course.length*.7):h==="endless"?4+M*2:4),await E())});let Wt=null;const ae=(E,O=null)=>{s.innerHTML=E,n.hidden=!1,Wt=O},me=()=>{if(n.hidden)return;n.hidden=!0;const E=Wt;Wt=null,E==null||E()},te=E=>`<header><h2>${$(E)}</h2><button class="round" data-do="close" aria-label="${$("close")}">${yi("close")}</button></header>`,Fe=E=>`<button class="line" data-do="sw" data-k="${E}" role="switch" aria-checked="${B[E]}"><span>${$(E)}</span><i class="sw ${B[E]?"on":""}"><b></b></i></button>`;function Ge(E){ae(`${te("settings")}<div class="lines">${Fe("sfx")}${Fe("music")}${Fe("buzz")}<button class="line" data-dgl-feedback data-qa="feedback"><span>${$("feedback")}</span></button></div>${E?`<div class="dock"><button class="btn main" data-do="close">${$("resume")}</button><button class="btn sub" data-do="quit">${$("quit")}</button></div>`:""}`,E?()=>{g=!1,He==null||He.set("ui",!1),f=0,mn("run")}:null)}function kn(){l!=="run"||g||(g=!0,He==null||He.set("ui",!0),mn(null),Ge(!0))}let zn="",Je="shop";function ui(E="shop"){Je=E,qp(),zn="shop",Jt("shop_open",{place:Je}),zs()}function zs(){var O,H;const E=(H=(O=s.querySelector(".scroll"))==null?void 0:O.scrollTop)!=null?H:0;ae(`${te("shop")}<p class="wallet">${Be("bean")}<b>${B.beans.toLocaleString("en-US")}</b></p><div class="scroll">${Xp(Je)}</div>`,un),s.querySelector(".scroll").scrollTop=E}const un=()=>{zn="",l==="title"?et():jt()};function Hn(){const E=Oo(),O=B.gift.n%wa.length;ae(`${te("gift")}<div class="gifts">${wa.map((H,mt)=>{var ot;return`<div class="day ${!E&&O===0&&mt>=0&&B.gift.n||mt<O?"got":""} ${E&&mt===O?"now":""}"><small>${$("dayN",{n:mt+1})}</small>${Be((ot=H.gear)!=null?ot:mt===6?"beans2":"bean")}<b>${H.gear?`x${H.n}`:H.beans}</b></div>`}).join("")}</div><button class="btn main" data-do="gift" ${E?"":"disabled"}>${$(E?"giftGet":"giftDone")}</button>`,un)}function Hs(){ae(`${te("book")}<p class="wallet">${Be("book")}<b>${B.dishes.length}/${Sc.length}</b></p><div class="scroll book">${Sc.map(E=>{const O=B.dishes.includes(E.id);return`<div class="dishcard ${O?"got":""}">${O?`<img src="art/dish_${E.id}.webp" alt="" draggable="false">`:`<span class="q"><img src="art/food_${E.food}.webp" alt="" draggable="false"></span>`}<b>${O?$(`n_${E.id}`):"?"}</b><small>${O?"":$(`h_${E.end}`)}</small></div>`}).join("")}</div>`,un),Jt("book_open",{n:B.dishes.length})}function di(){var O;const E=Mi();ae(`${te("map")}<div class="scroll map">${Hl.map((H,mt)=>{const ot=Ts.slice(mt*10,mt*10+10);return`<section class="${E<ot[0].n?"locked":""}"><header><img src="${Io(H)}" alt="" draggable="false"><span><b>${$(`c_${H}`)}</b><small>${$(`q_${H}`)}</small></span><em>${ot.reduce((se,Yt)=>{var ie;return se+((ie=B.stars[Yt.n])!=null?ie:0)},0)}/30${Be("star")}</em></header><div class="cells">${ot.map(se=>{var Se;const Yt=(Se=B.stars[se.n])!=null?Se:0,ie=se.n<=E;return`<button class="cell ${se.n===E?"now":""}" data-do="stage" data-k="${se.n}" ${ie?"":"disabled"}><b>${se.n}</b>${Yt?ru(Yt):""}</button>`}).join("")}</div></section>`}).join("")}</div>`,un),(O=s.querySelector(".cell.now"))==null||O.scrollIntoView({block:"center"})}function Vs(){ae(`${te("main60")}<p class="best">${B.best?$("best",{n:`${gn(B.best)}%`}):B.bestCm?$("best",{n:`${Math.floor(B.bestCm)}cm`}):$("none")}</p><div class="lines"><button class="line" data-do="mode" data-k="mild"><span>${$("mild")}</span></button>${B.best?`<button class="line" data-do="mode" data-k="hot"><span>${$("hot")}</span><em>${B.bestHot?`${gn(B.bestHot)}%`:""}</em></button>`:""}<button class="line" data-do="mode" data-k="daily"><span>${$("daily")}</span><em>${$("dailySub")}</em></button><div class="week" aria-label="${$("week")}">${Array.from({length:7},(E,O)=>{const H=new Date;H.setDate(H.getDate()-6+O);const mt=B.dailies[xn(H)];return`<span class="${mt?"got":""}"><small>${H.getDate()}</small><b>${mt?Math.floor(mt):"·"}</b></span>`}).join("")}</div><button class="line" data-do="mode" data-k="practice"><span>${$("practice")}</span></button></div>`,un)}async function Cr(E){const O=B.gear[E]>0||B.on.includes(E);if(!Of(E)){ui("gear");return}O||Jt("gem_spend",{item:E,n:No[E]}),l==="title"?et():jt()}async function Rr(){if(!P){if(!Bt()){u=!1,It("normal");return}await Vi(Mi())}}async function Vi(E){P=!0;const O=us(E).chef;await a.ready(B.food,O),P=!1,It("stage",0,E)}function Gi(){ae(`${te("foods")}<div class="foods">${Ia.map(E=>{var it;const O=cr(E),[H,mt]=vu[E](),ot=B.food===E;return`<button class="food ${O?"":"locked"} ${ot?"on":""}" data-do="food" data-k="${E}"><img src="art/food_${E}.webp" alt="" draggable="false"><span class="nm">${$(`f_${E}`)}</span>${O?`<span class="st">${$(ot?"using":"use")}</span>`:`<span class="gl">${ga(E)?$(`g_${E}`):$("g_stars",{n:mt})}</span><span class="bar"><i style="transform:scaleX(${H/mt})"></i></span><span class="adl">${Be("bean")}${ir[E]}</span>${ga(E)?`<span class="adl">${yi("ad")}${(it=B.ads[E])!=null?it:0}/${Fo}</span>`:""}`}</button>`}).join("")}</div><p class="tip" data-tip></p>`,un)}function S(){ae(`${te("practice")}<p class="tip">${$("practiceSub")}</p><div class="lines">${[0,1,2,3,4,5].filter(E=>E<=B.zoneMax).map(E=>`<button class="line" data-do="zone" data-k="${E}"><span>${$(`z${E}`)}</span><em>${$("cmFrom",{n:E*50})}</em></button>`).join("")}</div>`)}async function F(E){var O,H;if(!cr(E)){if(B.beans>=ir[E]){if(!Uf(E))return;Jt("gem_spend",{item:`food_${E}`,n:ir[E]}),_e.win(),za(),await G(E);return}if(!ga(E)||((O=B.ads[E])!=null?O:0)>=Fo){t("[data-tip]").textContent=$("short_b",{n:ir[E]-B.beans});return}if(!lr()){t("[data-tip]").textContent=$("noAd");return}if(!await fa("food"))return;if(B.ads[E]=((H=B.ads[E])!=null?H:0)+1,we(),Jt("food_ad",{food:E,n:B.ads[E]}),!cr(E)){Gi();return}za()}await G(E)}async function G(E){B.food=E,we(),await a.ready(E),a.wear(E),Jt("food_use",{food:E}),Gi()}i.addEventListener("click",E=>{var mt;const O=E.target.closest("[data-act],[data-do],[data-gear],[data-spice],[data-buy],[data-free],[data-restore]");if(E.target===n){_e.tap(),me();return}if(!O)return;_e.tap();const H=O.dataset.k;if(O.dataset.spice){T(O.dataset.spice);return}if(O.dataset.gear){Cr(O.dataset.gear);return}if(O.dataset.buy){Yp(O.dataset.buy,Je);return}if(O.dataset.free!==void 0){Jp();return}if(O.dataset.restore!==void 0){Hp();return}switch(O.dataset.act){case"start":Rr();return;case"duel":ee=null,Wa().length?Lt():k("chef");return;case"dark":gt=!gt,st();return;case"dtry":k("proof");return;case"dredo":k("chef");return;case"ddodge":k("dare");return;case"dback":Jt("duel_back",{won:c!=null&&c.won?1:0}),k("chef");return;case"dsend":ct(ee===null?"mine":"back");return;case"dpass":ct("pass");return;case"dapp":Jt("duel_app",{won:c!=null&&c.won?1:0}),window.open(Ic(),"_blank","noopener");return;case"main60":Vs();return;case"night":at();return;case"book":Hs();return;case"foods":Gi();return;case"shop":ui((mt=O.dataset.place)!=null?mt:"shop");return;case"map":di();return;case"gift":Hn();return;case"double":fa("double").then(ot=>{!ot||R||(R=!0,hr(D),Jt("gem_earn",{src:"double",n:D}),D*=2,t("[data-pay]").innerHTML=`${Be("bean")}<b>${$("earned",{n:D})}</b>`,t('[data-act="double"]').hidden=!0,_e.win(),jt())});return;case"settings":Ge(!1);return;case"pause":kn();return;case"again":St(()=>{var it;const ot=!!(c!=null&&c.won);if(h==="endless")return at();if(C)return Vi(ot?Math.min(Ts.length,C.n+1):C.n);if(ot&&h!=="practice"&&B.wins===1)return Rr();It(h==="hot"?"normal":h,(it=c==null?void 0:c.from)!=null?it:0)});return;case"home":St(A);return;case"share":{const ot=`${B.food}${Vt&&`_${Vt}`}`;jp(c,{dish:ot,name:$(`n_${ot}`),far:h==="endless"?ft():0})}Jt("share_tap",{won:c.won?1:0});return;case"revive":fa("revive").then(ot=>{!ot||!c||l!=="result"||(m=!0,c.revive(),a.reset(),d=f=0,rt("run"),mn("run"),_t(!0),Jt("revive",{cm:Math.floor(c.cm)}))});return}switch(O.dataset.do){case"chef":me(),k("chef");return;case"resend":{const ot=Ho(H);ot&&Dc(ot,"mine").then(it=>{Jt("duel_send",{kind:"again",how:it,cuts:ot.cuts.length});const se=O.querySelector("small");it==="copied"&&se&&(se.textContent=$("d_copied"))});return}case"close":me();return;case"quit":Wt=null,me(),He==null||He.set("ui",!1),A();return;case"food":F(H);return;case"zone":me(),It("practice",Number(H));return;case"stage":me(),Vi(Number(H));return;case"mode":if(me(),H==="practice"){S();return}u=H==="hot",It(H==="daily"?"daily":"normal");return;case"gift":{const ot=kf();if(!ot)return;_e.win(),tn("light"),Jt("gift_open",{day:B.gift.n}),ot.beans&&Jt("gem_earn",{src:"gift",n:ot.beans}),Hn(),Mp();return}case"sw":{const ot=H;B[ot]=!B[ot],we(),O.setAttribute("aria-checked",String(B[ot])),O.querySelector(".sw").classList.toggle("on",B[ot]),g||lm()}}});let V=-1,N=0,lt=null;const bt=E=>{const O=r.getBoundingClientRect();return[(E.clientX-O.left)/O.width,(E.clientY-O.top)/O.height]};r.addEventListener("pointerdown",E=>{V=E.pointerId,N=E.clientX,lt=bt(E)}),window.addEventListener("pointermove",E=>{if(!(E.pointerId!==V||l!=="run"||g)){if(h==="chef"){if(lt){const O=bt(E),H=r.clientHeight;Math.hypot((O[0]-lt[0])*r.clientWidth,(O[1]-lt[1])*H)>H*.16&&(j(lt,O),lt=null)}return}f+=(E.clientX-N)/Math.min(innerWidth,560)*4,N=E.clientX,Math.abs(f)>.05&&t("[data-hint]").classList.remove("on")}});const Ut=E=>{E.pointerId===V&&(V=-1,h==="chef"&&l==="run"&&!g&&lt&&E.type==="pointerup"&&j(lt,bt(E)),lt=null)};window.addEventListener("pointerup",Ut),window.addEventListener("pointercancel",Ut);const Dt=new Set;window.addEventListener("keydown",E=>{Dt.add(E.key),E.key==="Escape"&&(n.hidden?kn():me())}),window.addEventListener("keyup",E=>Dt.delete(E.key)),document.addEventListener("visibilitychange",()=>{document.hidden&&kn()}),window.addEventListener("blur",kn),bf(()=>n.hidden?l==="run"?(kn(),!0):l==="result"?(St(A),!0):l==="end"||l==="spice":(me(),!0)),zp(()=>{zn==="shop"&&!n.hidden?zs():l==="title"&&et()}),bp(),He==null||He.clock(()=>c?c.tick/60:0);let Gt=performance.now();const qt=E=>{requestAnimationFrame(qt);const O=(E-Gt)/1e3,H=He?He.step(O,.05):Math.min(.05,O);if(Gt=E,!(document.hidden||Z)){if(Et&&E>Et&&c&&!g&&(Et=0,c.refill(),a.refill(),d=0,_t(!0)),c&&l==="run"&&!g&&!Et){for(d+=H*a.rate*z,(Dt.has("ArrowLeft")||Dt.has("a"))&&(f-=H*5),(Dt.has("ArrowRight")||Dt.has("d"))&&(f+=H*5);d>=da&&c&&l==="run"&&!Et;){d-=da;const mt=h==="chef"?K(c):w?Xt?Xt(c):Ga(c,w):f;f=0;for(const ot of c.step(mt))Ht(ot)}_t(),p&&E>p&&zt()}else l==="end"&&E>_&&nt();l==="result"&&c&&!c.won||a.frame(g?0:H,c,d/da)}},Nt=us(Mi()).chef;await a.ready(B.food,Nt),a.meet(Nt),a.wear(B.food),requestAnimationFrame(qt),tt?(et(),Ct()):A(),Jt("app_ready",{}),window.__tofu={view:()=>l,run:()=>c,begin:It,home:A,save:B,put:we,foods:Gi,practice:S,settings:Ge,shop:ui,map:di,gift:Hn,main60:Vs,go:Vi,night:at,spice:T,book:Hs,bot:E=>{w=E,Xt=null},person:E=>{w=1,Xt=Lc(E,void 0,z)},finish:nt,duel:k,cuts:()=>W,slash:j,web:mp,still:(E,O=1)=>{Z=E>0;for(let H=0;H<E;H++){if(c&&l==="run")for(const mt of c.step(Ga(c,O)))Ht(mt);a.frame(da,c,0)}_t()},skip:(E,O=1,H=!1)=>{for(;c&&l==="run"&&c.tick<E;)for(const mt of c.step(Ga(c,O)))(!H||mt.type==="dead"||mt.type==="goal")&&Ht(mt)}}}const Rd="tofudodge.cloud.v1",xM="tofudodge.",yM=/^tofudodge\.(ads|review|funnel|lastSeen|sessions|cloud)\b/,au="tofudodge.cloud.dev",Pd="tofudodge.save.v1";function gc(){var e,n;const i=globalThis.Capacitor,t=(e=i==null?void 0:i.isNativePlatform)!=null&&e.call(i)?(n=i.Plugins)==null?void 0:n.CloudKv:void 0;return t!=null&&t.get&&t.set?t:null}const jn={get:i=>{try{return localStorage.getItem(i)}catch(t){return null}},set:(i,t)=>{try{localStorage.setItem(i,t)}catch(e){}}},Ld=i=>{var t;try{const e=JSON.parse(i||"null");return e?Object.values((t=e.stars)!=null?t:{}).reduce((n,s)=>n+s,0)*100+Math.min(99,e.runs||0):0}catch(e){return 0}};function Dd(i){const t={};for(let e=0;e<i.length;e++){const n=i.key(e);if(!n||!n.startsWith(xM)||yM.test(n))continue;const s=i.getItem(n);s!=null&&(t[n]=s)}return t}function MM(i,t){return!i||i.v!==1||!i.data||i.dev===t.dev?!1:i.level!==t.level?i.level>t.level:i.at>t.changedAt}function SM(i,t,e){for(const[n,s]of Object.entries(i.data))n===kl?e(n,JSON.stringify(Bd(Uo(t(n)),Uo(s)))):e(n,s)}let bs="",In=null,mr="",vs=0;const bM=i=>{try{const t=JSON.parse(i||"null");return t&&t.v===1?t:null}catch(t){return null}},EM=()=>{try{return JSON.parse(jn.get("tofudodge.cloud.meta")||"{}")}catch(i){return{}}};async function wM(i=1500,t){const e=gc();if(!e)return!1;bs=jn.get(au)||`${Date.now().toString(36)}${Math.random().toString(36).slice(2,8)}`,jn.set(au,bs);const n=EM();mr=n.sent||"",vs=n.changedAt||0;let s=!1,r=!1;const a=e.get({key:Rd}).then(o=>{In=bM(o==null?void 0:o.value);const l={dev:bs,level:Ld(jn.get(Pd)),changedAt:vs};MM(In,l)&&(SM(In,jn.get,jn.set),mr=JSON.stringify(Dd(localStorage)),vs=In.at,jn.set("tofudodge.cloud.meta",JSON.stringify({sent:mr,changedAt:vs})),Jt("save_cloud",{result:s?"late":"pulled",level:In.level}),s?t==null||t():r=!0)}).catch(()=>{});return await Promise.race([a,new Promise(o=>setTimeout(o,i))]),s=!0,r}function ou(){const i=gc();if(!i||!bs)return;const t=Dd(localStorage),e=JSON.stringify(t);if(e===mr)return;const n=Ld(t[Pd]);if(In&&In.dev!==bs&&In.level>n)return;const s={v:1,dev:bs,at:Date.now(),level:n,data:t};mr=e,vs=s.at,In=s,jn.set("tofudodge.cloud.meta",JSON.stringify({sent:e,changedAt:vs})),i.set({key:Rd,value:JSON.stringify(s)}).catch(()=>{})}function TM(){gc()&&(setInterval(ou,2e4),document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&ou()}))}document.documentElement.lang=gr;Ef();am();Sf();$d();(async()=>{const i=()=>!!document.querySelector(".ui[data-view='title']")&&!!document.querySelector("[data-sheet][hidden]");if(await wM(1500,()=>{i()&&location.reload()})){location.reload();return}await vM(document.getElementById("app")),TM()})();var lu;(lu=document.fonts)==null||lu.load('16px "ONE Mobile POP"').catch(()=>{});var cu;(cu=document.fonts)==null||cu.load('16px "NEXON Lv1 Gothic"').catch(()=>{});
