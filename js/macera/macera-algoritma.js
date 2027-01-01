// js/macera/macera-algoritma.js
// Macera NPC & Algoritma Sistemi
// Yerel evren normalizasyonu (macera-dunya ile döngüsel bağımlılığı önlemek için minimal)
function evrenDurumunuHazirla(evren) {
  const e = evren || {};
  e.dugumler = Array.isArray(e.dugumler) ? e.dugumler : [];
  e.npcler = Array.isArray(e.npcler) ? e.npcler : [];
  e.npcDurumlari = (e.npcDurumlari && typeof e.npcDurumlari === "object") ? e.npcDurumlari : {};
  e.dugumDurumlari = (e.dugumDurumlari && typeof e.dugumDurumlari === "object") ? e.dugumDurumlari : {};
  e.bayraklar = (e.bayraklar && typeof e.bayraklar === "object") ? e.bayraklar : {};
  return e;
}

// ---- 1. Düğüm grafiği yardımcıları ----

export function dugumleriGetir(evren) {
  const e = evrenDurumunuHazirla(evren || {});
  return Array.isArray(e.dugumler) ? e.dugumler : [];
}

export function dugumBul(evren, id) {
  const dugumler = dugumleriGetir(evren);
  return dugumler.find((d) => (typeof d === "string" ? d === id : d && d.id === id)) || null;
}

export function dugumIdAl(dugum) {
  if (!dugum) return null;
  return typeof dugum === "string" ? dugum : dugum.id;
}

export function komsulariGetir(evren, dugumId) {
  const dugumler = dugumleriGetir(evren);
  const dugum = dugumler.find((d) => dugumIdAl(d) === dugumId);
  if (!dugum || typeof dugum === "string") return [];
  if (Array.isArray(dugum.baglantilar) && dugum.baglantilar.length > 0) {
    return dugum.baglantilar.map((b) => (typeof b === "string" ? b : (b && b.id) || null)).filter(Boolean);
  }
  // Bağlantı listesi yoksa sıralı komşuluk (dairesel) varsayımı
  const idx = dugumler.findIndex((d) => dugumIdAl(d) === dugumId);
  if (idx < 0) return [];
  const sonuc = [];
  if (idx > 0) sonuc.push(dugumIdAl(dugumler[idx - 1]));
  if (idx < dugumler.length - 1) sonuc.push(dugumIdAl(dugumler[idx + 1]));
  if (dugumler.length >= 4 && idx === 0) sonuc.push(dugumIdAl(dugumler[dugumler.length - 1]));
  if (dugumler.length >= 4 && idx === dugumler.length - 1) sonuc.push(dugumIdAl(dugumler[0]));
  return sonuc.filter(Boolean);
}

// ---- 2. BFS / En Kısa Yol Algoritması ----

export function enKisaYol(evren, kaynakId, hedefId) {
  return kisaYolBul(evren, kaynakId, hedefId);
}

export function kisaYolBul(evren, kaynakId, hedefId) {
  if (!kaynakId || !hedefId) return null;
  if (kaynakId === hedefId) return [kaynakId];
  const dugumler = dugumleriGetir(evren);
  const ids = dugumler.map(dugumIdAl).filter(Boolean);
  if (!ids.includes(kaynakId) || !ids.includes(hedefId)) return null;

  const ziyaret = new Set([kaynakId]);
  const kuyruk = [[kaynakId]];
  while (kuyruk.length > 0) {
    const yol = kuyruk.shift();
    const son = yol[yol.length - 1];
    for (const komsu of komsulariGetir(evren, son)) {
      if (!komsu) continue;
      if (ziyaret.has(komsu)) continue;
      const yeniYol = [...yol, komsu];
      if (komsu === hedefId) return yeniYol;
      ziyaret.add(komsu);
      kuyruk.push(yeniYol);
    }
  }
  return null;
}

export function yolMesafesi(evren, kaynakId, hedefId) {
  const yol = kisaYolBul(evren, kaynakId, hedefId);
  return yol ? yol.length - 1 : Infinity;
}

export function tumKisaYollar(evren, kaynakId) {
  const sonuc = {};
  const dugumler = dugumleriGetir(evren);
  for (const d of dugumler) {
    const id = dugumIdAl(d);
    if (!id || id === kaynakId) continue;
    const yol = kisaYolBul(evren, kaynakId, id);
    if (yol) sonuc[id] = yol;
  }
  return sonuc;
}

// ---- 3. NPC Durum Makinesi ----

