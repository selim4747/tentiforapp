// js/macera/macera-motor.js
// Macera oyun motoru: zarsız olay motoru, düğüm mutasyonu/tutsaklık,
// fısıltı/eşya paylaşımı, taş rezonansı, salt-okunur anı ve uyum puanı.
// Veri erişimi yalnızca MaceraDeposu arayüzü üzerinden yapılır (adaptör).

import { YerelDepo, MaceraHata } from "./macera-depo.js";
import {
  evrenDurumunuHazirla,
  evrenMetniGetir,
  dugumGorunurMu,
  kurallariDegerlendir,
  gorevDurumlariniGuncelle,
  bayrakAyarla,
  dugumAc,
  kosulSaglandiMi,
  etkinStatlarHesapla,
  eksikStatHesapla,
  olayKullanimKontrol,
  olayKullanimKaydet,
  etkileriUygula,
  npcDiyalogUygula as _npcDiyalogUygula,
  npcTakasUygula as _npcTakasUygula,
  dusmanKarsilasmaUygula as _dusmanKarsilasmaUygula,
  oyuncuEtkilesimUygula as _oyuncuEtkilesimUygula
} from "./macera-dunya.js";

import { olaySemaUygunMu } from "./macera-olay-motoru.js";
const CEKIRDEK_STATLAR = ["can", "guc", "bilgi", "beyazTasEnerjisi"];
const yeniNesilOlayMi = (olay) => olaySemaUygunMu(olay);

export class MaceraMotoru {
  constructor(depo) {
    this.depo = depo || new YerelDepo();
  }

  // ---- Şablon (harita) yönetimi ----

  async sablonOlustur(secenekler = {}) {
    const dugumler = Array.isArray(secenekler.dugumler) ? secenekler.dugumler : [];
    const baslangicDugumuId = secenekler.baslangicDugumuId || (dugumler[0] ? dugumler[0].id : null);
    const paraBirimi = String(secenekler.paraBirimi || "egca").trim() || "egca";
    const baslangicStatlari = { ...(secenekler.baslangicStatlari || { can: 5, guc: 1, bilgi: 1, beyazTasEnerjisi: 0 }) };
    if (typeof baslangicStatlari[paraBirimi] !== "number") baslangicStatlari[paraBirimi] = 0;

    const sablon = {
      id: secenekler.id || null,
      ad: secenekler.ad || "Adsız Macera",
      aciklama: secenekler.aciklama || "",
      paraBirimi,
      dugumler: dugumler.map((d) => ({
        id: d.id,
        ad: d.ad || d.id,
        aciklama: d.aciklama || "",
        baslangicDurumu: d.baslangicDurumu || "sakin",
        ...(d.tur ? { tur: d.tur } : {}),
        ...(d.haritaId ? { haritaId: d.haritaId } : {}),
        ...(typeof d.x === "number" ? { x: d.x } : {}),
        ...(typeof d.y === "number" ? { y: d.y } : {}),
        ...(d.gizli ? { gizli: true } : {}),
        ...(d.acilisBayragi ? { acilisBayragi: d.acilisBayragi } : {}),
        ...(d.altGecit ? { altGecit: d.altGecit } : {}),
        ...(Array.isArray(d.baglantilar) ? { baglantilar: [...d.baglantilar] } : {})
      })),
      dugumIndex: Object.fromEntries(dugumler.map((d) => [d.id, d])),
      baslangicDugumuId,
      baslangicStatlari,
      acikOpsiyonelStatlar: Array.isArray(secenekler.acikOpsiyonelStatlar) ? secenekler.acikOpsiyonelStatlar : [],
      maksimumCan: typeof secenekler.maksimumCan === "number" ? secenekler.maksimumCan : 10,
      komsuKisitli: !!secenekler.komsuKisitli,
      ...(secenekler.haritalar && typeof secenekler.haritalar === "object" ? { haritalar: secenekler.haritalar } : {}),
      ...(secenekler.aktifHaritaId ? { aktifHaritaId: secenekler.aktifHaritaId } : {}),
      ...(secenekler.metinler && typeof secenekler.metinler === "object" ? { metinler: { ...secenekler.metinler } } : {}),
      ...(Array.isArray(secenekler.ozelStatlar) ? { ozelStatlar: secenekler.ozelStatlar } : {}),
      ...(Array.isArray(secenekler.esyalar) ? { esyalar: secenekler.esyalar } : {}),
      ...(Array.isArray(secenekler.ozelGezginler) ? { ozelGezginler: secenekler.ozelGezginler } : {}),
      oyuncuEtkilesimleri: Array.isArray(secenekler.oyuncuEtkilesimleri) ? secenekler.oyuncuEtkilesimleri : [],
      gorevler: Array.isArray(secenekler.gorevler) ? secenekler.gorevler : [],
      npcler: Array.isArray(secenekler.npcler) ? secenekler.npcler : [],
      dusmanlar: Array.isArray(secenekler.dusmanlar) ? secenekler.dusmanlar : [],
      kurallar: Array.isArray(secenekler.kurallar) ? secenekler.kurallar : [],
      olaylar: Array.isArray(secenekler.olaylar) ? secenekler.olaylar : [],
      olay_ayarlari: (secenekler.olay_ayarlari && typeof secenekler.olay_ayarlari === "object")
        ? { ...secenekler.olay_ayarlari }
        : { adim_basi_rastgele_sans: 0.20, arka_arkaya_olay_engeli: 2 },
      secilebilir: secenekler.secilebilir !== undefined ? !!secenekler.secilebilir : (secenekler.kaynak === "kullanici" ? true : false),
      gelistirilebilir: secenekler.gelistirilebilir !== undefined ? !!secenekler.gelistirilebilir : (secenekler.kaynak === "kullanici" ? true : false),
      kaynak: secenekler.kaynak || (secenekler.secilebilir ? "kullanici" : "hazir"),
      haritaKaynagi: secenekler.haritaKaynagi || null,
      gelistirmeGecmisi: Array.isArray(secenekler.gelistirmeGecmisi) ? secenekler.gelistirmeGecmisi : [],
      yayinTarihi: secenekler.yayinTarihi || null,
      olusturmaZamani: new Date().toISOString()
    };
    const id = await this.depo.sablonOlustur(sablon);
    sablon.id = id;
    return sablon;
  }

