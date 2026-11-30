(() => {
  const cfg=window.QUAKEMESH_CONFIG||{}; const base=(cfg.apiBaseUrl||"http://127.0.0.1:8000").replace(/\/$/,"");
  const $=id=>document.getElementById(id); let map=null,layers=[];
  function ts(v){if(!v)return "—";return new Date(Number(v)).toLocaleTimeString()}
  async function get(path){const r=await fetch(base+path,{cache:"no-store"});if(!r.ok)throw new Error(`${r.status} ${r.statusText}`);return r.json()}
  function initMap(){if(!window.L)return;map=L.map("map").setView([12.9716,77.5946],11);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap contributors"}).addTo(map)}
  function drawEvent(e){if(!map)return;layers.forEach(x=>map.removeLayer(x));layers=[];const bounds=[];
    for(const p of e?.frontier_polygons||[]){const pts=p.boundary.map(x=>[x[0],x[1]]);const l=L.polygon(pts,{weight:1,fillOpacity:.08,dashArray:"4 4"}).addTo(map);layers.push(l);pts.forEach(x=>bounds.push(x))}
    for(const p of e?.footprint_polygons||[]){const pts=p.boundary.map(x=>[x[0],x[1]]);const l=L.polygon(pts,{weight:2,fillOpacity:.28}).addTo(map);layers.push(l);pts.forEach(x=>bounds.push(x))}
    if(bounds.length)map.fitBounds(bounds,{padding:[24,24],maxZoom:14});
  }
  function renderEvents(items){$("eventCount").textContent=items.length;$("confirmedCount").textContent=items.filter(x=>x.status==="CONFIRMED").length;
    $("eventsBody").innerHTML=items.map(e=>`<tr><td class="event-id">${e.event_id}</td><td><span class="status ${e.status}">${e.status}</span></td><td>${(e.device_ids||[]).length}</td><td>${(e.detection_footprint||[]).length}</td><td>${e.version}</td><td>${ts(e.updated_at_ms)}</td></tr>`).join("");
    const e=items[0]; if(!e){$("latest").className="empty";$("latest").textContent="No event yet.";return}
    $("latest").className="";$("latest").innerHTML=`<div class="event-id">${e.event_id}</div><p><span class="status ${e.status}">${e.status}</span></p><div class="kv"><div><span>Devices</span><strong>${(e.device_ids||[]).length}</strong></div><div><span>Footprint cells</span><strong>${(e.detection_footprint||[]).length}</strong></div><div><span>Frontier cells</span><strong>${(e.warning_frontier||[]).length}</strong></div><div><span>Version</span><strong>${e.version}</strong></div></div><div class="cells"><b>Detection Footprint</b><br>${(e.detection_footprint||[]).join(" · ")}</div>`;drawEvent(e)
  }
  function renderAlerts(items){$("alertCount").textContent=items.length;$("alertsBody").innerHTML=items.slice(0,100).map(a=>`<tr><td>${a.device_id||"—"}</td><td class="event-id">${a.event_id||"—"}</td><td>${a.event_version||"—"}</td><td>${a.status||"—"}</td><td>${ts(a.created_at_ms)}</td></tr>`).join("")}
  async function refresh(){try{const [health,ev,al]=await Promise.all([get("/health"),get("/v1/events"),get("/v1/alerts")]);$("apiState").textContent="ONLINE";$("mode").textContent=cfg.modeLabel||health.mode||"ONLINE";$("mode").className="pill ok";renderEvents(ev.items||ev.events||[]);renderAlerts(al.items||al.alerts||[]);$("lastRefresh").textContent=`updated ${new Date().toLocaleTimeString()}`}catch(e){$("apiState").textContent="OFFLINE";$("mode").textContent="API OFFLINE";$("mode").className="pill bad";console.error(e)}}
  initMap();refresh();setInterval(refresh,2000);
})();