export const NPC_DURUMLARI = {
  IDLE: "idle",
  PATROL: "patrol",
  TALK: "talk",
  TRADE: "trade",
  HOSTILE: "hostile",
  FLEE: "flee",
  HIDDEN: "hidden"
};

export function npcDurumGecisiMevcutMu(mevcut, yeni) {
  const gecerli = {
    idle: ["patrol", "talk", "hostile", "hidden"],
    patrol: ["idle", "talk", "hostile", "flee"],
    talk: ["idle", "trade", "hostile", "flee"],
    trade: ["idle", "talk", "hostile"],
    hostile: ["idle", "flee", "patrol"],
    flee: ["idle", "patrol", "hidden"],
    hidden: ["idle", "patrol"]
  };
  return (gecerli[mecut] || []).includes(yeni);
}

export function npcDurumGuncelle(npcDurum, yeniDurum) {
  if (!npcDurum || typeof npcDurum !== "object") return npcDurum;
  const mevcut = npcDurum.durum || NPC_DURUMLARI.IDLE;
  if (!npcDurumGecisiMevcutMu(mevcut, yeniDurum)) {
    return { ...npcDurum, durum: mevcut };
  }
  return { ...npcDurum, durum: yeniDurum, sonGecis: new Date().toISOString() };
}

// ---- 4. NPC Karar Algoritması ----

export function npcTepkiSkoru(npc, durum, oyuncu, kaosKademesi = "dengeli") {
  const guven = (durum && typeof durum.guven === "number") ? durum.guven : 0;
  const can = (oyuncu && oyuncu.statlar && typeof oyuncu.statlar.can === "number") ? oyuncu.statlar.can : 0;
  const maxCan = (oyuncu && typeof oyuncu.maxCan === "number" && oyuncu.maxCan > 0) ? oyuncu.maxCan : 10;
  const saglikOrani = maxCan > 0 ? can / maxCan : 1;
  let skor = guven;
  if (kaosKademesi === "iyi") skor += 5;
  else if (kaosKademesi === "kasoscu") skor -= 8;
  if (saglikOrani < 0.3) skor -= 3;
  return skor;
}

export function npcKararVer(oda, npc, oyuncu, secenekler = {}) {
  if (!npc || typeof npc !== "object") {
    return { aksiyon: "idle", sebep: "NPC tanımsız.", skor: 0 };
  }
  const evren = evrenDurumunuHazirla(oda && oda.evren ? oda.evren : (oda && typeof oda === "object" && oda.dugumler ? oda : null));
  const durum = (evren.npcDurumlari || {})[npc.id] || {};
  const kaos = (oyuncu && typeof oyuncu.kaos === "number") ? oyuncu.kaos : 0;
  let kaosKademe = "dengeli";
  if (kaos <= -20) kaosKademe = "iyi";
  else if (kaos >= 20) kaosKademe = "kasoscu";

  const skor = npcTepkiSkoru(npc, durum, oyuncu, kaosKademe);
  const durumId = durum.durum || NPC_DURUMLARI.IDLE;
  const oyuncuDugumId = oyuncu && oyuncu.dugumId ? oyuncu.dugumId : null;

  // Karar ağacı
  if (durum.aktif === false) {
    return { aksiyon: "hidden", sebep: "NPC etkileşime kapalı.", skor };
  }
  if (durum.dugumId !== oyuncuDugumId) {
    return { aksiyon: "patrol", sebep: "Oyuncu aynı düğümde değil; devriye.", skor };
  }
  if (kaosKademe === "kasoscu" && skor < -5) {
    return { aksiyon: "hostile", sebep: "Kaosçu gezgin ve düşük güven; düşmanca.", skor };
  }
  if (skor >= 8) {
    return { aksiyon: "trade", sebep: "Yüksek güven; takas açılır.", skor };
  }
  if (skor >= 2) {
    return { aksiyon: "talk", sebep: "Orta güven; diyalog açılır.", skor };
  }
  if (skor < -8) {
    return { aksiyon: "flee", sebep: "Çok düşük güven; kaçış.", skor };
  }
  return { aksiyon: "idle", sebep: "Beklemede.", skor };
}

export function npcKararAlgoritmasi(oda, npc, oyuncu, secenekler) {
  return npcKararVer(oda, npc, oyuncu, secenekler);
}

export function npcAiKarar(oda, npc, oyuncu, secenekler) {
  return npcKararVer(oda, npc, oyuncu, secenekler);
}