  async sablonGetir(id) { return this.depo.sablonGetir(id); }
  async sablonListesi() { return this.depo.sablonListesi(); }
  async sablonSil(id) { return this.depo.sablonSil(id); }

  // ---- Oda (oturum) yönetimi ----

  async odaKur(sablonId, secenekler = {}) {
    let sablon = await this.depo.sablonGetir(sablonId);
    if (!sablon) throw new MaceraHata(`Şablon bulunamadı: ${sablonId}`);
    // Başka bir evrenin haritasını kullan
    if (secenekler.haritaKaynagi) {
      let kaynak = null;
      try { kaynak = await this.depo.sablonGetir(secenekler.haritaKaynagi); } catch (e) { kaynak = null; }
      if (!kaynak && typeof secenekler.haritaKaynagi === "object") kaynak = secenekler.haritaKaynagi;
      if (kaynak) {
        const { haritaKullan } = await import("./macera-evren-katalogu.js");
        sablon = haritaKullan(sablon, kaynak, secenekler.haritaId || null);
      }
    }
    // Tek oyunluk değişiklikler (oda kopyasına uygulanır, şablon bozulmaz)
    if (secenekler.degisiklikler && typeof secenekler.degisiklikler === "object") {
      const { tekOyunlukDegisiklikUygula } = await import("./macera-evren-katalogu.js");
      sablon = tekOyunlukDegisiklikUygula(sablon, secenekler.degisiklikler);
    }
    // Şablon izolasyonu: oda kendi evren kopyasına sahip.
    const oda = await this.depo.odaOlustur(sablon, {
      kod: secenekler.kod,
      oyuncular: secenekler.oyuncular
    });
    // Düğüm durumlarını başlangıç değerleriyle doldur.
    for (const dugum of sablon.dugumler || []) {
      await this.depo.dugumDurumuAyarla(oda.kod, dugum.id, dugum.baslangicDurumu || "sakin", null);
    }
    // Gerçek zamanlı dünya durumunu (görevler, NPC'ler, düşmanlar, bayraklar, para birimi) hazırla.
    const guncelOda = await this.depo.odaGetir(oda.kod);
    if (guncelOda) {
      evrenDurumunuHazirla(guncelOda.evren, sablon);
      const pb = guncelOda.evren.paraBirimi || "egca";
      for (const o of Object.values(guncelOda.oyuncular || {})) {
        o.statlar = o.statlar || {};
        if (typeof o.statlar[pb] !== "number") {
          o.statlar[pb] = (sablon.baslangicStatlari && typeof sablon.baslangicStatlari[pb] === "number")
            ? sablon.baslangicStatlari[pb] : 0;
        }
      }
      await this.depo.odaKaydet(oda.kod, guncelOda);
      return guncelOda;
    }
    return oda;
  }

  async odaGetir(kod) { return this.depo.odaGetir(kod); }
  async odaListesi(modFiltre) { return this.depo.odaListesi(modFiltre); }

  // ---- Oyuncu yönetimi ----

  async oyuncuEkle(odaKod, oyuncu = {}) {
    return this.depo.oyuncuEkle(odaKod, oyuncu);
  }

  async oyuncuGetir(odaKod, oyuncuId) {
    return this.depo.oyuncuGetir(odaKod, oyuncuId);
  }

