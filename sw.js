const CACHE='english-cultivation-static-v22.59.2';
const AUDIO_CACHE='english-cultivation-audio-v1';
const AUDIO_CACHE_MAX_ENTRIES=160;
const ASSETS=['./','./vocab.mjs','./cdtl.mjs',
  './discourse.mjs',
  './immersion.mjs',
  './mastery-os.mjs',
  './radio.mjs',
  './audio-tasks.mjs',
  './radio-offline.mjs','./ux-100.mjs',
  './cross-link.mjs',
  './adaptive-companion.mjs',
  './studio.mjs',
  './handover.mjs',
  './motivation.mjs',
  './ai-tutor.mjs','./learning-engines.mjs','./skills-studio.mjs','./continuity-os.mjs','./index.html','./styles.css','./boot-guard.js','./app.js','./scroll-stability.mjs','./neural-tts.mjs','./speech-clips.mjs','./audio-leveler.mjs','./p2-stream-ab-fusion.mjs','./p2-chunk-context-arena.mjs',
  './p2-stream-a-contrast.mjs','./p2-flexible-spotlight.mjs','./p2-interference-fatigue-engine.mjs','./p2-reading-chunk-lens.mjs','./p2-output-caf-radar.mjs','./p2-bkt-articulatory-spotlight.mjs','./p2-shadowing-microloop-engine.mjs','./p2-pocket-radio-commute-engine.mjs','./p2-pwa-resilience-backup-engine.mjs','./p2-sr-calibration-engine.mjs','./p2-uncapped-debt-engine.mjs','./p2-output-cohesion-stance.mjs','./p2-active-retrieval.mjs','./release-safety.mjs','./core.mjs','./english-first.mjs','./recordings.mjs','./state-mirror.mjs','./fsrs-engine.mjs','./sla-enhancers.mjs','./p0-learning-enhancers.mjs','./p0-dual-channel-bridge.mjs','./p0-radio-storage-handover.mjs','./p1-mobile-ergonomics.mjs','./p1-perf-bounded-cache.mjs','./p1-spelling-fluency.mjs','./p1-reading-radio-complex.mjs','./p1-listening-progress-ergo.mjs','./p1-writing-reading-polish.mjs','./p1-reading-transfer-ux.mjs','./p1-vocab-speech-finish.mjs','./p1-immersion-companion-polish.mjs','./p1-offline-focus-polish.mjs','./p1-sentence-transfer-finish.mjs','./p1-review-schedule-mute.mjs','./p1-radio-lockscreen-cleanui.mjs',
  './p1-music-player-engine.mjs',
  './p1-atomic-kvn-and-sleeptimer.mjs',
  './p1-ielts-writing-preflight.mjs',
  './p1-study-timer-engine.mjs','./p1-all-stories-player.mjs','./p1-button-design-system.mjs','./p1-wakeup-dialogue-stage.mjs','./p1-phonics-7day-sync.mjs','./p1-reading-doubletap-mark.mjs','./p1-stage-checkpoint-report.mjs','./p1-oss-immersion-upgrades.mjs','./p2-flagship-v21.mjs','./p2-comic-theater.mjs','./p2-speech-surgery.mjs','./complex-imitation.mjs','./reading-harvest.mjs','./reading-studio.mjs','./pipeline-mastery.mjs','./visuals.mjs','./manifest.webmanifest','./assets/icon.svg','./assets/visuals/calligraphy-01.webp','./assets/visuals/calligraphy-02.webp','./assets/visuals/archive-03.webp','./assets/visuals/calligraphy-04.webp','./assets/visuals/quote-05.webp','./assets/visuals/archive-06.webp','./assets/visuals/portrait-07.webp','./assets/visuals/portrait-08.webp','./assets/visuals/hero-09.webp'];

async function pruneAudioCacheLru(cache){
  const keys=await cache.keys();
  if(keys.length<=AUDIO_CACHE_MAX_ENTRIES)return;
  const excess=keys.length-AUDIO_CACHE_MAX_ENTRIES;
  await Promise.all(keys.slice(0,excess).map(k=>cache.delete(k)));
}
async function forceEvictOldestAudio(cache){
  const keys=await cache.keys();
  if(!keys.length)return;
  const evictCount=Math.min(keys.length,Math.max(4,Math.ceil(keys.length*0.25)));
  await Promise.all(keys.slice(0,evictCount).map(k=>cache.delete(k)));
}