// ---- 5. Devriye / Patrol Algoritması ----

export function npcPatrolRotaHesapla(evren, baslangicId, durakSayisi = 4) {
  if (!baslangicId) return [];
  const tum = tumKisaYollar(evren, baslangicId);
  const hedefler = Object.keys(tum)
    .map((id) => ({ id, mesafe: tum[id].length - 1 }))
    .sort((a, b) => a.mesafe - b.mesafe || String(a.id).localeCompare(String(b.id)))
    .slice(0, Math.max(0, Number(durakSayisi) || 0))
    .map((x) => x.id);
  const rota = [baslangicId, ...hedefler];
  // Tekrar eden durakları kaldır
  return rota.filter((id, i) => rota.indexOf(id) === i);
}

export function devriyeRotaHesapla(evren, baslangicId, durakSayisi) {
  return npcPatrolRotaHesapla(evren, baslangicId, durakSayisi);
}

export function npcHareketEt(evren, npcDurum, hedefId) {
  if (!npcDurum || typeof npcDurum !== "object") return npcDurum;
  if (!npcDurum.dugumId && !hedefId) return { ...npcDurum };
  const mevcut = npcDurum.dugumId;
  const yol = kisaYolBul(evren, mevcut, hedefId);
  if (!yol || yol.length < 2) return { ...npcDurum, dugumId: hedefId || mevcut };
  return { ...npcDurum, dugumId: yol[1] };
}

// ---- 6. NPC Etkileşim Önceliği / Sıralama ----

export function npcOncelikSirala(oda, oyuncu) {
  if (!oda || typeof oda !== "object") return [];
  const evren = evrenDurumunuHazirla(oda.evren || oda);
  const dugumId = oyuncu && oyuncu.dugumId;
  const npcler = (evren.npcler || [])
    .map((npc) => {
      const durum = (evren.npcDurumlari || {})[npc.id] || {};
      if (durum.aktif === false) return null;
      if (durum.dugumId !== dugumId) return null;
      const karar = npcKararVer(oda, npc, oyuncu);
      return { npc, durum, karar, skor: karar.skor };
    })
    .filter(Boolean)
    .sort((a, b) => b.skor - a.skor);
  return npcler;
}

// ---- 7. NPC Tepki / Mesaj Algoritması ----

export function npcTepkiHesapla(npc, durum, oyuncu) {
  const evren = (npc && npc._evren && typeof npc._evren === "object") ? npc._evren : {};
  const karar = npcKararVer({ evren }, npc, oyuncu);
  const guven = (durum && typeof durum.guven === "number") ? durum.guven : 0;
  let mesaj = "";
  if (karar.aksiyon === "hostile") mesaj = `${npc.ad || "NPC"} sana düşmanca bakıyor.`;
  else if (karar.aksiyon === "flee") mesaj = `${npc.ad || "NPC"} senden kaçıyor.`;
  else if (karar.aksiyon === "trade") mesaj = `${npc.ad || "NPC"} takas yapmak istiyor.`;
  else if (karar.aksiyon === "talk") mesaj = `${npc.ad || "NPC"} konuşmaya açık.`;
  else mesaj = `${npc.ad || "NPC"} seni izliyor.`;
  return { aksiyon: karar.aksiyon, mesaj, guven, skor: karar.skor };
}

// ---- Alias exports (geriye dönük uyumluluk) ----

export const shortestPath = kisaYolBul;
export const bfs = kisaYolBul;
export const npcDecision = npcKararVer;
export const npcAI = npcKararVer;
export const npcState = npcDurumGuncelle;
export const npcPatrol = npcPatrolRotaHesapla;
export const npcMove = npcHareketEt;
export const npcReaction = npcTepkiHesapla;
export const npcPriority = npcOncelikSirala;

export default {
  // yol
  enKisaYol, kisaYolBul, yolMesafesi, tumKisaYollar,
  // durum
  NPC_DURUMLARI, npcDurumGecisiMevcutMu, npcDurumGuncelle,
  // karar
  npcTepkiSkoru, npcKararVer, npcKararAlgoritmasi, npcAiKarar,
  // patrol
  npcPatrolRotaHesapla, devriyeRotaHesapla, npcHareketEt,
  // sıralama/tepki
  npcOncelikSirala, npcTepkiHesapla,
  // alias
  shortestPath, bfs, npcDecision, npcAI, npcState, npcPatrol, npcMove, npcReaction, npcPriority
};