  komsuDugumlerMi(evren, kaynakId, hedefId) {
    if (!kaynakId || !hedefId || kaynakId === hedefId) return true;
    const dugumler = Array.isArray(evren && evren.dugumler) ? evren.dugumler : [];
    const acikBaglantiVar = dugumler.some((d) => d && Array.isArray(d.baglantilar) && d.baglantilar.length > 0);
    if (acikBaglantiVar) {
      const kaynak = dugumler.find((d) => d && d.id === kaynakId);
      const hedef = dugumler.find((d) => d && d.id === hedefId);
      const aToB = !!(kaynak && Array.isArray(kaynak.baglantilar) && kaynak.baglantilar.includes(hedefId));
      const bToA = !!(hedef && Array.isArray(hedef.baglantilar) && hedef.baglantilar.includes(kaynakId));
      return aToB || bToA;
    }
    const idxA = dugumler.findIndex((d) => (typeof d === "string" ? d : d.id) === kaynakId);
    const idxB = dugumler.findIndex((d) => (typeof d === "string" ? d : d.id) === hedefId);
    if (idxA < 0 || idxB < 0) return false;
    if (Math.abs(idxA - idxB) === 1) return true;
    if (dugumler.length >= 4 && ((idxA === 0 && idxB === dugumler.length - 1) || (idxB === 0 && idxA === dugumler.length - 1))) {
      return true;
    }
    return false;
  }

  async oyuncuKonumGuncelle(odaKod, oyuncuId, dugumId) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const hedefDugum = (oda.evren.dugumler || []).find
      ? (oda.evren.dugumler || []).find((d) => d.id === dugumId)
      : (oda.evren.dugumIndex && oda.evren.dugumIndex[dugumId]);
    if (!hedefDugum) throw new MaceraHata(`Düğüm bulunamadı: ${dugumId}`);
    if (!dugumGorunurMu(oda.evren, hedefDugum)) {
      throw new MaceraHata("Bu yer henüz keşfedilmedi (sis perdesi kapalı).");
    }
    const oyuncu = await this.depo.oyuncuGetir(odaKod, oyuncuId);
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    if (oyuncu.haritaKilidi) {
      throw new MaceraHata("Oyuncu tutsak; hareket reddedildi.");
    }
    const eskiDugumId = oyuncu.dugumId;
    if (oda.evren && oda.evren.komsuKisitli && eskiDugumId && eskiDugumId !== dugumId) {
      if (!this.komsuDugumlerMi(oda.evren, eskiDugumId, dugumId)) {
        throw new MaceraHata("Bu düğüme doğrudan bağlantı yok; yalnızca komşu düğümlere ilerlenebilir.");
      }
    }
    const sonuc = await this.depo.oyuncuKonumGuncelle(odaKod, oyuncuId, dugumId);

    if (eskiDugumId !== dugumId) {
      const guncel = await this.depo.oyuncuGetir(odaKod, oyuncuId);
      const maxCan = typeof guncel.maxCan === "number" ? guncel.maxCan : 0;
      const can = (guncel.statlar && typeof guncel.statlar.can === "number") ? guncel.statlar.can : 0;
      if (maxCan > 0 && can >= maxCan * 0.75) {
        await this.depo.oyuncuStatArttir(odaKod, oyuncuId, "beyazTasEnerjisi", 1);
        if (guncel.fisiltiKanaliId) {
          try { await this.depo.fisiltiKanaliKapat(odaKod, guncel.fisiltiKanaliId); } catch (e) { /* yok say */ }
          await this.depo.oyuncuGuncelle(odaKod, oyuncuId, { fisiltiKanaliId: null });
        }
      }
      // Dünya kurallarını ve görev aşamalarını değerlendir
      const tazeOda = await this.depo.odaGetir(odaKod);
      if (tazeOda && tazeOda.mod === "aktif") {
        const aktifO = tazeOda.oyuncular && tazeOda.oyuncular[oyuncuId];
        const kSonuc = kurallariDegerlendir(tazeOda, { dugumId, oyuncu: aktifO });
        const gSonuc = gorevDurumlariniGuncelle(tazeOda, aktifO);
        if (kSonuc.degisti || gSonuc.degisti) {
          await this.depo.odaKaydet(odaKod, tazeOda);
        }
      }
    }