self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('message',event=>{if(event.data&&event.data.type==='SKIP_WAITING')self.skipWaiting();});
// Preserve persistent AUDIO_CACHE across shell upgrades; delete only stale static shell caches.
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('english-cultivation-static-')&&k!==CACHE&&k!==AUDIO_CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  // Never double-cache large ONNX/WASM assets in the app shell cache.
  if(url.pathname.includes('/kokoro-preview/runtime/')||url.pathname.includes('/kokoro-preview/live.'))return;
  const isAudioAsset=/\.(?:mp3|m4a|wav|aac)$/i.test(url.pathname);
  // v22.9.0 Wave 3 Track 1: Persistent AUDIO_CACHE + iOS Safari HTTP 206 Byte-Range handler
  if(isAudioAsset&&event.request.headers.has('range')){
    event.respondWith((async()=>{
      const rangeHeader=event.request.headers.get('range')||'';
      const audioCache=await caches.open(AUDIO_CACHE);
      const cached=(await audioCache.match(event.request.url))||(await caches.match(event.request.url));
      if(!cached)return fetch(event.request).catch(()=>Response.error());
      const blob=await cached.blob();
      const total=blob.size;
      if(total<=0){
        return new Response(null,{status: 416,statusText:'Range Not Satisfiable',headers:{'Content-Range':`bytes */${total}`}});
      }
      const m=/^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
      if(!m||(!m[1]&&!m[2])){
        return new Response(null,{status: 416,statusText:'Range Not Satisfiable',headers:{'Content-Range':`bytes */${total}`}});
      }
      let start=0;
      let end=total-1;
      if(!m[1]&&m[2]){
        const suffix=Number(m[2]);
        if(!Number.isFinite(suffix)||suffix<=0){
          return new Response(null,{status: 416,statusText:'Range Not Satisfiable',headers:{'Content-Range':`bytes */${total}`}});
        }
        start=Math.max(0,total-suffix);
        end=total-1;
      }else{
        start=Math.max(0,Number(m[1]));
        end=m[2]?Math.min(total-1,Number(m[2])):total-1;
      }
      if(!Number.isFinite(start)||!Number.isFinite(end)||start>=total||start>end){
        return new Response(null,{status: 416,statusText:'Range Not Satisfiable',headers:{'Content-Range':`bytes */${total}`}});
      }
      const chunk=blob.slice(start,end+1);
      return new Response(chunk,{
        status: 206,
        statusText:'Partial Content',
        headers:{
          'Content-Type':cached.headers.get('Content-Type')||'audio/mpeg',
          'Content-Range':`bytes ${start}-${end}/${total}`,
          'Accept-Ranges':'bytes',
          'Content-Length':String(chunk.size)
        }
      });
    })());
    return;
  }
  // Cache-First into persistent AUDIO_CACHE (bounded LRU) for offline audio files so version bumps never wipe audio.
  if(isAudioAsset){
    event.respondWith((async()=>{
      const audioCache=await caches.open(AUDIO_CACHE);
      const cached=await audioCache.match(event.request);
      if(cached)return cached;
      let response;
      try{response=await fetch(event.request);}catch{return Response.error();}
      if(response&&response.ok&&response.status===200){
        try{
          await audioCache.put(event.request,response.clone());
          await pruneAudioCacheLru(audioCache);
        }catch(err){
          if(err&&err.name==='QuotaExceededError'){
            try{
              await forceEvictOldestAudio(audioCache);
              await audioCache.put(event.request,response.clone());
            }catch{}
          }
        }
      }
      return response;
    })());
    return;
  }
  // Network-First (bypassing GitHub Pages max-age=600 HTTP cache) for HTML navigation so fresh deploys appear immediately on iOS Safari.
  if(event.request.mode==='navigate'||url.pathname.endsWith('/index.html')){
    event.respondWith(
      fetch(event.request,{cache:'no-cache'}).then(response=>{
        if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(event.request,copy)).catch(()=>{});}
        return response;
      }).catch(()=>caches.match(event.request).then(cached=>cached||caches.match('./index.html')))
    );
    return;
  }
  // Network-First (bypassing GitHub Pages max-age=600 HTTP cache) for JS/MJS/CSS to prevent ES-module version skew on iOS Safari; SWR for images/assets.
  if(/\.(?:m?js|css)$/.test(url.pathname)){
    event.respondWith(
      fetch(event.request,{cache:'no-cache'}).then(response=>{
        if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(event.request,copy)).catch(()=>{});}
        return response;
      }).catch(()=>caches.match(event.request).then(cached=>cached||Response.error()))
    );
    return;
  }
  // Stale-While-Revalidate for non-code static assets (instant paint + background refresh).
  event.respondWith(
    caches.match(event.request).then(cached=>{
      const networkFetch=fetch(event.request).then(response=>{
        if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(event.request,copy)).catch(()=>{});}
        return response;
      }).catch(()=>cached||Response.error());
      return cached||networkFetch;
    })
  );
});

// upgraded from english-cultivation-static-v19.5.1