    return sonuc;
  }

  async oyuncuStatAyarla(odaKod, oyuncuId, statAdi, deger) {
    return this.depo.oyuncuStatAyarla(odaKod, oyuncuId, statAdi, deger);
  }

  async oyuncuStatArttir(odaKod, oyuncuId, statAdi, miktar = 1) {
    return this.depo.oyuncuStatArttir(odaKod, oyuncuId, statAdi, miktar);
  }

  // ---- Taş rezonansı ----
  // Bir oyuncunun beyaz taş enerjisi + taşıdığı beyaz taş eşyalarının toplamı.
  async tasRezonansiHesapla(odaKod, oyuncuId) {
    const oyuncu = await this.depo.oyuncuGetir(odaKod, oyuncuId);
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    const enerji = (oyuncu.statlar && typeof oyuncu.statlar.beyazTasEnerjisi === "number")
      ? oyuncu.statlar.beyazTasEnerjisi : 0;
    const esyalar = Array.isArray(oyuncu.beyazTasEsyalari) ? oyuncu.beyazTasEsyalari : [];
    let esyaToplam = 0;
    for (const esya of esyalar) {
      if (esya && typeof esya === "object" && typeof esya.rezonans === "number") {
        esyaToplam += esya.rezonans;
      } else if (typeof esya === "number") {
        esyaToplam += esya;
      }
    }
    return { oyuncuId, enerji, esyaToplam, toplam: enerji + esyaToplam };
  }

  // ---- Düğüm mutasyonu / tutsaklık ----

  async dugumMutasyon(odaKod, dugumId, yeniDurum, iz = null) {
    if (!["sakin", "kaos", "dusman"].includes(yeniDurum)) {
      throw new MaceraHata(`Geçersiz düğüm durumu: ${yeniDurum}`);
    }
    return this.depo.dugumDurumuAyarla(odaKod, dugumId, yeniDurum, iz);
  }

  async dugumIziEkle(odaKod, dugumId, iz) {
    return this.depo.dugumIziEkle(odaKod, dugumId, iz);
  }

  async oyuncuTutsakEt(odaKod, oyuncuId) {
    return this.depo.oyuncuKilitAyarla(odaKod, oyuncuId, true);
  }

  async oyuncuTutsakKaldir(odaKod, oyuncuId) {
    await this.depo.oyuncuKilitAyarla(odaKod, oyuncuId, false);
    await this.depo.oyuncuEtiketKaldir(odaKod, oyuncuId, "esir_kole");
    return this.depo.oyuncuGetir(odaKod, oyuncuId);
  }

  // ---- Fısıltı / eşya paylaşımı ----

  async fisiltiKanaliAc(odaKod, oyuncuAId, oyuncuBId) {
    const id = await this.depo.fisiltiKanaliAc(odaKod, oyuncuAId, oyuncuBId);
    // Her iki oyuncuya kanal kimliğini yaz.
    await this.depo.oyuncuGuncelle(odaKod, oyuncuAId, { fisiltiKanaliId: id });
    await this.depo.oyuncuGuncelle(odaKod, oyuncuBId, { fisiltiKanaliId: id });
    return id;
  }

  async fisiltiMesajiEkle(odaKod, kanalId, gonderenId, metin) {
    return this.depo.fisiltiMesajiEkle(odaKod, kanalId, gonderenId, metin);
  }

  async fisiltiKanaliGetir(odaKod, kanalId) {
    return this.depo.fisiltiKanaliGetir(odaKod, kanalId);
  }

  async fisiltiKanaliKapat(odaKod, kanalId) {
    return this.depo.fisiltiKanaliKapat(odaKod, kanalId);
  }

  async ayniDugumdekiOyuncular(odaKod, dugumId, haricOyuncuId = null) {
    return this.depo.ayniDugumdekiOyuncular(odaKod, dugumId, haricOyuncuId);
  }

  async esyaEkle(odaKod, oyuncuId, esya) {
    return this.depo.esyaEkle(odaKod, oyuncuId, esya);
  }

  async esyaCikar(odaKod, oyuncuId, esyaKimligi) {
    return this.depo.esyaCikar(odaKod, oyuncuId, esyaKimligi);
  }

  async esyaTransfer(odaKod, kaynakOyuncuId, hedefOyuncuId, esyaKimligi) {
    // Paylaşım yalnızca aynı düğümdeki oyuncular arasında.
    const kaynak = await this.depo.oyuncuGetir(odaKod, kaynakOyuncuId);
    const hedef = await this.depo.oyuncuGetir(odaKod, hedefOyuncuId);
    if (!kaynak || !hedef) throw new MaceraHata("Oyuncu bulunamadı.");
    if (kaynak.dugumId !== hedef.dugumId) {
      throw new MaceraHata("Eşya paylaşımı için oyuncular aynı düğümde olmalı.");
    }
    return this.depo.esyaTransfer(odaKod, kaynakOyuncuId, hedefOyuncuId, esyaKimligi);
  }

  async esyaListesi(odaKod, oyuncuId) {
    return this.depo.esyaListesi(odaKod, oyuncuId);
  }

  // ---- Zarsız olay motoru ----
  // Olay koşulları (tümü sağlanmalı):
  //   - dugumId: oyuncunun bulunduğu düğüm
  //   - statEsik: { statAdi: minDeger }
  //   - etiketGerekli: [etiket, ...]
  //   - etiketYasak: [etiket, ...]
  //   - rezonansMin: minimum taş rezonansı
  // Etkiler:
  //   - statDegisim: { statAdi: delta }
  //   - etiketEkle / etiketKaldir
  //   - dugumMutasyon: { dugumId, durum, iz }
  //   - esyaEkle: esya nesnesi
  //   - tutsakEt: true
  //   - mesaj: metin

  _hedefOlayCoz(olay, secenekId) {
    if (!olay) return null;
    if (secenekId && Array.isArray(olay.secenekler)) {
      const sec = olay.secenekler.find((s) => s && s.id === secenekId);
      if (!sec) return null;
      return {
        ...sec,
        dugumId: sec.dugumId || olay.dugumId,
        ayniDugumdeMinOyuncu: sec.ayniDugumdeMinOyuncu ?? olay.ayniDugumdeMinOyuncu,
        dugumDurumuGerekli: sec.dugumDurumuGerekli || olay.dugumDurumuGerekli,
        grupEtkisi: sec.grupEtkisi !== undefined ? sec.grupEtkisi : olay.grupEtkisi
      };
    }
    return olay;
  }

  async olayTetiklenebilirMi(odaKod, oyuncuId, olay, secenekler = {}) {
    // Yeni nesil (tip: "rastgele" | "dinamik") olaylar OlayMotoru ile ayrı yönetilir.
    if (yeniNesilOlayMi(olay)) return false;
    const lehineCevir = !!(secenekler && secenekler.lehineCevir);
    const simdiMs = typeof secenekler.simdiMs === "number" ? secenekler.simdiMs : Date.now();
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) return false;
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) return false;

    const kullanim = olayKullanimKontrol(oda, oyuncuId, olay, simdiMs);
    if (!kullanim.uygun) return false;

    // Çok seçenekli olayda secenekId belirtilmemişse en az 1 seçeneğin veya riskli seçeneğin uygun olması yeterlidir
    if (!secenekler.secenekId && Array.isArray(olay.secenekler) && olay.secenekler.length > 0) {
      if (olay.dugumId && oyuncu.dugumId !== olay.dugumId) return false;
      for (const s of olay.secenekler) {
        // Seçenek kimliği yoksa özyineleme aynı seçeneksiz çağrıya döner; bu yüzden atla.
        if (!s || !s.id) continue;
        if (await this.olayTetiklenebilirMi(odaKod, oyuncuId, olay, { ...secenekler, secenekId: s.id })) {
          return true;
        }
      }
      return false;
    }

    const hedef = this._hedefOlayCoz(olay, secenekler.secenekId);
    if (!hedef) return false;
    if (!kosulSaglandiMi(hedef, oda, oyuncu, { lehineCevir })) return false;

    if (typeof hedef.rezonansMin === "number") {
      const r = await this.tasRezonansiHesapla(odaKod, oyuncuId);
      if (r.toplam < hedef.rezonansMin) return false;
    }
    return true;
  }

  async olayUygula(odaKod, oyuncuId, olay, secenekler = {}) {
    if (yeniNesilOlayMi(olay)) {
      return { uygulandi: false, sebep: "Bu olay OlayMotoru ile uygulanır." };
    }
    const lehineCevir = !!(secenekler && secenekler.lehineCevir);
    const simdiMs = typeof secenekler.simdiMs === "number" ? secenekler.simdiMs : Date.now();
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    if (oda.mod !== "aktif") throw new MaceraHata("Oda anı modunda; olay uygulanamaz.");
    const aktifO = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!aktifO) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);

    evrenDurumunuHazirla(oda.evren);
    const kullanim = olayKullanimKontrol(oda, oyuncuId, olay, simdiMs);
    if (!kullanim.uygun) {
      return { uygulandi: false, sebep: kullanim.sebep };
    }

    const secenekId = secenekler.secenekId || (Array.isArray(olay.secenekler) && olay.secenekler[0] ? olay.secenekler[0].id : null);
    const hedef = this._hedefOlayCoz(olay, secenekId);
    if (!hedef) return { uygulandi: false, sebep: "Geçerli olay seçeneği bulunamadı." };

    // Konum, grup sayısı ve düğüm durumu sert koşullardır (riskli deneme bunları aşamaz)
    if (hedef.dugumId && aktifO.dugumId !== hedef.dugumId) {
      return { uygulandi: false, sebep: "Bu olay yalnızca ilgili düğümde uygulanabilir." };
    }
    if (typeof hedef.ayniDugumdeMinOyuncu === "number" && hedef.ayniDugumdeMinOyuncu > 1) {
      const ayniSayi = Object.values(oda.oyuncular || {}).filter((o) => o && o.dugumId === aktifO.dugumId).length;
      if (ayniSayi < hedef.ayniDugumdeMinOyuncu) {
        return { uygulandi: false, sebep: `Bu olay için aynı noktada en az ${hedef.ayniDugumdeMinOyuncu} gezgin olmalı.` };
      }
    }

    let kosulTamam = kosulSaglandiMi(hedef, oda, aktifO, { lehineCevir });
    if (kosulTamam && typeof hedef.rezonansMin === "number") {
      const r = await this.tasRezonansiHesapla(odaKod, oyuncuId);
      if (r.toplam < hedef.rezonansMin) kosulTamam = false;
    }

    if (!kosulTamam) {
      if (hedef.riskli && hedef.basarisizSonuc) {
        const etkiler = etkileriUygula(oda, aktifO, hedef.basarisizSonuc, simdiMs);
        olayKullanimKaydet(oda, oyuncuId, olay, simdiMs);
        const kSonuc = kurallariDegerlendir(oda, { oyuncu: aktifO }, simdiMs);
        const gSonuc = gorevDurumlariniGuncelle(oda, aktifO, simdiMs);
        await this.depo.odaKaydet(odaKod, oda);
        return {
          uygulandi: true,
          basarili: false,
          riskBasarisiz: true,
          mesaj: hedef.basarisizSonuc.mesaj || "Riskli deneme başarısız oldu!",
          etkiler,
          ...(etkiler.kazanimMesajlari && etkiler.kazanimMesajlari.length ? { kazanimMesajlari: etkiler.kazanimMesajlari } : {}),
          dunyaMesajlari: [...kSonuc.mesajlar, ...gSonuc.mesajlar]
        };
      }
      return { uygulandi: false, sebep: "Koşullar sağlanmadı." };
    }

    // Başarılı: lehineCevir enerjisi ve varsa para bedelini düş
    if (lehineCevir && hedef.statEsik && typeof hedef.statEsik === "object") {
      const eksikToplam = eksikStatHesapla(hedef.statEsik, etkinStatlarHesapla(aktifO));
      if (eksikToplam > 0) {
        aktifO.statlar.beyazTasEnerjisi = Math.max(0, (aktifO.statlar.beyazTasEnerjisi || 0) - eksikToplam);
      }
    }
    if (typeof hedef.bedelPara === "number" && hedef.bedelPara > 0) {
      const pb = oda.evren.paraBirimi || "egca";
      aktifO.statlar[pb] = Math.max(0, (aktifO.statlar[pb] || 0) - hedef.bedelPara);
    }

    const etkiler = etkileriUygula(oda, aktifO, hedef, simdiMs);
    olayKullanimKaydet(oda, oyuncuId, olay, simdiMs);
    const kSonuc = kurallariDegerlendir(oda, { oyuncu: aktifO }, simdiMs);
    const gSonuc = gorevDurumlariniGuncelle(oda, aktifO, simdiMs);
    await this.depo.odaKaydet(odaKod, oda);

    const sonuc = {
      uygulandi: true,
      basarili: true,
      mesaj: hedef.mesaj || olay.mesaj || null,
      etkiler
    };
    if (etkiler.kazanimMesajlari && etkiler.kazanimMesajlari.length > 0) {
      sonuc.kazanimMesajlari = etkiler.kazanimMesajlari;
    }
    const ekMesajlar = [...kSonuc.mesajlar, ...gSonuc.mesajlar];
    if (ekMesajlar.length > 0) sonuc.dunyaMesajlari = ekMesajlar;
    return sonuc;
  }

  async uygunOlaylariBul(odaKod, oyuncuId, secenekler = {}) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) return [];
    const sablon = await this.depo.sablonGetir(oda.sablonId);
    const olaylar = Array.isArray(sablon && sablon.olaylar) ? sablon.olaylar : (Array.isArray(oda.evren && oda.evren.olaylar) ? oda.evren.olaylar : []);
    const sonuc = [];
    for (const olay of olaylar) {
      if (yeniNesilOlayMi(olay)) continue;
      if (await this.olayTetiklenebilirMi(odaKod, oyuncuId, olay, secenekler)) sonuc.push(olay);
    }
    return sonuc;
  }

  // ---- Gerçek zamanlı dünya, görev, NPC ve düşman etkileşimleri ----

  async dunyaDurumuGuncelle(odaKod, oyuncuId = null, simdiMs = Date.now()) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda || oda.mod !== "aktif") return { degisti: false, mesajlar: [] };
    evrenDurumunuHazirla(oda.evren);
    const aktifO = oyuncuId && oda.oyuncular ? oda.oyuncular[oyuncuId] : null;
    const kSonuc = kurallariDegerlendir(oda, { oyuncu: aktifO }, simdiMs);
    const gSonuc = gorevDurumlariniGuncelle(oda, aktifO, simdiMs);
    const degisti = kSonuc.degisti || gSonuc.degisti;
    if (degisti) await this.depo.odaKaydet(odaKod, oda);
    return { degisti, mesajlar: [...kSonuc.mesajlar, ...gSonuc.mesajlar], oda };
  }

  async npcDiyalogUygula(odaKod, oyuncuId, npcId, secenekId, simdiMs = Date.now()) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    if (oda.mod !== "aktif") throw new MaceraHata("Oda anı modunda; etkileşim reddedildi.");
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    const sonuc = _npcDiyalogUygula(oda, oyuncu, npcId, secenekId, simdiMs);
    if (sonuc.basarili) {
      const kSonuc = kurallariDegerlendir(oda, { oyuncu }, simdiMs);
      const gSonuc = gorevDurumlariniGuncelle(oda, oyuncu, simdiMs);
      await this.depo.odaKaydet(odaKod, oda);
      sonuc.dunyaMesajlari = [...kSonuc.mesajlar, ...gSonuc.mesajlar];
    }
    return sonuc;
  }

  async npcTakasUygula(odaKod, oyuncuId, npcId, takasId, simdiMs = Date.now()) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    if (oda.mod !== "aktif") throw new MaceraHata("Oda anı modunda; etkileşim reddedildi.");
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    const sonuc = _npcTakasUygula(oda, oyuncu, npcId, takasId, simdiMs);
    if (sonuc.basarili) {
      const kSonuc = kurallariDegerlendir(oda, { oyuncu }, simdiMs);
      const gSonuc = gorevDurumlariniGuncelle(oda, oyuncu, simdiMs);
      await this.depo.odaKaydet(odaKod, oda);
      sonuc.dunyaMesajlari = [...kSonuc.mesajlar, ...gSonuc.mesajlar];
    }
    return sonuc;
  }

  async dusmanKarsilasmaUygula(odaKod, oyuncuId, dusmanId, yaklasim, secenekler = {}, simdiMs = Date.now()) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    if (oda.mod !== "aktif") throw new MaceraHata("Oda anı modunda; etkileşim reddedildi.");
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    const sonuc = _dusmanKarsilasmaUygula(oda, oyuncu, dusmanId, yaklasim, secenekler, simdiMs);
    const kSonuc = kurallariDegerlendir(oda, { oyuncu }, simdiMs);
    const gSonuc = gorevDurumlariniGuncelle(oda, oyuncu, simdiMs);
    await this.depo.odaKaydet(odaKod, oda);
    sonuc.dunyaMesajlari = [...kSonuc.mesajlar, ...gSonuc.mesajlar];
    return sonuc;
  }

  async oyuncuEtkilesimUygula(odaKod, kaynakId, hedefId, etkilesimId, simdiMs = Date.now()) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    if (oda.mod !== "aktif") throw new MaceraHata("Oda anı modunda; etkileşim reddedildi.");
    const kaynak = oda.oyuncular && oda.oyuncular[kaynakId];
    const hedef = oda.oyuncular && oda.oyuncular[hedefId];
    if (!kaynak || !hedef) throw new MaceraHata("Oyuncu bulunamadı.");
    const sonuc = _oyuncuEtkilesimUygula(oda, kaynak, hedef, etkilesimId, simdiMs);
    if (sonuc.basarili) {
      const kSonuc = kurallariDegerlendir(oda, { oyuncu: kaynak }, simdiMs);
      const gSonuc = gorevDurumlariniGuncelle(oda, kaynak, simdiMs);
      await this.depo.odaKaydet(odaKod, oda);
      sonuc.dunyaMesajlari = [...kSonuc.mesajlar, ...gSonuc.mesajlar];
    }
    return sonuc;
  }

  // ---- Salt-okunur anı & uyum puanı ----

  async uyumPuaniHesapla(oda, oyuncu) {
    const statlar = (oyuncu && oyuncu.statlar) || {};
    const yanki = typeof statlar.yanki === "number" ? statlar.yanki : 0;
    const can = typeof statlar.can === "number" ? statlar.can : 0;
    const odak = typeof statlar.odak === "number" ? statlar.odak : 0;
    return can + (odak * 5) - (yanki * 5);
  }

  async odayiMuhurle(odaKod) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const puanlar = {};
    for (const oyuncu of Object.values(oda.oyuncular || {})) {
      puanlar[oyuncu.id] = await this.uyumPuaniHesapla(oda, oyuncu);
    }
    return this.depo.odaMuhurle(odaKod, puanlar);
  }

  async aniOku(odaKod) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    if (oda.mod !== "ani") throw new MaceraHata("Oda henüz anı modunda değil.");
    // Salt-okunur kopya: hiçbir yazma yapılmaz.
    return JSON.parse(JSON.stringify(oda));
  }

  async uyumPuaniGetir(odaKod, oyuncuId) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const puanlar = oda.uyumPuanlari || {};
    if (Object.prototype.hasOwnProperty.call(puanlar, oyuncuId)) return puanlar[oyuncuId];
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    return this.uyumPuaniHesapla(oda, oyuncu);
  }

  async uyumSiralamasi(odaKod) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const puanlar = oda.uyumPuanlari || {};
    return Object.entries(puanlar)
      .map(([oyuncuId, puan]) => ({ oyuncuId, ad: (oda.oyuncular && oda.oyuncular[oyuncuId] && oda.oyuncular[oyuncuId].ad) || oyuncuId, puan }))
      .sort((a, b) => b.puan - a.puan);
  }

  // ---- NPC & Algoritma Sistemi ----

  async npcAlgoritmaKarar(odaKod, oyuncuId, npcId, secenekler = {}) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    const evren = oda.evren;
    const npc = (evren.npcler || []).find((n) => n.id === npcId);
    if (!npc) throw new MaceraHata(`NPC bulunamadı: ${npcId}`);
    const { npcKararVer, npcOncelikSirala, kisaYolBul, npcHareketEt } = await import("./macera-algoritma.js");
    const karar = npcKararVer(oda, npc, oyuncu, secenekler);
    return { npcId, oyuncuId, ...karar };
  }

  async npcKisaYol(odaKod, kaynakId, hedefId) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const { kisaYolBul } = await import("./macera-algoritma.js");
    return kisaYolBul(oda.evren, kaynakId, hedefId);
  }

  async npcOncelikSirala(odaKod, oyuncuId) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const oyuncu = oda.oyuncular && oda.oyuncular[oyuncuId];
    if (!oyuncu) throw new MaceraHata(`Oyuncu bulunamadı: ${oyuncuId}`);
    const { npcOncelikSirala } = await import("./macera-algoritma.js");
    return npcOncelikSirala(oda, oyuncu);
  }

  async npcHareketEt(odaKod, npcId, hedefId) {
    const oda = await this.depo.odaGetir(odaKod);
    if (!oda) throw new MaceraHata(`Oda bulunamadı: ${odaKod}`);
    const evren = evrenDurumunuHazirla ? null : null;
    const { npcHareketEt } = await import("./macera-algoritma.js");
    const durum = (oda.evren.npcDurumlari || {})[npcId];
    if (!durum) throw new MaceraHata(`NPC durumu bulunamadı: ${npcId}`);
    const yeni = npcHareketEt(oda.evren, durum, hedefId);
    oda.evren.npcDurumlari[npcId] = yeni;
    await this.depo.odaKaydet(odaKod, oda);
    return yeni;
  }


  // ---- Evren Kataloğu: hazır/seçilebilir/yayınlanabilir/geliştirilebilir evrenler ----

  async hazirEvrenListesi() {
    const { hazirEvrenleriGetir } = await import("./macera-evren-katalogu.js");
    return hazirEvrenleriGetir();
  }

  async hazirEvrenSec(id) {
    const { hazirEvrenSec } = await import("./macera-evren-katalogu.js");
    return hazirEvrenSec(id);
  }

  async secilebilirEvrenleriGetir() {
    const liste = await this.depo.sablonListesi();
    const hazir = await this.hazirEvrenListesi();
    const yayinlanan = [];
    for (const item of (Array.isArray(liste) ? liste : [])) {
      const id = item && (item.id || item);
      if (!id) continue;
      let sablon = null;
      try { sablon = await this.depo.sablonGetir(id); } catch (e) { sablon = null; }
      if (sablon && (sablon.secilebilir === true || sablon.kaynak === "kullanici")) {
        yayinlanan.push(sablon);
      }
    }
    return [...hazir, ...yayinlanan];
  }

  async evrenYayinla(secenekler = {}) {
    const { evrenYayinla } = await import("./macera-evren-katalogu.js");
    const yayin = evrenYayinla(secenekler, { id: secenekler.id, ad: secenekler.ad, aciklama: secenekler.aciklama });
    const sablon = await this.sablonOlustur({ ...secenekler, ...yayin, kaynak: "kullanici", secilebilir: true, gelistirilebilir: true });
    return sablon;
  }

  async evrenGelistir(sablonId, degisiklikler = {}) {
    const sablon = await this.depo.sablonGetir(sablonId);
    if (!sablon) throw new MaceraHata(`Şablon bulunamadı: ${sablonId}`);
    const { evrenGelistir } = await import("./macera-evren-katalogu.js");
    const yeni = evrenGelistir(sablon, degisiklikler);
    // Yeni bir şablon olarak kaydet (geliştirme geçmişi korunur)
    const yeniSablon = await this.sablonOlustur({ ...yeni, kaynak: sablon.kaynak || "kullanici", secilebilir: sablon.secilebilir !== false, gelistirilebilir: true });
    return yeniSablon;
  }

  async evrenHaritaKullan(sablonId, kaynakSablonId, haritaId = null) {
    const sablon = await this.depo.sablonGetir(sablonId);
    if (!sablon) throw new MaceraHata(`Şablon bulunamadı: ${sablonId}`);
    let kaynak = null;
    try { kaynak = await this.depo.sablonGetir(kaynakSablonId); } catch (e) { kaynak = null; }
    if (!kaynak && typeof kaynakSablonId === "object") kaynak = kaynakSablonId;
    if (!kaynak) throw new MaceraHata(`Kaynak şablon bulunamadı: ${kaynakSablonId}`);
    const { haritaKullan } = await import("./macera-evren-katalogu.js");
    const yeni = haritaKullan(sablon, kaynak, haritaId);
    const yeniSablon = await this.sablonOlustur({ ...yeni, kaynak: sablon.kaynak || "kullanici", secilebilir: sablon.secilebilir !== false, gelistirilebilir: sablon.gelistirilebilir !== false });
    return yeniSablon;
  }

}

export default MaceraMotoru;
